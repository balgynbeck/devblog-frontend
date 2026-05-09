import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
          if (!loginRes.ok) return null;
          const { access_token } = await loginRes.json();

          const meRes = await fetch(`${API_URL}/users/me`, {
            headers: { Authorization: `Bearer ${access_token}` },
          });
          if (!meRes.ok) return null;
          const user = await meRes.json();

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar ?? null,
            accessToken: access_token,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  cookies: {
    sessionToken: {
      name: "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: false,
      },
    },
  },
  callbacks: {
    async jwt({ token, user, trigger, session: sessionData }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.avatar = (user as any).avatar;
        token.accessToken = (user as any).accessToken;
      }
      if (trigger === "update" && sessionData) {
        if (sessionData.name) token.name = sessionData.name;
        // Allow null to explicitly clear the avatar
        if ("avatar" in sessionData) token.avatar = sessionData.avatar ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "USER" | "ADMIN";
        session.user.avatar = token.avatar as string | undefined;
        session.user.name = token.name as string;
        session.user.accessToken = token.accessToken as string;
      }
      return session;
    },
  },
  pages: { signIn: "/auth/login" },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  jwt: {
    maxAge: 7 * 24 * 60 * 60,
  },
});

declare module "next-auth" {
  interface User {
    role?: "USER" | "ADMIN";
    avatar?: string | null;
    accessToken?: string;
  }
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: "USER" | "ADMIN";
      avatar?: string;
      accessToken: string;
    };
  }
}
