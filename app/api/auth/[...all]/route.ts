import { auth } from "../../../../lib/auth";
import { limited } from "../../../../lib/limit";
export const GET = (r: Request) => auth.handler(r);
export async function POST(r: Request) {
  const path = new URL(r.url).pathname;
  if (
    ![
      "/api/auth/sign-in/email",
      "/api/auth/sign-up/email",
      "/api/auth/sign-out",
    ].includes(path)
  )
    return new Response(null, { status: 404 });
  if (!path.endsWith("sign-out") && (await limited(r, "auth", 12)))
    return Response.json(
      { message: "Too many attempts. Try again in a minute." },
      { status: 429 },
    );
  return auth.handler(r);
}
