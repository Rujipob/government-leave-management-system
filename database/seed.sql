-- =============================================
-- ข้อมูลเริ่มต้นสำหรับระบบการลา
-- Seed Data for Government Leave Management System
-- =============================================

-- ===================================
-- 1. Insert ประเภทการลาตามกฎหมาย
-- ===================================
INSERT INTO public.leave_types (
    code, name, description, 
    requires_document, requires_medical_certificate,
    can_accumulate, max_consecutive_days, max_days_per_year,
    notice_days_required
) VALUES 
('SICK', 'ลาป่วย', 
 'ลาป่วยไม่เกิน 3 วันทำการ ไม่ต้องแนบใบรับรองแพทย์', 
 FALSE, FALSE, FALSE, 3, 30, 0),

('SICK_CERT', 'ลาป่วย (มีใบรับรองแพทย์)', 
 'ลาป่วยเกิน 3 วันทำการ ต้องมีใบรับรองแพทย์ รวมไม่เกิน 30 วัน/ปี', 
 TRUE, TRUE, FALSE, NULL, 30, 0),

('ANNUAL', 'ลาพักผ่อนประจำปี', 
 'ลาพักผ่อน 10 วัน/ปี สะสมได้ไม่เกิน 20 วัน ต้องแจ้งล่วงหน้า 3 วัน', 
 FALSE, FALSE, TRUE, NULL, 10, 3),

('PERSONAL', 'ลากิจส่วนตัว', 
 'ลากิจส่วนตัวไม่เกิน 3 วันต่อเดือน หรือ 45 วันต่อปี', 
 FALSE, FALSE, FALSE, 3, 45, 1),

('PERSONAL_DOC', 'ลากิจส่วนตัว (มีเหตุจำเป็น)', 
 'ลากิจโดยมีเอกสารหลักฐานประกอบ ไม่เกิน 90 วันต่อปี', 
 TRUE, FALSE, FALSE, NULL, 90, 1),

('MATERNITY', 'ลาคลอดบุตร', 
 'ลาคลอดบุตร 90 วัน (มีเงินเดือน 45 วันแรก) ต้องมีใบรับรองแพทย์', 
 TRUE, TRUE, FALSE, 90, 90, 0),

('ORDINATION', 'ลาอุปสมบท', 
 'ลาบวช ไม่เกิน 120 วัน (ครั้งเดียวตลอดการเป็นข้าราชการ) ต้องแจ้งล่วงหน้า 30 วัน', 
 TRUE, FALSE, FALSE, 120, 120, 30),

('MILITARY', 'ลาเพื่อรับราชการทหาร', 
 'ลาเพื่อเกณฑ์ทหาร ตามกฎหมายทหารเรือน', 
 TRUE, FALSE, FALSE, NULL, NULL, 0),

('STUDY', 'ลาศึกษา/ฝึกอบรม', 
 'ลาเพื่อศึกษา ฝึกอบรม ดูงาน ตามที่ทางราชการอนุมัติ ต้องแจ้งล่วงหน้า 30 วัน', 
 TRUE, FALSE, FALSE, NULL, NULL, 30),

('STERILIZATION', 'ลาเพื่อทำหมัน', 
 'ลาทำหมัน ครั้งละไม่เกิน 4 วัน (มีเงินเดือน) ต้องมีใบรับรองแพทย์', 
 TRUE, TRUE, FALSE, 4, 4, 0),

('FOLLOW_SPOUSE', 'ลาติดตามคู่สมรส', 
 'ลาไปต่างประเทศกับคู่สมรส (ไม่มีเงินเดือน) ต้องแจ้งล่วงหน้า 30 วัน', 
 TRUE, FALSE, FALSE, NULL, NULL, 30)

ON CONFLICT (code) DO NOTHING;

-- ===================================
-- 2. Insert ข้อมูล Users ทดสอบ
-- ===================================
INSERT INTO public.users (
    employee_id, citizen_id, email, title, first_name, last_name,
    department, position, position_level, role, hire_date
) VALUES 
-- Admin (ผู้อำนวยการ)
('EMP001', '1100101234567', 'admin@gov.go.th', 'นาย', 'สมชาย', 'ใจดี', 
 'สำนักงานเลขานุการ', 'ผู้อำนวยการสำนัก', 'ผู้บริหาร', 'admin', '2010-01-15'),

-- Supervisor (หัวหน้าแผนก)
('EMP002', '1100201234568', 'supervisor@gov.go.th', 'นาง', 'สมหญิง', 'รักงาน',
 'กองบริหารงานทั่วไป', 'หัวหน้าฝ่ายบริหาร', 'หัวหน้างาน', 'supervisor', '2015-03-20'),

-- Users ปกติ (เจ้าหน้าที่)
('EMP003', '1100301234569', 'somsri@gov.go.th', 'นางสาว', 'สมศรี', 'ขยัน',
 'กองบริหารงานทั่วไป', 'เจ้าหน้าที่บริหารงานทั่วไป', 'ปฏิบัติการ', 'user', '2018-06-01'),

('EMP004', '1100401234560', 'somsak@gov.go.th', 'นาย', 'สมศักดิ์', 'มานะ',
 'กองบริหารงานทั่วไป', 'เจ้าหน้าที่บริหารงานทั่วไป', 'ปฏิบัติการ', 'user', '2019-09-15'),

('EMP005', '1100501234561', 'somying@gov.go.th', 'นางสาว', 'สมหวัง', 'ดีงาม',
 'กองคลัง', 'นักวิชาการเงินและบัญชี', 'ปฏิบัติการ', 'user', '2020-01-10'),

('EMP006', '1100601234562', 'mana@gov.go.th', 'นาย', 'มานะ', 'พัฒนา',
 'กองแผนงาน', 'นักวิเคราะห์นโยบายและแผน', 'ปฏิบัติการ', 'user', '2021-04-01')

ON CONFLICT (employee_id) DO NOTHING;

-- ===================================
-- 3. สร้างสิทธิ์การลาสำหรับปี 2567 และ 2568
-- ===================================
DO $$
DECLARE
    user_record RECORD;
BEGIN
    FOR user_record IN SELECT id FROM public.users LOOP
        -- ปี 2567
        PERFORM initialize_leave_quotas(user_record.id, 2567);
        -- ปี 2568  
        PERFORM initialize_leave_quotas(user_record.id, 2568);
    END LOOP;
END $$;

-- ===================================
-- 4. Insert วันหยุดราชการ ปี 2568 (2025)
-- ===================================
INSERT INTO public.holidays (holiday_date, name, type, fiscal_year) VALUES
-- มกราคม
('2025-01-01', 'วันขึ้นปีใหม่', 'national', 2568),
('2025-01-02', 'ชดเชยวันขึ้นปีใหม่', 'substitution', 2568),

-- กุมภาพันธ์
('2025-02-12', 'วันมาฆบูชา', 'national', 2568),

-- เมษายน
('2025-04-06', 'วันจักรี', 'national', 2568),
('2025-04-07', 'ชดเชยวันจักรี', 'substitution', 2568),
('2025-04-13', 'วันสงกรานต์', 'national', 2568),
('2025-04-14', 'วันสงกรานต์', 'national', 2568),
('2025-04-15', 'วันสงกรานต์', 'national', 2568),

-- พฤษภาคม
('2025-05-01', 'วันแรงงานแห่งชาติ', 'national', 2568),
('2025-05-05', 'วันฉัตรมงคล', 'national', 2568),
('2025-05-12', 'วันวิสาขบูชา', 'national', 2568),

-- มิถุนายน
('2025-06-03', 'วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าสุทิดา', 'national', 2568),

-- กรกฎาคม
('2025-07-10', 'วันอาสาฬหบูชา', 'national', 2568),
('2025-07-11', 'วันเข้าพรรษา', 'national', 2568),
('2025-07-28', 'วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว', 'national', 2568),

-- สิงหาคม
('2025-08-12', 'วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าสิริกิติ์', 'national', 2568),

-- ตุลาคม
('2025-10-13', 'วันคล้ายวันสวรรคตพระบาทสมเด็จพระบรมชนกาธิเบศร', 'national', 2568),
('2025-10-23', 'วันปิยมหาราช', 'national', 2568),

-- ธันวาคม
('2025-12-05', 'วันคล้ายวันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระบรมชนกาธิเบศร', 'national', 2568),
('2025-12-10', 'วันรัฐธรรมนูญ', 'national', 2568),
('2025-12-31', 'วันสิ้นปี', 'national', 2568)

ON CONFLICT (holiday_date) DO NOTHING;

-- ===================================
-- 5. Insert คำขอลาตัวอย่าง
-- ===================================
INSERT INTO public.leave_requests (
    user_id, leave_type_id, 
    start_date, end_date, total_days, working_days,
    reason, contact_address, contact_phone,
    status, supervisor_id
) VALUES 
-- คำขอที่ 1: ลาป่วย (รอพิจารณา)
(
    (SELECT id FROM public.users WHERE employee_id = 'EMP003'),
    (SELECT id FROM public.leave_types WHERE code = 'SICK'),
    '2025-01-20', '2025-01-21', 2, 2,
    'ป่วยเป็นไข้หวัด มีอาการไอ เจ็บคอ',
    '123/45 ถ.พระราม 4 แขวงพระโขนง เขตคลองเตย กรุงเทพฯ 10110',
    '0812345678',
    'pending',
    (SELECT id FROM public.users WHERE employee_id = 'EMP002')
),

-- คำขอที่ 2: ลาพักผ่อน (อนุมัติแล้ว)
(
    (SELECT id FROM public.users WHERE employee_id = 'EMP004'),
    (SELECT id FROM public.leave_types WHERE code = 'ANNUAL'),
    '2025-02-03', '2025-02-07', 5, 5,
    'พักผ่อนกับครอบครัว',
    '789 ม.บ้านสวน ต.บางบัวทอง อ.บางบัวทอง จ.นนทบุรี 11110',
    '0898765432',
    'approved',
    (SELECT id FROM public.users WHERE employee_id = 'EMP002')
),

-- คำขอที่ 3: ลากิจ (ร่าง - ยังไม่ส่ง)
(
    (SELECT id FROM public.users WHERE employee_id = 'EMP005'),
    (SELECT id FROM public.leave_types WHERE code = 'PERSONAL'),
    '2025-01-25', '2025-01-25', 1, 1,
    'ติดธุระส่วนตัว',
    '456 ซ.ลาดพร้าว 101 แขวงคลองจั่น เขตบางกะปิ กรุงเทพฯ 10240',
    '0823456789',
    'draft',
    NULL
);

-- อัปเดตคำขอที่อนุมัติแล้ว
UPDATE public.leave_requests 
SET 
    supervisor_comment = 'อนุมัติตามที่ขอ',
    supervisor_approved_date = NOW() - INTERVAL '2 days',
    approver_id = (SELECT id FROM public.users WHERE employee_id = 'EMP001'),
    approver_comment = 'เห็นชอบ อนุมัติให้ลาพักผ่อนตามที่ขอ',
    approved_date = NOW() - INTERVAL '1 day'
WHERE status = 'approved';

-- ===================================
-- 6. ตรวจสอบข้อมูล
-- ===================================

-- ดู Users
SELECT 
    employee_id,
    CONCAT(title, ' ', first_name, ' ', last_name) as full_name,
    department,
    position,
    role,
    EXTRACT(YEAR FROM AGE(CURRENT_DATE, hire_date))::INTEGER as years_of_service,
    hire_date
FROM public.users 
ORDER BY employee_id;

-- ดูประเภทการลา
SELECT code, name, max_days_per_year, requires_document 
FROM public.leave_types 
ORDER BY code;

-- ดูสิทธิ์การลา
SELECT 
    u.employee_id,
    CONCAT(u.first_name, ' ', u.last_name) as name,
    lt.name as leave_type,
    lq.fiscal_year,
    lq.total_days,
    lq.used_days,
    lq.pending_days,
    lq.remaining_days
FROM public.leave_quotas lq
JOIN public.users u ON lq.user_id = u.id
JOIN public.leave_types lt ON lq.leave_type_id = lt.id
WHERE lq.fiscal_year = 2568
ORDER BY u.employee_id, lt.code;

-- ดูคำขอลา
SELECT 
    lr.request_number,
    u.employee_id,
    CONCAT(u.first_name, ' ', u.last_name) as requester,
    lt.name as leave_type,
    lr.start_date,
    lr.end_date,
    lr.working_days,
    lr.status,
    CONCAT(s.first_name, ' ', s.last_name) as supervisor
FROM public.leave_requests lr
JOIN public.users u ON lr.user_id = u.id
JOIN public.leave_types lt ON lr.leave_type_id = lt.id
LEFT JOIN public.users s ON lr.supervisor_id = s.id
ORDER BY lr.created_at DESC;
