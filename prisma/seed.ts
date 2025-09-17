import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Create demo users
  const user1 = await prisma.user.upsert({
    where: { email: 'demo@buyer.com' },
    update: {},
    create: { email: 'demo@buyer.com', name: 'Demo User', role: 'user' },
  });
  const admin = await prisma.user.upsert({
    where: { email: 'admin@buyer.com' },
    update: {},
    create: { email: 'admin@buyer.com', name: 'Admin User', role: 'admin' },
  });
  // Create demo buyers
  await prisma.buyer.createMany({
    data: [
      {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: 'One',
        purpose: 'Buy',
        budgetMin: 1000000,
        budgetMax: 2000000,
        timeline: 'ZeroToThreeMonths',
        source: 'Website',
        status: 'New',
        notes: 'Looking for a 2BHK.',
        tags: 'VIP',
        ownerId: user1.id,
      },
      {
        fullName: 'Jane Smith',
        email: 'jane@example.com',
        phone: '9876543210',
        city: 'Mohali',
        propertyType: 'Villa',
        bhk: 'Two',
        purpose: 'Rent',
        budgetMin: 50000,
        budgetMax: 100000,
        timeline: 'ThreeToSixMonths',
        source: 'Referral',
        status: 'Qualified',
        notes: 'Prefers ground floor.',
        tags: 'Urgent',
        ownerId: admin.id,
      },
    ],
  });
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
