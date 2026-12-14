import NextAuth, { type NextAuthOptions } from "next-auth"
import GithubProvider from "next-auth/providers/github"
import { fauna } from "@/src/services/fauna";
import { signIn } from "next-auth/react";
import { fql } from "fauna";

export const authOptions: NextAuthOptions = {
  // Configure one or more authentication providers
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      authorization: {
        params: {
          scope: "read:user",
        },
      },
    }),
    // ...add more providers here
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const { email } = user;

      try {
        await fauna.query(fql`
        let existingUser = users.user_by_email(${email!}).first()

        if (existingUser == null) {
          users.create({ email: ${email!} })
        } else {
          existingUser
        }
      `);

        return true;
      } catch (error) {
        console.error("Erro no FaunaDB:", error);

        return false;
      }
    },
  },
};

export default NextAuth(authOptions)