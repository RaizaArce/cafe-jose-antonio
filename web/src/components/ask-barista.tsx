import { business } from "@/data/site";

// Phase 1: the barista is a person on WhatsApp. Phase 3 swaps this for the
// 24/7 agent without changing where the button lives.
export function AskBaristaLink({
  className = "",
  children = "Pregúntale al barista",
  message = "¡Hola! Quiero que me ayuden a elegir un café.",
}: {
  className?: string;
  children?: React.ReactNode;
  message?: string;
}) {
  return (
    <a
      href={`https://wa.me/${business.whatsapp}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener"
      className={className}
    >
      {children}
    </a>
  );
}
