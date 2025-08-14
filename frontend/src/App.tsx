import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams, useNavigate } from 'react-router-dom';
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
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={
            appState.currentView === 'home' ? (
              <Home onJoinRoom={handleJoinRoom} />
            ) : (
              <VideoCall
                roomId={appState.roomId}
                userId={appState.userId}
                onLeave={handleLeaveRoom}
              />
            )
          } />
          <Route path="/join/:roomId" element={<JoinRoom onJoinRoom={handleJoinRoom} />} />
        </Routes>
      </div>
    </Router>
  );
}

// Component for joining via link
function JoinRoom({ onJoinRoom }: { onJoinRoom: (roomId: string, userId: string) => void }) {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkRoom = async () => {
      if (!roomId) {
        setError('Invalid room ID');
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8080/api/room/${roomId}/join`);
        if (response.ok) {
          // Room exists, redirect to home with room pre-filled
          navigate('/', { state: { roomId } });
        } else {
          setError('Room not found');
        }
      } catch (err) {
        setError('Failed to check room');
      } finally {
        setIsLoading(false);
      }
    };

    checkRoom();
  }, [roomId, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Checking room...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default App;
