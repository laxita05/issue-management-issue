// prisma/seed.ts
import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create organizations
  const org1 = await prisma.organization.create({
    data: {
      name: 'TechCorp',
    },
  });

  const org2 = await prisma.organization.create({
    data: {
      name: 'StartupXYZ',
    },
  });

  // Create users for organization 1
  const user1 = await prisma.user.create({
    data: {
      email: 'admin@techcorp.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
      organizationId: org1.id,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'member@techcorp.com',
      name: 'Member User',
      role: UserRole.MEMBER,
      organizationId: org1.id,
    },
  });

  // Create users for organization 2
  const user3 = await prisma.user.create({
    data: {
      email: 'admin@startupxyz.com',
      name: 'Startup Admin',
      role: UserRole.ADMIN,
      organizationId: org2.id,
    },
  });

  // Create sample issues
  await prisma.issue.create({
    data: {
      title: 'Fix Login Bug',
      description: 'Users cannot login with Google OAuth',
      reporterId: user1.id,
      organizationId: org1.id,
    },
  });

  await prisma.issue.create({
    data: {
      title: 'Add Dark Mode',
      description: 'Implement dark mode theme',
      reporterId: user2.id,
      assigneeId: user1.id,
      organizationId: org1.id,
    },
  });

  await prisma.issue.create({
    data: {
      title: 'Database Optimization',
      description: 'Optimize slow queries',
      reporterId: user3.id,
      organizationId: org2.id,
    },
  });

  console.log('Seed data created successfully!');
  console.log('Organization 1 ID:', org1.id);
  console.log('Organization 2 ID:', org2.id);
  console.log('TechCorp Admin ID:', user1.id);
  console.log('TechCorp Member ID:', user2.id);
  console.log('StartupXYZ Admin ID:', user3.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });