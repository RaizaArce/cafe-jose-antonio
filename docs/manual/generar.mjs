// Genera entrega/Manual-Web-y-Panel-Jose-Antonio.pdf (PRIVADO: lleva contraseñas, fuera de git).
// Las claves se leen de CREDENCIALES-PRIVADO.md; manual.html solo tiene marcas {{...}}.
// Uso, desde la raíz: npm i --no-save --prefix docs/manual puppeteer-core pdf-lib; node docs/manual/generar.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const require = createRequire(path.join(process.env.MANUAL_LIBS ?? here, "x.js"));
const puppeteer = require("puppeteer-core");
const { PDFDocument, PDFName } = require("pdf-lib");

const lines = fs.readFileSync(path.join(root, "CREDENCIALES-PRIVADO.md"), "utf8").split(/\r?\n/);
const line = (start) => {
  const l = lines.find((x) => x.startsWith(start));
  if (!l) throw new Error(`Falta en CREDENCIALES-PRIVADO.md: ${start}`);
  return l;
};
const last = (start) => line(start).split(": ").at(-1).replace(/[*`]/g, "").trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const secrets = {
  PANEL: line("- Superusuarios:").match(/contraseña `([^`]+)`/)[1],
  PANEL_N: last("- Contraseña nueva propuesta para el panel"),
  HOST_U: last("- Usuario de Hostinger"),
  HOST_P: last("- Contraseña de Hostinger"),
  CPANEL_P: last("- Contraseña de cPanel"),
  CORREO: last("- Contraseña del correo (TEMPORAL"),
  CORREO_N: last("- Contraseña nueva para el correo"),
  GOOGLE: last("- Contraseña de Google"),
  GOOGLE_N: last("- Contraseña segura propuesta para Google"),
};
const source = fs.readFileSync(path.join(here, "manual.html"), "utf8");
const titles = Object.fromEntries([...source.matchAll(/<section id="(\w+)"><h1>(.*?)<\/h1>/g)].map((m) => [m[1], m[2]]));
const toc = (ids, pages) => ids.split(",").map((i) => `<li><a href="#${i}">${titles[i]}</a><i></i><span>${pages[i] ?? "00"}</span></li>`).join("");
const render = (pages) =>
  source.replace(/\{\{TOC:([\w,]+)\}\}/g, (_, ids) => toc(ids, pages)).replace(/\{\{(\w+)\}\}/g, (_, k) => esc(secrets[k]));

const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const tmp = path.join(here, ".tmp.html"); // junto a las capturas; se borra al final
try {
  const page = await browser.newPage();
  const print = async (pages) => {
    fs.writeFileSync(tmp, render(pages));
    await page.goto(pathToFileURL(tmp).href, { waitUntil: "networkidle0" });
    return page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      outline: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<div style="font:8px Arial;color:#765;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>Café &amp; Cacao José Antonio · Documento privado</span><span class="pageNumber"></span></div>`,
    });
  };
  // Primera pasada para saber en qué página cae cada tema; la segunda llena el índice.
  const doc = await PDFDocument.load(await print({}));
  const dests = doc.catalog.lookup(PDFName.of("Dests"));
  const order = doc.getPages().map((p) => p.ref.toString());
  const pages = Object.fromEntries(Object.keys(titles).map((id) => [id, order.indexOf(dests.lookup(PDFName.of(id)).get(0).toString()) + 1]));
  fs.mkdirSync(path.join(root, "entrega"), { recursive: true });
  fs.writeFileSync(path.join(root, "entrega/Manual-Web-y-Panel-Jose-Antonio.pdf"), await print(pages));
  console.log("Listo:", order.length, "páginas", JSON.stringify(pages));
} finally {
  await browser.close();
  fs.rmSync(tmp, { force: true });
}
