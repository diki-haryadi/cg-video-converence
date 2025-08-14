import React, { useEffect, useRef, useState } from 'react';
import { useWebRTC } from '../hooks/useWebRTC';
import VideoControls from './VideoControls';
import VideoGrid from './VideoGrid';
import ParticipantsList from './ParticipantsList';
import ShareRoomPopup from './ShareRoomPopup';

interface VideoCallProps {
  roomId: string;
  userId: string;
  onLeave: () => void;
}

const VideoCall: React.FC<VideoCallProps> = ({ roomId, userId, onLeave }) => {
  const [showParticipants, setShowParticipants] = useState(false);
  const [showSharePopup, setShowSharePopup] = useState(true); // Show popup when first joining
  
  const {
    localStream,
    remoteStreams,
    isConnected,
    participants,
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

  const handleParticipantClick = (participant: any) => {
    // Could implement participant-specific actions here
    console.log('Clicked on participant:', participant);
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
          <span className="text-sm text-gray-300">({participants.length} participants)</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSharePopup(true)}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
          >
            Share
          </button>
          <button
            onClick={() => setShowParticipants(!showParticipants)}
            className="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
          >
            Participants
          </button>
          <button
            onClick={handleLeave}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
          >
            Leave Call
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 p-4 flex">
        {/* Video grid */}
        <div className={`${showParticipants ? 'flex-1' : 'w-full'} transition-all duration-300`}>
          <VideoGrid
            localStream={localStream}
            remoteStreams={remoteStreams}
            isCameraOn={isCameraOn}
            userId={userId}
          />
        </div>
        
        {/* Participants sidebar */}
        {showParticipants && (
          <div className="w-80 ml-4 transition-all duration-300">
            <ParticipantsList
              participants={participants}
              currentUserId={userId}
              onParticipantClick={handleParticipantClick}
            />
          </div>
        )}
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

      {/* Share Room Popup */}
      <ShareRoomPopup
        roomId={roomId}
        userId={userId}
        isOpen={showSharePopup}
        onClose={() => setShowSharePopup(false)}
      />
    </div>
  );
};

export default VideoCall;
