const prisma = require('../../config/prisma');
const { getFacilityNames } = require('./room.controller');

exports.getUpcomingMeetings = async (req, res) => {
  try {
    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: {
          gt: new Date()
        },
        status: 'confirmed'
      },
      include: {
        room: {
          select: {
            name: true
          }
        },
        user: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        start_datetime: 'asc'
      },
      take: 5
    });

    // Transform data to match expected format
    const transformedMeetings = meetings.map(meeting => ({
      ...meeting,
      room_name: meeting.room?.name,
      organizer_name: meeting.user?.name
    }));

    console.log('Query result:', transformedMeetings);
    res.json(transformedMeetings);
  } catch (error) {
    console.error('Error fetching upcoming meetings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getTodayMeetings = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: {
          gte: startOfDay,
          lt: endOfDay
        },
        status: 'confirmed'
      },
      include: {
        room: {
          select: {
            name: true
          }
        },
        user: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        start_datetime: 'asc'
      }
    });

    // Transform data to match expected format
    const transformedMeetings = meetings.map(meeting => ({
      ...meeting,
      room_name: meeting.room?.name,
      organizer_name: meeting.user?.name
    }));

    console.log('Query result:', transformedMeetings);
    res.json(transformedMeetings);
  } catch (error) {
    console.error('Error fetching today\'s meetings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getAvailableRooms = async (req, res) => {
  try {
    // Get rooms that are currently booked
    const bookedRoomIds = await prisma.meeting.findMany({
      where: {
        status: 'confirmed',
        start_datetime: {
          lte: new Date()
        },
        end_datetime: {
          gt: new Date()
        }
      },
      select: {
        id_room: true
      }
    });

    const bookedIds = bookedRoomIds.map(meeting => meeting.id_room);

    const rooms = await prisma.room.findMany({
      where: {
        status: 'available',
        id_room: {
          notIn: bookedIds
        }
      },
      include: {
        location: {
          select: {
            location: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    // Transform data to match expected format
    const transformedRooms = await Promise.all(rooms.map(async room => ({
      ...room,
      location: room.location?.location,
      facility_name: (await getFacilityNames(room.id_facilities)).join(', ')
    })));

    res.json(transformedRooms);
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}; 