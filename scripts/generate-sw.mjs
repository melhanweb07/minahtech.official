import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const swPath = new URL("../public/sw.js", import.meta.url);
const swSource = await readFile(swPath, "utf8");
const buildId =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ||
  `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`;

await writeFile(
  swPath,
  swSource.replace(/const BUILD_ID = "[^"]+";/, `const BUILD_ID = "${buildId}";`),
  "utf8",
);
