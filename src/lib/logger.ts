type LogFn = (obj: unknown, msg?: string) => void;

function write(level: string, obj: unknown, msg?: string) {
  if (process.env.NODE_ENV === "test") return;
  const payload = typeof obj === "string" ? { msg: obj } : obj;
  // Simple console logger avoids pino worker issues in Next.js
  console[level === "error" ? "error" : "log"](
    JSON.stringify({ level, ...(payload as object), msg }),
  );
}

export const logger = {
  info: ((obj, msg) => write("info", obj, msg)) as LogFn,
  warn: ((obj, msg) => write("warn", obj, msg)) as LogFn,
  error: ((obj, msg) => write("error", obj, msg)) as LogFn,
};
