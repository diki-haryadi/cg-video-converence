package main

import (
	"encoding/json"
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

	// Notify other clients in the room
	h.notifyRoomClients(client.RoomID, Message{
		Type:   MessageTypeUserJoined,
		UserID: client.ID,
	}, client.ID)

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
		RoomID string `json:"roomId"`
	}

	// Generate a simple room ID (in production, use proper UUID)
	roomID := generateRoomID()

	json.NewEncoder(w).Encode(response{RoomID: roomID})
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
	hub := newHub()
	go hub.run()

	r := mux.NewRouter()

	// API routes
	r.HandleFunc("/api/room/create", handleCreateRoom).Methods("POST")
	r.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		handleWebSocket(hub, w, r)
	})

	// CORS middleware
	c := cors.New(cors.Options{
		AllowedOrigins: []string{"http://localhost:3000", "http://localhost:5173"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"*"},
	})

	handler := c.Handler(r)

	log.Println("Video conference server starting on :8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}
