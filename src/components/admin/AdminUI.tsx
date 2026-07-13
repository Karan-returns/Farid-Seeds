import { type ReactNode } from "react";

export function Field({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-forest">{label}</span>
      {help && <span className="mt-1 block text-xs text-muted">{help}</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}

export const inputClass =
  "w-full border border-sand bg-cream px-3 py-2.5 text-sm outline-none focus:border-leaf";

export function AdminPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="fs-display text-3xl text-forest md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatusBanner({
  kind,
  children,
}: {
  kind: "ok" | "err";
  children: ReactNode;
}) {
  return (
    <div
      className={
        kind === "ok"
          ? "border border-sage bg-mist px-4 py-3 text-sm text-forest"
          : "border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      }
    >
      {children}
    </div>
  );
}
