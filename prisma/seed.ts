import { sample } from "../lib/sample";
import { db } from "../lib/db";
async function seed() {
  const user = await db.user.findFirst({
    where: { demo: true },
    orderBy: { createdAt: "desc" },
  });
  if (!user) throw Error("Click Try demo first");
  await sample(user.id);
}
seed().finally(() => db.$disconnect());
