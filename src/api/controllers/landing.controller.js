const prisma = require('../../config/prisma');

// GET /api/landing/meetings
exports.getLandingMeetings = async (req, res) => {
  let { date } = req.query;
  let startDate, endDate;
  if (!date) {
    startDate = new Date();
    startDate.setHours(0,0,0,0);
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
  } else {
    startDate = new Date(date);
    startDate.setHours(0,0,0,0);
    endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
  }
  try {
    const meetings = await prisma.meeting.findMany({
      where: {
        start_datetime: {
          gte: startDate,
          lt: endDate
        },
        status: {
          in: ['confirmed', 'unconfirmed']
        }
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
        user: { select: { name: true } }
      },
      orderBy: { start_datetime: 'asc' }
    });
    const result = meetings.map(m => ({
      id: m.id_meeting,
      title: m.title,
      time: `${m.start_datetime?.toISOString()} - ${m.end_datetime?.toISOString()}`,
      room: m.room?.name,
      location: m.room?.location?.floor ? `${m.room?.location?.location} (Floor ${m.room?.location?.floor})` : m.room?.location?.location,
      participants: m.participants,
      pic: m.user?.name,
      description: m.description,
      partner: m.external || ''
    }));
    res.json(result);
  } catch (error) {
    console.error('Landing meetings error:', error);
    res.status(500).json({ error: 'Failed to fetch landing meetings' });
  }
};

// GET /api/landing/locations
exports.getLandingLocations = async (req, res) => {
  try {
    // Get distinct locations to avoid duplicates in filter
    const locations = await prisma.location.groupBy({
      by: ['location'],
      select: {
        location: true
      },
      orderBy: {
        location: 'asc'
      }
    });
    
    // Transform to match expected format with id_location
    const result = locations.map((loc, index) => ({
      id_location: index + 1, // Use index as id since we're grouping by location
      location: loc.location
    }));
    
    res.json(result);
  } catch (error) {
    console.error('Landing locations error:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
};