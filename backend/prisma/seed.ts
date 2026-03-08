import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { phone: '+919999999999' },
    update: {},
    create: {
      phone: '+919999999999',
      name: 'Admin User',
      role: Role.ADMIN,
      email: 'admin@pickzy.in'
    }
  });
}

main().finally(async () => prisma.$disconnect());
