const prisma = require('../../config/prisma');

async function getFacilityNames(id_facilities) {
  if (!id_facilities) return [];
  const ids = id_facilities.split(',').map(x => parseInt(x.trim())).filter(Boolean);
  if (ids.length === 0) return [];
  const facilities = await prisma.facility.findMany({
    where: { id_facilities: { in: ids } },
    select: { name: true }
  });
  return facilities.map(f => f.name);
}

// GET /api/rooms
exports.getAllRooms = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for rooms menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for rooms' });
    }

    const rooms = await prisma.room.findMany({
      include: {
        location: {
          select: {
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
    const transformedRooms = await Promise.all(rooms.map(async room => ({
      ...room,
      location: room.location?.location,
      floor: room.location?.floor,
      facility_name: (await getFacilityNames(room.id_facilities)).join(', ')
    })));

    res.json(transformedRooms);
  } catch (error) {
    console.error("Error fetching rooms:", error);
    res.status(500).json({ error: "Error fetching rooms" });
  }
};

// GET /api/rooms/available
exports.getAvailableRooms = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for rooms menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for rooms' });
    }

    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: "Start and end datetime are required" });
    }

    // Get rooms that are not booked during the specified time
    const bookedRoomIds = await prisma.meeting.findMany({
      where: {
        OR: [
          {
            start_datetime: {
              lte: new Date(start),
              lt: new Date(end)
            },
            end_datetime: {
              gt: new Date(start)
            }
          },
          {
            start_datetime: {
              lt: new Date(end)
            },
            end_datetime: {
              gte: new Date(end)
            }
          },
          {
            start_datetime: {
              gte: new Date(start)
            },
            end_datetime: {
              lte: new Date(end)
            }
          }
        ],
        status: {
          in: ['confirmed', 'unconfirmed']
        }
      },
      select: {
        id_room: true
      }
    });

    const bookedIds = bookedRoomIds.map(meeting => meeting.id_room);

    const availableRooms = await prisma.room.findMany({
      where: {
        id_room: {
          notIn: bookedIds
        },
        status: 'available'
      },
      include: {
        location: {
          select: {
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
    const transformedRooms = await Promise.all(availableRooms.map(async room => ({
      ...room,
      location: room.location?.location,
      floor: room.location?.floor,
      facility_name: (await getFacilityNames(room.id_facilities)).join(', ')
    })));

    res.json(transformedRooms);
  } catch (error) {
    console.error("Error fetching available rooms:", error);
    res.status(500).json({ error: "Failed to fetch available rooms" });
  }
};

// GET /api/rooms/:id
exports.getRoomById = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for rooms menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for rooms' });
    }

    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: "Invalid room id" });
    }

    const room = await prisma.room.findUnique({
      where: {
        id_room: roomId
      },
      include: {
        location: {
          select: {
            location: true,
            floor: true
          }
        }
      }
    });

    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    // Transform data to match expected format
    const transformedRoom = {
      ...room,
      location: room.location?.location,
      floor: room.location?.floor,
      facility_name: (await getFacilityNames(room.id_facilities)).join(', ')
    };

    res.json(transformedRoom);
  } catch (error) {
    console.error("Error fetching room:", error);
    res.status(500).json({ error: "Failed to fetch room" });
  }
};

// POST /api/rooms
exports.createRoom = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add permission for rooms menu
    if (permission.add_data !== true) {
      return res.status(403).json({ error: 'No add permission for rooms' });
    }

    const { name, capacity, id_location, status, id_facilities, id_images } = req.body;
    if (!name || !capacity || !id_location || !status || !id_facilities) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newRoom = await prisma.room.create({
      data: {
        name,
        capacity: parseInt(capacity),
        id_location: parseInt(id_location),
        status,
        id_facilities,
        id_images: id_images || null
      }
    });

    res.status(201).json({ 
      message: "Room created successfully",
      room: newRoom
    });
  } catch (error) {
    console.error("Error creating room:", error);
    res.status(500).json({ error: "Failed to create room" });
  }
};

// PUT /api/rooms/:id
exports.updateRoom = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for rooms menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for rooms' });
    }

    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: "Invalid room id" });
    }

    const { name, capacity, id_location, status, id_facilities, id_images } = req.body;
    if (!name || !capacity || !id_location || !status || !id_facilities) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: {
        id_room: roomId
      }
    });

    if (!existingRoom) {
      return res.status(404).json({ error: "Room not found" });
    }

    // Update the room
    const updatedRoom = await prisma.room.update({
      where: {
        id_room: roomId
      },
      data: {
        name,
        capacity: parseInt(capacity),
        id_location: parseInt(id_location),
        status,
        id_facilities,
        id_images: id_images || null
      }
    });

    res.json({ 
      message: "Room updated successfully",
      room: updatedRoom
    });
  } catch (error) {
    console.error("Error updating room:", error);
    res.status(500).json({ error: "Failed to update room" });
  }
};

// DELETE /api/rooms/:id
exports.deleteRoom = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has remove permission for rooms menu
    if (permission.remove_data !== 2 && permission.remove_data !== 3) {
      return res.status(403).json({ error: 'No remove permission for rooms' });
    }

    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: "Invalid room id" });
    }

    // Check if room exists
    const existingRoom = await prisma.room.findUnique({
      where: {
        id_room: roomId
      }
    });

    if (!existingRoom) {
      return res.status(404).json({ error: "Room not found" });
    }

    // Check if room has any meetings
    const meetings = await prisma.meeting.findMany({
      where: {
        id_room: roomId
      }
    });

    if (meetings.length > 0) {
      return res.status(400).json({ 
        error: "Cannot delete room. Room has associated meetings. Please delete or reschedule meetings first." 
      });
    }

    // Delete the room
    const deletedRoom = await prisma.room.delete({
      where: {
        id_room: roomId
      }
    });

    res.json({ 
      message: "Room deleted successfully",
      deletedRoom
    });
  } catch (error) {
    console.error("Error deleting room:", error);
    res.status(500).json({ error: "Failed to delete room" });
  }
}; 

// GET /api/rooms/available-facilities
exports.getAvailableFacilities = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for rooms menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for rooms' });
    }

    const facilities = await prisma.facility.findMany({
      select: { 
        id_facilities: true, 
        name: true 
      },
      orderBy: { 
        name: 'asc' 
      }
    });

    // Transform data to match expected format
    const transformedFacilities = facilities.map(facility => ({
      id_facilities: facility.id_facilities,
      name: facility.name
    }));

    res.json(transformedFacilities);
  } catch (error) {
    console.error("Error fetching available facilities:", error);
    res.status(500).json({ error: "Failed to fetch available facilities" });
  }
};

// GET /api/rooms/available-locations
exports.getAvailableLocations = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for rooms menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for rooms' });
    }

    const locations = await prisma.location.findMany({
      select: { 
        id_location: true, 
        location: true,
        floor: true
      },
      orderBy: { 
        location: 'asc' 
      }
    });

    // Transform data to match expected format and ensure uniqueness
    const transformedLocations = locations.map(location => ({
      id_location: location.id_location,
      location: location.location,
      floor: location.floor
    }));

    // Ensure no duplicates based on id_location
    const uniqueLocations = transformedLocations.filter((location, index, self) => 
      index === self.findIndex(l => l.id_location === location.id_location)
    );

    console.log('Backend sending locations:', uniqueLocations); // Debug log
    res.json(uniqueLocations);
  } catch (error) {
    console.error("Error fetching available locations:", error);
    res.status(500).json({ error: "Failed to fetch available locations" });
  }
};

module.exports.getFacilityNames = getFacilityNames;
// Jika ada export lain, tambahkan di sini juga 