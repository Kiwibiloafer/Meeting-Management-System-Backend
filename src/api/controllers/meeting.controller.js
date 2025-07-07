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
      pic_name: meeting.user?.name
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
        status: {
          in: ['confirmed', 'unconfirmed']
        },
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
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }

    const { title, description, start_datetime, end_datetime, id_room, participants, external } = req.body;
    if (!title || !description || !start_datetime || !end_datetime || !id_room || participants === undefined) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if meeting exists and user has permission
    let existingMeeting;
    if (permission.modify_data === 3) {
      existingMeeting = await prisma.meeting.findFirst({
        where: {
          id_meeting: meetingId,
          id_user: req.user.id_user
        }
      });
    } else if (permission.modify_data === 2) {
      existingMeeting = await prisma.meeting.findUnique({
        where: {
          id_meeting: meetingId
        }
      });
    } else {
      return res.status(403).json({ error: 'No modify permission' });
    }

    if (!existingMeeting) {
      return res.status(404).json({ error: "Meeting not found or you don't have permission to update it" });
    }

    // Check room availability (excluding current meeting)
    const conflictingMeetings = await prisma.meeting.findMany({
      where: {
        id_room: parseInt(id_room),
        id_meeting: {
          not: meetingId
        },
        status: {
          in: ['confirmed', 'unconfirmed']
        },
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
  } catch (error) {
    console.error("Error updating meeting:", error);
    res.status(500).json({ error: "Failed to update meeting" });
  }
};

// PUT /api/meetings/:id/status
exports.updateMeetingStatus = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }

    const { status } = req.body;
    if (!status || !['confirmed', 'unconfirmed', 'canceled'].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    if (permission.modify_data !== 2) {
      return res.status(403).json({ error: 'No modify permission' });
    }

    // Check if meeting exists
    const existingMeeting = await prisma.meeting.findUnique({
      where: {
        id_meeting: meetingId
      }
    });

    if (!existingMeeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    // Update meeting status
    const updatedMeeting = await prisma.meeting.update({
      where: {
        id_meeting: meetingId
      },
      data: {
        status
      }
    });

    res.json(updatedMeeting);
  } catch (error) {
    console.error("Error updating meeting status:", error);
    res.status(500).json({ error: "Failed to update meeting status" });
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
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }

    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    if (permission.remove_data !== 2) {
      return res.status(403).json({ error: 'No remove permission' });
    }

    // Check if meeting exists
    const existingMeeting = await prisma.meeting.findUnique({
      where: {
        id_meeting: meetingId
      }
    });

    if (!existingMeeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    // Delete meeting
    await prisma.meeting.delete({
      where: {
        id_meeting: meetingId
      }
    });

    res.json({ message: "Meeting deleted successfully" });
  } catch (error) {
    console.error("Error deleting meeting:", error);
    res.status(500).json({ error: "Failed to delete meeting" });
  }
}; 