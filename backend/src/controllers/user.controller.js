const { supabase, supabaseAdmin } = require('../config/supabase');

/**
 * GET /api/users
 * ดูรายการผู้ใช้ทั้งหมด (Admin/Supervisor)
 */
const getAllUsers = async (req, res) => {
  try {
    const { department, role, is_active, search } = req.query;
    const userRole = req.user.role;

    let query = supabase
      .from('users')
      .select('*')
      .order('employee_id', { ascending: true });

    // Filters
    if (department) query = query.eq('department', department);
    if (role) query = query.eq('role', role);
    if (is_active !== undefined) query = query.eq('is_active', is_active === 'true');

    // Search ชื่อหรือรหัสพนักงาน
    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,employee_id.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    // ซ่อน password ออก
    const users = data.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    return res.json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * GET /api/users/:id
 * ดูรายละเอียดผู้ใช้
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบผู้ใช้นี้'
      });
    }

    // ซ่อน password
    const { password, ...userWithoutPassword } = data;

    return res.json({
      success: true,
      data: userWithoutPassword
    });

  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * POST /api/users
 * สร้างผู้ใช้ใหม่ (Admin only)
 */
const createUser = async (req, res) => {
  try {
    const {
      employee_id,
      email,
      password,
      citizen_id,
      title,
      first_name,
      last_name,
      birth_date,
      hire_date,
      department,
      position,
      role,
      phone,
      mobile
    } = req.body;

    // ตรวจสอบ email ซ้ำ
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'อีเมลนี้ถูกใช้งานแล้ว'
      });
    }

    // สร้าง user ใน database
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([{
        employee_id,
        email,
        password, // ควรทำ hash ก่อน แต่ตอนนี้ให้ Supabase Auth จัดการ
        citizen_id,
        title,
        first_name,
        last_name,
        birth_date,
        hire_date,
        department,
        position,
        role: role || 'user',
        phone,
        mobile,
        is_active: true
      }])
      .select()
      .single();

    if (insertError) throw insertError;

    // สร้าง Auth user ใน Supabase (ถ้าต้องการ)
    try {
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          employee_id,
          first_name,
          last_name,
          role
        }
      });

      if (authError) {
        console.warn('Auth user creation warning:', authError);
      }
    } catch (authErr) {
      console.warn('Could not create auth user:', authErr);
    }

    // Initialize leave quotas
    const currentYear = new Date().getFullYear() + 543;
    await supabase.rpc('initialize_leave_quotas', {
      p_user_id: newUser.id,
      p_fiscal_year: currentYear
    });

    // ซ่อน password
    const { password: _, ...userWithoutPassword } = newUser;

    return res.status(201).json({
      success: true,
      message: 'สร้างผู้ใช้สำเร็จ',
      data: userWithoutPassword
    });

  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'เกิดข้อผิดพลาดในการสร้างผู้ใช้'
    });
  }
};

/**
 * PUT /api/users/:id
 * แก้ไขข้อมูลผู้ใช้ (Admin only)
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    // ลบฟิลด์ที่ห้ามแก้
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.password; // ใช้ endpoint เปลี่ยนรหัสผ่านแยก
    delete updateData.created_at;
    delete updateData.updated_at;

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบผู้ใช้นี้'
      });
    }

    // ซ่อน password
    const { password, ...userWithoutPassword } = data;

    return res.json({
      success: true,
      message: 'แก้ไขข้อมูลผู้ใช้สำเร็จ',
      data: userWithoutPassword
    });

  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * DELETE /api/users/:id
 * ลบผู้ใช้ (Soft delete - Admin only)
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete
    const { data, error } = await supabase
      .from('users')
      .update({ is_active: false })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'ไม่พบผู้ใช้นี้'
      });
    }

    return res.json({
      success: true,
      message: 'ลบผู้ใช้สำเร็จ (Soft delete)'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
