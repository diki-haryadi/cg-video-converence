import React, { useEffect, useRef } from 'react';
import { UserIcon, VideoCameraIcon, VideoCameraSlashIcon } from '@heroicons/react/24/solid';

interface VideoTileProps {
  stream: MediaStream | null;
  isLocal: boolean;
  isCameraOn: boolean;
  userName: string;
  userId: string;
}

const VideoTile: React.FC<VideoTileProps> = ({
  stream,
  isLocal,
  isCameraOn,
  userName,
  userId,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      console.log('Setting video stream for:', userName, 'tracks:', stream.getTracks().map(t => t.kind));
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(e => console.error('Error playing video:', e));
    }
  }, [stream, userName]);

  return (
    <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
      {/* Video element */}
      {stream && isCameraOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal} // Mute local video to prevent echo
          className="w-full h-full object-cover"
        />
      ) : (
        // Camera off placeholder
        <div className="w-full h-full flex items-center justify-center bg-gray-700">
          <div className="text-center">
            <UserIcon className="w-16 h-16 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-300 text-sm">{userName}</p>
            <div className="flex items-center justify-center mt-2">
              <VideoCameraSlashIcon className="w-5 h-5 text-red-500" />
            </div>
          </div>
        </div>
      )}

      {/* User info overlay */}
      <div className="absolute bottom-2 left-2 right-2">
        <div className="bg-black bg-opacity-60 text-white px-2 py-1 rounded text-sm flex items-center justify-between">
          <span className="truncate">{userName}</span>
          <div className="flex items-center space-x-1 ml-2">
            {!isCameraOn && <VideoCameraSlashIcon className="w-4 h-4 text-red-500" />}
            {isLocal && <span className="text-xs bg-blue-600 px-1 rounded">YOU</span>}
          </div>
        </div>
      </div>

      {/* Connection indicator */}
      {!isLocal && (
        <div className="absolute top-2 right-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
        </div>
      )}
    </div>
  );
};

export default VideoTile;
