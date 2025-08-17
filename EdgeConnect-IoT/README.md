# EdgeConnect IoT Platform

A mission-critical IoT platform designed for unreliable network environments, serving three main verticals: Medical Logistics, Precision Agriculture, and Critical Infrastructure.

## 🚀 Features

### Core Platform Capabilities
- **Device Management**: Comprehensive device provisioning, monitoring, and lifecycle management
- **Real-time Communication**: WebSocket and MQTT support for instant updates
- **Multi-tenant Architecture**: Secure isolation between different organizations
- **Edge Computing**: Offline-first design with local caching and mesh networking
- **Regulatory Compliance**: Built-in FDA, EPA, and WHO reporting capabilities

### Vertical-Specific Features

#### 🏥 Medical Logistics
- Temperature monitoring with configurable thresholds
- Chain of custody tracking
- Emergency prioritization
- Regulatory compliance (FDA/WHO)

#### 🌾 Precision Agriculture
- Equipment predictive maintenance
- Environmental sensor monitoring
- Yield optimization algorithms
- Soil condition analysis

#### ⚡ Critical Infrastructure
- Asset monitoring and predictive failures
- Safety protocol enforcement
- Regulatory reporting (EPA)
- Real-time alerting

## 🏗️ Architecture

### Technology Stack
- **Backend**: Node.js + TypeScript + Express + Socket.io
- **Database**: PostgreSQL (structured data) + InfluxDB (time-series) + Redis (cache)
- **Real-time**: Socket.io for dashboard updates, MQTT for device communication
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS + Recharts
- **Security**: JWT authentication, device certificates, encrypted communications

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   IoT Devices   │    │  Edge Gateway   │    │  Cloud Platform │
│                 │    │                 │    │                 │
│ • Medical      │◄──►│ • Local Cache   │◄──►│ • Device Mgmt   │
│ • Agriculture  │    │ • Mesh Network  │    │ • Telemetry     │
│ • Infrastructure│    │ • Offline Mode  │    │ • Analytics     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- Node.js 18+ 
- npm 8+
- Docker and Docker Compose
- PostgreSQL 15+
- InfluxDB 2.7+
- Redis 7+

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd EdgeConnect-IoT
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
# Copy environment template
cp env.example .env

# Edit .env with your configuration
nano .env
```

### 4. Start Infrastructure Services
```bash
# Start PostgreSQL, InfluxDB, Redis, and MQTT broker
npm run docker:up
```

### 5. Database Setup
```bash
# Run database migrations
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### 6. Start the Platform
```bash
# Development mode (backend + dashboard)
npm run dev

# Backend only
npm run dev:backend

# Production build
npm run build
npm start
```

## 🔧 Configuration

### Environment Variables

#### Server Configuration
```env
NODE_ENV=development
PORT=3001
HOST=localhost
API_VERSION=v1
```

#### Database Configuration
```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=edgeconnect_iot
POSTGRES_USER=edgeconnect
POSTGRES_PASSWORD=secure_password_123
```

#### Security Configuration
```env
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Vertical-Specific Configuration

#### Medical Logistics
```env
MEDICAL_TEMP_THRESHOLD_MIN=2
MEDICAL_TEMP_THRESHOLD_MAX=8
MEDICAL_ALERT_COOLDOWN=300
```

#### Precision Agriculture
```env
AGRI_SOIL_MOISTURE_THRESHOLD=0.3
AGRI_EQUIPMENT_MAINTENANCE_INTERVAL=86400
```

#### Critical Infrastructure
```env
INFRASTRUCTURE_SAFETY_THRESHOLD=0.8
INFRASTRUCTURE_ALERT_PRIORITY=high
```

## 📚 API Documentation

### Base URL
```
http://localhost:3001/api/v1
```

### Device Management

#### Create Device
```http
POST /api/v1/devices
Content-Type: application/json

{
  "name": "Medical Refrigerator Sensor",
  "type": "medical_sensor",
  "vertical": "medical_logistics",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "altitude": 10
  },
  "metadata": {
    "manufacturer": "MedicalTech Inc",
    "model": "MT-1000",
    "serialNumber": "SN123456789",
    "installationDate": "2024-01-01T00:00:00.000Z",
    "maintenanceSchedule": {
      "maintenanceInterval": 86400,
      "maintenanceType": "preventive"
    }
  },
  "capabilities": [
    {
      "name": "temperature_monitoring",
      "version": "1.0",
      "parameters": { "unit": "celsius" },
      "isEnabled": true
    }
  ],
  "firmwareVersion": "1.0.0",
  "hardwareVersion": "1.0.0",
  "tenantId": "tenant-uuid-here"
}
```

#### Get Devices
```http
GET /api/v1/devices?type=medical_sensor&vertical=medical_logistics&page=1&limit=20
```

#### Update Device
```http
PUT /api/v1/devices/{deviceId}
Content-Type: application/json

{
  "status": "online",
  "location": {
    "latitude": 40.7130,
    "longitude": -74.0062
  }
}
```

### Real-time Communication

#### WebSocket Events

**Device Registration**
```javascript
socket.emit('device:register', {
  deviceId: 'device-uuid',
  capabilities: ['temperature_monitoring'],
  metadata: { firmwareVersion: '1.0.0' }
});
```

**Telemetry Data**
```javascript
socket.emit('device:telemetry', {
  deviceId: 'device-uuid',
  dataType: 'temperature',
  value: 4.2,
  unit: 'celsius',
  timestamp: new Date()
});
```

**Status Updates**
```javascript
socket.emit('device:status', {
  deviceId: 'device-uuid',
  status: 'online',
  metadata: { batteryLevel: 85 }
});
```

## 🧪 Testing

### Run Tests
```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Coverage
- Unit tests for all services
- Integration tests for API endpoints
- Error handling and edge cases
- Performance testing
- Security testing

## 📊 Monitoring and Logging

### Log Levels
- **ERROR**: System errors and failures
- **WARN**: Warning conditions
- **INFO**: General information
- **DEBUG**: Detailed debugging information
- **TRACE**: Very detailed tracing

### Log Files
- `logs/edgeconnect-{DATE}.log` - General application logs
- `logs/error-{DATE}.log` - Error logs only
- `logs/exceptions-{DATE}.log` - Uncaught exceptions
- `logs/rejections-{DATE}.log` - Unhandled promise rejections

### Health Check
```http
GET /health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "version": "1.0.0"
}
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Protection against abuse
- **Input Validation**: Joi schema validation for all inputs
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet Security**: HTTP security headers
- **Device Certificates**: X.509 certificate authentication for devices

## 🚀 Deployment

### Docker Deployment
```bash
# Build production image
docker build -t edgeconnect-iot .

# Run container
docker run -p 3001:3001 --env-file .env edgeconnect-iot
```

### Production Considerations
- Use environment-specific configuration files
- Enable HTTPS with proper SSL certificates
- Configure reverse proxy (nginx/Apache)
- Set up monitoring and alerting
- Implement backup strategies
- Use production-grade databases

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards
- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Comprehensive JSDoc comments
- 80%+ test coverage
- Error handling for all scenarios

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- [API Reference](docs/api.md)
- [Architecture Guide](docs/architecture.md)
- [Deployment Guide](docs/deployment.md)
- [Troubleshooting](docs/troubleshooting.md)

### Community
- [GitHub Issues](https://github.com/your-org/edgeconnect-iot/issues)
- [Discussions](https://github.com/your-org/edgeconnect-iot/discussions)
- [Wiki](https://github.com/your-org/edgeconnect-iot/wiki)

### Contact
- Email: support@edgeconnect-iot.com
- Slack: [EdgeConnect IoT Community](https://edgeconnect-iot.slack.com)

## 🔮 Roadmap

### Phase 1: Core Platform (Current)
- ✅ Device management
- ✅ Basic telemetry ingestion
- ✅ Real-time communication
- ✅ Multi-tenant architecture

### Phase 2: Advanced Features
- [ ] Machine learning for predictive analytics
- [ ] Advanced edge computing capabilities
- [ ] Mobile applications
- [ ] Third-party integrations

### Phase 3: Enterprise Features
- [ ] Advanced analytics dashboard
- [ ] Custom reporting engine
- [ ] Advanced security features
- [ ] Performance optimization

---

**EdgeConnect IoT** - Empowering the future of connected devices in mission-critical environments.
