import { connectDb, closeDb } from "./database.js";
import * as userDal from "./data-access/user.dal.js";
import * as reportDal from "./data-access/report.dal.js";
import { atbashCipher } from "./utils/atbash.js";

async function seed() {
  await connectDb();

  const existingAdmin = await userDal.findByAgentCode("ADMIN001");
  if (existingAdmin) {
    console.log("Database already seeded. Skipping.");
    await closeDb();
    return;
  }

  const adminName = "Admin User";
  console.log(`Admin password (plain name): "${adminName}"`);

  const admin = await userDal.create({
    agentCode: "ADMIN001",
    fullName: adminName,
    passwordHash: atbashCipher(adminName),
    role: "admin",
  });

  const agentName = "James Bond";
  console.log(`Agent password (plain name): "${agentName}"`);

  const agent = await userDal.create({
    agentCode: "AGENT007",
    fullName: agentName,
    passwordHash: atbashCipher(agentName),
    role: "agent",
  });

  await reportDal.createBatch([
    {
      userId: agent._id.toString(),
      category: "intelligence",
      urgency: "high",
      message: "Suspicious activity spotted near the eastern border.",
      imagePath: null,
      sourceType: "form",
    },
    {
      userId: agent._id.toString(),
      category: "logistics",
      urgency: "medium",
      message: "Supply shipment delayed by 48 hours.",
      imagePath: null,
      sourceType: "form",
    },
    {
      userId: agent._id.toString(),
      category: "alert",
      urgency: "low",
      message: "Routine perimeter check completed without incidents.",
      imagePath: null,
      sourceType: "form",
    },
  ]);

  console.log("\nDatabase seeded successfully!");
  console.log("---");
  console.log("Login credentials:");
  console.log(`  Admin: agentCode=ADMIN001, password=${adminName}`);
  console.log(`  Agent: agentCode=AGENT007, password=${agentName}`);

  await closeDb();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
