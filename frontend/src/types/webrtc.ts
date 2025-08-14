export interface Message {
  type: string;
  roomId?: string;
  userId?: string;
  targetId?: string;
  data?: any;
}

export interface PeerConnection {
  id: string;
  connection: RTCPeerConnection;
  stream?: MediaStream;
}

export interface WebRTCConfig {
  iceServers: RTCIceServer[];
}

export interface MediaDevices {
  camera: boolean;
  microphone: boolean;
  screen: boolean;
}

export interface User {
  id: string;
  name?: string;
  stream?: MediaStream;
  isOnline?: boolean;
  isCameraOn?: boolean;
  isMicOn?: boolean;
}

export interface Participant {
  id: string;
  name: string;
  isOnline: boolean;
  isCameraOn: boolean;
  isMicOn: boolean;
}
