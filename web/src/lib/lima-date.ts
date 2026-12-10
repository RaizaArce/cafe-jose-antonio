// Dates in Lima (UTC-5 all year, no daylight saving).

/** yyyy-mm-dd in Lima, `back` days ago. */
export function limaDate(back = 0) {
  return new Date(Date.now() - 5 * 3600 * 1000 - back * 86400000).toISOString().slice(0, 10);
}

/** Start of that Lima day as a Date, or null if the text is not yyyy-mm-dd. */
export function limaDayStart(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00-05:00`) : null;
}
