# ระบบการลาของข้าราชการ
Government Leave Management System

## 📋 โครงสร้างโปรเจค

```
intern_project/
├── database/
│   ├── schema.sql          # โครงสร้างฐานข้อมูล
│   └── seed.sql            # ข้อมูลเริ่มต้น
├── backend/
│   ├── src/
│   │   ├── config/         # การตั้งค่า
│   │   ├── routes/         # API Routes
│   │   ├── controllers/    # Business Logic
│   │   ├── middleware/     # Authentication, Validation
│   │   └── utils/          # Helper Functions
│   ├── package.json
│   └── server.js
└── README.md
```

## 🗄️ Database Setup (Supabase)

### ขั้นตอนที่ 1: สร้างตารางใน Supabase

1. เปิด Supabase Dashboard: https://supabase.com/dashboard
2. เลือกโปรเจค `government-leave-system`
3. ไปที่ **SQL Editor** (ซ้ายมือ)
4. คลิก **New Query**
5. Copy โค้ดจากไฟล์ `database/schema.sql` ทั้งหมด
6. Paste ลงใน SQL Editor
7. คลิก **Run** (หรือกด Ctrl+Enter)
8. รอจนกว่าจะเสร็จ (ควรเห็นข้อความ "Success")

### ขั้นตอนที่ 2: เพิ่มข้อมูลเริ่มต้น

1. ใน SQL Editor สร้าง Query ใหม่
2. Copy โค้ดจากไฟล์ `database/seed.sql` ทั้งหมด
3. Paste และ Run
4. ตรวจสอบว่ามีข้อมูลแล้ว:
   - ไปที่ **Table Editor**
   - เลือกตาราง `users` ดูว่ามี 6 users
   - เลือกตาราง `leave_types` ดูว่ามี 11 ประเภท
   - เลือกตาราง `leave_quotas` ดูสิทธิ์การลา

### ขั้นตอนที่ 3: เอา API Keys

1. ไปที่ **Settings** → **API**
2. Copy ค่าเหล่านี้:
   - `Project URL`: https://xxxxx.supabase.co
   - `anon/public key`: eyJhbGc...
   - `service_role key`: eyJhbGc... (สำหรับ Backend เท่านั้น)

## 🔐 ข้อมูล Users ทดสอบ

| Employee ID | Email | Role | Password (ตั้งภายหลัง) |
|-------------|-------|------|------------------------|
| EMP001 | admin@gov.go.th | admin | admin123 |
| EMP002 | supervisor@gov.go.th | supervisor | super123 |
| EMP003 | somsri@gov.go.th | user | user123 |
| EMP004 | somsak@gov.go.th | user | user123 |

## 📊 ประเภทการลาตามกฎหมาย

| Code | ชื่อ | สิทธิ์/ปี | ต้องเอกสาร | หมายเหตุ |
|------|-----|----------|-----------|---------|
| SICK | ลาป่วย | 30 วัน | ไม่ต้อง (≤3 วัน) | เกิน 3 วันต้องมีใบรับรองแพทย์ |
| ANNUAL | ลาพักผ่อนประจำปี | 10 วัน | ไม่ต้อง | สะสมได้ไม่เกิน 20 วัน |
| PERSONAL | ลากิจส่วนตัว | 45 วัน | ไม่ต้อง | ไม่เกิน 3 วัน/เดือน |
| PERSONAL_DOC | ลากิจ (มีเหตุจำเป็น) | 90 วัน | ต้องมี | ต้องมีเอกสารประกอบ |
| MATERNITY | ลาคลอดบุตร | 90 วัน | ต้องมี | มีเงินเดือน 45 วันแรก |
| ORDINATION | ลาอุปสมบท | 120 วัน | ต้องมี | ครั้งเดียวตลอดชีพราชการ |

## 🚀 ขั้นตอนต่อไป

- [ ] สร้าง Backend API ด้วย Node.js + Express
- [ ] ตั้งค่า Authentication
- [ ] สร้าง API Endpoints สำหรับ:
  - Login/Logout
  - ดูข้อมูลส่วนตัว
  - ยื่นคำขอลา
  - อนุมัติ/ปฏิเสธคำขอลา (Admin/Supervisor)
  - ดูประวัติการลา
  - ดูสิทธิ์การลา
- [ ] ทดสอบ API ด้วย Postman/Thunder Client
- [ ] สร้าง Frontend (React/Next.js)

## 📖 คำสั่ง SQL ที่มีประโยชน์

### ดูจำนวนวันทำงานระหว่างวันที่
```sql
SELECT calculate_working_days('2025-01-20', '2025-01-25');
```

### สร้างสิทธิ์การลาสำหรับ User ใหม่
```sql
SELECT initialize_leave_quotas('[user_id]', 2568);
```

### ดูคำขอลาพร้อมรายละเอียดเต็ม
```sql
SELECT * FROM v_leave_request_full 
WHERE user_id = '[user_id]'
ORDER BY created_at DESC;
```

### ดูสิทธิ์การลาคงเหลือ
```sql
SELECT 
    lt.name,
    lq.total_days,
    lq.used_days,
    lq.remaining_days
FROM leave_quotas lq
JOIN leave_types lt ON lq.leave_type_id = lt.id
WHERE lq.user_id = '[user_id]' AND lq.fiscal_year = 2568;
```

## 📝 Features ที่วางแผนไว้

### สำหรับ User (ข้าราชการ)
- ✅ ดูสิทธิ์การลาคงเหลือ
- ✅ ยื่นคำขอลา
- ✅ แนบเอกสารประกอบ (ใบรับรองแพทย์, ฯลฯ)
- ✅ ดูประวัติการลาของตัวเอง
- ✅ แก้ไข/ยกเลิกคำขอลา (ก่อนอนุมัติ)

### สำหรับ Supervisor (หัวหน้างาน)
- ✅ ดูคำขอลาของทีม
- ✅ อนุมัติ/ปฏิเสธคำขอลา
- ✅ เพิ่มความเห็น
- ✅ ดูรายงานการลาของทีม

### สำหรับ Admin (ผู้บริหาร)
- ✅ ดูคำขอลาทั้งหมด
- ✅ อนุมัติขั้นสุดท้าย
- ✅ จัดการข้อมูล Users
- ✅ จัดการวันหยุดราชการ
- ✅ ออกรายงานสถิติ
- ✅ ปรับสิทธิ์การลา

## 🔒 Security Features

- Row Level Security (RLS) ใน Supabase
- JWT Authentication
- Role-based Access Control (RBAC)
- Input Validation
- XSS Protection
- SQL Injection Prevention

## 📞 Support

หากมีปัญหาหรือคำถาม กรุณาติดต่อ:
- Email: support@gov.go.th
- Tel: 02-xxx-xxxx
