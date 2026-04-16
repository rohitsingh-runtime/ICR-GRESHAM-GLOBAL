import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";


const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);


async function main() {
  console.log("🌱 Seeding database...");

  // --- Universities ---
  await Promise.all([
    prisma.university.upsert({ where: { id: "uni-birmingham" }, update: {}, create: { id: "uni-birmingham", name: "University of Birmingham", country: "UK", region: "Midlands" } }),
    prisma.university.upsert({ where: { id: "uni-leeds" }, update: {}, create: { id: "uni-leeds", name: "University of Leeds", country: "UK", region: "Yorkshire" } }),
    prisma.university.upsert({ where: { id: "uni-manchester" }, update: {}, create: { id: "uni-manchester", name: "University of Manchester", country: "UK", region: "North West" } }),
    prisma.university.upsert({ where: { id: "uni-edinburgh" }, update: {}, create: { id: "uni-edinburgh", name: "University of Edinburgh", country: "UK", region: "Scotland" } }),
  ]);
  console.log("✅ Universities seeded");

  const hash = await bcrypt.hash("password123", 10);

  // --- Exec Manager ---
  await prisma.user.upsert({
    where: { email: "em@gresham.com" },
    update: {},
    create: { id: "user-em-1", email: "em@gresham.com", name: "Arjun Mehta", passwordHash: hash, role: "EXEC_MANAGER" },
  });

  // --- Team Managers ---
  const managerData = [
    { id: "user-tm-1", email: "tm.birmingham@gresham.com", name: "Priya Sharma", uniId: "uni-birmingham" },
    { id: "user-tm-2", email: "tm.leeds@gresham.com", name: "Rahul Verma", uniId: "uni-leeds" },
    { id: "user-tm-3", email: "tm.manchester@gresham.com", name: "Deepa Nair", uniId: "uni-manchester" },
    { id: "user-tm-4", email: "tm.edinburgh@gresham.com", name: "Karthik Iyer", uniId: "uni-edinburgh" },
  ];
  for (const m of managerData) {
    await prisma.user.upsert({ where: { email: m.email }, update: {}, create: { id: m.id, email: m.email, name: m.name, passwordHash: hash, role: "TEAM_MANAGER", universityId: m.uniId } });
  }

  // --- Teams ---
  const teamData = [
    { id: "team-birmingham", name: "Birmingham Team", uniId: "uni-birmingham", managerId: "user-tm-1" },
    { id: "team-leeds", name: "Leeds Team", uniId: "uni-leeds", managerId: "user-tm-2" },
    { id: "team-manchester", name: "Manchester Team", uniId: "uni-manchester", managerId: "user-tm-3" },
    { id: "team-edinburgh", name: "Edinburgh Team", uniId: "uni-edinburgh", managerId: "user-tm-4" },
  ];
  for (const t of teamData) {
    await prisma.team.upsert({ where: { id: t.id }, update: {}, create: { id: t.id, name: t.name, universityId: t.uniId, managerId: t.managerId } });
  }
  // Assign managers to teams
  for (let i = 0; i < managerData.length; i++) {
    await prisma.user.update({ where: { id: managerData[i].id }, data: { teamId: teamData[i].id } });
  }
  console.log("✅ Teams seeded");

  // --- ICRs ---
  const icrData = [
    { id: "user-icr-1", email: "icr1@gresham.com", name: "Sneha Patil", uniId: "uni-birmingham", teamId: "team-birmingham" },
    { id: "user-icr-2", email: "icr2@gresham.com", name: "Amit Joshi", uniId: "uni-birmingham", teamId: "team-birmingham" },
    { id: "user-icr-3", email: "icr3@gresham.com", name: "Pooja Rao", uniId: "uni-leeds", teamId: "team-leeds" },
    { id: "user-icr-4", email: "icr4@gresham.com", name: "Vikram Singh", uniId: "uni-leeds", teamId: "team-leeds" },
    { id: "user-icr-5", email: "icr5@gresham.com", name: "Ananya Mishra", uniId: "uni-manchester", teamId: "team-manchester" },
    { id: "user-icr-6", email: "icr6@gresham.com", name: "Rohan Das", uniId: "uni-manchester", teamId: "team-manchester" },
    { id: "user-icr-7", email: "icr7@gresham.com", name: "Kavya Reddy", uniId: "uni-edinburgh", teamId: "team-edinburgh" },
    { id: "user-icr-8", email: "icr8@gresham.com", name: "Nikhil Gupta", uniId: "uni-edinburgh", teamId: "team-edinburgh" },
  ];
  for (const icr of icrData) {
    await prisma.user.upsert({ where: { email: icr.email }, update: {}, create: { id: icr.id, email: icr.email, name: icr.name, passwordHash: hash, role: "ICR", universityId: icr.uniId, teamId: icr.teamId } });
  }
  console.log("✅ ICRs seeded");

  // --- University Counterparts ---
  const ucData = [
    { id: "user-uc-1", email: "uc.birmingham@gresham.com", name: "James Wilson", uniId: "uni-birmingham" },
    { id: "user-uc-2", email: "uc.leeds@gresham.com", name: "Sarah Thompson", uniId: "uni-leeds" },
    { id: "user-uc-3", email: "uc.manchester@gresham.com", name: "Michael Brown", uniId: "uni-manchester" },
    { id: "user-uc-4", email: "uc.edinburgh@gresham.com", name: "Emma Clark", uniId: "uni-edinburgh" },
  ];
  for (const uc of ucData) {
    await prisma.user.upsert({ where: { email: uc.email }, update: {}, create: { id: uc.id, email: uc.email, name: uc.name, passwordHash: hash, role: "UNIVERSITY_COUNTERPART", universityId: uc.uniId } });
  }

  // --- Targets ---
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const targetsList = [
    { teamId: "team-birmingham", uniId: "uni-birmingham", cv: 30, am: 15, s: 8, t: 5 },
    { teamId: "team-leeds", uniId: "uni-leeds", cv: 25, am: 12, s: 6, t: 4 },
    { teamId: "team-manchester", uniId: "uni-manchester", cv: 28, am: 14, s: 7, t: 5 },
    { teamId: "team-edinburgh", uniId: "uni-edinburgh", cv: 20, am: 10, s: 5, t: 3 },
  ];
  for (const tg of targetsList) {
    await prisma.target.upsert({
      where: { teamId_month_year: { teamId: tg.teamId, month, year } },
      update: {},
      create: { teamId: tg.teamId, universityId: tg.uniId, month, year, collegeVisits: tg.cv, agentMeetings: tg.am, seminars: tg.s, trainings: tg.t },
    });
  }
  console.log("✅ Targets seeded");

  // --- Activities ---
  const types = ["COLLEGE_VISIT", "AGENT_MEETING", "SEMINAR_EVENT", "TRAINING"] as const;
  const statuses = ["SUBMITTED", "APPROVED", "DRAFT"] as const;
  const locations = ["DY Patil College, Pune", "MIT College, Pune", "Symbiosis, Pune", "Fergusson College, Pune", "Modern College, Pune", "BVP, Pune", "COEP, Pune", "VIT, Pune"];
  
  let actIdx = 0;
  for (const icr of icrData) {
    for (let d = 1; d <= 20; d++) {
      if (Math.random() > 0.3) {
        const date = new Date();
        date.setDate(date.getDate() - d);
        date.setHours(9, 0, 0, 0);
        const type = types[Math.floor(Math.random() * types.length)];
        const status = d > 7 ? statuses[Math.floor(Math.random() * 2)] : statuses[Math.floor(Math.random() * 3)];
        const id = `act-${actIdx++}`;
        await prisma.activity.upsert({
          where: { id },
          update: {},
          create: {
            id, userId: icr.id, universityId: icr.uniId, date, type, status,
            locations: locations.slice(0, Math.floor(Math.random() * 2) + 1).join(", "),
            notes: "Visited institutions, good student interest noted.",
          },
        });
      }
    }
  }
  console.log(`✅ ${actIdx} Activities seeded`);

  // --- Notifications ---
  const notifs = [
    { id: "notif-0", userId: "user-icr-1", title: "Activity Approved", message: "Your College Visit was approved by Priya Sharma.", type: "STATUS_UPDATE" as const, read: false },
    { id: "notif-1", userId: "user-icr-1", title: "Daily Reminder", message: "Don't forget to log today's activities.", type: "REMINDER" as const, read: false },
    { id: "notif-2", userId: "user-tm-1", title: "New Activity Pending", message: "Sneha Patil submitted a College Visit for review.", type: "APPROVAL_REQUEST" as const, read: false },
    { id: "notif-3", userId: "user-tm-1", title: "New Activity Pending", message: "Amit Joshi submitted a Training for review.", type: "APPROVAL_REQUEST" as const, read: true },
    { id: "notif-4", userId: "user-em-1", title: "Weekly Summary", message: "This week's performance summary is available.", type: "WEEKLY_SUMMARY" as const, read: false },
  ];
  for (const n of notifs) {
    await prisma.notification.upsert({ where: { id: n.id }, update: {}, create: n });
  }

  console.log("\n🎉 Seed complete!\n");
  console.log("Login credentials (all passwords: password123):");
  console.log("  ICR:      icr1@gresham.com");
  console.log("  Manager:  tm.birmingham@gresham.com");
  console.log("  Exec:     em@gresham.com");
  console.log("  UniC:     uc.birmingham@gresham.com");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
