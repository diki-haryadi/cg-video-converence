import React from 'react';
import { Participant } from '../types/webrtc';
import { 
  UserIcon, 
  VideoCameraIcon, 
  VideoCameraSlashIcon,
  MicrophoneIcon,
  NoSymbolIcon
} from '@heroicons/react/24/solid';

interface ParticipantsListProps {
  participants: Participant[];
  currentUserId: string;
  onParticipantClick?: (participant: Participant) => void;
}

const ParticipantsList: React.FC<ParticipantsListProps> = ({
  participants,
  currentUserId,
  onParticipantClick,
}) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 max-h-64 overflow-y-auto">
      <h3 className="text-white font-semibold mb-3 flex items-center">
        <UserIcon className="w-5 h-5 mr-2" />
        Participants ({participants.length})
      </h3>
      
      <div className="space-y-2">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
              participant.id === currentUserId
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
            }`}
            onClick={() => onParticipantClick?.(participant)}
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <UserIcon className="w-6 h-6" />
                {participant.isOnline && (
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800"></div>
                )}
              </div>
              
              <div className="flex flex-col">
                <span className="font-medium text-sm">
                  {participant.name}
                  {participant.id === currentUserId && (
                    <span className="ml-2 text-xs bg-blue-500 px-1 rounded">YOU</span>
                  )}
                </span>
                <span className="text-xs text-gray-400">
                  {participant.isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              {/* Camera status */}
              {participant.isCameraOn ? (
                <VideoCameraIcon className="w-4 h-4 text-green-500" />
              ) : (
                <div className="relative">
                  <VideoCameraIcon className="w-4 h-4 text-gray-400" />
                  <NoSymbolIcon className="w-5 h-5 absolute -top-0.5 -left-0.5 text-red-500" />
                </div>
              )}
              
              {/* Microphone status */}
              {participant.isMicOn ? (
                <MicrophoneIcon className="w-4 h-4 text-green-500" />
              ) : (
                <div className="relative">
                  <MicrophoneIcon className="w-4 h-4 text-gray-400" />
                  <NoSymbolIcon className="w-5 h-5 absolute -top-0.5 -left-0.5 text-red-500" />
                </div>
              )}
            </div>
          </div>
        ))}
        
        {participants.length === 0 && (
          <div className="text-center text-gray-400 py-4">
            <UserIcon className="w-8 h-8 mx-auto mb-2" />
            <p>No participants yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticipantsList;
