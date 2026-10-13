import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local" });

import { databaseUrl, missingDbOnVercel, MISSING_DB_MESSAGE } from "../src/db/env";

async function main() {
  if (missingDbOnVercel()) {
    console.warn(`⚠ 마이그레이션 건너뜀: ${MISSING_DB_MESSAGE}`);
    return;
  }
  const url = databaseUrl();
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    const { migrate } = await import("drizzle-orm/neon-http/migrator");
    await migrate(drizzle(neon(url)), { migrationsFolder: "./drizzle" });
    console.log("✓ Neon 마이그레이션 완료");
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const client = new PGlite(process.env.PGLITE_DIR ?? "./.pglite");
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
    await client.close();
    console.log("✓ 로컬 PGlite 마이그레이션 완료 (./.pglite)");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
