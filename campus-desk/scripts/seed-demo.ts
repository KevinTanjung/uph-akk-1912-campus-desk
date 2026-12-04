import { ObjectId } from "mongodb";
import { getAuth } from "../lib/auth";
import { categories, client, database, requests } from "../lib/db";
import { registrationSchema } from "../lib/validation";

if (!/^campus_desk_(?:demo|test)(?:_|$)/.test(process.env.MONGODB_DB || "")) {
  throw new Error("Use a separate campus_desk_demo or campus_desk_test database.");
}
const password = registrationSchema.shape.password.parse(process.env.DEMO_PASSWORD);
const people = [
  { name: "Alex Morgan", email: "alex.morgan@example.test", role: "student" },
  { name: "Jamie Lee", email: "jamie.lee@example.test", role: "student" },
  { name: "Campus Services", email: "staff@example.test", role: "staff" },
];

try {
  const hello = await database().admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== "isdbgrid") {
    throw new Error("MongoDB must run as a replica set to support transactions.");
  }
  const auth = await getAuth();
  const reporters: string[] = [];
  for (const person of people) {
    const existing = await database().collection("user").findOne({ email: person.email });
    if (existing && existing.role !== person.role) {
      throw new Error(`The existing role for ${person.email} does not match the sample account.`);
    }
    let id = existing?._id.toString();
    if (!id) {
      const result = await auth.api.signUpEmail({
        body: { name: person.name, email: person.email, password },
      });
      id = result.user.id;
      if (person.role === "staff") {
        await database().collection("user").updateOne(
          { $expr: { $eq: [{ $toString: "$_id" }, id] } },
          { $set: { role: "staff" } },
        );
      }
    }
    reporters.push(id);
  }

  const services = ["Transcripts", "Student ID Cards", "IT Support", "Facilities"];
  const categoryIds = services.map((_, index) => new ObjectId(`60000000000000000000000${index + 1}`));
  const samples = [
    { title: "Official transcript request", category: 0, reporter: 0, status: "open" },
    { title: "Replace lost student ID card", category: 1, reporter: 0, status: "in_progress" },
    { title: "Reset campus account access", category: 2, reporter: 0, status: "resolved" },
    { title: "Transcript for scholarship application", category: 0, reporter: 1, status: "open" },
    { title: "Replace damaged student ID card", category: 1, reporter: 1, status: "in_progress" },
    { title: "Repair corridor light", category: 3, reporter: 1, status: "resolved" },
  ] as const;
  const session = client().startSession();
  try {
    await session.withTransaction(async () => {
      for (const [index, name] of services.entries()) {
        const date = new Date("2026-11-25T01:00:00Z");
        await categories().updateOne(
          { _id: categoryIds[index] },
          { $setOnInsert: { name, nameKey: name.toLowerCase(), active: index !== 3, referenceVersion: 0, createdAt: date, updatedAt: date } },
          { upsert: true, session },
        );
      }
      for (const [index, sample] of samples.entries()) {
        const date = new Date(Date.UTC(2026, 10, 26, 1, index));
        const resolved = sample.status === "resolved";
        await requests().updateOne(
          { _id: new ObjectId(`61000000000000000000000${index + 1}`) },
          { $setOnInsert: {
            reporterId: reporters[sample.reporter], categoryId: categoryIds[sample.category],
            title: sample.title, description: `Please help with this campus service: ${sample.title.toLowerCase()}.`,
            location: "Student Services counter", status: sample.status,
            resolutionNote: resolved ? "The service is complete. Please collect any documents at Student Services." : "",
            resolvedAt: resolved ? date : null, createdAt: date, updatedAt: date,
          } },
          { upsert: true, session },
        );
      }
    });
  } finally {
    await session.endSession();
  }
  console.log("Sample data ready: two students, one staff account, four categories and six requests.");
  console.log("Reruns preserve existing accounts, passwords and sample records.");
} finally {
  await client().close();
}
