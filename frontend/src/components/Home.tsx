import React, { useState, useEffect } from 'react';
import { PlusIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import { useLocation } from 'react-router-dom';

interface HomeProps {
  onJoinRoom: (roomId: string, userId: string) => void;
}

const Home: React.FC<HomeProps> = ({ onJoinRoom }) => {
  const location = useLocation();
  const [roomId, setRoomId] = useState('');
  const [userId, setUserId] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Check if roomId is passed from join link
  useEffect(() => {
    if (location.state?.roomId) {
      setRoomId(location.state.roomId);
    }
  }, [location.state]);

  const generateUserId = () => {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  };

  const createRoom = async () => {
    if (!userId.trim()) {
      alert('Please enter your name');
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('http://localhost:8080/api/room/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
      });

      if (response.ok) {
        const data = await response.json();
        onJoinRoom(data.roomId, userId || generateUserId());
      } else {
        throw new Error('Failed to create room');
      }
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Failed to create room. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const joinRoom = () => {
    if (!roomId.trim()) {
      alert('Please enter a room ID');
      return;
    }
    if (!userId.trim()) {
      alert('Please enter your name');
      return;
    }

    onJoinRoom(roomId, userId || generateUserId());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Video Conference</h1>
          <p className="text-gray-300">Connect with others through secure video calls</p>
        </div>

        {/* Main form */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="space-y-6">
            {/* User name input */}
            <div>
              <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-2">
                Your Name
              </label>
              <input
                id="userId"
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            {/* Create new room */}
            <div className="space-y-4">
              <button
                onClick={createRoom}
                disabled={isCreating}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <PlusIcon className="w-5 h-5" />
                <span>{isCreating ? 'Creating...' : 'Create New Room'}</span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or</span>
              </div>
            </div>

            {/* Join existing room */}
            <div className="space-y-4">
              <div>
                <label htmlFor="roomId" className="block text-sm font-medium text-gray-700 mb-2">
                  Room ID
                </label>
                <input
                  id="roomId"
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="Enter room ID"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>

              <button
                onClick={joinRoom}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <ArrowRightIcon className="w-5 h-5" />
                <span>Join Room</span>
              </button>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 text-center">
          <div className="grid grid-cols-3 gap-4 text-white">
            <div className="p-4">
              <div className="text-2xl mb-2">🎥</div>
              <div className="text-sm">HD Video</div>
            </div>
            <div className="p-4">
              <div className="text-2xl mb-2">🔐</div>
              <div className="text-sm">Secure</div>
            </div>
            <div className="p-4">
              <div className="text-2xl mb-2">⚡</div>
              <div className="text-sm">Fast</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
