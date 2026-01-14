/**
 * สคริปต์สร้าง Supabase Auth Users สำหรับ Demo
 * จะสร้างผู้ใช้ใน Supabase Auth ให้ตรงกับข้อมูลใน users table
 * รหัสผ่านทั้งหมดคือ: demo123
 */

const { supabaseAdmin } = require('../config/supabase');

const demoUsers = [
  {
    email: 'admin@gov.go.th',
    password: 'demo123',
    employee_id: 'EMP001',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    role: 'admin'
  },
  {
    email: 'supervisor@gov.go.th',
    password: 'demo123',
    employee_id: 'EMP002',
    first_name: 'สมหญิง',
    last_name: 'รักงาน',
    role: 'supervisor'
  },
  {
    email: 'somsri@gov.go.th',
    password: 'demo123',
    employee_id: 'EMP003',
    first_name: 'สมศรี',
    last_name: 'ขยัน',
    role: 'user'
  },
  {
    email: 'somsak@gov.go.th',
    password: 'demo123',
    employee_id: 'EMP004',
    first_name: 'สมศักดิ์',
    last_name: 'มานะ',
    role: 'user'
  },
  {
    email: 'somying@gov.go.th',
    password: 'demo123',
    employee_id: 'EMP005',
    first_name: 'สมหวัง',
    last_name: 'ดีงาม',
    role: 'user'
  },
  {
    email: 'mana@gov.go.th',
    password: 'demo123',
    employee_id: 'EMP006',
    first_name: 'มานะ',
    last_name: 'พัฒนา',
    role: 'user'
  }
];

async function setupAuthUsers() {
  console.log('🔧 เริ่มสร้าง Supabase Auth Users...\n');

  for (const user of demoUsers) {
    try {
      console.log(`📝 กำลังสร้าง: ${user.email} (${user.role})...`);

      // ลองลบ user เก่าก่อน (ถ้ามี)
      try {
        const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
        const existingUser = existingUsers.users.find(u => u.email === user.email);
        
        if (existingUser) {
          console.log(`   ⚠️  พบ user เดิม - กำลังลบ...`);
          await supabaseAdmin.auth.admin.deleteUser(existingUser.id);
          console.log(`   ✅ ลบ user เดิมสำเร็จ`);
        }
      } catch (deleteErr) {
        // ถ้าลบไม่ได้ก็ข้าม
      }

      // สร้าง user ใหม่
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          employee_id: user.employee_id,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role
        }
      });

      if (authError) {
        console.error(`   ❌ สร้างไม่สำเร็จ: ${authError.message}`);
      } else {
        console.log(`   ✅ สร้างสำเร็จ! Auth ID: ${authUser.user.id}`);
      }

    } catch (error) {
      console.error(`   ❌ เกิดข้อผิดพลาด: ${error.message}`);
    }

    console.log(''); // บรรทัดว่าง
  }

  console.log('✨ เสร็จสิ้น!\n');
  console.log('📋 ข้อมูลการเข้าสู่ระบบ:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin:      admin@gov.go.th      / demo123');
  console.log('Supervisor: supervisor@gov.go.th / demo123');
  console.log('User 1:     somsri@gov.go.th     / demo123');
  console.log('User 2:     somsak@gov.go.th     / demo123');
  console.log('User 3:     somying@gov.go.th    / demo123');
  console.log('User 4:     mana@gov.go.th       / demo123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

// เรียกใช้งาน
setupAuthUsers()
  .then(() => {
    console.log('👍 สามารถเข้าสู่ระบบได้แล้ว!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ เกิดข้อผิดพลาด:', err);
    process.exit(1);
  });
