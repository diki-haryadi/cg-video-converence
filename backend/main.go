package main

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"sync"
	"time"

	"github.com/gorilla/mux"
	"github.com/gorilla/websocket"
	"github.com/rs/cors"
)

// Message types
const (
	MessageTypeJoin         = "join"
	MessageTypeLeave        = "leave"
	MessageTypeOffer        = "offer"
	MessageTypeAnswer       = "answer"
	MessageTypeIceCandidate = "ice-candidate"
	MessageTypeUserJoined   = "user-joined"
	MessageTypeUserLeft     = "user-left"
	MessageTypeParticipants = "participants"
)

// Message represents a WebRTC signaling message
type Message struct {
	Type     string      `json:"type"`
	RoomID   string      `json:"roomId,omitempty"`
	UserID   string      `json:"userId,omitempty"`
	TargetID string      `json:"targetId,omitempty"`
	Data     interface{} `json:"data,omitempty"`
}

// Client represents a connected user
type Client struct {
	ID     string
	RoomID string
	Conn   *websocket.Conn
	Send   chan Message
}

// Room represents a video conference room
type Room struct {
	ID      string
	Clients map[string]*Client
	mutex   sync.RWMutex
}

// Hub manages rooms and clients
type Hub struct {
	Rooms      map[string]*Room
	Register   chan *Client
	Unregister chan *Client
	Broadcast  chan Message
	mutex      sync.RWMutex
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins for development
	},
}

var globalHub *Hub

func getHub() *Hub {
	return globalHub
}

func newHub() *Hub {
	return &Hub{
		Rooms:      make(map[string]*Room),
		Register:   make(chan *Client),
		Unregister: make(chan *Client),
		Broadcast:  make(chan Message),
	}
}

func (h *Hub) run() {
	for {
		select {
		case client := <-h.Register:
			h.registerClient(client)

		case client := <-h.Unregister:
			h.unregisterClient(client)

		case message := <-h.Broadcast:
			h.broadcastMessage(message)
		}
	}
}

func (h *Hub) registerClient(client *Client) {
	h.mutex.Lock()
	defer h.mutex.Unlock()

	// Create room if it doesn't exist
	if _, exists := h.Rooms[client.RoomID]; !exists {
		h.Rooms[client.RoomID] = &Room{
			ID:      client.RoomID,
			Clients: make(map[string]*Client),
		}
	}

	room := h.Rooms[client.RoomID]
	room.mutex.Lock()
	room.Clients[client.ID] = client
	room.mutex.Unlock()

	log.Printf("Client %s joined room %s", client.ID, client.RoomID)

	// Send current participants list to the new client
	h.sendParticipantsList(client.RoomID, client.ID)

	// Notify other clients in the room about the new user
	h.notifyRoomClients(client.RoomID, Message{
		Type:   MessageTypeUserJoined,
		UserID: client.ID,
	}, client.ID)

	// Send updated participants list to all clients in the room
	h.broadcastParticipantsList(client.RoomID)

	go client.writePump()
	go client.readPump(h)
}

func (h *Hub) unregisterClient(client *Client) {
	h.mutex.Lock()
	defer h.mutex.Unlock()

	if room, exists := h.Rooms[client.RoomID]; exists {
		room.mutex.Lock()
		if _, exists := room.Clients[client.ID]; exists {
			delete(room.Clients, client.ID)
			close(client.Send)

			// Remove empty rooms
			if len(room.Clients) == 0 {
				delete(h.Rooms, client.RoomID)
			}
		}
		room.mutex.Unlock()

		log.Printf("Client %s left room %s", client.ID, client.RoomID)

		// Notify other clients in the room
		h.notifyRoomClients(client.RoomID, Message{
			Type:   MessageTypeUserLeft,
			UserID: client.ID,
		}, client.ID)
	}
}

func (h *Hub) broadcastMessage(message Message) {
	if message.TargetID != "" {
		// Send to specific client
		h.sendToClient(message.RoomID, message.TargetID, message)
	} else {
		// Broadcast to all clients in the room except sender
		h.notifyRoomClients(message.RoomID, message, message.UserID)
	}
}

func (h *Hub) sendToClient(roomID, clientID string, message Message) {
	h.mutex.RLock()
	defer h.mutex.RUnlock()

	if room, exists := h.Rooms[roomID]; exists {
		room.mutex.RLock()
		if client, exists := room.Clients[clientID]; exists {
			select {
			case client.Send <- message:
			default:
				close(client.Send)
				delete(room.Clients, clientID)
			}
		}
		room.mutex.RUnlock()
	}
}

func (h *Hub) notifyRoomClients(roomID string, message Message, excludeID string) {
	h.mutex.RLock()
	defer h.mutex.RUnlock()

	if room, exists := h.Rooms[roomID]; exists {
		room.mutex.RLock()
		for _, client := range room.Clients {
			if client.ID != excludeID {
				select {
				case client.Send <- message:
				default:
					close(client.Send)
					delete(room.Clients, client.ID)
				}
			}
		}
		room.mutex.RUnlock()
	}
}

func (h *Hub) sendParticipantsList(roomID, clientID string) {
	h.mutex.RLock()
	defer h.mutex.RUnlock()

	if room, exists := h.Rooms[roomID]; exists {
		room.mutex.RLock()
		participants := make([]map[string]interface{}, 0, len(room.Clients))
		for _, client := range room.Clients {
			participants = append(participants, map[string]interface{}{
				"id":   client.ID,
				"name": client.ID,
			})
		}
		room.mutex.RUnlock()

		log.Printf("Sending participants list to %s: %d participants", clientID, len(participants))

		message := Message{
			Type: MessageTypeParticipants,
			Data: map[string]interface{}{
				"participants": participants,
				"count":        len(participants),
			},
		}

		h.sendToClient(roomID, clientID, message)
	}
}

func (h *Hub) broadcastParticipantsList(roomID string) {
	h.mutex.RLock()
	defer h.mutex.RUnlock()

	if room, exists := h.Rooms[roomID]; exists {
		room.mutex.RLock()
		participants := make([]map[string]interface{}, 0, len(room.Clients))
		for _, client := range room.Clients {
			participants = append(participants, map[string]interface{}{
				"id":   client.ID,
				"name": client.ID,
			})
		}
		room.mutex.RUnlock()

		log.Printf("Broadcasting participants list to room %s: %d participants", roomID, len(participants))

		message := Message{
			Type: MessageTypeParticipants,
			Data: map[string]interface{}{
				"participants": participants,
				"count":        len(participants),
			},
		}

		h.notifyRoomClients(roomID, message, "")
	}
}

func (c *Client) readPump(hub *Hub) {
	defer func() {
		hub.Unregister <- c
		c.Conn.Close()
	}()

	for {
		var message Message
		err := c.Conn.ReadJSON(&message)
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("WebSocket error: %v", err)
			}
			break
		}

		message.UserID = c.ID
		message.RoomID = c.RoomID
		hub.Broadcast <- message
	}
}

func (c *Client) writePump() {
	defer c.Conn.Close()

	for {
		select {
		case message, ok := <-c.Send:
			if !ok {
				c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			if err := c.Conn.WriteJSON(message); err != nil {
				log.Printf("WebSocket write error: %v", err)
				return
			}
		}
	}
}

func handleWebSocket(hub *Hub, w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}

	userID := r.URL.Query().Get("userId")
	roomID := r.URL.Query().Get("roomId")

	if userID == "" || roomID == "" {
		conn.Close()
		return
	}

	client := &Client{
		ID:     userID,
		RoomID: roomID,
		Conn:   conn,
		Send:   make(chan Message, 256),
	}

	hub.Register <- client
}

func handleCreateRoom(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	type response struct {
		RoomID    string `json:"roomId"`
		ShareLink string `json:"shareLink"`
	}

	// Generate a simple room ID (in production, use proper UUID)
	roomID := generateRoomID()
	shareLink := fmt.Sprintf("http://localhost:5173/join/%s", roomID)

	json.NewEncoder(w).Encode(response{
		RoomID:    roomID,
		ShareLink: shareLink,
	})
}

func handleJoinRoom(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	vars := mux.Vars(r)
	roomID := vars["roomId"]

	log.Printf("Join room request for room: %s", roomID)

	if roomID == "" {
		http.Error(w, "Room ID is required", http.StatusBadRequest)
		return
	}

	// Check if room exists with timeout
	done := make(chan bool, 1)
	var exists bool

	go func() {
		globalHub.mutex.RLock()
		_, exists = globalHub.Rooms[roomID]
		globalHub.mutex.RUnlock()
		done <- true
	}()

	select {
	case <-done:
		log.Printf("Room %s exists: %v", roomID, exists)
	case <-time.After(5 * time.Second):
		log.Printf("Timeout checking room %s", roomID)
		http.Error(w, "Server timeout", http.StatusInternalServerError)
		return
	}

	if !exists {
		http.Error(w, "Room not found", http.StatusNotFound)
		return
	}

	response := map[string]interface{}{
		"roomId": roomID,
		"status": "room_exists",
	}

	log.Printf("Sending response: %+v", response)
	json.NewEncoder(w).Encode(response)
}

func handleGetRoomParticipants(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	vars := mux.Vars(r)
	roomID := vars["roomId"]

	if roomID == "" {
		http.Error(w, "Room ID is required", http.StatusBadRequest)
		return
	}

	// Get room participants
	hub := getHub() // We'll need to make hub accessible
	if hub == nil {
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}

	hub.mutex.RLock()
	room, exists := hub.Rooms[roomID]
	hub.mutex.RUnlock()

	if !exists {
		http.Error(w, "Room not found", http.StatusNotFound)
		return
	}

	room.mutex.RLock()
	participants := make([]map[string]interface{}, 0, len(room.Clients))
	for _, client := range room.Clients {
		participants = append(participants, map[string]interface{}{
			"id":   client.ID,
			"name": client.ID, // In a real app, you'd store user names
		})
	}
	room.mutex.RUnlock()

	json.NewEncoder(w).Encode(map[string]interface{}{
		"roomId":       roomID,
		"participants": participants,
		"count":        len(participants),
	})
}

func generateRoomID() string {
	// Simple room ID generation (use proper UUID in production)
	const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
	result := make([]byte, 8)

	// Seed random number generator
	rand.Seed(time.Now().UnixNano())

	for i := range result {
		result[i] = chars[rand.Intn(len(chars))]
	}
	return string(result)
}

func main() {
	globalHub = newHub()
	go globalHub.run()

	r := mux.NewRouter()

	// Add logging middleware
	r.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			log.Printf("Request: %s %s", r.Method, r.URL.Path)
			next.ServeHTTP(w, r)
		})
	})

	// API routes
	r.HandleFunc("/api/room/create", handleCreateRoom).Methods("POST")
	r.HandleFunc("/api/room/{roomId}/join", handleJoinRoom).Methods("GET")
	r.HandleFunc("/api/room/{roomId}/participants", handleGetRoomParticipants).Methods("GET")
	r.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		handleWebSocket(globalHub, w, r)
	})

	// CORS middleware - Allow all origins for development
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"*"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"*"},
		AllowCredentials: false, // Set to false when using "*" for origins
		Debug:            true,  // Enable CORS debug logging
	})

	handler := c.Handler(r)

	log.Println("Video conference server starting on :8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}
