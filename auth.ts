import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { loginFields } from "./lib/auth-validation";
import { demoAccounts } from "./lib/demo-login";
import { db } from "./lib/db";
import { consumeLoginAttempt } from "./lib/login-limit";
import { verifyPassword } from "./lib/password";

export const { auth, handlers, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Elektron pochta", type: "email" },
        password: { label: "Parol", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginFields.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        if (process.env.NODE_ENV === "production" && email === demoAccounts.ADMIN.email) return null;
        if (!(await consumeLoginAttempt(email))) return null;
        const user = await db.user.findUnique({ where: { email } });
        if (!(await verifyPassword(password, user?.passwordHash)) || !user || !user.isActive) return null;

        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (process.env.NODE_ENV === "production" && token.email === demoAccounts.ADMIN.email) {
        session.user.id = "";
        return session;
      }
      session.user.id = token.sub ?? "";
      return session;
    },
  },
});
