import React from 'react';
import VideoTile from './VideoTile';

interface VideoGridProps {
  localStream: MediaStream | null;
  remoteStreams: [string, MediaStream][];
  isCameraOn: boolean;
  userId: string;
}

const VideoGrid: React.FC<VideoGridProps> = ({
  localStream,
  remoteStreams,
  isCameraOn,
  userId,
}) => {
  const totalParticipants = remoteStreams.length + 1; // +1 for local user

  // Calculate grid layout based on number of participants
  const getGridLayout = (count: number) => {
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 6) return 'grid-cols-3';
    return 'grid-cols-4';
  };

  const getGridRows = (count: number) => {
    if (count <= 2) return 'grid-rows-1';
    if (count <= 4) return 'grid-rows-2';
    if (count <= 6) return 'grid-rows-2';
    return 'grid-rows-3';
  };

  return (
    <div className="h-full w-full">
      <div
        className={`grid ${getGridLayout(totalParticipants)} ${getGridRows(
          totalParticipants
        )} gap-4 h-full`}
      >
        {/* Local video */}
        <VideoTile
          stream={localStream}
          isLocal={true}
          isCameraOn={isCameraOn}
          userName="You"
          userId={userId}
        />

        {/* Remote videos */}
        {remoteStreams.map(([peerId, stream]) => (
          <VideoTile
            key={peerId}
            stream={stream}
            isLocal={false}
            isCameraOn={true}
            userName={`User ${peerId.slice(0, 8)}`}
            userId={peerId}
          />
        ))}
      </div>
    </div>
  );
};

export default VideoGrid;
