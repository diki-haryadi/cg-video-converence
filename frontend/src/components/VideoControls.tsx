import React from 'react';
import {
  VideoCameraIcon,
  VideoCameraSlashIcon,
  MicrophoneIcon,
  XMarkIcon,
  PhoneXMarkIcon,
} from '@heroicons/react/24/solid';
import { NoSymbolIcon } from '@heroicons/react/24/outline';

interface VideoControlsProps {
  isCameraOn: boolean;
  isMicOn: boolean;
  onToggleCamera: () => void;
  onToggleMicrophone: () => void;
  onLeave: () => void;
}

const VideoControls: React.FC<VideoControlsProps> = ({
  isCameraOn,
  isMicOn,
  onToggleCamera,
  onToggleMicrophone,
  onLeave,
}) => {
  return (
    <div className="flex justify-center items-center space-x-4">
      {/* Microphone toggle */}
      <button
        onClick={onToggleMicrophone}
        className={`p-3 rounded-full transition-colors ${
          isMicOn
            ? 'bg-gray-600 hover:bg-gray-500 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
        title={isMicOn ? 'Mute microphone' : 'Unmute microphone'}
      >
        {isMicOn ? (
          <MicrophoneIcon className="w-6 h-6" />
        ) : (
          <div className="relative">
            <MicrophoneIcon className="w-6 h-6" />
            <NoSymbolIcon className="w-8 h-8 absolute -top-1 -left-1 text-red-500" />
          </div>
        )}
      </button>

      {/* Camera toggle */}
      <button
        onClick={onToggleCamera}
        className={`p-3 rounded-full transition-colors ${
          isCameraOn
            ? 'bg-gray-600 hover:bg-gray-500 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
        title={isCameraOn ? 'Turn off camera' : 'Turn on camera'}
      >
        {isCameraOn ? (
          <VideoCameraIcon className="w-6 h-6" />
        ) : (
          <VideoCameraSlashIcon className="w-6 h-6" />
        )}
      </button>

      {/* Leave call */}
      <button
        onClick={onLeave}
        className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
        title="Leave call"
      >
        <PhoneXMarkIcon className="w-6 h-6" />
      </button>
    </div>
  );
};

export default VideoControls;
