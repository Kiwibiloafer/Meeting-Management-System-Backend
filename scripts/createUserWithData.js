const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Configuration for new user
const NEW_USER_CONFIG = {
  // User details
  name: 'Test User',
  nipp: 123321,
  email: 'test@example.com',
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
    let unit = await prisma.unit.findFirst({
      where: { name: NEW_USER_CONFIG.unitName }
    });

    if (!unit) {
      unit = await prisma.unit.create({
        data: {
          name: NEW_USER_CONFIG.unitName,
          description: NEW_USER_CONFIG.unitDescription
        }
      });
      console.log(`✅ Created new unit: ${unit.name} (ID: ${unit.id_unit})`);
    } else {
      console.log(`✅ Found existing unit: ${unit.name} (ID: ${unit.id_unit})`);
    }

    // 2. Create or find Role
    console.log('\n👤 Step 2: Setting up Role...');
    let role = await prisma.role.findFirst({
      where: { role_name: NEW_USER_CONFIG.roleName }
    });

    if (!role) {
      role = await prisma.role.create({
        data: {
          role_name: NEW_USER_CONFIG.roleName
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
      await prisma.detailPermission.upsert({
        where: { id_detail_permission: perm.id },
        update: {},
        create: {
          id_detail_permission: perm.id,
          detail: perm.detail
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
      const menu = await prisma.menu.upsert({
        where: { menu: menuName },
        update: {},
        create: { menu: menuName }
      });
      createdMenus.push(menu);
    }
    console.log(`✅ Created/found ${createdMenus.length} menus`);

    // 5. Create Permissions for Role
    console.log('\n🔑 Step 5: Setting up Role Permissions...');
    for (const menu of createdMenus) {
      await prisma.permission.upsert({
        where: {
          id_role_id_menu: {
            id_role: role.id_role,
            id_menu: menu.id_menu
          }
        },
        update: {
          add_data: NEW_USER_CONFIG.permissions.add_data,
          view_data: NEW_USER_CONFIG.permissions.view_data,
          modify_data: NEW_USER_CONFIG.permissions.modify_data,
          remove_data: NEW_USER_CONFIG.permissions.remove_data
        },
        create: {
          id_role: role.id_role,
          id_menu: menu.id_menu,
          add_data: NEW_USER_CONFIG.permissions.add_data,
          view_data: NEW_USER_CONFIG.permissions.view_data,
          modify_data: NEW_USER_CONFIG.permissions.modify_data,
          remove_data: NEW_USER_CONFIG.permissions.remove_data
        }
      });
    }
    console.log(`✅ Created permissions for role: ${role.role_name}`);

    // 6. Hash password
    console.log('\n🔒 Step 6: Hashing password...');
    const hashedPassword = await bcrypt.hash(NEW_USER_CONFIG.password, 10);
    console.log('✅ Password hashed successfully');

    // 7. Create User
    console.log('\n👤 Step 7: Creating User...');
    const user = await prisma.user.create({
      data: {
        name: NEW_USER_CONFIG.name,
        nipp: NEW_USER_CONFIG.nipp,
        email: NEW_USER_CONFIG.email,
        password: hashedPassword,
        phone: NEW_USER_CONFIG.phone,
        status: NEW_USER_CONFIG.status,
        id_unit: unit.id_unit,
        id_role: role.id_role,
        last_login: new Date()
      },
      include: {
        unit: true,
        role: true
      }
    });

    console.log(`✅ User created successfully!`);
    console.log(`\n📊 User Details:`);
    console.log(`   Name: ${user.name}`);
    console.log(`   NIPP: ${user.nipp}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Phone: ${user.phone}`);
    console.log(`   Unit: ${user.unit.name}`);
    console.log(`   Role: ${user.role.role_name}`);
    console.log(`   Status: ${user.status}`);

    console.log(`\n🔑 Login Credentials:`);
    console.log(`   NIPP: ${NEW_USER_CONFIG.nipp}`);
    console.log(`   Password: ${NEW_USER_CONFIG.password}`);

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

// Function to create multiple users with different roles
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

// Function to create test data (rooms, facilities, locations)
async function createTestData() {
  console.log('\n🏢 Creating test data (rooms, facilities, locations)...');

  try {
    // Create facilities
    const facilities = ['Projector', 'Whiteboard', 'Video Conference', 'Air Conditioner', 'Sound System', 'WiFi'];
    for (const facilityName of facilities) {
      await prisma.facility.upsert({
        where: { name: facilityName },
        update: {},
        create: { name: facilityName }
      });
    }
    console.log('✅ Facilities created');

    // Create locations
    const locations = [
      { location: 'Head Office', floor: 'Floor 1' },
      { location: 'Head Office', floor: 'Floor 2' },
      { location: 'Branch Office', floor: 'Floor 1' },
      { location: 'Branch Office', floor: 'Floor 2' }
    ];

    for (const loc of locations) {
      await prisma.location.upsert({
        where: { 
          location_floor: {
            location: loc.location,
            floor: loc.floor
          }
        },
        update: {},
        create: { 
          location: loc.location,
          floor: loc.floor
        }
      });
    }
    console.log('✅ Locations created');

    // Create rooms
    const rooms = [
      { name: 'Meeting Room A', capacity: 10, location: 'Head Office', floor: 'Floor 1' },
      { name: 'Meeting Room B', capacity: 20, location: 'Head Office', floor: 'Floor 1' },
      { name: 'Conference Room', capacity: 50, location: 'Head Office', floor: 'Floor 2' },
      { name: 'Training Room', capacity: 30, location: 'Branch Office', floor: 'Floor 1' }
    ];

    for (const room of rooms) {
      const location = await prisma.location.findFirst({
        where: { 
          location: room.location,
          floor: room.floor
        }
      });

      if (location) {
        await prisma.room.upsert({
          where: { name: room.name },
          update: {},
          create: {
            name: room.name,
            capacity: room.capacity,
            id_location: location.id_location,
            status: 'available'
          }
        });
      }
    }
    console.log('✅ Rooms created');

  } catch (error) {
    console.error('❌ Error creating test data:', error);
  }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--multiple')) {
    console.log('🚀 Creating multiple users with different roles...');
    await createMultipleUsers();
  } else if (args.includes('--test-data')) {
    console.log('🚀 Creating test data...');
    await createTestData();
  } else if (args.includes('--all')) {
    console.log('🚀 Creating everything (users + test data)...');
    await createTestData();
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