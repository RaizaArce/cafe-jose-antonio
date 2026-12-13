import { getNotice } from "@/lib/site-content";

/** Band above the header with the temporary notice set in the panel (Web → Portada y aviso). */
export async function Notice() {
  const { visible, text } = await getNotice();
  if (!visible) return null;
  return (
    <p role="status" className="bg-marca text-crema">
      <span className="v1-wrap block py-2.5 text-balance text-center text-[0.9375rem] font-semibold leading-snug [overflow-wrap:anywhere]">{text}</span>
    </p>
  );
}
