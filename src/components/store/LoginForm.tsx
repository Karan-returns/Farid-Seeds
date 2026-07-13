"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { requestOtp, registerWithEmail } from "@/lib/auth-actions";
import Link from "next/link";

export function LoginForm({ adminIntent = false }: { adminIntent?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl =
    searchParams.get("callbackUrl") || (adminIntent ? "/admin" : "/account");

  const [mode, setMode] = useState<"email" | "otp" | "register">("email");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [phone, setPhone] = useState("");

  async function finishLogin(ok: boolean) {
    if (!ok) {
      setError("Invalid email or password. Try admin@faridseeds.com / admin123");
      return;
    }
    // Hard navigation so the server session cookie is picked up
    window.location.href = callbackUrl.startsWith("/")
      ? callbackUrl
      : "/admin";
  }

  return (
    <div className="mx-auto max-w-md py-12">
      <h1 className="fs-display text-4xl text-forest">
        {adminIntent ? "Admin login" : "Account"}
      </h1>
      {adminIntent && (
        <p className="mt-2 text-sm text-muted">
          Sign in to manage products, blog posts, and orders.
        </p>
      )}

      {!adminIntent && (
        <div className="mt-6 flex gap-3 text-sm">
          {(
            [
              ["email", "Email"],
              ["otp", "Phone OTP"],
              ["register", "Register"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                setError(null);
              }}
              className={
                mode === id
                  ? "border-b-2 border-leaf font-semibold text-forest"
                  : "text-muted"
              }
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {(mode === "email" || adminIntent) && (
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              setError(null);
              const res = await signIn("credentials", {
                email: String(fd.get("email")).trim().toLowerCase(),
                password: String(fd.get("password")),
                redirect: false,
              });
              await finishLogin(Boolean(res?.ok) && !res?.error);
            });
          }}
        >
          <input
            name="email"
            type="email"
            required
            defaultValue={adminIntent ? "admin@faridseeds.com" : ""}
            placeholder="Email"
            className="w-full border border-sand bg-cream px-3 py-2"
          />
          <input
            name="password"
            type="password"
            required
            placeholder="Password"
            className="w-full border border-sand bg-cream px-3 py-2"
          />
          <button
            type="submit"
            disabled={pending}
            className="w-full bg-forest py-3 text-sm font-semibold text-mist"
          >
            {pending ? "Signing in…" : adminIntent ? "Open control panel" : "Sign in"}
          </button>
        </form>
      )}

      {!adminIntent && mode === "otp" && (
        <div className="mt-6 space-y-4">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="w-full border border-sand bg-cream px-3 py-2"
          />
          <button
            type="button"
            disabled={pending}
            className="w-full border border-forest py-2 text-sm font-semibold"
            onClick={() =>
              start(async () => {
                const res = await requestOtp(phone);
                if (!res.ok) setError(res.error);
                else setDevOtp(res.devOtp);
              })
            }
          >
            Send OTP
          </button>
          {devOtp && <p className="text-xs text-muted">Dev OTP: {devOtp}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                const res = await signIn("phone-otp", {
                  phone,
                  otp: String(fd.get("otp")),
                  redirect: false,
                });
                if (res?.error) setError("Invalid OTP");
                else window.location.href = "/account";
              });
            }}
            className="space-y-3"
          >
            <input
              name="otp"
              required
              placeholder="6-digit OTP"
              className="w-full border border-sand bg-cream px-3 py-2"
            />
            <button
              type="submit"
              disabled={pending}
              className="w-full bg-forest py-3 text-sm font-semibold text-mist"
            >
              Verify & sign in
            </button>
          </form>
        </div>
      )}

      {!adminIntent && mode === "register" && (
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const res = await registerWithEmail({
                name: String(fd.get("name")),
                email: String(fd.get("email")),
                password: String(fd.get("password")),
                phone: String(fd.get("phone") || "") || undefined,
              });
              if (!res.ok) setError(res.error ?? "Failed");
              else {
                const login = await signIn("credentials", {
                  email: String(fd.get("email")),
                  password: String(fd.get("password")),
                  redirect: false,
                });
                if (login?.ok) window.location.href = "/account";
                else setError("Registered, but sign-in failed. Try logging in.");
              }
            });
          }}
        >
          <input name="name" required placeholder="Name" className="w-full border border-sand bg-cream px-3 py-2" />
          <input name="email" type="email" required placeholder="Email" className="w-full border border-sand bg-cream px-3 py-2" />
          <input name="phone" placeholder="Phone (optional)" className="w-full border border-sand bg-cream px-3 py-2" />
          <input name="password" type="password" required placeholder="Password" className="w-full border border-sand bg-cream px-3 py-2" />
          <button type="submit" disabled={pending} className="w-full bg-forest py-3 text-sm font-semibold text-mist">
            Create account
          </button>
        </form>
      )}

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <div className="mt-6 space-y-2 text-xs text-muted">
        <p>
          Admin access:{" "}
          <Link href="/admin/login" className="font-semibold text-leaf underline">
            Control panel login
          </Link>
        </p>
        <p>Demo admin: admin@faridseeds.com / admin123</p>
      </div>
    </div>
  );
}
