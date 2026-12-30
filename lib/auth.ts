import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "./db";
export const auth = betterAuth({
  advanced: { cookiePrefix: "task-manager" },
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, minPasswordLength: 10 },
  user: {
    additionalFields: {
      admin: { type: "boolean", input: false, defaultValue: false },
      demo: { type: "boolean", input: false, defaultValue: false },
    },
  },
});
