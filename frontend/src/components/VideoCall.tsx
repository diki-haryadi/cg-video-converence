import React, { useEffect, useRef } from 'react';
import { useWebRTC } from '../hooks/useWebRTC';
import VideoControls from './VideoControls';
import VideoGrid from './VideoGrid';

interface VideoCallProps {
  roomId: string;
  userId: string;
  onLeave: () => void;
}

const VideoCall: React.FC<VideoCallProps> = ({ roomId, userId, onLeave }) => {
  const {
    localStream,
    remoteStreams,
    isConnected,
    isCameraOn,
    isMicOn,
    toggleCamera,
    toggleMicrophone,
    leaveRoom,
  } = useWebRTC(roomId, userId);

  const handleLeave = () => {
    leaveRoom();
    onLeave();
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 text-white p-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold">Video Conference</h1>
          <span className="text-sm text-gray-300">Room: {roomId}</span>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm">{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
        
        <button
          onClick={handleLeave}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
        >
          Leave Call
        </button>
      </div>

      {/* Main video area */}
      <div className="flex-1 p-4">
        <VideoGrid
          localStream={localStream}
          remoteStreams={remoteStreams}
          isCameraOn={isCameraOn}
          userId={userId}
        />
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-4">
        <VideoControls
          isCameraOn={isCameraOn}
          isMicOn={isMicOn}
          onToggleCamera={toggleCamera}
          onToggleMicrophone={toggleMicrophone}
          onLeave={handleLeave}
        />
      </div>
    </div>
  );
};

export default VideoCall;
