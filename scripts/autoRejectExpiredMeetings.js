// scripts/autoRejectExpiredMeetings.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

function logToFile(msg) {
  fs.appendFileSync('auto-reject.log', `[${new Date().toISOString()}] ${msg}\n`);
}

async function autoRejectMeetings() {
  const now = new Date();
  console.log('NOW:', now);
  logToFile('NOW: ' + now.toISOString());
  logToFile('Script started');
  // Hanya meeting yang sudah lewat dan masih unconfirmed
  const expiredMeetings = await prisma.meeting.findMany({
    where: {
      status: 'unconfirmed',
      end_datetime: { lt: now }
    }
  });

  for (const meeting of expiredMeetings) {
    await prisma.meeting.update({
      where: { id_meeting: meeting.id_meeting },
      data: { status: 'canceled' }
    });
    logToFile(`Meeting ${meeting.id_meeting} auto-rejected`);
  }
  logToFile('Auto reject done.');
  await prisma.$disconnect();
}

autoRejectMeetings(); 