import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function requireSeedEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for seed`);
  return value;
}

async function main() {
  const email = requireSeedEnv("ADMIN_SEED_EMAIL").toLowerCase();
  const password = requireSeedEnv("ADMIN_SEED_PASSWORD");

  if (password.length < 10 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error("ADMIN_SEED_PASSWORD must be at least 10 characters and include uppercase, lowercase, and number");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: "SUPER_ADMIN", isActive: true },
    create: {
      name: "WhiteDot Admin",
      email,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  await prisma.websiteSetting.upsert({
    where: { key: "business_profile" },
    update: {},
    create: {
      key: "business_profile",
      type: "JSON",
      value: {
        brand: "White Dot LLP",
        product: "LIMEX",
        regions: ["Gujarat", "Rajasthan", "Diu", "Daman", "Goa"],
      },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
