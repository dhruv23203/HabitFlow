import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider, { type GoogleProfile } from "next-auth/providers/google";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { clientIp, withinLimit } from "@/lib/rate-limit";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const googleEnabled = Boolean(googleClientId && googleClientSecret);

// Compared against when the account doesn't exist, so both cases take the same time.
const DUMMY_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8Q0eZp3r5Qm1Jm3l7f5y7h1b0kqkQe";

export const authOptions: NextAuthOptions = {
  providers: [
    ...(googleClientId && googleClientSecret
      ? [GoogleProvider({ clientId: googleClientId, clientSecret: googleClientSecret })]
      : []),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials.password) return null;

        const email = credentials.email.trim().toLowerCase();
        const ip = clientIp(req.headers?.["x-forwarded-for"]);
        const allowed =
          (await withinLimit(`login:${ip}`, 50, 15)) && (await withinLimit(`login:${ip}:${email}`, 10, 15));
        if (!allowed) throw new Error("TooManyAttempts");

        const user = await prisma.user.findUnique({ where: { email } });
        const matches = await bcrypt.compare(credentials.password, user?.password ?? DUMMY_HASH);
        if (!user?.password || !matches) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;

      const google = profile as GoogleProfile | undefined;
      if (!google?.email || !google.email_verified) return false;

      const googleId = account.providerAccountId;
      if (await prisma.user.findUnique({ where: { googleId } })) return true;

      const email = google.email.toLowerCase();
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        // Sign-up doesn't verify emails, so whoever set this password may not own the address.
        // Linking would leave them inside the real owner's account.
        return "/login?error=AccountExists";
      }

      await prisma.user.create({ data: { email, googleId, name: google.name } });
      return true;
    },
    async jwt({ token, user, account }) {
      if (!user || !account) return token;

      const dbUser = await prisma.user.findUnique({
        where: account.provider === "google" ? { googleId: account.providerAccountId } : { id: user.id },
      });
      if (dbUser) {
        token.id = dbUser.id;
        token.sessionVersion = dbUser.sessionVersion;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id ?? "";
      session.user.sessionVersion = token.sessionVersion ?? -1;
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
};
