const { supabase, supabaseAdmin } = require('../config/supabase');

/**
 * Login
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ตรวจสอบ user ในระบบ
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single();

    if (userError || !userData) {
      return res.status(401).json({
        success: false,
        error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
      });
    }

    // Login ผ่าน Supabase Auth (สำหรับ demo ใช้ email/password เดียวกัน)
    // ในการใช้งานจริงควรมีระบบสร้าง password แยก
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: password || 'demo123' // Demo password
    });

    if (authError) {
      return res.status(401).json({
        success: false,
        error: 'การเข้าสู่ระบบล้มเหลว',
        details: authError.message
      });
    }

    return res.json({
      success: true,
      message: 'เข้าสู่ระบบสำเร็จ',
      data: {
        user: {
          id: userData.id,
          employee_id: userData.employee_id,
          email: userData.email,
          full_name: `${userData.title} ${userData.first_name} ${userData.last_name}`,
          department: userData.department,
          position: userData.position,
          role: userData.role
        },
        session: authData.session
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
    });
  }
};

/**
 * Logout
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'การออกจากระบบล้มเหลว'
      });
    }

    return res.json({
      success: true,
      message: 'ออกจากระบบสำเร็จ'
    });

  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      error: 'เกิดข้อผิดพลาดในการออกจากระบบ'
    });
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  try {
    const user = req.user; // จาก authenticate middleware

    return res.json({
      success: true,
      data: {
        id: user.id,
        employee_id: user.employee_id,
        citizen_id: user.citizen_id,
        email: user.email,
        title: user.title,
        first_name: user.first_name,
        last_name: user.last_name,
        full_name: `${user.title} ${user.first_name} ${user.last_name}`,
        department: user.department,
        position: user.position,
        position_level: user.position_level,
        role: user.role,
        hire_date: user.hire_date,
        is_active: user.is_active
      }
    });

  } catch (error) {
    console.error('Get me error:', error);
    return res.status(500).json({
      success: false,
      error: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้'
    });
  }
};

/**
 * Change password
 * POST /api/auth/change-password
 */
const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    // ตรวจสอบ password ปัจจุบัน
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: req.user.email,
      password: current_password
    });

    if (signInError) {
      return res.status(401).json({
        success: false,
        error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง'
      });
    }

    // เปลี่ยนรหัสผ่าน
    const { error: updateError } = await supabase.auth.updateUser({
      password: new_password
    });

    if (updateError) {
      return res.status(500).json({
        success: false,
        error: 'การเปลี่ยนรหัสผ่านล้มเหลว'
      });
    }

    return res.json({
      success: true,
      message: 'เปลี่ยนรหัสผ่านสำเร็จ'
    });

  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({
      success: false,
      error: 'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน'
    });
  }
};

module.exports = {
  login,
  logout,
  getMe,
  changePassword
};
