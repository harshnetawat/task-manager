"use client";
import { useEffect, useState, ReactNode } from "react";
import { Moon, Sun, Command } from "lucide-react";
type User = { name: string; admin: boolean; demo: boolean };
export type Action = (body: object, path?: string) => Promise<boolean>;
export function Shell<T extends { user?: User }>({
  brand,
  headline,
  info,
  children,
  open = false,
}: {
  brand: string;
  headline: string;
  info: string;
  open?: boolean;
  children: (data: T, act: Action) => ReactNode;
}) {
  const [data, set] = useState<T>(),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [signup, register] = useState(false),
    [login, show] = useState(false),
    [dark, theme] = useState(false);
  async function refresh() {
    const res = await fetch("/api/data", { cache: "no-store" });
    if (!res.ok) throw Error("Unable to load data. Try again.");
    set(await res.json());
  }
  useEffect(() => {
    theme(localStorage.theme === "dark");
    refresh().catch((e) => err(e.message));
  }, []);
  const act: Action = async (body, path = "/api/data") => {
    wait(true);
    err("");
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok)
        throw Error(
          (await res.json().catch(() => null))?.message ||
            "Request failed. Please try again.",
        );
      await refresh();
      register(false);
      show(false);
      return true;
    } catch (e) {
      err(e instanceof Error ? e.message : "Request failed");
      return false;
    } finally {
      wait(false);
    }
  };
  const user = data?.user;
  return (
    <div className={dark ? "dark frame" : "frame"}>
      <header>
        <nav>
          <strong className="brand">
            <Command size={22} />
            {brand}
          </strong>
          <div className="row">
            {user?.demo && (
              <button onClick={() => act({ action: "reset" })}>
                Reset demo
              </button>
            )}
            {user ? (
              <button onClick={() => act({}, "/api/auth/sign-out")}>
                Log out
              </button>
            ) : (
              open && (
                <>
                  <button onClick={() => show(!login)}>
                    {login ? "Back" : "Sign in"}
                  </button>
                  <button
                    className="solid"
                    onClick={() => act({}, "/api/demo")}
                  >
                    Try demo
                  </button>
                </>
              )
            )}
            <button
              aria-label="Toggle theme"
              onClick={() => {
                localStorage.theme = dark ? "light" : "dark";
                theme(!dark);
              }}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </nav>
      </header>
      <main aria-busy={busy}>
        {error && (
          <div role="alert">
            {error} <button onClick={() => location.reload()}>Reload</button>
          </div>
        )}
        {(!data || busy) && !error && <p role="status">Loading…</p>}
        <fieldset disabled={busy}>
          {data &&
            (user || (open && !login) ? (
              children(data, act)
            ) : (
              <section className="gate">
                <div>
                  <small>{brand} / Workspace</small>
                  <h1>{headline}</h1>
                  <p>{info}</p>
                  <button
                    className="solid"
                    onClick={() => act({}, "/api/demo")}
                  >
                    Try demo →
                  </button>
                  <p>Private sample data · No registration</p>
                </div>
                <form
                  className="panel stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    act(
                      Object.fromEntries(new FormData(e.currentTarget)),
                      signup
                        ? "/api/auth/sign-up/email"
                        : "/api/auth/sign-in/email",
                    );
                  }}
                >
                  <h2>{signup ? "Create account" : "Welcome back"}</h2>
                  {signup && (
                    <label>
                      Name
                      <input name="name" required maxLength={60} />
                    </label>
                  )}
                  <label>
                    Email
                    <input type="email" name="email" required />
                  </label>
                  <label>
                    Password
                    <input
                      type="password"
                      placeholder="10+ characters"
                      minLength={10}
                      name="password"
                      required
                    />
                  </label>
                  <button className="solid">
                    {signup ? "Sign up" : "Log in"}
                  </button>
                  <button type="button" onClick={() => register(!signup)}>
                    {signup
                      ? "Already registered? Log in"
                      : "Create an account"}
                  </button>
                </form>
              </section>
            ))}
        </fieldset>
      </main>
    </div>
  );
}
