import { auth } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { sample } from "../../../lib/sample";
import { z } from "zod";
const fail = (message: string, status = 400) =>
  Response.json({ message }, { status });
const ok = () => Response.json({ ok: true });
const session = async (r: Request) =>
  (await auth.api.getSession({ headers: r.headers }))?.user;
export async function GET(r: Request) {
  const user = await session(r);
  return Response.json({
    user,
    tasks: user
      ? await db.task.findMany({
          where: { ownerId: user.id },
          orderBy: { due: "asc" },
        })
      : [],
  });
}
export async function POST(r: Request) {
  if (r.headers.get("origin") !== process.env.BETTER_AUTH_URL)
    return fail("Invalid origin", 403);
  const user = await session(r);
  if (!user) return fail("Please sign in", 401);
  const body = await r.json().catch(() => null);
  if (user.demo && body?.action === "reset") {
    await sample(user.id);
    return ok();
  }
  const fields = z.object({
    title: z.string().trim().min(1).max(120),
    due: z.iso.date(),
    status: z.enum(["To do", "In progress", "Done"]),
  });
  const parsed = z
    .discriminatedUnion("action", [
      fields.extend({
        action: z.literal("save"),
        id: z.string().min(1).optional(),
      }),
      z.object({ action: z.literal("delete"), id: z.string().min(1) }),
    ])
    .safeParse(body);
  if (!parsed.success) return fail("Enter a title, valid date and status.");
  const { id, action, ...data } = parsed.data;
  const ownerId = user.id;
  if (!id && parsed.data.action === "save") {
    const { title, due, status } = parsed.data;
    await db.task.create({ data: { ownerId, title, due, status } });
    return ok();
  }
  const where = { id, ownerId };
  const result =
    action === "delete"
      ? await db.task.deleteMany({ where })
      : await db.task.updateMany({ where, data });
  return result.count ? ok() : fail("Task unavailable", 404);
}
