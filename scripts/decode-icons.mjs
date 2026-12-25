// PNG icons and the OG share image are stored as base64 text (push route is text-only) and
// decoded into public/ at build time so Chrome/Android install gets
// real PNG icons with the current logo.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
for (const f of readdirSync("scripts/icons")) {
  if (!f.endsWith(".b64")) continue;
  const name = f.replace(/\.b64$/, "");
  const b64 = readFileSync(`scripts/icons/${f}`, "utf8").replace(/\s/g, "");
  writeFileSync(`public/${name}`, Buffer.from(b64, "base64"));
  console.log("icon:", name);
}
