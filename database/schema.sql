-- =============================================
-- ระบบการลาของข้าราชการ
-- Government Leave Management System
-- Database Schema for PostgreSQL (Supabase)
-- =============================================

-- ===================================
-- 1. ตาราง Users (ข้าราชการ)
-- ===================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- ข้อมูลพื้นฐาน
    employee_id VARCHAR(20) UNIQUE NOT NULL,
    citizen_id VARCHAR(13) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    
    -- ชื่อ-นามสกุล
    title VARCHAR(50) NOT NULL, -- นาย, นาง, นางสาว
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    
    -- ข้อมูลหน่วยงาน
    department VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    position_level VARCHAR(50), -- เจ้าหน้าที่, หัวหน้างาน, ผู้อำนวยการ
    salary_grade VARCHAR(20),
    
    -- Role
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'supervisor', 'admin')),
    
    -- วันเริ่มงาน
    hire_date DATE NOT NULL,
    
    -- สถานะ
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index เพื่อ Performance
CREATE INDEX IF NOT EXISTS idx_users_employee_id ON public.users(employee_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_department ON public.users(department);

-- ===================================
-- 2. ตาราง Leave Types (ประเภทการลา)
-- ===================================
CREATE TABLE IF NOT EXISTS public.leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- เงื่อนไข
    requires_document BOOLEAN DEFAULT FALSE,
    requires_medical_certificate BOOLEAN DEFAULT FALSE,
    can_accumulate BOOLEAN DEFAULT FALSE,
    max_consecutive_days INTEGER,
    max_days_per_year INTEGER,
    notice_days_required INTEGER DEFAULT 0,
    
    -- สถานะ
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================
-- 3. ตาราง Leave Quotas (สิทธิ์การลา)
-- ===================================
CREATE TABLE IF NOT EXISTS public.leave_quotas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    leave_type_id UUID REFERENCES public.leave_types(id),
    fiscal_year INTEGER NOT NULL,
    
    -- สิทธิ์และการใช้
    total_days DECIMAL(5,1) NOT NULL DEFAULT 0,
    used_days DECIMAL(5,1) DEFAULT 0,
    pending_days DECIMAL(5,1) DEFAULT 0,
    remaining_days DECIMAL(5,1) GENERATED ALWAYS AS 
        (total_days - used_days - pending_days) STORED,
    
    -- วันสะสม (เฉพาะลาพักผ่อน)
    carried_forward_days DECIMAL(5,1) DEFAULT 0,
    
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, leave_type_id, fiscal_year)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_leave_quotas_user_year ON public.leave_quotas(user_id, fiscal_year);

-- ===================================
-- 4. ตาราง Leave Requests (คำขอลา)
-- ===================================
CREATE TABLE IF NOT EXISTS public.leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number VARCHAR(50) UNIQUE,
    
    -- ผู้ขอลา
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    leave_type_id UUID REFERENCES public.leave_types(id),
    
    -- วันที่ลา
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_half_day BOOLEAN DEFAULT FALSE,
    half_day_period VARCHAR(20), -- morning, afternoon
    total_days DECIMAL(5,1) NOT NULL,
    working_days DECIMAL(5,1) NOT NULL,
    
    -- เหตุผล
    reason TEXT NOT NULL,
    contact_address TEXT NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    contact_mobile VARCHAR(20),
    
    -- ผู้รักษาราชการแทน
    acting_person_id UUID REFERENCES public.users(id),
    
    -- ข้อมูลเฉพาะตามประเภท (เก็บเป็น JSON)
    leave_details JSONB DEFAULT '{}'::jsonb,
    
    -- เอกสารแนบ
    medical_certificate_url TEXT,
    supporting_documents JSONB DEFAULT '[]'::jsonb,
    
    -- สถานะ
    status VARCHAR(20) DEFAULT 'draft' CHECK (
        status IN ('draft', 'pending', 'supervisor_approved', 'approved', 'rejected', 'cancelled')
    ),
    
    -- ผู้พิจารณา/อนุมัติ
    supervisor_id UUID REFERENCES public.users(id),
    supervisor_comment TEXT,
    supervisor_approved_date TIMESTAMP WITH TIME ZONE,
    
    approver_id UUID REFERENCES public.users(id),
    approver_comment TEXT,
    approved_date TIMESTAMP WITH TIME ZONE,
    
    rejection_reason TEXT,
    cancellation_reason TEXT,
    cancelled_by UUID REFERENCES public.users(id),
    cancelled_date TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    submitted_at TIMESTAMP WITH TIME ZONE,
    
    CHECK (end_date >= start_date),
    CHECK (total_days > 0)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_leave_requests_user ON public.leave_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON public.leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON public.leave_requests(start_date, end_date);

-- ===================================
-- 5. ตาราง Holidays (วันหยุดราชการ)
-- ===================================
CREATE TABLE IF NOT EXISTS public.holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    holiday_date DATE NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50), -- national, substitution, special
    description TEXT,
    is_working_day BOOLEAN DEFAULT FALSE,
    fiscal_year INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_holidays_date ON public.holidays(holiday_date);

-- ===================================
-- 6. ตาราง Approval Logs (ประวัติการอนุมัติ)
-- ===================================
CREATE TABLE IF NOT EXISTS public.approval_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    leave_request_id UUID REFERENCES public.leave_requests(id) ON DELETE CASCADE,
    admin_id UUID REFERENCES public.users(id),
    action VARCHAR(20) NOT NULL,
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approval_logs_request ON public.approval_logs(leave_request_id);

-- ===================================
-- 7. ตาราง Leave Statistics (สถิติการลา)
-- ===================================
CREATE TABLE IF NOT EXISTS public.leave_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id),
    leave_type_id UUID REFERENCES public.leave_types(id),
    fiscal_year INTEGER NOT NULL,
    
    -- สถิติ
    times_taken INTEGER DEFAULT 0,
    total_days_taken DECIMAL(5,1) DEFAULT 0,
    
    -- การลาครั้งล่าสุด
    last_leave_start_date DATE,
    last_leave_end_date DATE,
    last_leave_days DECIMAL(5,1),
    
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, leave_type_id, fiscal_year)
);

-- ===================================
-- FUNCTIONS & TRIGGERS
-- ===================================

-- Trigger อัปเดต updated_at อัตโนมัติ
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leave_quotas_updated_at
    BEFORE UPDATE ON public.leave_quotas
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leave_requests_updated_at
    BEFORE UPDATE ON public.leave_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Generate Request Number
CREATE SEQUENCE IF NOT EXISTS leave_request_seq START 1;

CREATE OR REPLACE FUNCTION generate_request_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.request_number IS NULL AND NEW.status = 'pending' THEN
        NEW.request_number := 'LA' || 
            TO_CHAR(NOW(), 'YYYY') || '-' ||
            LPAD(NEXTVAL('leave_request_seq')::TEXT, 5, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_generate_request_number
    BEFORE INSERT OR UPDATE ON public.leave_requests
    FOR EACH ROW
    EXECUTE FUNCTION generate_request_number();

-- ฟังก์ชันคำนวณจำนวนวันทำงานระหว่างวันที่
CREATE OR REPLACE FUNCTION calculate_working_days(
    p_start_date DATE,
    p_end_date DATE
) RETURNS DECIMAL AS $$
DECLARE
    v_working_days DECIMAL := 0;
    v_current_date DATE := p_start_date;
BEGIN
    WHILE v_current_date <= p_end_date LOOP
        -- นับเฉพาะวันจันทร์-ศุกร์ และไม่ใช่วันหยุดราชการ
        IF EXTRACT(DOW FROM v_current_date) NOT IN (0, 6) -- ไม่ใช่วันเสาร์-อาทิตย์
           AND NOT EXISTS (
               SELECT 1 FROM public.holidays 
               WHERE holiday_date = v_current_date 
               AND is_working_day = FALSE
           ) THEN
            v_working_days := v_working_days + 1;
        END IF;
        v_current_date := v_current_date + 1;
    END LOOP;
    
    RETURN v_working_days;
END;
$$ LANGUAGE plpgsql;

-- ฟังก์ชันสร้างสิทธิ์การลาอัตโนมัติสำหรับปีใหม่
CREATE OR REPLACE FUNCTION initialize_leave_quotas(
    p_user_id UUID,
    p_fiscal_year INTEGER
) RETURNS VOID AS $$
BEGIN
    -- ลาป่วย: 30 วัน
    INSERT INTO public.leave_quotas (user_id, leave_type_id, fiscal_year, total_days)
    SELECT p_user_id, id, p_fiscal_year, 30
    FROM public.leave_types WHERE code = 'SICK'
    ON CONFLICT (user_id, leave_type_id, fiscal_year) DO NOTHING;
    
    -- ลาพักผ่อน: 10 วัน + วันสะสม
    INSERT INTO public.leave_quotas (user_id, leave_type_id, fiscal_year, total_days, carried_forward_days)
    SELECT 
        p_user_id, 
        lt.id, 
        p_fiscal_year, 
        10,
        COALESCE(
            (SELECT LEAST(remaining_days, 10) 
             FROM public.leave_quotas lq
             WHERE lq.user_id = p_user_id 
             AND lq.leave_type_id = lt.id
             AND lq.fiscal_year = p_fiscal_year - 1),
            0
        )
    FROM public.leave_types lt WHERE lt.code = 'ANNUAL'
    ON CONFLICT (user_id, leave_type_id, fiscal_year) DO NOTHING;
    
    -- ลากิจ: 45 วัน
    INSERT INTO public.leave_quotas (user_id, leave_type_id, fiscal_year, total_days)
    SELECT p_user_id, id, p_fiscal_year, 45
    FROM public.leave_types WHERE code = 'PERSONAL'
    ON CONFLICT (user_id, leave_type_id, fiscal_year) DO NOTHING;
    
    -- ลากิจมีเหตุจำเป็น: 90 วัน
    INSERT INTO public.leave_quotas (user_id, leave_type_id, fiscal_year, total_days)
    SELECT p_user_id, id, p_fiscal_year, 90
    FROM public.leave_types WHERE code = 'PERSONAL_DOC'
    ON CONFLICT (user_id, leave_type_id, fiscal_year) DO NOTHING;
END;
$$ LANGUAGE plpgsql;

-- Trigger อัปเดตสิทธิ์เมื่ออนุมัติการลา
CREATE OR REPLACE FUNCTION update_leave_quota_on_approval()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
        -- หักสิทธิ์การลา
        UPDATE public.leave_quotas
        SET used_days = used_days + NEW.working_days,
            pending_days = GREATEST(pending_days - NEW.working_days, 0),
            updated_at = NOW()
        WHERE user_id = NEW.user_id
        AND leave_type_id = NEW.leave_type_id
        AND fiscal_year = EXTRACT(YEAR FROM NEW.start_date)::INTEGER;
        
        -- อัปเดตสถิติ
        INSERT INTO public.leave_statistics (user_id, leave_type_id, fiscal_year, times_taken, total_days_taken, last_leave_start_date, last_leave_end_date, last_leave_days)
        VALUES (NEW.user_id, NEW.leave_type_id, EXTRACT(YEAR FROM NEW.start_date)::INTEGER, 1, NEW.working_days, NEW.start_date, NEW.end_date, NEW.working_days)
        ON CONFLICT (user_id, leave_type_id, fiscal_year) 
        DO UPDATE SET 
            times_taken = leave_statistics.times_taken + 1,
            total_days_taken = leave_statistics.total_days_taken + NEW.working_days,
            last_leave_start_date = NEW.start_date,
            last_leave_end_date = NEW.end_date,
            last_leave_days = NEW.working_days,
            updated_at = NOW();
            
    ELSIF NEW.status = 'pending' AND OLD.status = 'draft' THEN
        -- เมื่อส่งคำขอ ให้หัก pending_days
        UPDATE public.leave_quotas
        SET pending_days = pending_days + NEW.working_days,
            updated_at = NOW()
        WHERE user_id = NEW.user_id
        AND leave_type_id = NEW.leave_type_id
        AND fiscal_year = EXTRACT(YEAR FROM NEW.start_date)::INTEGER;
        
    ELSIF NEW.status = 'rejected' AND OLD.status = 'pending' THEN
        -- คืนสิทธิ์ที่ pending
        UPDATE public.leave_quotas
        SET pending_days = GREATEST(pending_days - NEW.working_days, 0),
            updated_at = NOW()
        WHERE user_id = NEW.user_id
        AND leave_type_id = NEW.leave_type_id
        AND fiscal_year = EXTRACT(YEAR FROM NEW.start_date)::INTEGER;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_leave_quota
AFTER UPDATE ON public.leave_requests
FOR EACH ROW
EXECUTE FUNCTION update_leave_quota_on_approval();

-- Trigger บันทึก Approval Log
CREATE OR REPLACE FUNCTION log_approval_action()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO public.approval_logs (
            leave_request_id, 
            admin_id, 
            action, 
            previous_status, 
            new_status,
            comment
        ) VALUES (
            NEW.id,
            COALESCE(NEW.approver_id, NEW.supervisor_id),
            NEW.status,
            OLD.status,
            NEW.status,
            COALESCE(NEW.approver_comment, NEW.supervisor_comment)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_log_approval
AFTER UPDATE ON public.leave_requests
FOR EACH ROW
EXECUTE FUNCTION log_approval_action();

-- ===================================
-- VIEW สำหรับดึงข้อมูล Users พร้อมอายุงาน
-- ===================================
CREATE OR REPLACE VIEW v_users_with_service_years AS
SELECT 
    u.*,
    EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.hire_date))::INTEGER as years_of_service
FROM public.users u;

-- ===================================
-- VIEW สำหรับดึงข้อมูลฟอร์มการลาแบบเต็ม
-- ===================================
CREATE OR REPLACE VIEW v_leave_request_full AS
SELECT 
    lr.*,
    
    -- ข้อมูลผู้ขอลา
    u.employee_id,
    u.citizen_id,
    CONCAT(u.title, ' ', u.first_name, ' ', u.last_name) as full_name,
    u.position,
    u.position_level,
    u.department,
    EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.hire_date))::INTEGER as years_of_service,
    u.hire_date,
    
    -- ประเภทการลา
    lt.code as leave_type_code,
    lt.name as leave_type_name,
    
    -- สถิติการลาในปีปัจจุบัน
    COALESCE(ls.times_taken, 0) as times_taken_this_year,
    COALESCE(ls.total_days_taken, 0) as total_days_taken_this_year,
    ls.last_leave_start_date,
    ls.last_leave_end_date,
    
    -- สิทธิ์การลา
    lq.total_days as quota_total,
    lq.used_days as quota_used,
    lq.pending_days as quota_pending,
    lq.remaining_days as quota_remaining,
    
    -- ผู้รักษาราชการแทน
    CONCAT(au.title, ' ', au.first_name, ' ', au.last_name) as acting_person_full_name,
    au.position as acting_person_position_title,
    
    -- หัวหน้างาน
    CONCAT(su.title, ' ', su.first_name, ' ', su.last_name) as supervisor_full_name,
    su.position as supervisor_position,
    
    -- ผู้อนุมัติ
    CONCAT(ap.title, ' ', ap.first_name, ' ', ap.last_name) as approver_full_name,
    ap.position as approver_position
    
FROM public.leave_requests lr
LEFT JOIN public.users u ON lr.user_id = u.id
LEFT JOIN public.leave_types lt ON lr.leave_type_id = lt.id
LEFT JOIN public.leave_statistics ls ON lr.user_id = ls.user_id 
    AND lr.leave_type_id = ls.leave_type_id 
    AND EXTRACT(YEAR FROM lr.start_date)::INTEGER = ls.fiscal_year
LEFT JOIN public.leave_quotas lq ON lr.user_id = lq.user_id 
    AND lr.leave_type_id = lq.leave_type_id
    AND EXTRACT(YEAR FROM lr.start_date)::INTEGER = lq.fiscal_year
LEFT JOIN public.users au ON lr.acting_person_id = au.id
LEFT JOIN public.users su ON lr.supervisor_id = su.id
LEFT JOIN public.users ap ON lr.approver_id = ap.id;
