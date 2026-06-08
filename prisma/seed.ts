import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const accounts = [
    { email: "jon@test.com", password: "password123" },
    { email: "nicole@test.com", password: "password123" },
    { email: "jibby@test.com", password: "password123" },
  ];

  for (const account of accounts) {
    await prisma.account.upsert({
      where: { email: account.email },
      update: {},
      create: account,
    });
  }

  console.log("Seeded 3 accounts.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
