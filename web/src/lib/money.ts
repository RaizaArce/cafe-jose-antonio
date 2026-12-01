// Money helpers shared by server and client. Amounts travel as céntimos.

export function toCents(soles: number) {
  return Math.round(soles * 100);
}

const pen = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", minimumFractionDigits: 2 });

export function formatCents(cents: number) {
  return pen.format(cents / 100);
}
