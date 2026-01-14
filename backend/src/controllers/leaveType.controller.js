const { supabase } = require('../config/supabase');

/**
 * GET /api/leave-types
 * ดูประเภทการลาทั้งหมด
 */
const getLeaveTypes = async (req, res) => {
  try {
    const { is_active } = req.query;

    let query = supabase
      .from('leave_types')
      .select('*')
      .order('code', { ascending: true });

    // Filter เฉพาะที่ active (default: true)
    if (is_active !== 'false') {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) throw error;

    return res.json({
      success: true,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get leave types error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/leave-types/:id
 * ดูรายละเอียดประเภทการลา
 */
const getLeaveTypeById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('leave_types')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบประเภทการลานี้'
      });
    }

    return res.json({
      success: true,
      data
    });

  } catch (error) {
    console.error('Get leave type error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/leave-quotas/me
 * ดูสิทธิ์การลาของตัวเอง
 */
const getMyLeaveQuotas = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fiscal_year } = req.query;
    
    // Default เป็นปีปัจจุบัน (พ.ศ.)
    const currentYear = fiscal_year || (new Date().getFullYear() + 543);

    const { data, error } = await supabase
      .from('leave_quotas')
      .select(`
        *,
        leave_types:leave_type_id (code, name, description, requires_document, requires_medical_certificate)
      `)
      .eq('user_id', userId)
      .eq('fiscal_year', currentYear)
      .order('leave_types(code)', { ascending: true });

    if (error) throw error;

    return res.json({
      success: true,
      fiscal_year: currentYear,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get my leave quotas error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/leave-quotas/user/:userId
 * ดูสิทธิ์การลาของผู้ใช้อื่น (Admin/Supervisor)
 */
const getUserLeaveQuotas = async (req, res) => {
  try {
    const { userId } = req.params;
    const { fiscal_year } = req.query;
    const currentYear = fiscal_year || (new Date().getFullYear() + 543);

    const { data, error } = await supabase
      .from('leave_quotas')
      .select(`
        *,
        leave_types:leave_type_id (code, name, description),
        users:user_id (employee_id, first_name, last_name, department)
      `)
      .eq('user_id', userId)
      .eq('fiscal_year', currentYear)
      .order('leave_types(code)', { ascending: true });

    if (error) throw error;

    return res.json({
      success: true,
      fiscal_year: currentYear,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get user leave quotas error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * POST /api/leave-quotas/calculate-days
 * คำนวณจำนวนวันทำงาน
 */
const calculateWorkingDays = async (req, res) => {
  try {
    const { start_date, end_date } = req.body;

    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'กรุณาระบุวันที่เริ่มต้นและสิ้นสุด'
      });
    }

    // เรียกใช้ function จาก database
    const { data, error } = await supabase
      .rpc('calculate_working_days', {
        p_start_date: start_date,
        p_end_date: end_date
      });

    if (error) throw error;

    return res.json({
      success: true,
      start_date,
      end_date,
      working_days: data
    });

  } catch (error) {
    console.error('Calculate working days error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getLeaveTypes,
  getLeaveTypeById,
  getMyLeaveQuotas,
  getUserLeaveQuotas,
  calculateWorkingDays
};
