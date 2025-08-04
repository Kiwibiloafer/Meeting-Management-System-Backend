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
            name: true,
            location: {
              select: {
                location: true,
                floor: true
              }
            }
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
      organizer_name: meeting.user?.name,
      location: meeting.room?.location?.floor ? `${meeting.room?.location?.location} (Floor ${meeting.room?.location?.floor})` : meeting.room?.location?.location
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
            name: true,
            location: {
              select: {
                location: true,
                floor: true
              }
            }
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
      organizer_name: meeting.user?.name,
      location: meeting.room?.location?.floor ? `${meeting.room?.location?.location} (Floor ${meeting.room?.location?.floor})` : meeting.room?.location?.location
    }));

    console.log('Query result:', transformedMeetings);
    res.json(transformedMeetings);
  } catch (error) {
    console.error('Error fetching today\'s meetings:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/dashboard/meeting-dates - Get all dates that have meetings
exports.getMeetingDates = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Default to current month if no dates provided
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
    
    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: {
          gte: start,
          lte: end
        },
        status: 'confirmed'
      },
      select: {
        start_datetime: true
      },
      orderBy: {
        start_datetime: 'asc'
      }
    });

    // Extract unique dates
    const uniqueDates = [...new Set(meetings.map(m => 
      m.start_datetime.toISOString().split('T')[0]
    ))];

    res.json({ dates: uniqueDates });
  } catch (error) {
    console.error('Error fetching meeting dates:', error);
    res.status(500).json({ error: 'Failed to fetch meeting dates' });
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

exports.getDashboardSummary = async (req, res) => {
  try {
    // 1. Statistik ruangan
    const totalRooms = await prisma.room.count({
      where: {
        status: 'available'
      }
    });
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    // 2. Meetings hari ini
    const todayMeetings = await prisma.meeting.findMany({
      where: {
        start_datetime: { gte: startOfDay, lt: endOfDay },
        status: 'confirmed',
        room: {
          status: 'available'
        }
      },
      include: {
        room: { select: { name: true, location: { select: { location: true, floor: true } } } },
        user: { select: { name: true } }
      },
      orderBy: { start_datetime: 'asc' }
    });

    // 3. Meetings 3 hari ke depan
    const endUpcoming = new Date(today);
    endUpcoming.setDate(endUpcoming.getDate() + 4);
    const upcomingMeetings = await prisma.meeting.findMany({
      where: {
        start_datetime: { gte: startOfDay, lt: endUpcoming },
        status: 'confirmed',
        room: {
          status: 'available'
        }
      },
      include: {
        room: { select: { name: true, location: { select: { location: true, floor: true } } } },
        user: { select: { name: true } }
      },
      orderBy: { start_datetime: 'asc' }
    });

    // 4. Meetings per room (untuk chart)
    const meetingsByRoom = {};
    todayMeetings.forEach(m => {
      const roomName = m.room?.name || 'Unknown';
      meetingsByRoom[roomName] = (meetingsByRoom[roomName] || 0) + 1;
    });

    // 5. Hitung ruangan terpakai
    const usedRooms = Object.keys(meetingsByRoom).length;
    const availableRooms = totalRooms - usedRooms;
    const utilizationPercent = totalRooms > 0 ? Math.round((usedRooms / totalRooms) * 100) : 0;

    // 6. Format response
    res.json({
      stats: {
        totalRooms,
        usedRooms,
        availableRooms,
        utilizationPercent,
        meetingsByRoom
      },
      todayMeetings: todayMeetings.map(m => ({
        date: m.start_datetime.toISOString().split('T')[0],
        title: m.title,
        description: m.description,
        time: `${m.start_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${m.end_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        room: m.room?.name,
        pic: m.user?.name,
        participants: m.participants,
        location: m.room?.location?.floor ? `${m.room?.location?.location} (Floor ${m.room?.location?.floor})` : m.room?.location?.location
      })),
      upcomingMeetings: upcomingMeetings
        .filter(m => m.start_datetime > endOfDay) // exclude today
        .map(m => ({
          date: m.start_datetime.toISOString().split('T')[0],
          title: m.title,
          description: m.description,
          time: `${m.start_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${m.end_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          room: m.room?.name,
          pic: m.user?.name,
          participants: m.participants,
          location: m.room?.location?.floor ? `${m.room?.location?.location} (Floor ${m.room?.location?.floor})` : m.room?.location?.location
        }))
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
};

exports.getDashboardSummaryByDate = async (req, res) => {
  try {
    const dateStr = req.query.date;
    let baseDate = dateStr ? new Date(dateStr) : new Date();
    baseDate.setHours(0, 0, 0, 0);
    const startOfDay = new Date(baseDate);
    const endOfDay = new Date(baseDate);
    endOfDay.setDate(endOfDay.getDate() + 1);
    console.log('[DASHBOARD] startOfDay:', startOfDay, 'endOfDay:', endOfDay);

    // Statistik ruangan
    const totalRooms = await prisma.room.count({
      where: {
        status: {
          not: 'unavailable'
        }
      }
    });

    // Meetings di tanggal yang dipilih
    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: { gte: startOfDay, lt: endOfDay },
        status: 'confirmed',
        room: {
          status: 'available'
        }
      },
      include: {
        room: { select: { name: true, location: { select: { location: true, floor: true } } } },
        user: { select: { name: true } }
      },
      orderBy: { start_datetime: 'asc' }
    });

    console.log('DASHBOARD DEBUG: meetings found:', meetings.map(m => ({
      id: m.id_meeting,
      start_datetime: m.start_datetime,
      title: m.title
    })));

    // Meetings 3 hari ke depan dari tanggal yang dipilih
    const endUpcoming = new Date(endOfDay);
    endUpcoming.setDate(endUpcoming.getDate() + 3);
    const upcomingMeetings = await prisma.meeting.findMany({
      where: {
        start_datetime: { gt: endOfDay, lte: endUpcoming },
        status: 'confirmed',
        room: {
          status: 'available'
        }
      },
      include: {
        room: { select: { name: true, location: { select: { location: true, floor: true } } } },
        user: { select: { name: true } }
      },
      orderBy: { start_datetime: 'asc' }
    });

    // Meetings per room (untuk chart)
    const meetingsByRoom = {};
    meetings.forEach(m => {
      const roomName = m.room?.name || 'Unknown';
      meetingsByRoom[roomName] = (meetingsByRoom[roomName] || 0) + 1;
    });

    // Hitung ruangan terpakai
    const usedRooms = Object.keys(meetingsByRoom).length;
    const availableRooms = totalRooms - usedRooms;
    const utilizationPercent = totalRooms > 0 ? Math.round((usedRooms / totalRooms) * 100) : 0;

    // Format response
    res.json({
      stats: {
        totalRooms,
        usedRooms,
        availableRooms,
        utilizationPercent,
        meetingsByRoom
      },
      todayMeetings: meetings.map(m => ({
        date: m.start_datetime.toISOString().split('T')[0],
        title: m.title,
        description: m.description,
        time: `${m.start_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${m.end_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        room: m.room?.name,
        pic: m.user?.name,
        participants: m.participants,
        location: m.room?.location?.floor ? `${m.room?.location?.location} (Floor ${m.room?.location?.floor})` : m.room?.location?.location
      })),
      upcomingMeetings: upcomingMeetings.map(m => ({
        date: m.start_datetime.toISOString().split('T')[0],
        title: m.title,
        description: m.description,
        time: `${m.start_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${m.end_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        room: m.room?.name,
        pic: m.user?.name,
        participants: m.participants,
        location: m.room?.location?.floor ? `${m.room?.location?.location} (Floor ${m.room?.location?.floor})` : m.room?.location?.location
      }))
    });
  } catch (error) {
    console.error('Dashboard summary by date error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary by date' });
  }
}; 