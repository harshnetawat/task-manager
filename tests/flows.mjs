import assert from "node:assert/strict";
const base = process.env.BETTER_AUTH_URL;
if (!/^http:\/\/localhost:\d+$/.test(base) && process.env.ALLOW_TESTS !== "yes")
  throw Error("Use an isolated test database");
function client() {
  let cookie = "";
  return async (body, status = 200, path = "/api/data") => {
    const r = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { cookie, origin: base, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await r.json().catch(() => null);
    assert.equal(r.status, status, path + " " + (result?.message || r.status));
    if (r.headers.getSetCookie().length)
      cookie = r.headers
        .getSetCookie()
        .map((c) => c.split(";")[0])
        .join("; ");
    return result;
  };
}
const a = client(),
  b = client(),
  demo = client();
const credentials = {
  email: crypto.randomUUID() + "@example.org",
  password: crypto.randomUUID(),
};
await a({}, 401);
await a(
  { ...credentials, name: "Test", admin: true },
  200,
  "/api/auth/sign-up/email",
);
assert.equal((await a()).user.admin, false);
await a({}, 200, "/api/auth/sign-out");
await a({}, 401);
await a(
  { ...credentials, password: "invalid-login" },
  401,
  "/api/auth/sign-in/email",
);
await a(credentials, 200, "/api/auth/sign-in/email");
await b({}, 200, "/api/demo");
await demo({}, 200, "/api/demo");
await a({ action: "reset" }, 400);
await demo({ action: "reset" });
const task = {
  action: "save",
  title: "First",
  due: "2030-03-20",
  status: "To do",
};
await a({ ...task, title: " " }, 400);
await a(task);
const id = (await a()).tasks[0].id;
assert.equal((await b()).tasks.length, 6);
await b({ ...task, id }, 404);
await b({ action: "delete", id }, 404);
await a({ ...task, id, status: "Done" });
assert.equal((await a()).tasks[0].status, "Done");
await a({ action: "delete", id });
assert.equal((await a()).tasks.length, 0);
console.log("Auth, demo isolation, validation and task CRUD passed");
