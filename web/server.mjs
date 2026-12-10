// Entry point for cPanel "Setup Node.js App" (Phusion Passenger), which runs
// a JS file instead of `next start`. Build first with `npm run build`.
import { createServer } from "node:http";
import next from "next";

const port = Number(process.env.PORT) || 3000;
const app = next({ dev: false });
const handle = app.getRequestHandler();

await app.prepare();
createServer((req, res) => handle(req, res)).listen(port, () => {
  console.log(`Café José Antonio listo en el puerto ${port}`);
});
