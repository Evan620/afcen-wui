import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: UserRole;
    };
  }
}

declare module "next-auth" {
  interface JWT {
    userId?: string;
    role?: UserRole;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,

    async signIn({ user, account }) {
      if (!user.email?.endsWith("@africacen.org")) {
        return false;
      }

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
      });

      if (!dbUser) {
        return false;
      }

      if (!dbUser.isActive) {
        return false;
      }

      // Update name/image from Google profile
      await prisma.user.update({
        where: { email: user.email },
        data: {
          name: user.name ?? dbUser.name,
          image: user.image ?? dbUser.image,
        },
      });

      // Log the login
      await prisma.auditLog.create({
        data: {
          userId: dbUser.id,
          action: "auth.login",
          metadata: {
            provider: account?.provider,
          },
        },
      });

      return true;
    },

    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
        if (dbUser) {
          token.userId = dbUser.id;
          token.role = dbUser.role;
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (token.userId) {
        session.user.id = token.userId as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
});
