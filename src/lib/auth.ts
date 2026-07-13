import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models";
import { redisGet, redisSet, redisDel } from "@/lib/redis";
import { sendOtpSms } from "@/modules/notifications";
import { getAdminEmails } from "@/lib/env";

declare module "next-auth" {
  interface User {
    role?: string;
    phone?: string | null;
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      phone?: string | null;
      role?: string;
    };
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    phone?: string | null;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/account/login",
  },
  providers: [
    Credentials({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({
            email: z.string().email(),
            password: z.string().min(6),
          })
          .safeParse(credentials);
        if (!parsed.success) return null;

        await connectMongo();
        const user = await User.findOne({
          email: parsed.data.email.toLowerCase(),
        }).lean();
        if (!user?.passwordHash) return null;
        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );
        if (!valid) return null;

        // Promote configured admin emails automatically
        const admins = getAdminEmails();
        let role = user.role || "CUSTOMER";
        if (admins.includes(String(user.email || "").toLowerCase())) {
          role = "ADMIN";
          if (user.role !== "ADMIN") {
            await User.updateOne({ _id: user._id }, { role: "ADMIN" });
          }
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email ?? undefined,
          phone: user.phone ?? null,
          role,
        };
      },
    }),
    Credentials({
      id: "phone-otp",
      name: "Phone OTP",
      credentials: {
        phone: { label: "Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({
            phone: z.string().regex(/^[6-9]\d{9}$/),
            otp: z.string().length(6),
          })
          .safeParse(credentials);
        if (!parsed.success) return null;

        const stored = await redisGet(`otp:${parsed.data.phone}`);
        if (!stored || stored !== parsed.data.otp) return null;
        await redisDel(`otp:${parsed.data.phone}`);

        await connectMongo();
        let user = await User.findOne({ phone: parsed.data.phone });
        if (!user) {
          user = await User.create({
            name: `User ${parsed.data.phone.slice(-4)}`,
            phone: parsed.data.phone,
            phoneVerified: true,
            role: "CUSTOMER",
          });
        } else {
          user.phoneVerified = true;
          await user.save();
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email ?? undefined,
          phone: user.phone ?? null,
          role: user.role || "CUSTOMER",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "CUSTOMER";
        token.phone = user.phone ?? null;
        token.email = user.email;
      }

      // Ensure admin role sticks for configured admin emails
      const email = String(token.email || "").toLowerCase();
      if (email && getAdminEmails().includes(email)) {
        token.role = "ADMIN";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.role = (token.role as string) || "CUSTOMER";
        session.user.phone = (token.phone as string | null) ?? null;
        if (token.email) session.user.email = token.email as string;
      }
      return session;
    },
  },
});

export async function requestOtp(phone: string) {
  const parsed = z
    .string()
    .regex(/^[6-9]\d{9}$/)
    .safeParse(phone);
  if (!parsed.success) {
    return { ok: false as const, error: "Invalid phone number" };
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  await redisSet(`otp:${parsed.data}`, otp, 5 * 60);
  await sendOtpSms(parsed.data, otp);
  return {
    ok: true as const,
    // Expose OTP only in development for easier testing
    devOtp: process.env.NODE_ENV === "development" ? otp : undefined,
  };
}

export async function registerWithEmail(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/)
      .optional(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message };
  }

  await connectMongo();
  const exists = await User.findOne({
    email: parsed.data.email.toLowerCase(),
  });
  if (exists) return { ok: false as const, error: "Email already registered" };

  const admins = getAdminEmails();
  const role = admins.includes(parsed.data.email.toLowerCase())
    ? "ADMIN"
    : "CUSTOMER";

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await User.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone,
    passwordHash,
    role,
  });

  return { ok: true as const };
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}
