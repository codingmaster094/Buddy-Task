import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import OtpCode from "@/models/OtpCode";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      id: "email-otp",
      name: "Email Code",
      credentials: {
        email: { label: "Email", type: "email" },
        code: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || "").trim().toLowerCase();
        const code = String(credentials?.code || "").trim();
        if (!email || !code) return null;

        await connectDB();
        const record = await OtpCode.findOne({ email, code });
        if (!record || record.expiresAt < new Date()) {
          return null;
        }

        await OtpCode.deleteMany({ email });
        const name = email.split("@")[0];
        return { id: email, email, name };
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user?.email) return false;
      try {
        await connectDB();
        await User.findOneAndUpdate(
          { email: user.email.toLowerCase() },
          {
            name: user.name || "",
            image: user.image || "",
            lastLoginAt: new Date(),
          },
          { upsert: true, new: true }
        );
      } catch (err) {
        console.error("Failed to save user on signIn:", err);
      }
      return true;
    },
  },
};
