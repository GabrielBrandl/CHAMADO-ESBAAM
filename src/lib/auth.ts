import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { isPasswordExpired } from "@/lib/password-policy";
import type { Role } from "@/types";

declare module "next-auth" {
  interface User {
    role: Role;
    firstAccess: boolean;
    passwordExpired?: boolean;
  }
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: Role;
      firstAccess: boolean;
      passwordExpired?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    firstAccess: boolean;
    passwordExpired?: boolean;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
        portal: { label: "Portal", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);
        const portal = String(credentials.portal || "usuario");

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.active) {
          await prisma.loginAudit.create({
            data: {
              email,
              sucesso: false,
              motivo: !user ? "Usuário não encontrado" : "Conta inativa",
            },
          });
          return null;
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
          await prisma.loginAudit.create({
            data: {
              userId: user.id,
              email,
              sucesso: false,
              motivo: "Senha incorreta",
            },
          });
          return null;
        }

        // Portal usuário: só USUARIO | Portal equipe: só SUPORTE/ADMIN
        const isEquipe = user.role === "SUPORTE" || user.role === "ADMIN";
        if (portal === "usuario" && isEquipe) {
          await prisma.loginAudit.create({
            data: {
              userId: user.id,
              email,
              sucesso: false,
              motivo: "Tentativa de login de equipe na aba Usuário",
            },
          });
          return null;
        }
        if (portal === "equipe" && !isEquipe) {
          await prisma.loginAudit.create({
            data: {
              userId: user.id,
              email,
              sucesso: false,
              motivo: "Tentativa de login de usuário na aba Equipe",
            },
          });
          return null;
        }

        const passwordExpired = isPasswordExpired(user.passwordChangedAt);

        await prisma.loginAudit.create({
          data: {
            userId: user.id,
            email,
            sucesso: true,
          },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as Role,
          firstAccess: user.firstAccess || passwordExpired,
          passwordExpired,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.firstAccess = user.firstAccess;
        token.passwordExpired = user.passwordExpired;
      }
      if (trigger === "update" && session) {
        if (typeof session.firstAccess === "boolean") {
          token.firstAccess = session.firstAccess;
        }
        if (typeof session.passwordExpired === "boolean") {
          token.passwordExpired = session.passwordExpired;
        }
        if (session.name) token.name = session.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.firstAccess = token.firstAccess;
        session.user.passwordExpired = token.passwordExpired;
      }
      return session;
    },
  },
  trustHost: true,
});
