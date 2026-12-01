// Dates as the shop reads them: Lima time, Spanish.
const dateTime = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDateTime(d: Date) {
  return dateTime.format(d);
}
