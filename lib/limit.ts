import { createHash } from "node:crypto";
import { db } from "./db";
export async function limited(r: Request, key: string, max: number) {
  const ip = process.env.VERCEL
    ? r.headers.get("x-vercel-forwarded-for")?.split(",")[0]
    : "local";
  const now = Date.now();
  const id = createHash("sha256")
    .update([ip, key, Math.floor(now / 60000)].join("/"))
    .digest("hex");
  await db.bucket.deleteMany({ where: { expires: { lt: new Date() } } });
  return (
    (
      await db.bucket.upsert({
        where: { id },
        create: { id, expires: new Date(now + 120000) },
        update: { hits: { increment: 1 } },
      })
    ).hits > max
  );
}
