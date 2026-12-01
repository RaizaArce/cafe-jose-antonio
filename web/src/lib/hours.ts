import { business, openingHours } from "@/data/site";

export type OpenState = {
  open: boolean;
  day: number; // 1 = Monday … 7 = Sunday, in Lima
  label: string;
};

function limaNow(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: business.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return {
    day: days.indexOf(get("weekday")) + 1,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function openState(date = new Date()): OpenState {
  const { day, minutes } = limaNow(date);
  const today = openingHours[day] ?? [];

  for (const [from, to] of today) {
    if (minutes >= toMinutes(from) && minutes < toMinutes(to)) {
      return { open: true, day, label: `Abierto hasta las ${to}` };
    }
  }

  const later = today.find(([from]) => toMinutes(from) > minutes);
  if (later) return { open: false, day, label: `Abrimos hoy a las ${later[0]}` };

  for (let i = 1; i <= 7; i++) {
    const next = ((day - 1 + i) % 7) + 1;
    const shifts = openingHours[next];
    if (shifts?.length) {
      const when = i === 1 ? "mañana" : nextDayName(next);
      return { open: false, day, label: `Abrimos ${when} a las ${shifts[0][0]}` };
    }
  }
  return { open: false, day, label: "Cerrado" };
}

function nextDayName(day: number) {
  return ["", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado", "el domingo"][day];
}
