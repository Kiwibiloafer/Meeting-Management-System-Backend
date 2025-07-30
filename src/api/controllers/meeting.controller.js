const prisma = require('../../config/prisma');

// GET /api/meetings
exports.getAllMeetings = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    
    let meetings;
    if (permission.view_data === 3) {
      // Only self
      meetings = await prisma.meeting.findMany({
        where: {
          id_user: req.user.id_user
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
          start_datetime: 'desc'
        }
      });
    } else if (permission.view_data === 2) {
      // Everyone
      meetings = await prisma.meeting.findMany({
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
          start_datetime: 'desc'
        }
      });
    } else {
      return res.status(403).json({ error: 'No view permission' });
    }

    // Transform data to match expected format
    const transformedMeetings = meetings.map(meeting => ({
      ...meeting,
      room_name: meeting.room?.name,
      pic_name: meeting.user?.name,
      id_room: meeting.id_room // pastikan id_room ikut di-respond
    }));

    res.json(transformedMeetings);
  } catch (error) {
    console.error("Error fetching meetings:", error);
    res.status(500).json({ error: "Error fetching meetings" });
  }
};

// GET /api/meetings/by-date
exports.getMeetingsByDate = async (req, res) => {
  let { date } = req.query;
  if (Array.isArray(date)) date = date[0];
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ error: 'Date is required' });
  }
  
  try {
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: {
          gte: startDate,
          lt: endDate
        },
        status: {
          in: ['confirmed', 'unconfirmed']
        }
      }
    });

    res.json(meetings);
  } catch (error) {
    console.error('Error fetching meetings by date:', error);
    res.status(500).json({ error: 'Failed to fetch meetings by date' });
  }
};

// GET /api/meetings/schedule
exports.getMeetingSchedule = async (req, res) => {
  try {
    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: {
          gte: new Date()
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
      id_meeting: meeting.id_meeting,
      title: meeting.title,
      description: meeting.description,
      start_datetime: meeting.start_datetime,
      end_datetime: meeting.end_datetime,
      room_name: meeting.room?.name,
      pic_name: meeting.user?.name,
      status: meeting.status
    }));

    res.json(transformedMeetings);
  } catch (error) {
    console.error("Error fetching meeting schedule:", error);
    res.status(500).json({ error: "Failed to fetch meeting schedule" });
  }
};

// GET /api/meetings/:id
exports.getMeetingById = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }

    const meeting = await prisma.meeting.findUnique({
      where: {
        id_meeting: meetingId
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
      }
    });

    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    // Transform data to match expected format
    const transformedMeeting = {
      ...meeting,
      room_name: meeting.room?.name,
      pic_name: meeting.user?.name
    };

    res.json(transformedMeeting);
  } catch (error) {
    console.error("Error fetching meeting:", error);
    res.status(500).json({ error: "Failed to fetch meeting" });
  }
};

// POST /api/meetings
exports.createMeeting = async (req, res) => {
  try {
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
    console.error("Error creating meeting:", error);
    res.status(500).json({ error: "Failed to create meeting" });
  }
};

// PUT /api/meetings/:id
exports.updateMeeting = async (req, res) => {
  console.log('LOG: MASUK CONTROLLER updateMeeting, user:', req.user, 'params:', req.params, 'body:', req.body);
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }

    const { title, description, start_datetime, end_datetime, id_room, participants, external } = req.body;
    console.log('LOG: Parsed body data:', { title, description, start_datetime, end_datetime, id_room, participants, external });
    
    if (!title || !description || !start_datetime || !end_datetime || !id_room || participants === undefined) {
      console.log('LOG: Missing required fields');
      return res.status(400).json({ error: "All fields are required" });
    }

    let permission = req.permission;
    if (!permission) {
      // Fallback: ambil permission ulang dari DB jika hilang
      console.log('LOG: req.permission hilang di controller, ambil ulang dari DB');
      const prisma = require('../../config/prisma');
      const userRole = req.user.id_role;
      // Cari id_menu untuk menu "meetings"
      const menu = await prisma.menu.findFirst({ where: { menu: 'meetings' } });
      if (menu && userRole) {
        permission = await prisma.permission.findFirst({ where: { id_role: userRole, id_menu: menu.id_menu } });
      }
      if (!permission) {
        console.log('LOG: Tetap tidak dapat permission setelah fallback');
        return res.status(403).json({ error: 'No permission' });
      }
    }

    // Check if meeting exists and user has permission
    console.log('LOG: Permission check - modify_data:', permission.modify_data, 'user_id:', req.user.id_user);
    
    let existingMeeting;
    if (permission.modify_data === 3) {
      existingMeeting = await prisma.meeting.findFirst({
        where: {
          id_meeting: meetingId,
          id_user: req.user.id_user
        }
      });
      console.log('LOG: Found meeting with user ownership:', existingMeeting);
    } else if (permission.modify_data === 2) {
      existingMeeting = await prisma.meeting.findUnique({
        where: {
          id_meeting: meetingId
        }
      });
      console.log('LOG: Found meeting with admin permission:', existingMeeting);
    } else {
      console.log('LOG: No modify permission');
      return res.status(403).json({ error: 'No modify permission' });
    }

    if (!existingMeeting) {
      console.log('LOG: Meeting not found or no permission to update');
      return res.status(404).json({ error: "Meeting not found or you don't have permission to update it" });
    }
    
    console.log('LOG: Meeting found and permission granted, proceeding with update');

    // Check room availability (excluding current meeting)
    // Only check conflicts with confirmed meetings, not unconfirmed ones
    console.log('LOG: Checking room availability for room:', id_room, 'meeting:', meetingId, 'time:', start_datetime, 'to', end_datetime);
    
    const conflictingMeetings = await prisma.meeting.findMany({
      where: {
        id_room: parseInt(id_room),
        id_meeting: {
          not: meetingId
        },
        status: 'confirmed', // Only check confirmed meetings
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

    console.log('LOG: Found conflicting meetings:', conflictingMeetings.length, conflictingMeetings);

    if (conflictingMeetings.length > 0) {
      console.log('LOG: Room conflict detected, returning error');
      return res.status(400).json({ error: "Room is not available for the selected time" });
    }
    
    console.log('LOG: No conflicts found, proceeding with update');

    // Update meeting
    const updatedMeeting = await prisma.meeting.update({
      where: {
        id_meeting: meetingId
      },
      data: {
        title,
        description,
        start_datetime: new Date(start_datetime),
        end_datetime: new Date(end_datetime),
        id_room: parseInt(id_room),
        participants: parseInt(participants),
        external: external || null
      }
    });

    res.json(updatedMeeting);
    console.log('LOG: Update meeting success', updatedMeeting);
  } catch (error) {
    console.error("Error updating meeting:", error);
    res.status(500).json({ error: "Failed to update meeting" });
  }
};

// PUT /api/meetings/:id/cancel
exports.cancelMeeting = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    const userId = req.user.id_user;
    // Check if meeting exists and belongs to the user
    const checkResult = await prisma.meeting.findFirst({
      where: {
        id_meeting: meetingId,
        id_user: userId
      }
    });
    if (!checkResult) {
      return res.status(404).json({ 
        error: "Meeting not found or you don't have permission to cancel it" 
      });
    }
    // Update meeting status to cancelled
    const result = await prisma.meeting.update({
      where: {
        id_meeting: meetingId,
        id_user: userId
      },
      data: {
        status: 'canceled'
      }
    });
    if (!result) {
      return res.status(500).json({ error: "Failed to cancel meeting" });
    }
    res.json({ 
      message: "Meeting cancelled successfully",
      meeting: result
    });
  } catch (error) {
    console.error("Error cancelling meeting:", error);
    res.status(500).json({ error: "Failed to cancel meeting" });
  }
};

// DELETE /api/meetings/:id
exports.deleteMeeting = async (req, res) => {
  console.log('LOG: MASUK CONTROLLER deleteMeeting, user:', req.user, 'params:', req.params);
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }

    let permission = req.permission;
    if (!permission) {
      // Fallback: ambil permission ulang dari DB jika hilang
      console.log('LOG: req.permission hilang di controller, ambil ulang dari DB');
      const prisma = require('../../config/prisma');
      const userRole = req.user.id_role;
      // Cari id_menu untuk menu "meetings"
      const menu = await prisma.menu.findFirst({ where: { menu: 'meetings' } });
      if (menu && userRole) {
        permission = await prisma.permission.findFirst({ where: { id_role: userRole, id_menu: menu.id_menu } });
      }
      if (!permission) {
        console.log('LOG: Tetap tidak dapat permission setelah fallback');
        return res.status(403).json({ error: 'No permission' });
      }
    }

    if (permission.remove_data !== 2) {
      console.log('LOG: No remove permission in controller');
      return res.status(403).json({ error: 'No remove permission' });
    }

    // Check if meeting exists
    const existingMeeting = await prisma.meeting.findUnique({
      where: {
        id_meeting: meetingId
      }
    });

    if (!existingMeeting) {
      console.log('LOG: Meeting not found for delete');
      return res.status(404).json({ error: "Meeting not found" });
    }

    // Delete meeting
    await prisma.meeting.delete({
      where: {
        id_meeting: meetingId
      }
    });

    res.json({ message: "Meeting deleted successfully" });
    console.log('LOG: Delete meeting success', meetingId);
  } catch (error) {
    console.error("Error deleting meeting:", error);
    res.status(500).json({ error: "Failed to delete meeting" });
  }
}; 

// POST /api/meetings/check-conflict
exports.checkMeetingConflict = async (req, res) => {
  try {
    const { id_room, start_datetime, end_datetime, id_meeting } = req.body;
    if (!id_room || !start_datetime || !end_datetime) {
      return res.status(400).json({ error: "id_room, start_datetime, end_datetime are required" });
    }
    const conflict = await prisma.meeting.findFirst({
      where: {
        id_room: parseInt(id_room),
        status: 'confirmed',
        ...(id_meeting ? { id_meeting: { not: parseInt(id_meeting) } } : {}),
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
    res.json({ conflict: !!conflict });
  } catch (error) {
    console.error("Error checking meeting conflict:", error);
    res.status(500).json({ error: "Failed to check meeting conflict" });
  }
}; 

// GET /api/meetings/available-rooms
exports.getAvailableRooms = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for meetings menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for meetings' });
    }

    const rooms = await prisma.room.findMany({
      where: {
        status: 'available'
      },
      include: {
        location: {
          select: {
            id_location: true,
            location: true,
            floor: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    // Transform data to match expected format
    const transformedRooms = rooms.map(room => ({
      id: room.id_room,
      name: room.name,
      capacity: room.capacity,
      floor: room.floor || 1,
      description: room.description || '',
      image: room.id_images,
      location: {
        id: room.location?.id_location,
        name: room.location?.location || 'Unknown Location',
        floor: room.location?.floor
      },
      status: room.status,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
    }));

    res.json(transformedRooms);
  } catch (error) {
    console.error("Error fetching available rooms:", error);
    res.status(500).json({ error: "Failed to fetch available rooms" });
  }
}; 