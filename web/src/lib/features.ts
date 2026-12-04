// What this version of the site offers (spec v1.0). Turned-off parts stay in
// the code for v2: flip a flag to bring them back. Read by pages, the proxy
// and every server action that belongs to a turned-off part.
export const features = {
  /** Cart, checkout, Yape/Plin vouchers, test card gateway and the order panel. */
  shop: false,
  /** Gift boxes and the /regalos page (not in the official catalogue). */
  gifts: false,
  /** In-store menu ("carta"): not part of the specification. */
  menu: false,
} as const;

export const SHOP_CLOSED = "Esta función no está disponible. Escríbenos por WhatsApp.";
