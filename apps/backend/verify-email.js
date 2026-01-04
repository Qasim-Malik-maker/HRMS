const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.user.update({
    where: { email: 'admin@hrms.com' },
    data: { emailVerified: true }
  });
  console.log('Email verified for admin@hrms.com');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

