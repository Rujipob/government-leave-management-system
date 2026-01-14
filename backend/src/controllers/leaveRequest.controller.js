const { supabase, supabaseAdmin } = require('../config/supabase');

/**
 * GET /api/leave-requests
 * ดูรายการคำขอลาของตัวเอง (User)
 * ดูรายการคำขอลาทั้งหมด (Admin/Supervisor)
 */
const getLeaveRequests = async (req, res) => {
  try {
    const { status, start_date, end_date, leave_type_id } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    let query = supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types:leave_type_id (code, name),
        users:user_id (employee_id, first_name, last_name, department),
        supervisor:supervisor_id (first_name, last_name),
        approver:approver_id (first_name, last_name)
      `)
      .order('created_at', { ascending: false });

    // User ปกติดูเฉพาะของตัวเอง
    if (userRole === 'user') {
      query = query.eq('user_id', userId);
    }
    // Supervisor ดูของทีม + ของตัวเอง
    else if (userRole === 'supervisor') {
      query = query.or(`user_id.eq.${userId},supervisor_id.eq.${userId}`);
    }
    // Admin ดูทั้งหมด (ไม่ต้อง filter)

    // Filters
    if (status) query = query.eq('status', status);
    if (leave_type_id) query = query.eq('leave_type_id', leave_type_id);
    if (start_date) query = query.gte('start_date', start_date);
    if (end_date) query = query.lte('end_date', end_date);

    const { data, error } = await query;

    if (error) throw error;

    return res.json({
      success: true,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get leave requests error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลคำขอลา'
    });
  }
};

/**
 * GET /api/leave-requests/:id
 * ดูรายละเอียดคำขอลาเฉพาะ
 */
const getLeaveRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const { data, error } = await supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types:leave_type_id (code, name, description, requires_document, requires_medical_certificate),
        users:user_id (employee_id, email, title, first_name, last_name, department, position),
        acting_person:acting_person_id (first_name, last_name, position),
        supervisor:supervisor_id (first_name, last_name, position),
        approver:approver_id (first_name, last_name, position)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบคำขอลานี้'
      });
    }

    // ตรวจสอบสิทธิ์
    if (userRole === 'user' && data.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์เข้าถึงคำขอลานี้'
      });
    }

    return res.json({
      success: true,
      data
    });

  } catch (error) {
    console.error('Get leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * POST /api/leave-requests
 * สร้างคำขอลาใหม่
 */
const createLeaveRequest = async (req, res) => {
  try {
    const {
      leave_type_id,
      start_date,
      end_date,
      is_half_day,
      half_day_period,
      reason,
      contact_address,
      contact_phone,
      contact_mobile,
      acting_person_id,
      leave_details
    } = req.body;

    const userId = req.user.id;

    // คำนวณจำนวนวันทำงาน (ใช้ function จาก database)
    const { data: workingDays, error: calcError } = await supabase
      .rpc('calculate_working_days', {
        p_start_date: start_date,
        p_end_date: end_date
      });

    if (calcError) throw calcError;

    const totalDays = is_half_day ? 0.5 : workingDays;

    // ตรวจสอบสิทธิ์การลา
    const { data: quota, error: quotaError } = await supabase
      .from('leave_quotas')
      .select('remaining_days')
      .eq('user_id', userId)
      .eq('leave_type_id', leave_type_id)
      .eq('fiscal_year', new Date().getFullYear() + 543)
      .single();

    if (quotaError || !quota) {
      return res.status(400).json({
        success: false,
        error: 'ไม่พบสิทธิ์การลาของคุณ กรุณาติดต่อ HR'
      });
    }

    if (quota.remaining_days < totalDays) {
      return res.status(400).json({
        success: false,
        error: `สิทธิ์การลาไม่เพียงพอ (เหลือ ${quota.remaining_days} วัน ต้องการ ${totalDays} วัน)`
      });
    }

    // หา supervisor (ตัวอย่าง: ดึงจาก department หรือกำหนดเอง)
    const { data: supervisor } = await supabase
      .from('users')
      .select('id')
      .eq('department', req.user.department)
      .eq('role', 'supervisor')
      .single();

    // สร้างคำขอลา
    const { data: newRequest, error: insertError } = await supabase
      .from('leave_requests')
      .insert([{
        user_id: userId,
        leave_type_id,
        start_date,
        end_date,
        is_half_day: is_half_day || false,
        half_day_period,
        total_days: totalDays,
        working_days: workingDays,
        reason,
        contact_address,
        contact_phone,
        contact_mobile,
        acting_person_id,
        leave_details: leave_details || {},
        status: 'draft',
        supervisor_id: supervisor?.id
      }])
      .select()
      .single();

    if (insertError) throw insertError;

    return res.status(201).json({
      success: true,
      message: 'สร้างคำขอลาสำเร็จ',
      data: newRequest
    });

  } catch (error) {
    console.error('Create leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'เกิดข้อผิดพลาดในการสร้างคำขอลา'
    });
  }
};

/**
 * PUT /api/leave-requests/:id
 * แก้ไขคำขอลา (เฉพาะสถานะ draft)
 */
const updateLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // ตรวจสอบว่าเป็นของตัวเองและเป็น draft
    const { data: existingRequest, error: fetchError } = await supabase
      .from('leave_requests')
      .select('user_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existingRequest) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบคำขอลานี้'
      });
    }

    if (existingRequest.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์แก้ไขคำขอลานี้'
      });
    }

    if (existingRequest.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: 'ไม่สามารถแก้ไขคำขอลาที่ส่งแล้ว'
      });
    }

    // ลบฟิลด์ที่ห้ามแก้
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.user_id;
    delete updateData.status;
    delete updateData.created_at;
    delete updateData.request_number;

    // อัปเดต
    const { data, error } = await supabase
      .from('leave_requests')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return res.json({
      success: true,
      message: 'แก้ไขคำขอลาสำเร็จ',
      data
    });

  } catch (error) {
    console.error('Update leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * DELETE /api/leave-requests/:id
 * ลบคำขอลา (เฉพาะ draft)
 */
const deleteLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // ตรวจสอบ
    const { data: existingRequest, error: fetchError } = await supabase
      .from('leave_requests')
      .select('user_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existingRequest) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบคำขอลานี้'
      });
    }

    if (existingRequest.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์ลบคำขอลานี้'
      });
    }

    if (existingRequest.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: 'ไม่สามารถลบคำขอลาที่ส่งแล้ว'
      });
    }

    // ลบ
    const { error } = await supabase
      .from('leave_requests')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return res.json({
      success: true,
      message: 'ลบคำขอลาสำเร็จ'
    });

  } catch (error) {
    console.error('Delete leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * POST /api/leave-requests/:id/submit
 * ส่งคำขอลา (เปลี่ยนจาก draft เป็น pending)
 */
const submitLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // ตรวจสอบ
    const { data: existingRequest, error: fetchError } = await supabase
      .from('leave_requests')
      .select('user_id, status')
      .eq('id', id)
      .single();

    if (fetchError || !existingRequest) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบคำขอลานี้'
      });
    }

    if (existingRequest.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์ส่งคำขอลานี้'
      });
    }

    if (existingRequest.status !== 'draft') {
      return res.status(400).json({
        success: false,
        error: 'คำขอลานี้ถูกส่งแล้ว'
      });
    }

    // เปลี่ยนสถานะเป็น pending
    const { data, error } = await supabase
      .from('leave_requests')
      .update({
        status: 'pending',
        submitted_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return res.json({
      success: true,
      message: 'ส่งคำขอลาสำเร็จ รอการพิจารณา',
      data
    });

  } catch (error) {
    console.error('Submit leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getLeaveRequests,
  getLeaveRequestById,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
  submitLeaveRequest
};
