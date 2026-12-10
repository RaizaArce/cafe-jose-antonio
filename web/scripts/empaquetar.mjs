// Builds the upload package for cPanel: dist/panel-app.zip
//   npm run empaquetar
// The server has 1 GB of RAM, too little to run `next build`, so we build
// here and upload the result. Then on the server: unzip into ~/app and
// restart the Node.js app (docs/despliegue.md).
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const run = (cmd, env = {}) => execSync(cmd, { stdio: "inherit", env: { ...process.env, ...env } });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cafeycacaojoseantonio.pe";

console.log(`Compilando para ${site} …`);
rmSync(".next", { recursive: true, force: true });
// No local .env.local secrets end up in the build: only public values are inlined.
run("npx next build", { NEXT_PUBLIC_SITE_URL: site });

const out = path.join("dist", "app");
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
cpSync(path.join(".next", "standalone"), out, { recursive: true });
cpSync(path.join(".next", "static"), path.join(out, ".next", "static"), { recursive: true });
cpSync("public", path.join(out, "public"), { recursive: true });
cpSync("drizzle", path.join(out, "drizzle"), { recursive: true });
cpSync("scripts", path.join(out, "scripts"), { recursive: true });
// Never ship local secrets or the local database.
for (const f of [".env", ".env.local", ".data"]) rmSync(path.join(out, f), { recursive: true, force: true });

// sharp has native binaries: add the Linux ones the server needs.
const sharpVersion = JSON.parse(readFileSync("node_modules/sharp/package.json", "utf8")).version;
const tmp = path.join("dist", "sharp-linux");
mkdirSync(tmp, { recursive: true });
execSync(`npm init -y`, { cwd: tmp, stdio: "ignore" });
execSync(`npm install --no-package-lock --os=linux --cpu=x64 --libc=glibc sharp@${sharpVersion}`, { cwd: tmp, stdio: "inherit" });
cpSync(path.join(tmp, "node_modules"), path.join(out, "node_modules"), { recursive: true, force: true });
rmSync(tmp, { recursive: true, force: true });

if (!existsSync(path.join(out, "server.js"))) throw new Error("Falta server.js en la compilación");
run(`tar -a -c -f dist/panel-app.zip -C dist/app .`);
console.log("\nListo: web/dist/panel-app.zip");
