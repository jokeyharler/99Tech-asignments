# Scoreboard API Service Specification

## Overview

This document specifies the requirements and design for a real-time scoreboard API service that manages user scores with live updates and security measures to prevent unauthorized score manipulation.

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Architecture Overview](#architecture-overview)
3. [API Specifications](#api-specifications)
4. [Security Requirements](#security-requirements)
5. [Real-time Updates](#real-time-updates)
6. [Database Schema](#database-schema)
7. [Implementation Guidelines](#implementation-guidelines)
8. [Performance Requirements](#performance-requirements)
9. [Monitoring & Logging](#monitoring--logging)
10. [Sequence Diagrams](#sequence-diagrams)
11. [Quick Start Guide](#quick-start-guide)

## System Requirements

### Functional Requirements

1. **Score Management**
   - Track individual user scores
   - Maintain top 10 leaderboard
   - Support score increments from various actions
   - Real-time scoreboard updates

2. **User Actions**
   - Process score update requests
   - Validate action completion
   - Prevent unauthorized score manipulation
   - Support multiple action types

3. **Live Updates**
   - Push scoreboard changes to connected clients
   - Maintain WebSocket connections
   - Handle connection failures gracefully

### Non-Functional Requirements

- **Performance**: Handle 1000+ concurrent users
- **Latency**: < 100ms response time for score updates
- **Availability**: 99.9% uptime
- **Security**: Prevent score manipulation attacks
- **Scalability**: Horizontal scaling capability

## Architecture Overview

### System Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Client    │    │   Mobile App    │    │   Game Client   │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          │              HTTPS/WSS                      │
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │     Load Balancer         │
                    │    (Rate Limiting)        │
                    └─────────────┬─────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │     API Gateway          │
                    │   (Authentication)        │
                    └─────────────┬─────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │   Scoreboard Service      │
                    │  (Express.js + Socket.io) │
                    └─────────────┬─────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      Database             │
                    │   (Redis + PostgreSQL)    │
                    └───────────────────────────┘
```

### Technology Stack

- **Backend**: Node.js with Express.js
- **Real-time**: Socket.io for WebSocket connections
- **Database**: PostgreSQL for persistent storage
- **Cache**: Redis for leaderboard caching
- **Authentication**: JWT tokens
- **Rate Limiting**: Redis-based rate limiting
- **Monitoring**: Prometheus + Grafana

## API Specifications

### Base URL
```
https://api.scoreboard.com/v1
```

### Authentication
All endpoints require JWT authentication via `Authorization: Bearer <token>` header.

### Endpoints

#### 1. Update Score
**POST** `/scores/update`

Updates a user's score after completing an action.

**Request Body:**
```json
{
  "userId": "string",
  "actionId": "string",
  "actionType": "string",
  "scoreIncrement": "number",
  "timestamp": "number",
  "signature": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "newScore": "number",
    "rank": "number",
    "leaderboardUpdated": "boolean"
  },
  "message": "Score updated successfully"
}
```

#### 2. Get Leaderboard
**GET** `/scores/leaderboard`

Retrieves the current top 10 leaderboard.

**Query Parameters:**
- `limit` (optional): Number of top scores (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "userId": "string",
        "username": "string",
        "score": "number",
        "lastUpdated": "string"
      }
    ],
    "totalPlayers": "number",
    "lastUpdated": "string"
  }
}
```

#### 3. Get User Score
**GET** `/scores/user/:userId`

Retrieves a specific user's score and rank.

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "username": "string",
    "score": "number",
    "rank": "number",
    "lastUpdated": "string"
  }
}
```

#### 4. Get Score History
**GET** `/scores/history/:userId`

Retrieves a user's score history.

**Query Parameters:**
- `limit` (optional): Number of records (default: 50, max: 200)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "history": [
      {
        "actionId": "string",
        "actionType": "string",
        "scoreIncrement": "number",
        "timestamp": "string"
      }
    ],
    "pagination": {
      "limit": "number",
      "offset": "number",
      "total": "number"
    }
  }
}
```

### WebSocket Events

#### Client → Server Events

**`join_leaderboard`**
```json
{
  "userId": "string",
  "token": "string"
}
```

**`leave_leaderboard`**
```json
{
  "userId": "string"
}
```

#### Server → Client Events

**`leaderboard_updated`**
```json
{
  "leaderboard": [...],
  "changes": [
    {
      "userId": "string",
      "oldRank": "number",
      "newRank": "number",
      "scoreChange": "number"
    }
  ],
  "timestamp": "string"
}
```

**`user_score_updated`**
```json
{
  "userId": "string",
  "newScore": "number",
  "newRank": "number",
  "scoreIncrement": "number"
}
```

## Security Requirements

### 1. Authentication & Authorization

- **JWT Tokens**: All API requests must include valid JWT tokens
- **Token Expiration**: Tokens expire after 24 hours
- **Refresh Tokens**: Implement token refresh mechanism
- **User Validation**: Verify user exists and is active

### 2. Action Validation

- **Action Signatures**: Each action must include a cryptographic signature
- **Timestamp Validation**: Reject requests older than 5 minutes
- **Action Uniqueness**: Prevent duplicate action processing
- **Rate Limiting**: Max 10 score updates per minute per user

### 3. Score Integrity

- **Server-Side Validation**: All score calculations performed server-side
- **Action Verification**: Verify action completion before score update
- **Audit Trail**: Log all score changes with timestamps
- **Anomaly Detection**: Flag suspicious score patterns

### 4. Input Validation

- **Schema Validation**: Validate all input data against schemas
- **Sanitization**: Sanitize all user inputs
- **Type Checking**: Enforce strict data types
- **Range Validation**: Validate score increments (1-1000 points)

### 5. Rate Limiting

- **Per-User Limits**: 10 requests/minute for score updates
- **Per-IP Limits**: 100 requests/minute per IP
- **Burst Protection**: Allow 3 requests in 10 seconds
- **Progressive Delays**: Increase delays for repeated violations

## Real-time Updates

### WebSocket Implementation

1. **Connection Management**
   - Maintain persistent connections for active users
   - Handle connection drops and reconnections
   - Implement heartbeat mechanism

2. **Event Broadcasting**
   - Broadcast leaderboard updates to all connected clients
   - Send personal score updates to specific users
   - Implement efficient message queuing

3. **Scaling Considerations**
   - Use Redis Pub/Sub for multi-instance communication
   - Implement sticky sessions for WebSocket connections
   - Consider using Socket.io with Redis adapter

### Update Triggers

- Score changes that affect top 10
- User rank changes
- New users entering top 10
- Periodic leaderboard refreshes (every 5 minutes)

## Database Schema

### PostgreSQL Tables

#### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);
```

#### Scores Table
```sql
CREATE TABLE scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    score BIGINT DEFAULT 0,
    rank INTEGER,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);
```

#### Score History Table
```sql
CREATE TABLE score_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_id VARCHAR(255) UNIQUE NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    score_increment INTEGER NOT NULL,
    previous_score BIGINT NOT NULL,
    new_score BIGINT NOT NULL,
    signature VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Actions Table
```sql
CREATE TABLE actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL,
    score_increment INTEGER NOT NULL,
    signature VARCHAR(500) NOT NULL,
    is_processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);
```

### Redis Keys

- `leaderboard:top10` - Cached top 10 scores
- `user:score:{userId}` - User's current score
- `user:rank:{userId}` - User's current rank
- `rate_limit:{userId}` - Rate limiting data
- `action:{actionId}` - Action processing status

## Implementation Guidelines

### 1. Project Structure
```
src/
├── controllers/
│   ├── scoreController.ts
│   └── leaderboardController.ts
├── services/
│   ├── scoreService.ts
│   ├── leaderboardService.ts
│   ├── authService.ts
│   └── validationService.ts
├── middleware/
│   ├── auth.ts
│   ├── rateLimiter.ts
│   └── validation.ts
├── models/
│   ├── User.ts
│   ├── Score.ts
│   └── Action.ts
├── utils/
│   ├── signature.ts
│   ├── redis.ts
│   └── websocket.ts
├── routes/
│   └── scoreRoutes.ts
└── server.ts
```

### 2. Key Implementation Details

#### Score Update Flow
1. Validate JWT token and user permissions
2. Verify action signature and uniqueness
3. Check rate limiting
4. Calculate new score
5. Update database transactionally
6. Update Redis cache
7. Recalculate leaderboard if needed
8. Broadcast updates via WebSocket

#### Leaderboard Calculation
1. Use Redis sorted sets for efficient ranking
2. Maintain top 100 scores in cache
3. Update PostgreSQL for persistence
4. Trigger WebSocket broadcasts for top 10 changes

#### Error Handling
- Implement comprehensive error logging
- Return appropriate HTTP status codes
- Provide meaningful error messages
- Handle database connection failures gracefully

### 3. Code Implementation Examples

#### Score Update Controller
```typescript
// controllers/scoreController.ts
import { Request, Response } from 'express';
import { ScoreService } from '../services/scoreService';
import { ValidationService } from '../services/validationService';
import { RateLimiter } from '../middleware/rateLimiter';

export class ScoreController {
  private scoreService: ScoreService;
  private validationService: ValidationService;
  private rateLimiter: RateLimiter;

  constructor() {
    this.scoreService = new ScoreService();
    this.validationService = new ValidationService();
    this.rateLimiter = new RateLimiter();
  }

  async updateScore(req: Request, res: Response): Promise<void> {
    try {
      const { userId, actionId, actionType, scoreIncrement, timestamp, signature } = req.body;

      // 1. Rate limiting check
      const rateLimitOk = await this.rateLimiter.checkLimit(userId);
      if (!rateLimitOk) {
        res.status(429).json({
          success: false,
          error: 'Rate limit exceeded'
        });
        return;
      }

      // 2. Validate action signature
      const isValidAction = await this.validationService.validateAction({
        userId,
        actionId,
        actionType,
        scoreIncrement,
        timestamp,
        signature
      });

      if (!isValidAction) {
        res.status(400).json({
          success: false,
          error: 'Invalid action signature'
        });
        return;
      }

      // 3. Update score
      const result = await this.scoreService.updateScore({
        userId,
        actionId,
        scoreIncrement
      });

      // 4. Broadcast real-time update
      await this.scoreService.broadcastUpdate(result);

      res.json({
        success: true,
        data: result,
        message: 'Score updated successfully'
      });

    } catch (error) {
      console.error('Score update error:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}
```

#### Action Validation Service
```typescript
// services/validationService.ts
import crypto from 'crypto';
import { ActionData } from '../types';

export class ValidationService {
  private readonly SIGNATURE_SECRET = process.env.ACTION_SIGNATURE_SECRET!;
  private readonly ACTION_TIMEOUT = 5 * 60 * 1000; // 5 minutes

  async validateAction(actionData: ActionData): Promise<boolean> {
    try {
      // 1. Check timestamp (prevent replay attacks)
      const now = Date.now();
      const actionTime = actionData.timestamp;
      
      if (now - actionTime > this.ACTION_TIMEOUT) {
        console.log('Action expired:', actionData.actionId);
        return false;
      }

      // 2. Verify signature
      const expectedSignature = this.generateSignature(actionData);
      if (actionData.signature !== expectedSignature) {
        console.log('Invalid signature for action:', actionData.actionId);
        return false;
      }

      // 3. Check action uniqueness
      const isUnique = await this.checkActionUniqueness(actionData.actionId);
      if (!isUnique) {
        console.log('Duplicate action:', actionData.actionId);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Action validation error:', error);
      return false;
    }
  }

  private generateSignature(actionData: ActionData): string {
    const data = `${actionData.userId}:${actionData.actionId}:${actionData.actionType}:${actionData.scoreIncrement}:${actionData.timestamp}`;
    return crypto
      .createHmac('sha256', this.SIGNATURE_SECRET)
      .update(data)
      .digest('hex');
  }

  private async checkActionUniqueness(actionId: string): Promise<boolean> {
    // Implementation to check Redis for action uniqueness
    // Return true if action is unique, false if already processed
  }
}
```

### 4. Environment Configuration

#### Required Environment Variables
```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/scoreboard
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
ACTION_SIGNATURE_SECRET=your-action-signature-secret

# Server
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=10

# WebSocket
WEBSOCKET_HEARTBEAT_INTERVAL=30000
WEBSOCKET_CONNECTION_TIMEOUT=60000
```

## Performance Requirements

### Response Times
- Score updates: < 100ms
- Leaderboard retrieval: < 50ms
- WebSocket message delivery: < 200ms

### Throughput
- 1000+ concurrent WebSocket connections
- 10,000+ score updates per minute
- 100,000+ API requests per hour

### Scalability
- Horizontal scaling with load balancers
- Database read replicas for leaderboard queries
- Redis clustering for cache distribution
- CDN for static assets

## Monitoring & Logging

### Metrics to Track
- API response times
- WebSocket connection count
- Score update frequency
- Error rates by endpoint
- Database query performance
- Redis cache hit rates

### Logging Requirements
- All API requests and responses
- Score update transactions
- Authentication failures
- Rate limiting violations
- WebSocket connection events
- Database errors

### Alerting
- High error rates (> 5%)
- Slow response times (> 500ms)
- Database connection failures
- Redis cache failures
- Unusual score patterns

## Quick Start Guide

### Phase 1: Core Infrastructure (Week 1-2)
- [ ] Set up Node.js/Express.js project with TypeScript
- [ ] Configure PostgreSQL database with schema
- [ ] Set up Redis for caching and rate limiting
- [ ] Implement JWT authentication middleware
- [ ] Create basic API endpoints structure

### Phase 2: Score Management (Week 3-4)
- [ ] Implement score update logic with validation
- [ ] Create leaderboard calculation service
- [ ] Add database transaction handling
- [ ] Implement action signature verification
- [ ] Add comprehensive error handling

### Phase 3: Real-time Features (Week 5-6)
- [ ] Integrate Socket.io for WebSocket connections
- [ ] Implement real-time leaderboard updates
- [ ] Add connection management and heartbeat
- [ ] Create WebSocket event handlers
- [ ] Test real-time functionality

### Phase 4: Security & Performance (Week 7-8)
- [ ] Implement rate limiting with Redis
- [ ] Add input validation and sanitization
- [ ] Create monitoring and logging system
- [ ] Performance testing and optimization
- [ ] Security audit and penetration testing

### Testing Strategy
- **Unit Tests**: Test individual service methods
- **Integration Tests**: Test API endpoints end-to-end
- **Load Tests**: Simulate high concurrent users
- **Security Tests**: Test authentication and validation

### Deployment Checklist
- [ ] All tests passing
- [ ] Security audit completed
- [ ] Performance benchmarks met
- [ ] Database migrations ready
- [ ] Environment variables configured
- [ ] Deploy to staging environment
- [ ] Run smoke tests
- [ ] Deploy to production
- [ ] Monitor system health

## Conclusion

This specification provides a comprehensive foundation for implementing a secure, scalable, and real-time scoreboard API service. The system is designed to handle high traffic loads while maintaining data integrity and providing an excellent user experience through live updates.

The implementation should prioritize security measures to prevent score manipulation while ensuring optimal performance for legitimate users. Regular monitoring and continuous improvement based on usage patterns will be essential for long-term success.

## Sequence Diagrams

Chi tiết về luồng thực thi của hệ thống được mô tả trong các sequence diagram riêng biệt:

### 📁 Thư mục Diagrams
```
src/problem6/diagrams/
├── 01-system-architecture.seq      # Kiến trúc tổng thể
├── 02-score-update-flow.seq        # Luồng cập nhật điểm
├── 03-realtime-update-flow.seq     # Luồng cập nhật real-time
├── 04-security-validation.seq      # Luồng xác thực bảo mật
├── 05-database-transaction.seq     # Luồng giao dịch database
├── 06-websocket-connection.seq     # Quản lý kết nối WebSocket
├── 07-error-handling.seq           # Xử lý lỗi
├── 08-cache-strategy.seq           # Chiến lược cache
├── 09-monitoring-alerting.seq      # Giám sát và cảnh báo
├── 10-performance-optimization.seq # Tối ưu hiệu suất
└── README.md                       # Hướng dẫn sử dụng diagrams
```

### 🔧 Cách sử dụng Diagrams

1. **Xem trực tiếp**: Sử dụng Mermaid Live Editor (https://mermaid.live/)
2. **VS Code**: Cài đặt extension Mermaid Preview
3. **GitHub**: Tự động render trong GitHub
4. **Tích hợp**: Copy nội dung vào documentation

### 📋 Danh sách Diagrams

| File | Mô tả | Mục đích |
|------|-------|----------|
| `01-system-architecture.seq` | Kiến trúc tổng thể | Hiểu luồng dữ liệu từ client đến database |
| `02-score-update-flow.seq` | Luồng cập nhật điểm | Hiểu quy trình xử lý yêu cầu cập nhật |
| `03-realtime-update-flow.seq` | Luồng real-time | Hiểu cách gửi cập nhật real-time |
| `04-security-validation.seq` | Xác thực bảo mật | Hiểu các lớp bảo mật |
| `05-database-transaction.seq` | Giao dịch database | Hiểu cách xử lý giao dịch |
| `06-websocket-connection.seq` | Quản lý WebSocket | Hiểu cách quản lý kết nối |
| `07-error-handling.seq` | Xử lý lỗi | Hiểu cách xử lý exception |
| `08-cache-strategy.seq` | Chiến lược cache | Hiểu cách sử dụng cache |
| `09-monitoring-alerting.seq` | Giám sát cảnh báo | Hiểu cách giám sát hệ thống |
| `10-performance-optimization.seq` | Tối ưu hiệu suất | Hiểu cách tối ưu và scale |

### 💡 Lưu ý quan trọng

- Mỗi diagram có thể đọc độc lập
- Các diagram có liên kết với nhau qua các thành phần chung
- Khi có thay đổi hệ thống, cần cập nhật diagram tương ứng
- Sử dụng diagrams để trao đổi với team development

## Conclusion

This specification provides a comprehensive foundation for implementing a secure, scalable, and real-time scoreboard API service. The system is designed to handle high traffic loads while maintaining data integrity and providing an excellent user experience through live updates.

The implementation should prioritize security measures to prevent score manipulation while ensuring optimal performance for legitimate users. Regular monitoring and continuous improvement based on usage patterns will be essential for long-term success.

---

**Document Version**: 1.0  
**Last Updated**: 2024-01-01  
**Author**: Backend Engineering Team  
**Review Status**: Ready for Implementation
