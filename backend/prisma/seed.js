const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function daysFromNow(days, hour) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const workshops = [
  { name: 'Pinta tu taza', description: 'Decora una taza de cerámica con esmaltes y llévatela horneada.', category: 'ceramics', price: 75000, capacity: 8, date: daysFromNow(10, 15) },
  { name: 'Torno para principiantes', description: 'Aprende a centrar el barro y a levantar tu primera pieza en el torno.', category: 'ceramics', price: 95000, capacity: 6, date: daysFromNow(17, 10) },
  { name: 'Acuarela botánica', description: 'Pinta hojas y flores con técnicas básicas de acuarela.', category: 'painting', price: 60000, capacity: 10, date: daysFromNow(12, 16) },
  { name: 'Pintura acrílica en lienzo', description: 'Crea un paisaje en lienzo paso a paso, sin experiencia previa.', category: 'painting', price: 70000, capacity: 12, date: daysFromNow(24, 15) },
  { name: 'Macramé para plantas', description: 'Teje un colgante de macramé para tus matas.', category: 'crafts', price: 55000, capacity: 10, date: daysFromNow(14, 11) },
  { name: 'Velas aromáticas artesanales', description: 'Elabora dos velas de soya con aromas y colores a tu gusto.', category: 'crafts', price: 50000, capacity: 8, date: daysFromNow(21, 16) },
];

async function main() {
  await prisma.booking.deleteMany();
  await prisma.workshop.deleteMany();

  const created = [];
  for (const workshop of workshops) {
    created.push(await prisma.workshop.create({ data: workshop }));
  }

  await prisma.booking.createMany({
    data: [
      { workshopId: created[0].id, customerName: 'Laura Gomez', email: 'laura@example.com', phone: '3001234567', seats: 2, dataConsent: true },
      { workshopId: created[0].id, customerName: 'Andres Pardo', email: 'andres@example.com', phone: '3157654321', seats: 3, dataConsent: true },
      { workshopId: created[2].id, customerName: 'Valentina Rojas', email: 'valentina@example.com', phone: '3204567890', seats: 1, dataConsent: true },
    ],
  });

  console.log(`Seeded ${created.length} workshops and 3 bookings`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
