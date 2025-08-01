const prisma = require('../../config/prisma');

// Get all meeting rooms with detailed information
const getAllMeetingRooms = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for rooms menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for rooms' });
    }

    const meetingRooms = await prisma.room.findMany({
      include: {
        location: {
          select: {
            id_location: true,
            location: true,
            floor: true
          }
        },
        meetings: {
          where: {
            start_datetime: {
              gte: new Date(),
            },
          },
          select: {
            id_meeting: true,
            title: true,
            start_datetime: true,
            end_datetime: true,
            status: true,
          },
          orderBy: {
            start_datetime: 'asc',
          },
          take: 5, // Get only next 5 meetings
        },
        _count: {
          select: {
            meetings: true,
          }
        }
      },
      orderBy: {
        name: 'asc',
      }
    });

    // Get all facilities for mapping
    const allFacilities = await prisma.facility.findMany({
      select: {
        id_facilities: true,
        name: true,
      }
    });

    // Create facilities map
    const facilitiesMap = {};
    allFacilities.forEach(facility => {
      facilitiesMap[facility.id_facilities] = facility.name;
    });

    // Transform data to include availability status
    const roomsWithStatus = meetingRooms.map(room => {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get today's meetings for this room
      const todaysMeetings = room.meetings.filter(meeting => {
        const meetingDate = new Date(meeting.start_datetime);
        return meetingDate >= today && meetingDate < tomorrow;
      });

      // Calculate availability
      const isAvailable = todaysMeetings.length === 0;
      const nextMeeting = todaysMeetings.length > 0 ? todaysMeetings[0] : null;

      // Parse facilities from text field
      let facilities = [];
      if (room.id_facilities) {
        const facilityIds = room.id_facilities.split(',').map(id => id.trim());
        facilities = facilityIds.map(id => ({
          id: parseInt(id),
          name: facilitiesMap[parseInt(id)] || `Facility ${id}`,
          icon: 'building', // Default icon
        })).filter(f => f.name); // Only include facilities that exist
      }

      return {
        id: room.id_room,
        name: room.name,
        capacity: room.capacity,
        floor: room.location?.floor || 1, // Default floor if not set
        description: room.description || '',
        image: room.id_images, // Default image
        location: {
          id: room.location?.id_location,
          name: room.location?.location || 'Unknown Location',
        },
        facilities: facilities,
        status: room.status === 'unavailable'
          ? 'unavailable'
          : (isAvailable ? 'available' : 'fulled'),
        todaysMeetings: todaysMeetings,
        nextMeeting: nextMeeting,
        totalMeetings: room._count.meetings,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt,
      };
    });

    res.json(roomsWithStatus);
  } catch (error) {
    console.error('Error fetching meeting rooms:', error);
    res.status(500).json({ error: 'Failed to fetch meeting rooms' });
  }
};

// Get meeting room by ID with detailed information
const getMeetingRoomById = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for rooms menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for rooms' });
    }

    const { id } = req.params;
    
    const meetingRoom = await prisma.room.findUnique({
      where: {
        id_room: parseInt(id),
      },
      include: {
        location: {
          select: {
            id_location: true,
            location: true,
            floor: true
          }
        },
        meetings: {
          where: {
            start_datetime: {
              gte: new Date(),
            },
          },
          select: {
            id_meeting: true,
            title: true,
            start_datetime: true,
            end_datetime: true,
            status: true,
            participants: true,
            external: true,
            user: {
              select: {
                name: true,
              }
            }
          },
          orderBy: {
            start_datetime: 'asc',
          },
        },
        _count: {
          select: {
            meetings: true,
          }
        }
      }
    });

    if (!meetingRoom) {
      return res.status(404).json({ error: 'Meeting room not found' });
    }

    // Get all facilities for mapping
    const allFacilities = await prisma.facility.findMany({
      select: {
        id_facilities: true,
        name: true,
      }
    });

    // Create facilities map
    const facilitiesMap = {};
    allFacilities.forEach(facility => {
      facilitiesMap[facility.id_facilities] = facility.name;
    });

    // Calculate availability status
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaysMeetings = meetingRoom.meetings.filter(meeting => {
      const meetingDate = new Date(meeting.start_datetime);
      return meetingDate >= today && meetingDate < tomorrow;
    });

    const isAvailable = todaysMeetings.length === 0;
    const nextMeeting = todaysMeetings.length > 0 ? todaysMeetings[0] : null;

    // Parse facilities from text field
    let facilities = [];
    if (meetingRoom.id_facilities) {
      const facilityIds = meetingRoom.id_facilities.split(',').map(id => id.trim());
      facilities = facilityIds.map(id => ({
        id: parseInt(id),
        name: facilitiesMap[parseInt(id)] || `Facility ${id}`,
        icon: 'building', // Default icon
      })).filter(f => f.name); // Only include facilities that exist
    }

    const roomWithStatus = {
      id: meetingRoom.id_room,
      name: meetingRoom.name,
      capacity: meetingRoom.capacity,
      floor: meetingRoom.location?.floor || 1,
      description: meetingRoom.description || '',
      image: meetingRoom.id_images,
      location: {
        id: meetingRoom.location?.id_location,
        name: meetingRoom.location?.location || 'Unknown Location',
      },
      facilities: facilities,
      status: isAvailable ? 'available' : 'unavailable',
      todaysMeetings: todaysMeetings,
      nextMeeting: nextMeeting,
      totalMeetings: meetingRoom._count.meetings,
      createdAt: meetingRoom.createdAt,
      updatedAt: meetingRoom.updatedAt,
    };

    res.json(roomWithStatus);
  } catch (error) {
    console.error('Error fetching meeting room:', error);
    res.status(500).json({ error: 'Failed to fetch meeting room' });
  }
};

// Get meeting room availability for a specific date
const getMeetingRoomAvailability = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for rooms menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for rooms' });
    }

    const { id } = req.params;
    const { date } = req.query;
    
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const meetings = await prisma.meeting.findMany({
      where: {
        id_room: parseInt(id),
        start_datetime: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
      select: {
        id_meeting: true,
        title: true,
        start_datetime: true,
        end_datetime: true,
        status: true,
        participants: true,
        external: true,
        user: {
          select: {
            name: true,
          }
        }
      },
      orderBy: {
        start_datetime: 'asc',
      }
    });

    res.json({
      date: targetDate.toISOString().split('T')[0],
      meetings: meetings,
      totalMeetings: meetings.length,
    });
  } catch (error) {
    console.error('Error fetching meeting room availability:', error);
    res.status(500).json({ error: 'Failed to fetch meeting room availability' });
  }
};

// POST /api/meeting-rooms - Book a meeting room
const bookMeetingRoom = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add permission for rooms menu
    if (permission.add_data !== true) {
      return res.status(403).json({ error: 'No add permission for rooms' });
    }

    const { title, description, start_datetime, end_datetime, id_room, participants, external } = req.body;
    if (!title || !description || !start_datetime || !end_datetime || !id_room || participants === undefined) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check room availability
    const conflictingMeetings = await prisma.meeting.findMany({
      where: {
        id_room: parseInt(id_room),
        status: 'confirmed', // HANYA cek yang confirmed
        OR: [
          {
            start_datetime: {
              lte: new Date(start_datetime),
              lt: new Date(end_datetime)
            },
            end_datetime: {
              gt: new Date(start_datetime)
            }
          },
          {
            start_datetime: {
              lt: new Date(end_datetime)
            },
            end_datetime: {
              gte: new Date(end_datetime)
            }
          },
          {
            start_datetime: {
              gte: new Date(start_datetime)
            },
            end_datetime: {
              lte: new Date(end_datetime)
            }
          }
        ]
      }
    });

    if (conflictingMeetings.length > 0) {
      return res.status(400).json({ error: "Room is not available for the selected time" });
    }

    const newMeeting = await prisma.meeting.create({
      data: {
        title,
        description,
        start_datetime: new Date(start_datetime),
        end_datetime: new Date(end_datetime),
        id_room: parseInt(id_room),
        id_user: req.user.id_user,
        status: 'unconfirmed',
        participants: parseInt(participants),
        external: external || null
      }
    });

    res.status(201).json(newMeeting);
  } catch (error) {
    console.error("Error booking meeting room:", error);
    res.status(500).json({ error: "Failed to book meeting room" });
  }
};

module.exports = {
  getAllMeetingRooms,
  getMeetingRoomById,
  getMeetingRoomAvailability,
  bookMeetingRoom,
}; 