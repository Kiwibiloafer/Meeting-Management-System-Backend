const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Configuration for new user
const NEW_USER_CONFIG = {
  // User details
  name: 'Admin User',
  nipp: 123321,
  email: 'admin@example.com',
  password: 'admin123',
  phone: '081234567890',
  status: 'active',
  
  // Department/Unit
  unitName: 'IT',
  unitDescription: 'Information Technology Department',
  
  // Role
  roleName: 'Super Admin',
  
  // Permissions (will be set for all menus)
  permissions: {
    add_data: true,
    view_data: 2, // 2 = Everyone, 3 = Only Self
    modify_data: 2,
    remove_data: 2
  }
};

async function createUserWithData() {
  try {
    console.log('🚀 Starting user creation with complete data setup...\n');

    // 1. Create or find Unit/Department
    console.log('📋 Step 1: Setting up Unit/Department...');
    let unit = await prisma.units.findFirst({
      where: { name: NEW_USER_CONFIG.unitName }
    });

    if (!unit) {
      unit = await prisma.units.create({
        data: {
          name: NEW_USER_CONFIG.unitName,
          description: NEW_USER_CONFIG.unitDescription,
          created_at: new Date(),
          updated_at: new Date()
        }
      });
      console.log(`✅ Created new unit: ${unit.name} (ID: ${unit.id_unit})`);
    } else {
      console.log(`✅ Found existing unit: ${unit.name} (ID: ${unit.id_unit})`);
    }

    // 2. Create or find Role
    console.log('\n👤 Step 2: Setting up Role...');
    let role = await prisma.roles.findFirst({
      where: { role_name: NEW_USER_CONFIG.roleName }
    });

    if (!role) {
      role = await prisma.roles.create({
        data: {
          role_name: NEW_USER_CONFIG.roleName,
          created_at: new Date(),
          updated_at: new Date()
        }
      });
      console.log(`✅ Created new role: ${role.role_name} (ID: ${role.id_role})`);
    } else {
      console.log(`✅ Found existing role: ${role.role_name} (ID: ${role.id_role})`);
    }

    // 3. Create or find Detail Permissions
    console.log('\n🔐 Step 3: Setting up Detail Permissions...');
    const detailPermissions = [
      { id: 1, detail: 'No Access' },
      { id: 2, detail: 'Everyone' },
      { id: 3, detail: 'Only Self' }
    ];

    for (const perm of detailPermissions) {
      await prisma.detail_permission.upsert({
        where: { id_detail_permission: perm.id },
        update: {
          detail: perm.detail,
          updatedAt: new Date()
        },
        create: {
          id_detail_permission: perm.id,
          detail: perm.detail,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    }
    console.log('✅ Detail permissions ready');

    // 4. Create or find Menus
    console.log('\n📱 Step 4: Setting up Menus...');
    const menus = [
      'dashboard',
      'meeting rooms',
      'landing',
      'meeting schedule',
      'facilities',
      'locations',
      'departments',
      'meeting approval',
      'users',
      'roles',
      'units'
    ];

    const createdMenus = [];
    for (const menuName of menus) {
      const existingMenu = await prisma.menu.findFirst({
        where: { menu: menuName }
      });
      
      let menu;
      if (!existingMenu) {
        menu = await prisma.menu.create({
          data: {
            menu: menuName,
            created_at: new Date(),
            updated_at: new Date()
          }
        });
      } else {
        menu = existingMenu;
      }
      createdMenus.push(menu);
    }
    console.log(`✅ Created/found ${createdMenus.length} menus`);

    // 5. Create Permissions for Role
    console.log('\n🔑 Step 5: Setting up Role Permissions...');
    for (const menu of createdMenus) {
      // Check if permission already exists
      const existingPermission = await prisma.permission.findFirst({
        where: {
          id_role: role.id_role,
          id_menu: menu.id_menu
        }
      });

      if (existingPermission) {
        // Update existing permission
        await prisma.permission.update({
          where: { id_permission: existingPermission.id_permission },
          data: {
            add_data: NEW_USER_CONFIG.permissions.add_data ? 't' : 'f',
            view_data: NEW_USER_CONFIG.permissions.view_data,
            modify_data: NEW_USER_CONFIG.permissions.modify_data,
            remove_data: NEW_USER_CONFIG.permissions.remove_data,
            updated_at: new Date()
          }
        });
      } else {
        // Create new permission
        await prisma.permission.create({
          data: {
            id_role: role.id_role,
            id_menu: menu.id_menu,
            add_data: NEW_USER_CONFIG.permissions.add_data ? 't' : 'f',
            view_data: NEW_USER_CONFIG.permissions.view_data,
            modify_data: NEW_USER_CONFIG.permissions.modify_data,
            remove_data: NEW_USER_CONFIG.permissions.remove_data,
            created_at: new Date(),
            updated_at: new Date()
          }
        });
      }
    }
    console.log(`✅ Created/updated permissions for role: ${role.role_name}`);

    // 6. Hash password
    console.log('\n🔒 Step 6: Hashing password...');
    const hashedPassword = await bcrypt.hash(NEW_USER_CONFIG.password, 10);
    console.log('✅ Password hashed successfully');

    // 7. Create User
    console.log('\n👤 Step 7: Creating User...');
    
    // Check if user already exists
    let user = await prisma.users.findFirst({
      where: {
        OR: [
          { email: NEW_USER_CONFIG.email },
          { nipp: NEW_USER_CONFIG.nipp }
        ]
      }
    });

    if (!user) {
      // Create new user
      user = await prisma.users.create({
        data: {
          id_unit: unit.id_unit,
          id_role: role.id_role,
          name: NEW_USER_CONFIG.name,
          nipp: NEW_USER_CONFIG.nipp,
          email: NEW_USER_CONFIG.email,
          password: hashedPassword,
          phone: NEW_USER_CONFIG.phone,
          status: NEW_USER_CONFIG.status,
          last_login: new Date(),
          created_at: new Date(),
          updated_at: new Date()
        },
        include: {
          units: true,
          roles: true
        }
      });
      console.log('✅ New user created successfully!');
    } else {
      // Update existing user
      user = await prisma.users.update({
        where: { id_user: user.id_user },
        data: {
          id_unit: unit.id_unit,
          id_role: role.id_role,
          name: NEW_USER_CONFIG.name,
          password: hashedPassword,
          phone: NEW_USER_CONFIG.phone,
          status: NEW_USER_CONFIG.status,
          updated_at: new Date()
        },
        include: {
          units: true,
          roles: true
        }
      });
      console.log('✅ Existing user updated successfully!');
    }

    console.log(`\n📊 User Details:`);
    console.log(`   Name: ${user.name}`);
    console.log(`   NIPP: ${user.nipp}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Phone: ${user.phone}`);
    console.log(`   Unit: ${user.units ? user.units.name : 'N/A'}`);
    console.log(`   Role: ${user.roles ? user.roles.role_name : 'N/A'}`);
    console.log(`   Status: ${user.status}`);

    console.log(`\n🔑 Login Credentials:`);
    console.log(`   Email: ${NEW_USER_CONFIG.email}`);
    console.log(`   Password: ${NEW_USER_CONFIG.password} (or your existing password if user was updated)`);

    console.log(`\n🎉 User setup completed successfully!`);
    console.log(`\n📝 Next steps:`);
    console.log(`   1. Start the backend server: npm run dev`);
    console.log(`   2. Start the frontend: cd ../meeting-fe-NEW && npm run dev`);
    console.log(`   3. Login at http://localhost:3000/login`);
    console.log(`   4. Use the credentials above to access the system`);

  } catch (error) {
    console.error('❌ Error creating user with data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Function to create multiple users with different roles (optional)
async function createMultipleUsers() {
  const users = [
    {
      name: 'Admin User',
      nipp: 1001,
      email: 'admin@company.com',
      password: 'admin123',
      phone: '081234567891',
      unitName: 'IT',
      roleName: 'Super Admin'
    },
    {
      name: 'Manager User',
      nipp: 1002,
      email: 'manager@company.com',
      password: 'manager123',
      phone: '081234567892',
      unitName: 'HR',
      roleName: 'Admin'
    },
    {
      name: 'PIC User',
      nipp: 1003,
      email: 'pic@company.com',
      password: 'pic123',
      phone: '081234567893',
      unitName: 'Finance',
      roleName: 'PIC'
    },
    {
      name: 'Receptionist User',
      nipp: 1004,
      email: 'receptionist@company.com',
      password: 'receptionist123',
      phone: '081234567894',
      unitName: 'IT',
      roleName: 'Resepsionis'
    }
  ];

  for (const userConfig of users) {
    console.log(`\n🔄 Creating user: ${userConfig.name}`);
    
    // Update global config
    Object.assign(NEW_USER_CONFIG, userConfig);
    
    try {
      await createUserWithData();
      console.log(`✅ Successfully created user: ${userConfig.name}`);
    } catch (error) {
      console.error(`❌ Failed to create user: ${userConfig.name}`, error.message);
    }
  }
}

// Function to create test data (empty as per user request)
async function createTestData() {
  console.log('\nℹ️  Test data creation skipped as per user request');
  return;
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--multiple')) {
    console.log('🚀 Creating multiple users with different roles...');
    await createMultipleUsers();
  } else if (args.includes('--test-data')) {
    console.log('⚠️  Test data creation is disabled as per user request');
  } else if (args.includes('--all')) {
    console.log('⚠️  --all flag is disabled as test data creation is not allowed');
    console.log('🚀 Creating multiple users instead...');
    await createMultipleUsers();
  } else {
    console.log('🚀 Creating single user with complete setup...');
    await createUserWithData();
  }
}

// Run the script
if (require.main === module) {
  main()
    .catch((e) => {
      console.error('❌ Script failed:', e);
      process.exit(1);
    });
}

module.exports = {
  createUserWithData,
  createMultipleUsers,
  createTestData
}; 