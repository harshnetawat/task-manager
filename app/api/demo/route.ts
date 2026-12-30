import { auth } from "../../../lib/auth";
import { limited } from "../../../lib/limit";
import { db } from "../../../lib/db";
import { sample } from "../../../lib/sample";
import { randomUUID } from "node:crypto";
export async function POST(r: Request) {
  if (r.headers.get("origin") !== process.env.BETTER_AUTH_URL)
    return new Response(null, { status: 403 });
  if (await limited(r, "demo", 8))
    return Response.json({ message: "Please wait a minute." }, { status: 429 });
  await db.user.deleteMany({
    where: { demo: true, createdAt: { lt: new Date(Date.now() - 86400000) } },
  });
  const { headers, response } = await auth.api.signUpEmail({
    body: {
      email: randomUUID() + "@example.com",
      password: randomUUID(),
      name: "Demo visitor",
    },
    returnHeaders: true,
  });
  const id = response.user.id;
  await db.user.update({ where: { id }, data: { demo: true } });
  await sample(id);
  const out = Response.json({ ok: true });
  for (const cookie of headers.getSetCookie())
    out.headers.append("set-cookie", cookie);
  return out;
}
