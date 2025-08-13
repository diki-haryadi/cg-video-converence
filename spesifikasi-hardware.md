Berdasarkan aplikasi video conference yang telah dibuat, berikut adalah spesifikasi hardware yang diperlukan untuk menangani 6-10 peserta per room:

## **Spesifikasi Hardware yang Diperlukan**

### **Server Backend (Go WebSocket Signaling)**

#### **Minimum Requirements:**
- **CPU**: 2 core, 2.0 GHz
- **RAM**: 2 GB
- **Storage**: 10 GB SSD
- **Network**: 10 Mbps upload/download
- **OS**: Linux/Windows/macOS

#### **Recommended untuk 6-10 peserta:**
- **CPU**: 4 core, 2.5+ GHz
- **RAM**: 4-8 GB
- **Storage**: 20 GB SSD
- **Network**: 50+ Mbps upload/download
- **OS**: Linux (Ubuntu 20.04+)

### **Client/User Hardware**

#### **Minimum untuk setiap peserta:**
- **CPU**: Dual-core 1.5 GHz
- **RAM**: 4 GB
- **Storage**: 1 GB free space
- **Network**: 5 Mbps upload, 10 Mbps download
- **Webcam**: 720p (HD)
- **Browser**: Chrome 60+, Firefox 55+, Safari 11+

#### **Recommended untuk kualitas optimal:**
- **CPU**: Quad-core 2.0+ GHz
- **RAM**: 8 GB
- **Storage**: 5 GB free space
- **Network**: 10+ Mbps upload, 20+ Mbps download
- **Webcam**: 1080p (Full HD)
- **Browser**: Latest Chrome/Firefox

### **Bandwidth Requirements per Room**

#### **Per Peserta:**
- **Video 720p**: ~1.5 Mbps upload, ~1.5 Mbps download
- **Audio**: ~64 Kbps upload, ~64 Kbps download
- **Signaling**: ~10 Kbps

#### **Total per Room (6-10 peserta):**
- **6 peserta**: ~9 Mbps upload, ~9 Mbps download
- **8 peserta**: ~12 Mbps upload, ~12 Mbps download  
- **10 peserta**: ~15 Mbps upload, ~15 Mbps download

### **Server Scaling Considerations**

#### **Untuk Multiple Rooms:**
```
1 Server bisa handle:
- 10 rooms × 6 peserta = 60 concurrent users
- 5 rooms × 10 peserta = 50 concurrent users
```

#### **Resource Usage per Room:**
- **CPU**: ~5-10% per room
- **RAM**: ~50-100 MB per room
- **Network**: ~1-2 Mbps per room
- **WebSocket connections**: 1 per peserta

### **Infrastructure Recommendations**

#### **Development/Testing:**
- **Local machine**: MacBook Pro M1/M2 atau equivalent
- **Cloud**: AWS t3.medium, Google Cloud e2-medium

#### **Production untuk 6-10 peserta:**
- **Cloud**: AWS t3.large, Google Cloud e2-standard-2
- **VPS**: 4 vCPU, 8 GB RAM, 50 GB SSD
- **Network**: Dedicated bandwidth 100+ Mbps

### **Performance Optimizations**

#### **Server-side:**
```go
// Contoh optimisasi di backend
const MAX_PARTICIPANTS_PER_ROOM = 10
const MAX_ROOMS_PER_SERVER = 50
const MAX_CONCURRENT_USERS = 500
```

#### **Client-side:**
- Adaptive bitrate berdasarkan bandwidth
- Video quality scaling
- Audio-only mode untuk bandwidth rendah

### **Monitoring & Alerts**

#### **Metrics yang perlu dimonitor:**
- CPU usage per room
- Memory usage
- Network bandwidth
- WebSocket connection count
- Room creation/join success rate

### **Cost Estimation (Cloud)**

#### **AWS Example:**
- **t3.large**: ~$30-50/month
- **Data transfer**: ~$10-20/month
- **Total**: ~$40-70/month untuk 10 rooms × 10 peserta

### **Kesimpulan**

Untuk room 6-10 peserta, **minimum requirement**:
- **Server**: 4 vCPU, 8 GB RAM, 50 Mbps network
- **Client**: Dual-core, 4 GB RAM, 10 Mbps network
- **Total bandwidth per room**: 15-20 Mbps

**Recommended untuk performa optimal**:
- **Server**: 8 vCPU, 16 GB RAM, 100+ Mbps network  
- **Client**: Quad-core, 8 GB RAM, 20+ Mbps network
- **Total bandwidth per room**: 25-30 Mbps

Aplikasi ini menggunakan WebRTC peer-to-peer, jadi server hanya menangani signaling, bukan video streaming, sehingga lebih efisien dibanding solusi centralized streaming.