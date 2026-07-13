import { Suspense } from "react";
import { LoginForm } from "@/components/store/LoginForm";

export default function LoginPage() {
  return (
    <div className="fs-container">
      <Suspense fallback={<p className="py-12 text-muted">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
