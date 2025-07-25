const prisma = require('../../config/prisma');

// GET /api/meeting-approval - Get meetings that need approval
exports.getMeetingsForApproval = async (req, res) => {
  try {
    // Auto-reject expired meetings sebelum fetch data
    await prisma.meeting.updateMany({
      where: {
        status: 'unconfirmed',
        end_datetime: { lt: new Date() }
      },
      data: { status: 'canceled' }
    });

    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    
    let meetings;
    if (permission.view_data === 3) {
      // Only self
      meetings = await prisma.meeting.findMany({
        where: {
          status: 'unconfirmed',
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
          start_datetime: 'asc'
        }
      });
    } else if (permission.view_data === 2) {
      // Everyone
      meetings = await prisma.meeting.findMany({
        where: {
          status: 'unconfirmed'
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
    console.error("Error fetching meetings for approval:", error);
    res.status(500).json({ error: "Error fetching meetings for approval" });
  }
};

// PUT /api/meeting-approval/:id/status
exports.updateMeetingStatus = async (req, res) => {
  try {
    // DEBUG: Log permission info
    console.log('PERMISSION IN CONTROLLER', req.permission);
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

    // Tambahkan validasi bentrok saat approve
    if (status === 'confirmed') {
      const conflict = await prisma.meeting.findFirst({
        where: {
          id_room: existingMeeting.id_room,
          status: 'confirmed',
          id_meeting: { not: meetingId },
          OR: [
            {
              start_datetime: {
                lte: existingMeeting.start_datetime,
                lt: existingMeeting.end_datetime
              },
              end_datetime: {
                gt: existingMeeting.start_datetime
              }
            },
            {
              start_datetime: {
                lt: existingMeeting.end_datetime
              },
              end_datetime: {
                gte: existingMeeting.end_datetime
              }
            },
            {
              start_datetime: {
                gte: existingMeeting.start_datetime
              },
              end_datetime: {
                lte: existingMeeting.end_datetime
              }
            }
          ]
        }
      });
      if (conflict) {
        return res.status(400).json({ error: "Room is already booked for the selected time" });
      }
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