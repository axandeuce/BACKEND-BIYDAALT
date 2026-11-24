require("dotenv").config();
const prisma = require("../src/db");

async function main() {
  // 1. 5 Venue
  const venueNames = [
    "Central Cultural Hall",
    "Ulaanbaatar Arena",
    "Blue Sky Convention Center",
    "National Drama Stage",
    "Steppe Open Amphitheater"
  ];

  const venues = [];
  for (const name of venueNames) {
    const venue = await prisma.venue.upsert({
      where: { name },
      update: {},
      create: { name }
    });
    venues.push(venue);
  }

  // 2. 6 Organizer
  const organizerData = [
    { name: "Bat-Erdene Dorj", birthYear: 1985 },
    { name: "Nomin-Erdene Ganbold", birthYear: 1990 },
    { name: "Temuulen Sukhbaatar", birthYear: 1982 },
    { name: "Saruulbaatar Tseren", birthYear: 1993 },
    { name: "Enkhjin Altangerel", birthYear: 1988 },
    { name: "Munkhbayar Purev", birthYear: 1979 }
  ];

  const organizers = [];
  for (const org of organizerData) {
    let existing = await prisma.organizer.findFirst({
      where: { name: org.name }
    });
    if (!existing) {
      existing = await prisma.organizer.create({
        data: org
      });
    }
    organizers.push(existing);
  }

  // 3. 25 Event (эхний 3 нь зохион байгуулагчгүй: organizerId: null)
  const eventSeeds = [
    { title: "Autumn Jazz Night", year: 2025, durationMin: 120, description: "Live instrumental jazz evening", isShowing: true, venueId: venues[0].id, organizerId: null },
    { title: "Modern Stage Showcase", year: 2024, durationMin: 95, description: "Experimental contemporary theater", isShowing: false, venueId: venues[3].id, organizerId: null },
    { title: "Open Air Acoustic Fest", year: 2025, durationMin: 180, description: "Outdoor acoustic performances", isShowing: true, venueId: venues[4].id, organizerId: null },
    { title: "Tech Founders Forum", year: 2025, durationMin: 240, description: "Annual startup and software conference", isShowing: true, venueId: venues[2].id, organizerId: organizers[0].id },
    { title: "Symphony Gala Concert", year: 2024, durationMin: 150, description: "Classical orchestra evening", isShowing: false, venueId: venues[0].id, organizerId: organizers[1].id },
    { title: "Winter Esports Championship", year: 2025, durationMin: 300, description: "National competitive gaming finals", isShowing: true, venueId: venues[1].id, organizerId: organizers[2].id },
    { title: "Design Systems Summit", year: 2025, durationMin: 180, description: "UI/UX and product design talks", isShowing: true, venueId: venues[2].id, organizerId: organizers[3].id },
    { title: "Classic Drama Premiere", year: 2023, durationMin: 130, description: "Opening night of dramatic play", isShowing: false, venueId: venues[3].id, organizerId: organizers[4].id },
    { title: "Spring Indie Music Day", year: 2025, durationMin: 210, description: "Independent bands live lineup", isShowing: true, venueId: venues[4].id, organizerId: organizers[5].id },
    { title: "AI & Cloud Workshop", year: 2025, durationMin: 160, description: "Hands-on engineering sessions", isShowing: true, venueId: venues[2].id, organizerId: organizers[0].id },
    { title: "Chamber Music Recital", year: 2024, durationMin: 90, description: "String quartet evening performance", isShowing: false, venueId: venues[0].id, organizerId: organizers[1].id },
    { title: "Arena Rock Night", year: 2025, durationMin: 170, description: "Live rock concert at the arena", isShowing: true, venueId: venues[1].id, organizerId: organizers[2].id },
    { title: "Product Leadership Meetup", year: 2024, durationMin: 110, description: "Product strategy panel discussion", isShowing: false, venueId: venues[2].id, organizerId: organizers[3].id },
    { title: "Evening Comedy Special", year: 2025, durationMin: 105, description: "Stand-up comedy stage show", isShowing: true, venueId: venues[3].id, organizerId: organizers[4].id },
    { title: "Nomad Cultural Festival", year: 2025, durationMin: 260, description: "Traditional music and dance fest", isShowing: true, venueId: venues[4].id, organizerId: organizers[5].id },
    { title: "Backend Architecture Day", year: 2025, durationMin: 190, description: "Databases, APIs, and distributed systems", isShowing: true, venueId: venues[2].id, organizerId: organizers[0].id },
    { title: "Piano Masterclass", year: 2023, durationMin: 100, description: "Guest pianist session", isShowing: false, venueId: venues[0].id, organizerId: organizers[1].id },
    { title: "Indoor Basketball Cup", year: 2025, durationMin: 220, description: "Tournament semifinals and finals", isShowing: true, venueId: venues[1].id, organizerId: organizers[2].id },
    { title: "Startup Pitch Day", year: 2025, durationMin: 150, description: "Early-stage team pitches", isShowing: true, venueId: venues[2].id, organizerId: organizers[3].id },
    { title: "Poetry & Spoken Word", year: 2024, durationMin: 85, description: "Live literary stage night", isShowing: false, venueId: venues[3].id, organizerId: organizers[4].id },
    { title: "Sunset Folk Concert", year: 2025, durationMin: 140, description: "Folk ensembles at sunset", isShowing: true, venueId: venues[4].id, organizerId: organizers[5].id },
    { title: "Data Engineering Forum", year: 2025, durationMin: 175, description: "Analytics and pipelines conference", isShowing: true, venueId: venues[2].id, organizerId: organizers[0].id },
    { title: "Opera Highlights Night", year: 2024, durationMin: 145, description: "Famous opera arias live", isShowing: false, venueId: venues[0].id, organizerId: organizers[1].id },
    { title: "Youth Dance Invitational", year: 2025, durationMin: 165, description: "Modern and street dance crews", isShowing: true, venueId: venues[1].id, organizerId: organizers[2].id },
    { title: "Green City Expo", year: 2025, durationMin: 240, description: "Sustainability and urban solutions", isShowing: true, venueId: venues[4].id, organizerId: organizers[3].id }
  ];

  const events = [];
  for (const item of eventSeeds) {
    let existing = await prisma.event.findFirst({
      where: { title: item.title, year: item.year }
    });
    if (!existing) {
      existing = await prisma.event.create({
        data: item
      });
    }
    events.push(existing);
  }

  // 4. 60 Ticket
  const attendees = [
    "Boldoo", "Sarnai", "Tuguldur", "Oyuna", "Bilguun",
    "Khulan", "Ariunaa", "Zorigt", "Nandin", "Gan-Od",
    "Tsolmon", "Erdenebat", "Maral", "Batzorig", "Dulguun",
    "Anu", "Chuluun", "Munkhzul", "Delger", "Uuganaa"
  ];

  let ticketCount = 0;
  for (let i = 0; i < 60; i++) {
    const event = events[i % events.length];
    const attendeeIndex = Math.floor(i / events.length);
    const attendeeName = `${attendees[i % attendees.length]}_${attendeeIndex + 1}`;
    const rating = (i % 5) + 1;
    const comment = i % 2 === 0 ? `Great experience (${rating}/5)` : null;

    await prisma.ticket.upsert({
      where: {
        eventId_attendeeName: {
          eventId: event.id,
          attendeeName
        }
      },
      update: {},
      create: {
        rating,
        comment,
        attendeeName,
        eventId: event.id
      }
    });
    ticketCount += 1;
  }

  console.log(
    `Seed complete: ${venues.length} venues, ${organizers.length} organizers, ${events.length} events, ${ticketCount} tickets.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });