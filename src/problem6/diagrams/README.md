# Scoreboard API Service - Sequence Diagrams

Thư mục này chứa các sequence diagram (.seq) mô tả chi tiết luồng thực thi của hệ thống Scoreboard API Service.

## Danh sách Diagrams

### 1. System Architecture (`01-system-architecture.seq`)
- **Mô tả**: Kiến trúc tổng thể của hệ thống
- **Thành phần**: Web Client, Mobile App, Game Client, Load Balancer, API Gateway, Database
- **Mục đích**: Hiểu rõ luồng dữ liệu từ client đến database

### 2. Score Update Flow (`02-score-update-flow.seq`)
- **Mô tả**: Luồng cập nhật điểm số chi tiết
- **Thành phần**: Client, API, Authentication, Database, Cache, WebSocket
- **Mục đích**: Hiểu rõ quy trình xử lý yêu cầu cập nhật điểm

### 3. Real-time Update Flow (`03-realtime-update-flow.seq`)
- **Mô tả**: Luồng cập nhật real-time
- **Thành phần**: User, Client, API, WebSocket Manager
- **Mục đích**: Hiểu rõ cách hệ thống gửi cập nhật real-time

### 4. Security Validation (`04-security-validation.seq`)
- **Mô tả**: Luồng xác thực và bảo mật
- **Thành phần**: Request, Authentication, Validator, Rate Limiter
- **Mục đích**: Hiểu rõ các lớp bảo mật và xác thực

### 5. Database Transaction (`05-database-transaction.seq`)
- **Mô tả**: Luồng giao dịch cơ sở dữ liệu
- **Thành phần**: API, Database, Cache, WebSocket
- **Mục đích**: Hiểu rõ cách xử lý giao dịch database

### 6. WebSocket Connection (`06-websocket-connection.seq`)
- **Mô tả**: Quản lý kết nối WebSocket
- **Thành phần**: Client, WebSocket Manager, Authentication
- **Mục đích**: Hiểu rõ cách quản lý kết nối real-time

### 7. Error Handling (`07-error-handling.seq`)
- **Mô tả**: Xử lý lỗi và exception
- **Thành phần**: Request, Validator, Authentication, Database
- **Mục đích**: Hiểu rõ cách xử lý các tình huống lỗi

### 8. Cache Strategy (`08-cache-strategy.seq`)
- **Mô tả**: Chiến lược cache và tối ưu hiệu suất
- **Thành phần**: Client, API, Cache, Database
- **Mục đích**: Hiểu rõ cách sử dụng cache hiệu quả

### 9. Monitoring & Alerting (`09-monitoring-alerting.seq`)
- **Mô tả**: Giám sát và cảnh báo hệ thống
- **Thành phần**: System, Metrics, Prometheus, Alert Manager
- **Mục đích**: Hiểu rõ cách giám sát và cảnh báo

### 10. Performance Optimization (`10-performance-optimization.seq`)
- **Mô tả**: Tối ưu hiệu suất và auto-scaling
- **Thành phần**: Load Monitor, Auto Scaler, Load Balancer
- **Mục đích**: Hiểu rõ cách tối ưu hiệu suất hệ thống

## Cách sử dụng

### Xem diagram trực tiếp
Các file .seq có thể được xem bằng:
- **Mermaid Live Editor**: https://mermaid.live/
- **VS Code Extension**: Mermaid Preview
- **GitHub**: Tự động render trong GitHub

### Tích hợp vào documentation
```markdown
```mermaid
sequenceDiagram
    # Copy nội dung từ file .seq vào đây
```
```

### Sử dụng trong code
```javascript
// Có thể import và sử dụng trong code documentation
import diagram from './01-system-architecture.seq';
```

## Cấu trúc file

Mỗi file .seq có cấu trúc:
```
title: [Tên diagram]

participant [Tên] as "[Mô tả]"
participant [Tên] as "[Mô tả]"

[Thành phần]->>[Thành phần]: [Mô tả hành động]
note right of [Thành phần]: [Ghi chú]

alt [Điều kiện]
    [Hành động]
else [Điều kiện khác]
    [Hành động khác]
end
```

## Lưu ý

1. **Thứ tự thực thi**: Các diagram được đánh số theo thứ tự ưu tiên thực hiện
2. **Tính độc lập**: Mỗi diagram có thể đọc độc lập
3. **Tính liên kết**: Các diagram có liên kết với nhau thông qua các thành phần chung
4. **Cập nhật**: Khi có thay đổi hệ thống, cần cập nhật diagram tương ứng

## Công cụ hỗ trợ

- **Mermaid CLI**: Render diagram thành hình ảnh
- **Mermaid Live Editor**: Chỉnh sửa và preview
- **VS Code Extensions**: Mermaid Preview, Mermaid Markdown Syntax Highlighting
- **GitHub Integration**: Tự động render trong README

## Ví dụ sử dụng

### Trong README chính
```markdown
## System Architecture

![System Architecture](diagrams/01-system-architecture.seq)
```

### Trong code documentation
```typescript
/**
 * Score update flow
 * 
 * @see diagrams/02-score-update-flow.seq
 */
async function updateScore() {
    // Implementation
}
```

### Trong API documentation
```yaml
paths:
  /scores/update:
    post:
      summary: Update user score
      description: |
        Updates user score after action completion.
        See diagrams/02-score-update-flow.seq for detailed flow.
```
