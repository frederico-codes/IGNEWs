import NextAuth, { type NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import { fauna } from "@/src/services/fauna";
import { fql } from "fauna";

export const authOptions: NextAuthOptions = {  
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
    async session({ session }) {
      const email = session.user?.email;

      session.activeSubscription = false;

      if (!email) {
        return session;
      }

      const userActiveSubscription = await fauna.query(
        fql`
      let user = users.user_by_email(
        ${email.toLowerCase()}
      ).first()

      if (user == null) {
        null
      } else {
        subscriptions.subscription_by_user_ref(user.id.toString())
          .where(subscription => subscription.status == "active")
          .first()
      }
    `,
      );

      session.activeSubscription = userActiveSubscription.data != null;

      return session;
    },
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

export default NextAuth(authOptions);
