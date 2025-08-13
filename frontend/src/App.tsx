import React, { useState } from 'react';
import Home from './components/Home';
import VideoCall from './components/VideoCall';

interface AppState {
  currentView: 'home' | 'call';
  roomId: string;
  userId: string;
}

function App() {
  const [appState, setAppState] = useState<AppState>({
    currentView: 'home',
    roomId: '',
    userId: '',
  });

  const handleJoinRoom = (roomId: string, userId: string) => {
    setAppState({
      currentView: 'call',
      roomId,
      userId,
    });
  };

  const handleLeaveRoom = () => {
    setAppState({
      currentView: 'home',
      roomId: '',
      userId: '',
    });
  };

  return (
    <div className="App">
      {appState.currentView === 'home' ? (
        <Home onJoinRoom={handleJoinRoom} />
      ) : (
        <VideoCall
          roomId={appState.roomId}
          userId={appState.userId}
          onLeave={handleLeaveRoom}
        />
      )}
    </div>
  );
}

export default App;
