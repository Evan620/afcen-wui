import { PrismaClient, UserRole } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

interface SeedUser {
  email: string;
  name: string;
  role: UserRole;
  agents: string[];
}

const SEED_USERS: SeedUser[] = [
  {
    email: "joseph@africacen.org",
    name: "Joseph Ng'ang'a",
    role: "SUPER_ADMIN",
    agents: ["ceo", "cro", "cio", "cto", "cpo", "coo", "cdo", "cco", "oem", "gc"],
  },
  {
    email: "olivia@africacen.org",
    name: "Olivia Robinson",
    role: "ADMIN",
    agents: ["coo", "cdo", "ceo", "gc"],
  },
  {
    email: "valeria@africacen.org",
    name: "Valeria Ehrenheim",
    role: "USER",
    agents: ["cio"],
  },
  {
    email: "roberto@africacen.org",
    name: "Roberto Ridolfi",
    role: "USER",
    agents: ["cro", "cpo"],
  },
  {
    email: "edi@africacen.org",
    name: "Edi Ekhomu",
    role: "USER",
    agents: ["cto", "cro"],
  },
  {
    email: "nduta@africacen.org",
    name: "Nduta Njenga",
    role: "USER",
    agents: ["cpo", "cdo"],
  },
  {
    email: "will@africacen.org",
    name: "Will Rudd",
    role: "USER",
    agents: ["coo"],
  },
  {
    email: "jacqueline@africacen.org",
    name: "Jacqueline Kamau",
    role: "USER",
    agents: ["cco"],
  },
  {
    email: "lazarus.magwaro@africacen.org",
    name: "Lazarus Magwaro",
    role: "USER",
    agents: ["cto", "cco"],
  },
  {
    email: "dennis@africacen.org",
    name: "Dennis Nderitu",
    role: "USER",
    agents: ["oem"],
  },
];

async function main() {
  console.log("Seeding database...");

  for (const seedUser of SEED_USERS) {
    const user = await prisma.user.upsert({
      where: { email: seedUser.email },
      update: { name: seedUser.name, role: seedUser.role },
      create: {
        email: seedUser.email,
        name: seedUser.name,
        role: seedUser.role,
      },
    });

    console.log(`  User: ${user.name} (${user.email}) — ${user.role}`);

    for (const agentId of seedUser.agents) {
      await prisma.agentAccess.upsert({
        where: { userId_agentId: { userId: user.id, agentId } },
        update: {},
        create: {
          userId: user.id,
          agentId,
          grantedBy: "seed",
        },
      });
    }

    console.log(`    Agents: ${seedUser.agents.join(", ")}`);
  }

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
