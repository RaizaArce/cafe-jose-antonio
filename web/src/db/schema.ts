// Orders, payments and their history. Plain Postgres types only, so the same
// schema runs on PGlite now and on Supabase Postgres when the demo is published.
// Money is stored in céntimos (integer) to avoid rounding errors.

import { boolean, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const orderStatus = pgEnum("order_status", [
  "pendiente_pago", // created, waiting for the customer to pay
  "pago_en_revision", // Yape/Plin voucher uploaded, staff must check it
  "pagado", // paid, waiting to be prepared
  "preparando",
  "enviado", // handed to the courier or out for delivery
  "listo_recojo", // ready for pickup at the shop
  "entregado",
  "cancelado",
]);

export const deliveryMethod = pgEnum("delivery_method", ["recojo", "chiclayo", "provincia"]);

// efectivo / pos / transferencia: sales registered in the panel (shop counter, WhatsApp).
export const paymentMethod = pgEnum("payment_method", ["yape", "plin", "tarjeta", "efectivo", "pos", "transferencia"]);

export const paymentStatus = pgEnum("payment_status", ["iniciado", "en_revision", "aprobado", "rechazado"]);

// tienda / whatsapp: registered by staff in the panel ("Nueva venta").
export const orderSource = pgEnum("order_source", ["web", "agente", "tienda", "whatsapp"]);

export const actor = pgEnum("actor", ["cliente", "admin", "sistema", "agente"]);

export const docType = pgEnum("doc_type", ["boleta", "factura"]);

export const productKind = pgEnum("product_kind", ["cafe", "cacao", "regalo"]);

// Shop categories from the specification (section 4.3).
export const productCategory = pgEnum("product_category", ["cafe", "cacao", "chocolate", "otros"]);

// What can be sold online. Seeded from src/data/site.ts on first start; after
// that the admin panel owns price and availability.
export const products = pgTable("products", {
  id: text().primaryKey(), // stable slug used by the cart, e.g. "gourmet"
  kind: productKind().notNull(),
  name: text().notNull(), // name as printed on the order
  priceCents: integer("price_cents").notNull(),
  image: text(),
  options: text().array(), // grind options for coffee: "grano", "molido"
  available: boolean().notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),

  // Specification fields (section 5). `priceCents` above is kept only for the
  // v2 checkout; the shop prices each presentation instead.
  code: text().unique(), // e.g. "CAF-001"
  category: productCategory(),
  description: text(),
  features: text(), // technical characteristics, only once confirmed
  origin: text(), // only the confirmed origin for this product
  published: boolean().notNull().default(true),
});

// Sizes a product is sold in, each with its own price. A null price means
// "por confirmar": the site never invents one.
export const productPresentations = pgTable(
  "product_presentations",
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    label: text().notNull(), // "250 g", "x 6 und."
    priceCents: integer("price_cents"),
    priceValidated: boolean("price_validated").notNull().default(false),
    available: boolean().notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    // Units on hand. Null = not tracked (sold while "available"); 0 = agotado.
    stock: integer(),
    lowStockAt: integer("low_stock_at").notNull().default(3), // warn at or below
  },
  (t) => [uniqueIndex("presentation_product_label_idx").on(t.productId, t.label)],
);

// Coffee lots. A cupping score belongs to one lot, never to the brand, and
// nothing here is shown until `validated` is true.
export const lots = pgTable("lots", {
  id: uuid().primaryKey().defaultRandom(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  code: text().notNull().unique(), // "LOTE-001"
  origin: text(),
  variety: text(),
  score: integer(), // cupping score, coffee only
  validated: boolean().notNull().default(false),
  active: boolean().notNull().default(true),
});

// Delivery price per district (Chiclayo) or department (provincia).
export const shippingZones = pgTable("shipping_zones", {
  id: uuid().primaryKey().defaultRandom(),
  delivery: deliveryMethod().notNull(),
  name: text().notNull(),
  cents: integer().notNull(),
  eta: text().notNull(), // e.g. "24 h hábiles"
  active: boolean().notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Shop-wide settings as key/value (e.g. free shipping threshold).
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: text().notNull(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),
    code: text().notNull().unique(), // public order number, e.g. JA-1042
    accessToken: text("access_token").notNull(), // lets the customer open their order page
    status: orderStatus().notNull().default("pendiente_pago"),
    source: orderSource().notNull().default("web"),

    customerName: text("customer_name").notNull(),
    phone: text().notNull(),
    email: text(),
    delivery: deliveryMethod().notNull(),
    address: text(),
    city: text(), // district in Chiclayo or city in provincia
    reference: text(),
    notes: text(),
    docType: docType("doc_type").notNull().default("boleta"),
    docNumber: text("doc_number"), // DNI (boleta, optional) or RUC (factura)
    businessName: text("business_name"), // razón social, factura only

    subtotalCents: integer("subtotal_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull(),
    discountCents: integer("discount_cents").notNull().default(0), // panel sales only
    totalCents: integer("total_cents").notNull(),

    carrier: text(),
    trackingCode: text("tracking_code"),

    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    staffId: uuid("staff_id"), // panel user who registered the sale
    // True once the paid order took its units out of stock (put back on cancel).
    stockApplied: boolean("stock_applied").notNull().default(false),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = pgTable("order_items", {
  id: uuid().primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull(),
  // Snapshot at purchase time: later catalogue changes never alter an order.
  name: text().notNull(),
  option: text(),
  presentationId: uuid("presentation_id"), // for stock; no FK so old orders survive a deleted size
  presentation: text(), // "250 g", snapshot
  unitPriceCents: integer("unit_price_cents").notNull(),
  qty: integer().notNull(),
});

export const payments = pgTable("payments", {
  id: uuid().primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  method: paymentMethod().notNull(),
  status: paymentStatus().notNull(),
  amountCents: integer("amount_cents").notNull(),
  operationNumber: text("operation_number"), // Yape/Plin operation number, if given
  voucherFile: text("voucher_file"), // file name inside the private vouchers folder
  providerRef: text("provider_ref"), // gateway transaction id
  reviewNote: text("review_note"),
  // What the WhatsApp assistant read on the voucher. Never proof of payment:
  // staff confirm the money in the bank or Yape app before approving.
  aiAmountCents: integer("ai_amount_cents"),
  aiPaidAt: text("ai_paid_at"), // date/time as printed on the voucher
  aiPayee: text("ai_payee"),
  aiBank: text("ai_bank"),
  aiNote: text("ai_note"),
  reviewedBy: uuid("reviewed_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const orderEvents = pgTable("order_events", {
  id: uuid().primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  actor: actor().notNull(),
  message: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type OrderEvent = typeof orderEvents.$inferSelect;
export type OrderStatus = (typeof orderStatus.enumValues)[number];
export type DeliveryMethod = (typeof deliveryMethod.enumValues)[number];
export type PaymentMethod = (typeof paymentMethod.enumValues)[number];
export type Product = typeof products.$inferSelect;
export type Presentation = typeof productPresentations.$inferSelect;
export type Lot = typeof lots.$inferSelect;
export type ProductCategory = (typeof productCategory.enumValues)[number];
export type ShippingZone = typeof shippingZones.$inferSelect;

// Contact form messages (spec 4.6), read in the admin panel.
export const messages = pgTable("messages", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  contact: text().notNull(), // e-mail or phone, as the visitor wrote it
  subject: text(),
  body: text().notNull(),
  ipHash: text("ip_hash"),
  read: boolean().notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Message = typeof messages.$inferSelect;

// Culture section (spec 4.4): the five lines of content.
export const articleCategory = pgEnum("article_category", ["cafe", "cacao", "metodos", "recetas", "mitos"]);
export const articleStatus = pgEnum("article_status", ["borrador", "publicado"]);

export const articles = pgTable("articles", {
  id: text().primaryKey(), // slug
  category: articleCategory().notNull(),
  title: text().notNull(),
  summary: text().notNull(),
  cover: text(),
  coverIsAi: boolean("cover_is_ai").notNull().default(false),
  video: text(),
  // Plain text: blank line between paragraphs, "## " heading, "- " list, "1. " step.
  body: text().notNull(),
  relatedProducts: text("related_products").array().notNull().default(sql`'{}'::text[]`),
  sources: text().array().notNull().default(sql`'{}'::text[]`), // IEEE style
  status: articleStatus().notNull().default("borrador"),
  needsReview: boolean("needs_review").notNull().default(false), // health claims: company must validate
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Article = typeof articles.$inferSelect;
export type ArticleCategory = (typeof articleCategory.enumValues)[number];

// Panel accounts. The superuser (the engineer) creates the others; the first
// one is made from ADMIN_PASSWORD on the first login. Passwords: scrypt hash.
export const staffRole = pgEnum("staff_role", ["super", "admin", "vendedor"]);

export const staffUsers = pgTable("staff_users", {
  id: uuid().primaryKey().defaultRandom(),
  username: text().notNull().unique(), // lower-case, used to log in
  name: text().notNull(),
  role: staffRole().notNull(),
  passwordHash: text("password_hash").notNull(),
  active: boolean().notNull().default(true),
  // Sellers can be allowed to approve vouchers; admins always can.
  canVerifyPayments: boolean("can_verify_payments").notNull().default(false),
  // Bumped on password change or deactivation: older sessions stop working.
  sessionVersion: integer("session_version").notNull().default(1),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Product photos uploaded from the panel (files in UPLOADS_DIR, served at
// /media/<file>). The first one is copied to products.image for the shop.
export const productImages = pgTable("product_images", {
  id: uuid().primaryKey().defaultRandom(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  file: text().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const stockReason = pgEnum("stock_reason", ["entrada", "salida", "ajuste", "venta", "anulacion"]);

// Every stock change, with who made it and why.
export const stockMovements = pgTable(
  "stock_movements",
  {
    id: uuid().primaryKey().defaultRandom(),
    presentationId: uuid("presentation_id")
      .notNull()
      .references(() => productPresentations.id, { onDelete: "cascade" }),
    delta: integer().notNull(), // +in / -out
    stockAfter: integer("stock_after").notNull(),
    reason: stockReason().notNull(),
    note: text(),
    orderId: uuid("order_id"),
    staffId: uuid("staff_id").references(() => staffUsers.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("stock_movements_presentation_idx").on(t.presentationId, t.createdAt)],
);
