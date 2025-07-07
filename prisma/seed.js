const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Seed departments
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { id_department: 1 },
      update: {},
      create: {
        id_department: 1,
        name: 'IT',
        description: 'Handles all IT-related issues'
      }
    }),
    prisma.department.upsert({
      where: { id_department: 2 },
      update: {},
      create: {
        id_department: 2,
        name: 'HR',
        description: 'Human Resources and recruitment'
      }
    }),
    prisma.department.upsert({
      where: { id_department: 3 },
      update: {},
      create: {
        id_department: 3,
        name: 'Finance',
        description: 'Handles financial operations'
      }
    })
  ]);

  // Seed detail_permission
  const detailPermissions = await Promise.all([
    prisma.detailPermission.upsert({
      where: { id_detail_permission: 1 },
      update: {},
      create: {
        id_detail_permission: 1,
        detail: 'No Access'
      }
    }),
    prisma.detailPermission.upsert({
      where: { id_detail_permission: 2 },
      update: {},
      create: {
        id_detail_permission: 2,
        detail: 'Everyone'
      }
    }),
    prisma.detailPermission.upsert({
      where: { id_detail_permission: 3 },
      update: {},
      create: {
        id_detail_permission: 3,
        detail: 'Only Self'
      }
    })
  ]);

  // Seed facilities
  const facilities = await Promise.all([
    prisma.facility.upsert({
      where: { id_facilities: 1 },
      update: {},
      create: {
        id_facilities: 1,
        name: 'Projector'
      }
    }),
    prisma.facility.upsert({
      where: { id_facilities: 2 },
      update: {},
      create: {
        id_facilities: 2,
        name: 'Whiteboard'
      }
    }),
    prisma.facility.upsert({
      where: { id_facilities: 3 },
      update: {},
      create: {
        id_facilities: 3,
        name: 'Video Conference'
      }
    }),
    prisma.facility.upsert({
      where: { id_facilities: 4 },
      update: {},
      create: {
        id_facilities: 4,
        name: 'Air Conditioner'
      }
    }),
    prisma.facility.upsert({
      where: { id_facilities: 5 },
      update: {},
      create: {
        id_facilities: 5,
        name: 'CCTV'
      }
    }),
    prisma.facility.upsert({
      where: { id_facilities: 6 },
      update: {},
      create: {
        id_facilities: 6,
        name: 'testing'
      }
    })
  ]);

  // Seed images
  const images = await Promise.all([
    prisma.image.upsert({
      where: { id_images: 6 },
      update: {},
      create: {
        id_images: 6,
        path: '1750923245075-WhatsApp Image 2025-06-26 at 10.05.08.jpeg'
      }
    }),
    prisma.image.upsert({
      where: { id_images: 12 },
      update: {},
      create: {
        id_images: 12,
        path: '1751528980996-WhatsApp Image 2025-06-26 at 10.05.39.jpeg'
      }
    })
  ]);

  // Seed locations
  const locations = await Promise.all([
    prisma.location.upsert({
      where: { id_location: 5 },
      update: {},
      create: {
        id_location: 5,
        location: 'Head Office 2nd floor'
      }
    }),
    prisma.location.upsert({
      where: { id_location: 7 },
      update: {},
      create: {
        id_location: 7,
        location: 'Head Office 4th floor'
      }
    }),
    prisma.location.upsert({
      where: { id_location: 8 },
      update: {},
      create: {
        id_location: 8,
        location: 'Head Office 5th floor'
      }
    }),
    prisma.location.upsert({
      where: { id_location: 9 },
      update: {},
      create: {
        id_location: 9,
        location: 'Head Office 7th floor'
      }
    }),
    prisma.location.upsert({
      where: { id_location: 10 },
      update: {},
      create: {
        id_location: 10,
        location: 'OCC 3rd floor'
      }
    }),
    prisma.location.upsert({
      where: { id_location: 11 },
      update: {},
      create: {
        id_location: 11,
        location: 'St. Harjamukti'
      }
    })
  ]);

  // Seed menu
  const menus = await Promise.all([
    prisma.menu.upsert({
      where: { id_menu: 1 },
      update: {},
      create: {
        id_menu: 1,
        menu: 'users'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 2 },
      update: {},
      create: {
        id_menu: 2,
        menu: 'roles'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 3 },
      update: {},
      create: {
        id_menu: 3,
        menu: 'rooms'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 4 },
      update: {},
      create: {
        id_menu: 4,
        menu: 'meetings'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 5 },
      update: {},
      create: {
        id_menu: 5,
        menu: 'facilities'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 6 },
      update: {},
      create: {
        id_menu: 6,
        menu: 'locations'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 7 },
      update: {},
      create: {
        id_menu: 7,
        menu: 'dashboard'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 8 },
      update: {},
      create: {
        id_menu: 8,
        menu: 'departments'
      }
    }),
    prisma.menu.upsert({
      where: { id_menu: 9 },
      update: {},
      create: {
        id_menu: 9,
        menu: 'meeting approval'
      }
    })
  ]);

  // Seed roles
  const roles = await Promise.all([
    prisma.role.upsert({
      where: { id_role: 1 },
      update: {},
      create: {
        id_role: 1,
        role_name: 'admin'
      }
    }),
    prisma.role.upsert({
      where: { id_role: 2 },
      update: {},
      create: {
        id_role: 2,
        role_name: 'super admin'
      }
    }),
    prisma.role.upsert({
      where: { id_role: 3 },
      update: {},
      create: {
        id_role: 3,
        role_name: 'PIC'
      }
    }),
    prisma.role.upsert({
      where: { id_role: 4 },
      update: {},
      create: {
        id_role: 4,
        role_name: 'Resepsionis'
      }
    })
  ]);

  // Seed users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { id_user: 1 },
      update: {},
      create: {
        id_user: 1,
        id_department: 1,
        id_role: 1,
        name: 'Leann Nataly',
        nipp: 1001,
        email: 'leann@gmail.com',
        password: 'lean123',
        phone: '081294302419',
        status: 'active',
        last_login: new Date('2025-06-18 04:43:45.973425')
      }
    }),
    prisma.user.upsert({
      where: { id_user: 2 },
      update: {},
      create: {
        id_user: 2,
        id_department: 2,
        id_role: 2,
        name: 'Dino kuning',
        nipp: 1002,
        email: 'jimin@gmail.com',
        password: '$2b$10$nPQrqg7...',
        phone: '081294302419',
        status: 'active',
        last_login: new Date('2025-06-18 04:43:45.97676')
      }
    }),
    prisma.user.upsert({
      where: { id_user: 3 },
      update: {},
      create: {
        id_user: 3,
        id_department: 3,
        id_role: 4,
        name: 'Jamal',
        nipp: 1003,
        email: 'jamal@gmail.com',
        password: '$2b$10$fQQ5CS...',
        phone: '083456789012',
        status: 'inactive',
        last_login: new Date('2025-06-18 04:43:45.978789')
      }
    }),
    prisma.user.upsert({
      where: { id_user: 4 },
      update: {},
      create: {
        id_user: 4,
        id_department: 1,
        id_role: 2,
        name: 'Jamal',
        nipp: 12332,
        email: 'admin@example.com',
        password: '$2a$10$nyr.8S...',
        phone: '8123321123',
        status: 'active'
      }
    })
  ]);

  // Seed rooms
  const rooms = await Promise.all([
    prisma.room.upsert({
      where: { id_room: 1 },
      update: {},
      create: {
        id_room: 1,
        id_facilities: '1',
        name: 'Meeting Room A',
        capacity: 10,
        status: 'available'
      }
    }),
    prisma.room.upsert({
      where: { id_room: 2 },
      update: {},
      create: {
        id_room: 2,
        id_facilities: '2',
        name: 'Meeting Room B',
        capacity: 20,
        status: 'available'
      }
    }),
    prisma.room.upsert({
      where: { id_room: 3 },
      update: {},
      create: {
        id_room: 3,
        id_facilities: '3',
        name: 'Meeting Room C',
        capacity: 15,
        status: 'available',
        id_location: 5
      }
    }),
    prisma.room.upsert({
      where: { id_room: 4 },
      update: {},
      create: {
        id_room: 4,
        id_facilities: '1, 2, 3, 4',
        name: 'ruang sanggar buana',
        capacity: 30,
        status: 'available'
      }
    }),
    prisma.room.upsert({
      where: { id_room: 6 },
      update: {},
      create: {
        id_room: 6,
        id_facilities: '4, 5, 1',
        name: 'Coworking',
        capacity: 200,
        status: 'available',
        id_location: 5
      }
    }),
    prisma.room.upsert({
      where: { id_room: 7 },
      update: {},
      create: {
        id_room: 7,
        id_facilities: '5, 1, 3',
        name: 'sangah',
        capacity: 90,
        status: 'unavailable',
        id_location: 5,
        id_images: '12'
      }
    }),
    prisma.room.upsert({
      where: { id_room: 8 },
      update: {},
      create: {
        id_room: 8,
        id_facilities: '5, 4, 1, 3, 2',
        name: 'ruang sanggar',
        capacity: 50,
        status: 'available',
        id_location: 8
      }
    }),
    prisma.room.upsert({
      where: { id_room: 10 },
      update: {},
      create: {
        id_room: 10,
        id_facilities: '4, 5, 1, 3, 2',
        name: 'OCR7',
        capacity: 30,
        status: 'available',
        id_location: 7,
        id_images: '6'
      }
    })
  ]);

  // Seed meetings
  const meetings = await Promise.all([
    prisma.meeting.upsert({
      where: { id_meeting: 5 },
      update: {},
      create: {
        id_meeting: 5,
        id_room: 4,
        id_user: 1,
        title: 'Rapat Koordinasi',
        description: 'Bahas proyek semester depan',
        start_datetime: new Date('2025-06-18 07:00:00'),
        end_datetime: new Date('2025-06-18 08:00:00'),
        status: 'confirmed',
        participants: 2,
        external: '2,3'
      }
    }),
    prisma.meeting.upsert({
      where: { id_meeting: 6 },
      update: {},
      create: {
        id_meeting: 6,
        id_room: 2,
        id_user: 1,
        title: 'Weekly Meeting',
        description: 'Update mingguan tim',
        start_datetime: new Date('2025-06-19 09:00:00'),
        end_datetime: new Date('2025-06-19 10:30:00'),
        status: 'confirmed',
        participants: 2,
        external: '2'
      }
    }),
    prisma.meeting.upsert({
      where: { id_meeting: 7 },
      update: {},
      create: {
        id_meeting: 7,
        id_room: 3,
        id_user: 2,
        title: 'Presentasi Produk',
        description: 'Demo produk ke stakeholder',
        start_datetime: new Date('2025-06-20 13:00:00'),
        end_datetime: new Date('2025-06-20 15:00:00'),
        status: 'unconfirmed',
        participants: 1,
        external: '1,3,4'
      }
    }),
    prisma.meeting.upsert({
      where: { id_meeting: 8 },
      update: {},
      create: {
        id_meeting: 8,
        id_room: 1,
        id_user: 3,
        title: 'Sosialisasi',
        description: 'Sosialisasi sistem baru',
        start_datetime: new Date('2025-06-21 10:00:00'),
        end_datetime: new Date('2025-06-21 11:00:00'),
        status: 'canceled'
      }
    })
  ]);

  // Seed permissions
  const permissions = await Promise.all([
    // Super admin permissions
    prisma.permission.upsert({
      where: { id_permission: 121 },
      update: {},
      create: {
        id_permission: 121,
        id_menu: 1,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 122 },
      update: {},
      create: {
        id_permission: 122,
        id_menu: 2,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 123 },
      update: {},
      create: {
        id_permission: 123,
        id_menu: 3,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 124 },
      update: {},
      create: {
        id_permission: 124,
        id_menu: 4,
        id_role: 2,
        add_data: true,
        view_data: 3,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 125 },
      update: {},
      create: {
        id_permission: 125,
        id_menu: 5,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 126 },
      update: {},
      create: {
        id_permission: 126,
        id_menu: 6,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 127 },
      update: {},
      create: {
        id_permission: 127,
        id_menu: 7,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 128 },
      update: {},
      create: {
        id_permission: 128,
        id_menu: 8,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 129 },
      update: {},
      create: {
        id_permission: 129,
        id_menu: 9,
        id_role: 2,
        add_data: true,
        view_data: 2,
        modify_data: 2,
        remove_data: 2
      }
    }),
    // Resepsionis permissions (no access)
    prisma.permission.upsert({
      where: { id_permission: 41 },
      update: {},
      create: {
        id_permission: 41,
        id_menu: 1,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 42 },
      update: {},
      create: {
        id_permission: 42,
        id_menu: 2,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 43 },
      update: {},
      create: {
        id_permission: 43,
        id_menu: 3,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 44 },
      update: {},
      create: {
        id_permission: 44,
        id_menu: 4,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 45 },
      update: {},
      create: {
        id_permission: 45,
        id_menu: 5,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 46 },
      update: {},
      create: {
        id_permission: 46,
        id_menu: 6,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 47 },
      update: {},
      create: {
        id_permission: 47,
        id_menu: 7,
        id_role: 4,
        add_data: false
      }
    }),
    prisma.permission.upsert({
      where: { id_permission: 48 },
      update: {},
      create: {
        id_permission: 48,
        id_menu: 8,
        id_role: 4,
        add_data: false
      }
    })
  ]);

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 