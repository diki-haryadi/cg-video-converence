# Video Call Conference Application

A modern video conferencing application built with:
- **Backend**: Go with WebSocket signaling server
- **Frontend**: React TypeScript with Vite
- **Styling**: Tailwind CSS
- **Real-time Communication**: WebRTC

## Project Structure

```
AI-Agent/
├── backend/                    # Go WebSocket signaling server
│   ├── main.go                # Main server implementation
│   └── go.mod                 # Go dependencies
├── frontend/                   # React TypeScript application
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript type definitions
│   │   └── ...
│   ├── package.json          # NPM dependencies
│   └── tailwind.config.js    # Tailwind CSS configuration
├── start-backend.sh           # Backend startup script
├── start-frontend.sh          # Frontend startup script
└── README.md
```

## Getting Started

### Prerequisites
- Go 1.19 or higher
- Node.js 18 or higher
- npm or yarn

### Quick Start

1. **Clone and navigate to the project directory**:
   ```bash
   cd AI-Agent
   ```

2. **Start the backend server** (Terminal 1):
   ```bash
   ./start-backend.sh
   ```
   Or manually:
   ```bash
   cd backend
   go mod tidy
   go run main.go
   ```

3. **Start the frontend development server** (Terminal 2):
   ```bash
   ./start-frontend.sh
   ```
   Or manually:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Open your browser**:
   - Go to `http://localhost:5173` (frontend)
   - The backend runs on `http://localhost:8080`

### Troubleshooting

**CORS Error**: If you encounter CORS errors, the backend is configured to allow all origins in development mode. Make sure both servers are running.

**Port Already in Use**: The startup scripts will automatically kill existing processes on the required ports.

**No Participants Showing**: 
- Check browser console for WebSocket connection errors
- Ensure both backend and frontend are running
- Check if camera permissions are granted
- Look for console logs about participants data

**Video Stream Not Appearing**:
- Grant camera permissions when prompted
- Check browser console for media access errors
- Ensure HTTPS or localhost (required for getUserMedia)
- Try refreshing the page

**WebSocket Connection Issues**:
- Verify backend is running on port 8080
- Check firewall settings
- Look for CORS errors in browser console

### Usage

1. **Create a room**: Click "Create New Room" to generate a new conference room
2. **Join a room**: Enter a room ID and click "Join Room"
3. **Invite others**: Share the room ID with participants
4. **Video controls**: Use the bottom controls to toggle camera/microphone or leave the call

## Features

### ✅ Current Features
- Real-time video and audio communication
- WebRTC peer-to-peer connections
- Room-based conferencing system
- Camera and microphone controls
- Modern responsive UI with Tailwind CSS
- WebSocket signaling for connection setup
- Grid layout for multiple participants
- Connection status indicators

### 🚀 Potential Enhancements
- Screen sharing functionality
- Chat messaging
- Recording capabilities
- User authentication
- Room passwords/security
- Mobile responsive design improvements
- Breakout rooms
- Virtual backgrounds

## Technical Details

### Backend (Go)
- **WebSocket Server**: Handles real-time signaling between peers
- **Room Management**: Creates and manages conference rooms
- **CORS Support**: Allows frontend to connect from different ports
- **Message Types**: Join, leave, offer, answer, ICE candidates

### Frontend (React + TypeScript)
- **WebRTC Implementation**: Handles peer-to-peer video/audio streams
- **Custom Hooks**: Reusable WebRTC logic with `useWebRTC`
- **Component Architecture**: Modular UI components
- **Tailwind CSS**: Utility-first styling framework

### WebRTC Flow
1. User joins room via WebSocket
2. WebSocket signals other participants
3. WebRTC peer connections established
4. Media streams exchanged directly between peers
5. Signaling server only used for initial handshake

## Troubleshooting

### Common Issues

1. **Camera/Microphone not working**:
   - Check browser permissions
   - Ensure HTTPS (for production) or localhost

2. **Connection issues**:
   - Verify both backend and frontend are running
   - Check console for WebSocket connection errors
   - Ensure ports 8080 and 5173 are available

3. **Video not showing**:
   - Check if other participants have cameras enabled
   - Verify WebRTC peer connections in browser dev tools

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Development

### Adding New Features
1. Backend changes: Modify `backend/main.go`
2. Frontend changes: Add components in `frontend/src/components/`
3. WebRTC logic: Update `frontend/src/hooks/useWebRTC.ts`

### Building for Production
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
go build -o video-conference main.go
```
