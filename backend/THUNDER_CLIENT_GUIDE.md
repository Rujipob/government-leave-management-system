# Thunder Client Collection - Complete API

## How to Use
1. Open Thunder Client extension in VS Code
2. Import this collection
3. First, run "Login" request
4. Copy the `access_token` from response
5. Create Environment Variable: `token` = your_access_token
6. All other requests will use {{token}} automatically

---

## 📁 1. Authentication

### POST Login
```
URL: http://localhost:5000/api/auth/login
Method: POST
Body:
{
  "email": "admin@gov.go.th",
  "password": "demo123456"
}
```

### GET Get Current User
```
URL: http://localhost:5000/api/auth/me
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### POST Logout
```
URL: http://localhost:5000/api/auth/logout
Method: POST
Headers:
  Authorization: Bearer {{token}}
```

---

## 📁 2. Leave Requests

### GET All Leave Requests
```
URL: http://localhost:5000/api/leave-requests
Method: GET
Headers:
  Authorization: Bearer {{token}}
Query Params (optional):
  ?status=pending
  ?leave_type_id=uuid
```

### GET Leave Request by ID
```
URL: http://localhost:5000/api/leave-requests/{id}
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### POST Create Leave Request
```
URL: http://localhost:5000/api/leave-requests
Method: POST
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body:
{
  "leave_type_id": "get-from-leave-types-api",
  "start_date": "2025-02-01",
  "end_date": "2025-02-03",
  "is_half_day": false,
  "reason": "ลาป่วยเป็นไข้หวัด",
  "contact_address": "123 ถ.สุขุมวิท กรุงเทพฯ",
  "contact_phone": "021234567",
  "contact_mobile": "0812345678",
  "acting_person_id": "get-from-users-api"
}
```

### POST Submit Leave Request
```
URL: http://localhost:5000/api/leave-requests/{id}/submit
Method: POST
Headers:
  Authorization: Bearer {{token}}
```

### PUT Update Leave Request
```
URL: http://localhost:5000/api/leave-requests/{id}
Method: PUT
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body: (same as create)
```

### DELETE Delete Leave Request
```
URL: http://localhost:5000/api/leave-requests/{id}
Method: DELETE
Headers:
  Authorization: Bearer {{token}}
```

---

## 📁 3. Approvals

### GET Pending Approvals
```
URL: http://localhost:5000/api/approvals/pending
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### POST Approve Request
```
URL: http://localhost:5000/api/approvals/{id}/approve
Method: POST
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body:
{
  "comment": "อนุมัติตามที่ขอ"
}
```

### POST Reject Request
```
URL: http://localhost:5000/api/approvals/{id}/reject
Method: POST
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body:
{
  "rejection_reason": "ระยะเวลาดังกล่าวมีงานสำคัญ"
}
```

### GET Approval History
```
URL: http://localhost:5000/api/approvals/history
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

---

## 📁 4. Leave Types & Quotas

### GET All Leave Types
```
URL: http://localhost:5000/api/leave-types
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### GET My Leave Quotas
```
URL: http://localhost:5000/api/leave-types/quotas/me
Method: GET
Headers:
  Authorization: Bearer {{token}}
Query Params (optional):
  ?fiscal_year=2568
```

### GET User Leave Quotas
```
URL: http://localhost:5000/api/leave-types/quotas/user/{userId}
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### POST Calculate Working Days
```
URL: http://localhost:5000/api/leave-types/quotas/calculate-days
Method: POST
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body:
{
  "start_date": "2025-02-03",
  "end_date": "2025-02-07"
}
```

---

## 📁 5. User Management

### GET All Users
```
URL: http://localhost:5000/api/users
Method: GET
Headers:
  Authorization: Bearer {{token}}
Query Params (optional):
  ?department=IT
  ?role=user
  ?search=สมชาย
```

### GET User by ID
```
URL: http://localhost:5000/api/users/{id}
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### POST Create User (Admin)
```
URL: http://localhost:5000/api/users
Method: POST
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body:
{
  "employee_id": "EMP007",
  "email": "newuser@gov.go.th",
  "password": "password123",
  "citizen_id": "1234567890123",
  "title": "นาย",
  "first_name": "สมศักดิ์",
  "last_name": "ทดสอบ",
  "birth_date": "1990-01-15",
  "hire_date": "2020-06-01",
  "department": "HR",
  "position": "เจ้าหน้าที่บุคคล",
  "role": "user",
  "phone": "021234567",
  "mobile": "0812345678"
}
```

### PUT Update User (Admin)
```
URL: http://localhost:5000/api/users/{id}
Method: PUT
Headers:
  Authorization: Bearer {{token}}
  Content-Type: application/json
Body: (same as create, except password)
```

### DELETE Delete User (Admin)
```
URL: http://localhost:5000/api/users/{id}
Method: DELETE
Headers:
  Authorization: Bearer {{token}}
```

---

## 📁 6. Dashboard & Stats

### GET My Stats
```
URL: http://localhost:5000/api/dashboard/my-stats
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### GET Department Stats (Supervisor)
```
URL: http://localhost:5000/api/dashboard/department-stats
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### GET System Stats (Admin)
```
URL: http://localhost:5000/api/dashboard/system-stats
Method: GET
Headers:
  Authorization: Bearer {{token}}
```

### GET Recent Activity
```
URL: http://localhost:5000/api/dashboard/recent-activity
Method: GET
Headers:
  Authorization: Bearer {{token}}
Query Params (optional):
  ?limit=20
```

---

## 🧪 Quick Test Sequence

### For User Role:
1. Login as user@gov.go.th
2. GET /api/dashboard/my-stats
3. GET /api/leave-types
4. GET /api/leave-types/quotas/me
5. POST /api/leave-requests (create draft)
6. POST /api/leave-requests/{id}/submit
7. GET /api/leave-requests (see your requests)

### For Supervisor Role:
1. Login as supervisor@gov.go.th
2. GET /api/approvals/pending
3. POST /api/approvals/{id}/approve
4. GET /api/dashboard/department-stats
5. GET /api/approvals/history

### For Admin Role:
1. Login as admin@gov.go.th
2. GET /api/dashboard/system-stats
3. GET /api/users
4. POST /api/users (create new user)
5. GET /api/leave-requests (see all)
6. POST /api/approvals/{id}/approve (approve any request)

---

## 📝 Test Users

```
Admin:
- Email: admin@gov.go.th
- Password: demo123456
- Can: Everything

Supervisor:
- Email: supervisor@gov.go.th (EMP002)
- Password: demo123456
- Can: Approve team requests, view department stats

User:
- Email: user@gov.go.th (EMP003-006)
- Password: demo123456
- Can: Create/submit leave requests, view own data
```
