// Build entry point on Vercel (see "vercel-build" in package.json).
// Production deployments apply pending database migrations first; previews never touch the schema.
import { execSync } from "node:child_process";

const run = (command) => execSync(command, { stdio: "inherit", env: process.env });

if (process.env.VERCEL_ENV === "production") {
  const missing = ["DATABASE_URL", "NEXTAUTH_SECRET"].filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(
      `\nMissing environment variables: ${missing.join(", ")}.\n` +
        "Add them in Vercel under Settings > Environment Variables, then redeploy. See README.md.\n"
    );
    process.exit(1);
  }
  process.env.DATABASE_URL_UNPOOLED ||= process.env.DATABASE_URL;
  run("prisma migrate deploy");
}

run("next build");
