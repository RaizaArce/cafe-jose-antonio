"use client";

import { dayNames, openingHours } from "@/data/site";
import { useToday } from "@/components/open-status";

export function HoursTable() {
  const today = useToday();
  return (
    <table className="w-full border-collapse text-[1.02rem]">
      <caption className="sr-only">Horario de atención</caption>
      <tbody>
        {[1, 2, 3, 4, 5, 6, 7].map((d) => {
          const shifts = openingHours[d];
          const isToday = d === today;
          return (
            <tr key={d} className={`rule-b ${isToday ? "bg-paper-deep font-bold" : ""}`}>
              <th scope="row" className="py-2 pl-2 text-left font-normal">
                <span className={isToday ? "font-bold" : ""}>{dayNames[d]}</span>
                {isToday && <span className="ml-2 font-script text-[1.2rem] text-caramel-ink">hoy</span>}
              </th>
              <td className="tabular py-2 pr-2 text-right">
                {shifts.length ? shifts.map(([a, b]) => `${a}–${b}`).join(" · ") : "Cerrado"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
