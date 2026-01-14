const { supabase } = require('../config/supabase');

/**
 * GET /api/dashboard/my-stats
 * สถิติส่วนตัว (User)
 */
const getMyStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const currentYear = new Date().getFullYear() + 543;

    // จำนวนคำขอลาของตัวเอง แบ่งตามสถานะ
    const { data: requests, error: requestsError } = await supabase
      .from('leave_requests')
      .select('status')
      .eq('user_id', userId);

    if (requestsError) throw requestsError;

    const stats = {
      draft: requests.filter(r => r.status === 'draft').length,
      pending: requests.filter(r => r.status === 'pending').length,
      approved: requests.filter(r => r.status === 'approved').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
      total: requests.length
    };

    // สิทธิ์การลาปีนี้
    const { data: quotas, error: quotasError } = await supabase
      .from('leave_quotas')
      .select(`
        *,
        leave_types:leave_type_id (code, name)
      `)
      .eq('user_id', userId)
      .eq('fiscal_year', currentYear);

    if (quotasError) throw quotasError;

    return res.json({
      success: true,
      data: {
        leave_requests: stats,
        leave_quotas: quotas,
        fiscal_year: currentYear
      }
    });

  } catch (error) {
    console.error('Get my stats error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/dashboard/department-stats
 * สถิติของแผนก (Supervisor)
 */
const getDepartmentStats = async (req, res) => {
  try {
    const userDepartment = req.user.department;

    // จำนวนพนักงานในแผนก
    const { count: employeeCount, error: employeeError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('department', userDepartment)
      .eq('is_active', true);

    if (employeeError) throw employeeError;

    // คำขอลาที่รออนุมัติ
    const { data: pendingRequests, error: pendingError } = await supabase
      .from('leave_requests')
      .select(`
        *,
        users:user_id (first_name, last_name, employee_id),
        leave_types:leave_type_id (code, name)
      `)
      .eq('status', 'pending')
      .eq('users.department', userDepartment)
      .order('submitted_at', { ascending: true });

    if (pendingError) throw pendingError;

    // สถิติการลาในเดือนนี้
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const { data: monthlyRequests, error: monthlyError } = await supabase
      .from('leave_requests')
      .select('status, users!inner(department)')
      .eq('users.department', userDepartment)
      .gte('created_at', startOfMonth);

    if (monthlyError) throw monthlyError;

    const monthlyStats = {
      total: monthlyRequests.length,
      approved: monthlyRequests.filter(r => r.status === 'approved').length,
      rejected: monthlyRequests.filter(r => r.status === 'rejected').length,
      pending: monthlyRequests.filter(r => r.status === 'pending').length
    };

    return res.json({
      success: true,
      data: {
        department: userDepartment,
        employee_count: employeeCount,
        pending_approvals: {
          count: pendingRequests.length,
          requests: pendingRequests
        },
        monthly_stats: monthlyStats
      }
    });

  } catch (error) {
    console.error('Get department stats error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/dashboard/system-stats
 * สถิติระบบทั้งหมด (Admin)
 */
const getSystemStats = async (req, res) => {
  try {
    // จำนวนผู้ใช้ทั้งหมด
    const { count: totalUsers, error: usersError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    if (usersError) throw usersError;

    // จำนวนคำขอลาทั้งหมด
    const { data: allRequests, error: requestsError } = await supabase
      .from('leave_requests')
      .select('status');

    if (requestsError) throw requestsError;

    const requestStats = {
      total: allRequests.length,
      draft: allRequests.filter(r => r.status === 'draft').length,
      pending: allRequests.filter(r => r.status === 'pending').length,
      approved: allRequests.filter(r => r.status === 'approved').length,
      rejected: allRequests.filter(r => r.status === 'rejected').length
    };

    // สถิติการอนุมัติ
    const { count: totalApprovals, error: approvalsError } = await supabase
      .from('approval_logs')
      .select('*', { count: 'exact', head: true });

    if (approvalsError) throw approvalsError;

    // แผนกที่มีคำขอลามากที่สุด
    const { data: departmentRequests, error: deptError } = await supabase
      .from('leave_requests')
      .select(`
        users!inner(department)
      `);

    if (deptError) throw deptError;

    const departmentCounts = {};
    departmentRequests.forEach(req => {
      const dept = req.users?.department;
      if (dept) {
        departmentCounts[dept] = (departmentCounts[dept] || 0) + 1;
      }
    });

    const topDepartments = Object.entries(departmentCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([department, count]) => ({ department, count }));

    return res.json({
      success: true,
      data: {
        total_users: totalUsers,
        leave_requests: requestStats,
        total_approvals: totalApprovals,
        top_departments: topDepartments
      }
    });

  } catch (error) {
    console.error('Get system stats error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/dashboard/recent-activity
 * กิจกรรมล่าสุด
 */
const getRecentActivity = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user.id;
    const { limit = 10 } = req.query;

    let query = supabase
      .from('approval_logs')
      .select(`
        *,
        leave_requests:request_id (request_number, start_date, end_date, status),
        approver:approver_id (first_name, last_name)
      `)
      .order('action_at', { ascending: false })
      .limit(parseInt(limit));

    // Supervisor เห็นเฉพาะของตัวเอง
    if (userRole === 'supervisor') {
      query = query.eq('approver_id', userId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return res.json({
      success: true,
      count: data.length,
      data
    });

  } catch (error) {
    console.error('Get recent activity error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getMyStats,
  getDepartmentStats,
  getSystemStats,
  getRecentActivity
};
