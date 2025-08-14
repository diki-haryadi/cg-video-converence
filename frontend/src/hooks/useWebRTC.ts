import { useState, useEffect, useCallback, useRef } from 'react';
import { Message, PeerConnection, WebRTCConfig, User, Participant } from '../types/webrtc';

const DEFAULT_CONFIG: WebRTCConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export const useWebRTC = (roomId: string, userId: string) => {
  const [peers, setPeers] = useState<Map<string, PeerConnection>>(new Map());
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  
  const wsRef = useRef<WebSocket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  // Initialize WebSocket connection
  const connectWebSocket = useCallback(() => {
    const wsUrl = `ws://localhost:8080/ws?userId=${userId}&roomId=${roomId}`;
    console.log('Connecting to WebSocket:', wsUrl);
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('WebSocket connected successfully');
      setIsConnected(true);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onmessage = async (event) => {
      console.log('WebSocket message received:', event.data);
      const message: Message = JSON.parse(event.data);
      await handleSignalingMessage(message);
    };

    wsRef.current = ws;
  }, [roomId, userId]);

  // Handle signaling messages from WebSocket
  const handleSignalingMessage = async (message: Message) => {
    switch (message.type) {
      case 'user-joined':
        if (message.userId && message.userId !== userId) {
          await createPeerConnection(message.userId, true);
        }
        break;
      
      case 'user-left':
        if (message.userId) {
          removePeer(message.userId);
        }
        break;
      
      case 'participants':
        if (message.data) {
          const participantsData = message.data as any;
          console.log('Received participants data:', participantsData);
          if (participantsData.participants) {
            const newParticipants: Participant[] = participantsData.participants.map((p: any) => ({
              id: p.id,
              name: p.name || p.id,
              isOnline: true,
              isCameraOn: true,
              isMicOn: true,
            }));
            console.log('Setting participants:', newParticipants);
            setParticipants(newParticipants);
          }
        }
        break;
      
      case 'offer':
        if (message.userId && message.data) {
          await handleOffer(message.userId, message.data);
        }
        break;
      
      case 'answer':
        if (message.userId && message.data) {
          await handleAnswer(message.userId, message.data);
        }
        break;
      
      case 'ice-candidate':
        if (message.userId && message.data) {
          await handleIceCandidate(message.userId, message.data);
        }
        break;
    }
  };

  // Create peer connection
  const createPeerConnection = async (peerId: string, shouldCreateOffer: boolean) => {
    const peerConnection = new RTCPeerConnection(DEFAULT_CONFIG);
    
    // Add local stream to peer connection
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStreamRef.current!);
      });
    }

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStreams(prev => new Map(prev.set(peerId, remoteStream)));
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate && wsRef.current) {
        const message: Message = {
          type: 'ice-candidate',
          targetId: peerId,
          data: event.candidate,
        };
        wsRef.current.send(JSON.stringify(message));
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log(`Peer ${peerId} connection state:`, peerConnection.connectionState);
    };

    setPeers(prev => new Map(prev.set(peerId, { id: peerId, connection: peerConnection })));

    // Create offer if this peer should initiate
    if (shouldCreateOffer) {
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      
      if (wsRef.current) {
        const message: Message = {
          type: 'offer',
          targetId: peerId,
          data: offer,
        };
        wsRef.current.send(JSON.stringify(message));
      }
    }
  };

  // Handle received offer
  const handleOffer = async (peerId: string, offer: RTCSessionDescriptionInit) => {
    await createPeerConnection(peerId, false);
    
    const peer = peers.get(peerId);
    if (peer) {
      await peer.connection.setRemoteDescription(offer);
      const answer = await peer.connection.createAnswer();
      await peer.connection.setLocalDescription(answer);
      
      if (wsRef.current) {
        const message: Message = {
          type: 'answer',
          targetId: peerId,
          data: answer,
        };
        wsRef.current.send(JSON.stringify(message));
      }
    }
  };

  // Handle received answer
  const handleAnswer = async (peerId: string, answer: RTCSessionDescriptionInit) => {
    const peer = peers.get(peerId);
    if (peer) {
      await peer.connection.setRemoteDescription(answer);
    }
  };

  // Handle ICE candidate
  const handleIceCandidate = async (peerId: string, candidate: RTCIceCandidateInit) => {
    const peer = peers.get(peerId);
    if (peer) {
      await peer.connection.addIceCandidate(candidate);
    }
  };

  // Remove peer
  const removePeer = (peerId: string) => {
    const peer = peers.get(peerId);
    if (peer) {
      peer.connection.close();
      setPeers(prev => {
        const newPeers = new Map(prev);
        newPeers.delete(peerId);
        return newPeers;
      });
      
      setRemoteStreams(prev => {
        const newStreams = new Map(prev);
        newStreams.delete(peerId);
        return newStreams;
      });
    }
  };

  // Get user media
  const getUserMedia = async (video: boolean = true, audio: boolean = true) => {
    try {
      console.log('Requesting user media...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }, 
        audio: true 
      });
      console.log('User media obtained:', stream.getTracks().map(t => t.kind));
      setLocalStream(stream);
      localStreamRef.current = stream;
      return stream;
    } catch (error) {
      console.error('Error accessing user media:', error);
      throw error;
    }
  };

  // Toggle camera
  const toggleCamera = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
      }
    }
  }, []);

  // Toggle microphone
  const toggleMicrophone = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  }, []);

  // Leave room
  const leaveRoom = useCallback(() => {
    // Close all peer connections
    peers.forEach(peer => peer.connection.close());
    setPeers(new Map());
    
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      setLocalStream(null);
      localStreamRef.current = null;
    }
    
    // Close WebSocket
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setRemoteStreams(new Map());
    setIsConnected(false);
  }, [peers]);

  // Initialize
  useEffect(() => {
    const initializeWebRTC = async () => {
      try {
        await getUserMedia();
        connectWebSocket();
      } catch (error) {
        console.error('Failed to initialize WebRTC:', error);
      }
    };

    initializeWebRTC();

    return () => {
      leaveRoom();
    };
  }, [roomId, userId]);

  return {
    localStream,
    remoteStreams: Array.from(remoteStreams.entries()),
    isConnected,
    users,
    participants,
    isCameraOn,
    isMicOn,
    toggleCamera,
    toggleMicrophone,
    leaveRoom,
  };
};
