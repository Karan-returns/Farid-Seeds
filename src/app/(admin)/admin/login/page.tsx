import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "@/components/store/LoginForm";

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen bg-[#eef5ee]">
      <div className="fs-container py-10">
        <p className="fs-display text-3xl text-forest">FaridSeeds</p>
        <Suspense fallback={<p className="mt-8 text-muted">Loading…</p>}>
          <LoginForm adminIntent />
        </Suspense>
      </div>
    </div>
  );
}
