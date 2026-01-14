const { supabase, supabaseAdmin } = require('../config/supabase');

/**
 * GET /api/approvals/pending
 * ดูคำขอลาที่รออนุมัติ (สำหรับ Supervisor/Admin)
 */
const getPendingApprovals = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { department } = req.query;

    let query = supabase
      .from('leave_requests')
      .select(`
        *,
        leave_types:leave_type_id (code, name),
        users:user_id (employee_id, title, first_name, last_name, department, position),
        supervisor:supervisor_id (first_name, last_name)
      `)
      .eq('status', 'pending')
      .order('submitted_at', { ascending: true });

    // Supervisor เห็นเฉพาะของ department ตัวเอง
    if (userRole === 'supervisor') {
      query = query.eq('supervisor_id', userId);
    }
    // Admin สามารถ filter ตาม department
    else if (userRole === 'admin' && department) {
      query = query.eq('users.department', department);
    }

    const { data, error } = await query;

    if (error) throw error;

    return res.json({
      success: true,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get pending approvals error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูล'
    });
  }
};

/**
 * POST /api/approvals/:id/approve
 * อนุมัติคำขอลา
 */
const approveLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    // ตรวจสอบคำขอลา
    const { data: request, error: fetchError } = await supabase
      .from('leave_requests')
      .select(`
        *,
        users:user_id (department)
      `)
      .eq('id', id)
      .single();

    if (fetchError || !request) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบคำขอลานี้'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'คำขอลานี้ไม่ได้อยู่ในสถานะรออนุมัติ'
      });
    }

    // ตรวจสอบสิทธิ์ (Supervisor ต้องเป็นคนในทีม, Admin อนุมัติได้หมด)
    if (userRole === 'supervisor' && request.supervisor_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์อนุมัติคำขอลานี้'
      });
    }

    // อนุมัติ (Trigger จะจัดการ quota อัตโนมัติ)
    const { data: updatedRequest, error: updateError } = await supabase
      .from('leave_requests')
      .update({
        status: 'approved',
        approver_id: userId,
        approved_at: new Date().toISOString(),
        approval_comment: comment || null
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    // บันทึก Log
    await supabase.from('approval_logs').insert({
      request_id: id,
      approver_id: userId,
      action: 'approved',
      comment: comment || null
    });

    return res.json({
      success: true,
      message: 'อนุมัติคำขอลาสำเร็จ',
      data: updatedRequest
    });

  } catch (error) {
    console.error('Approve leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'เกิดข้อผิดพลาดในการอนุมัติคำขอลา'
    });
  }
};

/**
 * POST /api/approvals/:id/reject
 * ปฏิเสธคำขอลา
 */
const rejectLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!rejection_reason || rejection_reason.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'กรุณาระบุเหตุผลในการปฏิเสธ'
      });
    }

    // ตรวจสอบคำขอลา
    const { data: request, error: fetchError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !request) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบคำขอลานี้'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'คำขอลานี้ไม่ได้อยู่ในสถานะรออนุมัติ'
      });
    }

    // ตรวจสอบสิทธิ์
    if (userRole === 'supervisor' && request.supervisor_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์ปฏิเสธคำขอลานี้'
      });
    }

    // ปฏิเสธ
    const { data: updatedRequest, error: updateError } = await supabase
      .from('leave_requests')
      .update({
        status: 'rejected',
        approver_id: userId,
        approved_at: new Date().toISOString(),
        rejection_reason
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    // บันทึก Log
    await supabase.from('approval_logs').insert({
      request_id: id,
      approver_id: userId,
      action: 'rejected',
      comment: rejection_reason
    });

    return res.json({
      success: true,
      message: 'ปฏิเสธคำขอลาสำเร็จ',
      data: updatedRequest
    });

  } catch (error) {
    console.error('Reject leave request error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/approvals/history
 * ดูประวัติการอนุมัติ
 */
const getApprovalHistory = async (req, res) => {
  try {
    const { request_id, approver_id, action, start_date, end_date } = req.query;
    const userRole = req.user.role;
    const userId = req.user.id;

    // เฉพาะ Admin กับ Supervisor ถึงจะดูได้
    if (userRole === 'user') {
      return res.status(403).json({
        success: false,
        error: 'ไม่มีสิทธิ์เข้าถึงข้อมูลนี้'
      });
    }

    let query = supabase
      .from('approval_logs')
      .select(`
        *,
        leave_requests:request_id (request_number, start_date, end_date),
        approver:approver_id (first_name, last_name, position),
        users:leave_requests(user_id) (employee_id, first_name, last_name)
      `)
      .order('action_at', { ascending: false });

    // Supervisor เห็นเฉพาะที่ตัวเองอนุมัติ
    if (userRole === 'supervisor') {
      query = query.eq('approver_id', userId);
    }

    // Filters
    if (request_id) query = query.eq('request_id', request_id);
    if (approver_id) query = query.eq('approver_id', approver_id);
    if (action) query = query.eq('action', action);
    if (start_date) query = query.gte('action_at', start_date);
    if (end_date) query = query.lte('action_at', end_date);

    const { data, error } = await query;

    if (error) throw error;

    return res.json({
      success: true,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get approval history error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getPendingApprovals,
  approveLeaveRequest,
  rejectLeaveRequest,
  getApprovalHistory
};
