const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Seed departments
  await prisma.department.upsert({
    where: { id_department: 1 },
    update: {},
    create: {
      id_department: 1,
      name: 'IT',
      description: 'Handles all IT-related issues'
    }
  });

  await prisma.department.upsert({
    where: { id_department: 2 },
    update: {},
    create: {
      id_department: 2,
      name: 'HR',
      description: 'Human Resources and recruitment'
    }
  });

  await prisma.department.upsert({
    where: { id_department: 3 },
    update: {},
    create: {
      id_department: 3,
      name: 'Finance',
      description: 'Handles financial operations'
    }
  });

  // Seed detail_permission
  await prisma.detailPermission.upsert({
    where: { id_detail_permission: 1 },
    update: {},
    create: {
      id_detail_permission: 1,
      detail: 'No Access'
    }
  });

  await prisma.detailPermission.upsert({
    where: { id_detail_permission: 2 },
    update: {},
    create: {
      id_detail_permission: 2,
      detail: 'Everyone'
    }
  });

  await prisma.detailPermission.upsert({
    where: { id_detail_permission: 3 },
    update: {},
    create: {
      id_detail_permission: 3,
      detail: 'Only Self'
    }
  });

  // Seed facilities
  await prisma.facility.upsert({
    where: { id_facilities: 1 },
    update: {},
    create: {
      id_facilities: 1,
      name: 'Projector'
    }
  });

  await prisma.facility.upsert({
    where: { id_facilities: 2 },
    update: {},
    create: {
      id_facilities: 2,
      name: 'Whiteboard'
    }
  });

  await prisma.facility.upsert({
    where: { id_facilities: 3 },
    update: {},
    create: {
      id_facilities: 3,
      name: 'Video Conference'
    }
  });

  await prisma.facility.upsert({
    where: { id_facilities: 4 },
    update: {},
    create: {
      id_facilities: 4,
      name: 'Air Conditioner'
    }
  });

  await prisma.facility.upsert({
    where: { id_facilities: 5 },
    update: {},
    create: {
      id_facilities: 5,
      name: 'Sound System'
    }
  });

  await prisma.facility.upsert({
    where: { id_facilities: 6 },
    update: {},
    create: {
      id_facilities: 6,
      name: 'WiFi'
    }
  });

  // Seed images
  await prisma.image.upsert({
    where: { id_images: 'room1.jpg' },
    update: {},
    create: {
      id_images: 'room1.jpg',
      url: '/images/room1.jpg'
    }
  });

  await prisma.image.upsert({
    where: { id_images: 'room2.jpg' },
    update: {},
    create: {
      id_images: 'room2.jpg',
      url: '/images/room2.jpg'
    }
  });

  // Seed locations
  await prisma.location.upsert({
    where: { id_location: 1 },
    update: {},
    create: {
      id_location: 1,
      location: 'Gedung A',
      floor: 1
    }
  });

  await prisma.location.upsert({
    where: { id_location: 2 },
    update: {},
    create: {
      id_location: 2,
      location: 'Gedung A',
      floor: 2
    }
  });

  await prisma.location.upsert({
    where: { id_location: 3 },
    update: {},
    create: {
      id_location: 3,
      location: 'Gedung B',
      floor: 1
    }
  });

  await prisma.location.upsert({
    where: { id_location: 4 },
    update: {},
    create: {
      id_location: 4,
      location: 'Gedung B',
      floor: 2
    }
  });

  await prisma.location.upsert({
    where: { id_location: 5 },
    update: {},
    create: {
      id_location: 5,
      location: 'Gedung C',
      floor: 1
    }
  });

  await prisma.location.upsert({
    where: { id_location: 6 },
    update: {},
    create: {
      id_location: 6,
      location: 'Gedung C',
      floor: 2
    }
  });

  // Seed menus
  await prisma.menu.upsert({
    where: { id_menu: 1 },
    update: {},
    create: {
      id_menu: 1,
      menu: 'dashboard'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 2 },
    update: {},
    create: {
      id_menu: 2,
      menu: 'meeting rooms'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 3 },
    update: {},
    create: {
      id_menu: 3,
      menu: 'landing'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 4 },
    update: {},
    create: {
      id_menu: 4,
      menu: 'meeting schedule'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 5 },
    update: {},
    create: {
      id_menu: 5,
      menu: 'facilities'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 6 },
    update: {},
    create: {
      id_menu: 6,
      menu: 'locations'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 7 },
    update: {},
    create: {
      id_menu: 7,
      menu: 'dashboard'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 8 },
    update: {},
    create: {
      id_menu: 8,
      menu: 'departments'
    }
  });

  await prisma.menu.upsert({
    where: { id_menu: 9 },
    update: {},
    create: {
      id_menu: 9,
      menu: 'meeting approval'
    }
  });

  // Seed roles
  await prisma.role.upsert({
    where: { id_role: 1 },
    update: {},
    create: {
      id_role: 1,
      role_name: 'admin'
    }
  });

  await prisma.role.upsert({
    where: { id_role: 2 },
    update: {},
    create: {
      id_role: 2,
      role_name: 'super admin'
    }
  });

  await prisma.role.upsert({
    where: { id_role: 3 },
    update: {},
    create: {
      id_role: 3,
      role_name: 'PIC'
    }
  });

  await prisma.role.upsert({
    where: { id_role: 4 },
    update: {},
    create: {
      id_role: 4,
      role_name: 'Resepsionis'
    }
  });

  // Seed users
  await prisma.user.upsert({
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
      photo: null
    }
  });

  await prisma.user.upsert({
    where: { id_user: 2 },
    update: {},
    create: {
      id_user: 2,
      id_department: 2,
      id_role: 2,
      name: 'Super Admin',
      nipp: 1002,
      email: 'admin@gmail.com',
      password: 'admin123',
      photo: null
    }
  });

  await prisma.user.upsert({
    where: { id_user: 3 },
    update: {},
    create: {
      id_user: 3,
      id_department: 3,
      id_role: 3,
      name: 'PIC User',
      nipp: 1003,
      email: 'pic@gmail.com',
      password: 'pic123',
      photo: null
    }
  });

  await prisma.user.upsert({
    where: { id_user: 4 },
    update: {},
    create: {
      id_user: 4,
      id_department: 1,
      id_role: 4,
      name: 'Resepsionis User',
      nipp: 1004,
      email: 'resepsionis@gmail.com',
      password: 'resepsionis123',
      photo: null
    }
  });

  // Seed rooms
  await prisma.room.upsert({
    where: { id_room: 1 },
    update: {},
    create: {
      id_room: 1,
      name: 'Meeting Room A',
      capacity: 10,
      floor: 1,
      description: 'Small meeting room for 10 people',
      id_images: 'room1.jpg',
      id_location: 1,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 2 },
    update: {},
    create: {
      id_room: 2,
      name: 'Meeting Room B',
      capacity: 20,
      floor: 1,
      description: 'Medium meeting room for 20 people',
      id_images: 'room2.jpg',
      id_location: 1,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 3 },
    update: {},
    create: {
      id_room: 3,
      name: 'Conference Room',
      capacity: 50,
      floor: 2,
      description: 'Large conference room for 50 people',
      id_images: 'room1.jpg',
      id_location: 2,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 4 },
    update: {},
    create: {
      id_room: 4,
      name: 'Training Room',
      capacity: 30,
      floor: 1,
      description: 'Training room for 30 people',
      id_images: 'room2.jpg',
      id_location: 3,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 5 },
    update: {},
    create: {
      id_room: 5,
      name: 'Board Room',
      capacity: 15,
      floor: 2,
      description: 'Executive board room for 15 people',
      id_images: 'room1.jpg',
      id_location: 3,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 6 },
    update: {},
    create: {
      id_room: 6,
      name: 'Interview Room',
      capacity: 5,
      floor: 1,
      description: 'Small interview room for 5 people',
      id_images: 'room2.jpg',
      id_location: 4,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 7 },
    update: {},
    create: {
      id_room: 7,
      name: 'Presentation Room',
      capacity: 40,
      floor: 2,
      description: 'Presentation room for 40 people',
      id_images: 'room1.jpg',
      id_location: 4,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 8 },
    update: {},
    create: {
      id_room: 8,
      name: 'Workshop Room',
      capacity: 25,
      floor: 1,
      description: 'Workshop room for 25 people',
      id_images: 'room2.jpg',
      id_location: 5,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 9 },
    update: {},
    create: {
      id_room: 9,
      name: 'Seminar Room',
      capacity: 100,
      floor: 2,
      description: 'Large seminar room for 100 people',
      id_images: 'room1.jpg',
      id_location: 5,
      status: 'available'
    }
  });

  await prisma.room.upsert({
    where: { id_room: 10 },
    update: {},
    create: {
      id_room: 10,
      name: 'Focus Group Room',
      capacity: 8,
      floor: 1,
      description: 'Focus group room for 8 people',
      id_images: 'room2.jpg',
      id_location: 6,
      status: 'available'
    }
  });

  // Seed meetings
  await prisma.meeting.upsert({
    where: { id_meeting: 1 },
    update: {},
    create: {
      id_meeting: 1,
      title: 'Weekly Team Meeting',
      description: 'Weekly team sync meeting',
      start_datetime: new Date('2024-01-15T09:00:00Z'),
      end_datetime: new Date('2024-01-15T10:00:00Z'),
      id_room: 1,
      id_user: 1,
      participants: 8,
      external: 'None',
      status: 'confirmed'
    }
  });

  await prisma.meeting.upsert({
    where: { id_meeting: 2 },
    update: {},
    create: {
      id_meeting: 2,
      title: 'Project Review',
      description: 'Monthly project review meeting',
      start_datetime: new Date('2024-01-16T14:00:00Z'),
      end_datetime: new Date('2024-01-16T16:00:00Z'),
      id_room: 2,
      id_user: 2,
      participants: 15,
      external: 'Client A',
      status: 'confirmed'
    }
  });

  await prisma.meeting.upsert({
    where: { id_meeting: 3 },
    update: {},
    create: {
      id_meeting: 3,
      title: 'Training Session',
      description: 'New employee training session',
      start_datetime: new Date('2024-01-17T10:00:00Z'),
      end_datetime: new Date('2024-01-17T12:00:00Z'),
      id_room: 4,
      id_user: 3,
      participants: 25,
      external: 'None',
      status: 'confirmed'
    }
  });

  await prisma.meeting.upsert({
    where: { id_meeting: 4 },
    update: {},
    create: {
      id_meeting: 4,
      title: 'Board Meeting',
      description: 'Monthly board meeting',
      start_datetime: new Date('2024-01-18T13:00:00Z'),
      end_datetime: new Date('2024-01-18T15:00:00Z'),
      id_room: 5,
      id_user: 2,
      participants: 12,
      external: 'Board Members',
      status: 'confirmed'
    }
  });

  // Seed permissions for Super Admin (all access)
  await prisma.permission.upsert({
    where: { id_permission: 1 },
    update: {},
    create: {
      id_permission: 1,
      id_menu: 1,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 2 },
    update: {},
    create: {
      id_permission: 2,
      id_menu: 2,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 3 },
    update: {},
    create: {
      id_permission: 3,
      id_menu: 3,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 4 },
    update: {},
    create: {
      id_permission: 4,
      id_menu: 4,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 5 },
    update: {},
    create: {
      id_permission: 5,
      id_menu: 5,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 6 },
    update: {},
    create: {
      id_permission: 6,
      id_menu: 6,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 7 },
    update: {},
    create: {
      id_permission: 7,
      id_menu: 7,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 8 },
    update: {},
    create: {
      id_permission: 8,
      id_menu: 8,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

  await prisma.permission.upsert({
    where: { id_permission: 9 },
    update: {},
    create: {
      id_permission: 9,
      id_menu: 9,
      id_role: 2,
      add_data: true,
      view_data: 2,
      modify_data: 2,
      remove_data: 2
    }
  });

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