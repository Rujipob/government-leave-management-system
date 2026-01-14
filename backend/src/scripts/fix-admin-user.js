const { supabaseAdmin } = require('../config/supabase');

async function fixAdminUser() {
  try {
    console.log('🔧 Fixing admin user...\n');
    
    // ลบ admin user เก่า
    const { data: users } = await supabaseAdmin.auth.admin.listUsers();
    const admin = users.users.find(u => u.email === 'admin@gov.go.th');
    
    if (admin) {
      console.log('🗑️  Deleting old admin user...');
      await supabaseAdmin.auth.admin.deleteUser(admin.id);
      console.log('✅ Deleted\n');
    }
    
    // สร้าง admin user ใหม่
    console.log('📝 Creating new admin user...');
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: 'admin@gov.go.th',
      password: 'demo123',
      email_confirm: true,
      user_metadata: {
        employee_id: 'EMP001',
        first_name: 'สมชาย',
        last_name: 'ใจดี',
        role: 'admin'
      }
    });
    
    if (error) {
      console.error('❌ Error:', error.message);
    } else {
      console.log('✅ Created admin user successfully!\n');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Email: admin@gov.go.th');
      console.log('Password: demo123');
      console.log('Auth ID:', data.user.id);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    }
  } catch (err) {
    console.error('❌ Failed:', err.message);
  }
  
  process.exit(0);
}

fixAdminUser();
