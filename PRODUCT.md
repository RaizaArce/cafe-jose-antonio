# Product

<!-- impeccable:product-schema 1 -->

> Source: owner-supplied summary of the brand's Facebook and Instagram (Oct 2026), the only existing channels. Items marked **[por confirmar]** are open.

## Platform

web

## Stack

Owner asked for a real, senior-level web app, not a static site. First deliverable is a **prototype** to present to the boss, on free tiers only, with referential (placeholder) data.

Prototype (decided 2026-10-21): Next.js 16 (App Router, TypeScript), Tailwind CSS; Drizzle ORM on PGlite (embedded Postgres, local, no Docker) with a schema portable to Supabase Postgres; AI agent via the Vercel AI SDK on the Google Gemini free tier (provider swappable); payments simulated (Yape/Plin voucher upload, manual confirmation); simple password-protected `/admin`. Everything runs locally first; Vercel Hobby + Supabase Free only when publishing the demo.

After approval (not in prototype): Supabase hosted, owner's domain, WhatsApp Business Cloud API as second channel for the same agent, card gateway, email notifications, Libro de Reclamaciones virtual, consent under Ley 29733.

Phases: 1 public web → 2 shop, orders, admin → 3 sales/barista agent → 4 polish, publish, demo script.

## Scope requested by the owner (2026-10-21)

- A landing page that is beautiful and intuitive, plus information on what they do and offer, and what can be prepared with the coffee (recipes/preparations).
- A "barista virtual".
- A sales agent available 24/7 that answers everything a prospective customer needs, holds a conversation, and takes the order as far as registering it. Next morning the staff see pending orders and only confirm payment and ship.
- Problem today: orders arrive by WhatsApp on a phone that stays in the shop; after hours nobody answers until the next day.

## Users

- Locals in Chiclayo who stop in for coffee and a bite ("café al paso": combos, empanadas, brownies, sándwiches, tortas) and to sit and talk.
- Buyers of bagged coffee, cacao and chocolate as a gift or for home, anywhere in Peru (ships nationwide).
- Seasonal gift buyers: Christmas build-your-own gifts, special editions (Papa León XIV box).
- The brand calls its followers "Café Lovers".

## Product Purpose

Café & Cacao José Antonio is a specialty coffee shop with an in-store café in Chiclayo, Lambayeque, Peru. It sells Peruvian specialty coffee and fine cacao products, aiming to give value to Peru's most representative products. Success: people visit the shop, and people anywhere in Peru order coffee and cacao. Today there is no direct way to order (no WhatsApp link, web, or catalogue).

## Positioning

- Family lineage: the grandfather started in coffee; the grandson (current owner) is taking it up again. The logo illustration is the grandfather.
- Works directly with coffee growers in Jaén (Cajamarca) and nearby areas. Specific farms, cooperatives and producers **[por confirmar]**.
- Specialty coffee with a **cupping score of 85** and **organic certification** (stated in the Instagram bio; strongest argument, rarely used).
- A real person behind the name: an old black-and-white photo of the real José Antonio was the most-viewed piece across both channels (about 6x the average reel).
- Rooted in Chiclayo, "la cuna del norte": local pride, Lambayeque, the Papa León XIV connection (former bishop of Chiclayo).
- "Del productor a tu hogar": producer-to-home, homage to coffee growers.

## Operating Context

- Shop: Torres Paz 792, Chiclayo.
- Hours (Instagram): Monday to Saturday, 8:00 to 13:00 and 15:00 to 20:00. Sunday closed is implied, **[por confirmar]**.
- WhatsApp / phone: 949 854 948 (WhatsApp Business, with catalogue at wa.me/c/51949854948). A second number, 964 074 630, appears alongside it on the Coffee Break piece, so both are in use; which one the site leads with is **[por confirmar]**.
- Orders today happen by message or in person; nationwide shipping.
- Language: Spanish (Peru). Prices in soles (S/).

## Capabilities and Constraints

- Full product list with prices: WhatsApp Business catalogue, 48 items, read 2026-10-21. See `assets/fotos/whatsapp/CATALOGO.md` (human) and `catalogo.json` (data). It is the source of truth for prices.
- Coffee bags, all 250 g: Clásico (black bag, 80 pts) S/ 23; Gourmet (red bag, 83 pts, San Ignacio, ground or whole bean) S/ 27; Premium (gold bag, 85 pts) S/ 33; Edición Papa León XIV (white bag, 83 pts, San Ignacio, ground) S/ 27. A Gold 90-point coffee exists only inside gift boxes.
- Gift boxes: Box Catedral S/ 70, Box Catación (Gourmet + Premium + Gold + manual grinder) S/ 119, coffee + French press boxes S/ 47 / 50 / 57, Drip + mug S/ 26, Coffee Energy drip filters S/ 3 each or 10 for S/ 23.
- In-store drinks: americano S/ 5, capuchino S/ 8, mocaccino S/ 10, chocolate S/ 7 to 9, cold brew drinks S/ 6 to 8, brewed by method S/ 7 to 9.
- Cacao: mini-bars S/ 3.50. **[por confirmar]** The catalogue lists peanut and pecan at 55 %; the 15 Oct Instagram post lists almond, pistachio, pecan and cranberry at 70 %. Also bars 55 % / 70 % (90 g) S/ 20, 100 % cacao paste S/ 18, Majitos S/ 5.50, cacao powder from Quillabamba S/ 26.
- Brewing gear and cups are sold too: V60, Chemex, Aeropress, moka pot, French press, grinders, kettles, from S/ 30 to S/ 150.
- Coffee Break catering service with Básico, Premium and Deluxe plans (no prices published).
- Café al paso combos from S/ 6.90 (sándwich, empanada, alfajor, king kong).
- "Nuevas combinaciones… Muy pronto" announced; contents unknown.
- Origin: the catalogue says San Ignacio (Cajamarca); the owner said Jaén. How to word it is **[por confirmar]**.
- Still unknown: tasting notes and cup profile per coffee, Clásico and Premium origin, shipping cost and times, payment methods.

## Brand Commitments

- Name: Café & Cacao José Antonio (also seen as Café José Antonio). Slogan: "Donde cada taza cuenta una historia."
- Logo: engraved-style illustration of an older man in a wide-brimmed hat inside a circle on orange and cream; "JOSÉ" in heavy serif capitals in caramel orange, "Antonio" in calligraphic script, "CAFÉ & CACAO" in small spaced capitals.
- Palette used consistently across logo, bags and posts: espresso #3A1E0B, roasted brown #774C2A, caramel orange #C67527, sand #C4915C, honey gold #E1B57D, cream #F1D1A4, ivory #FBEDD0, red #D21111 (Gourmet bag only), coffee black #110702 / #2D1508 (dark/premium pieces).
- Type voice in posts: classic serif titles with italic script words for emphasis.
- Voice: warm, familiar, emotive, a little spiritual ("con amor", "como en casa", "paz, tranquilidad, armonía", "café natural preparado con cariño", "bendiciones"), proud of Peru and Chiclayo.
- Off-brand to avoid: neon pink and other colors outside the palette.

## Evidence on Hand

Described by the owner but **not yet in the project** (files needed): logo, cover photo of the shop (warm lights, shelves of bags, display of empanadas and brownies, beans, cacao pods, jute sack), product bag photos, the old photo of José Antonio, real photos of customers, team and fair, reels.

Real numbers: Facebook 1.8k followers, 2 reviews, no public rating; Instagram 546 followers. Do not cite these as proof on the site. No testimonials, awards, or press exist beyond the Cámara de Comercio de Lambayeque fair appearance and a collaboration with SICCARE. Do not invent reviews, producers, farm names, altitudes, or tasting notes.

## Product Principles

1. Real people and real stories beat designed posters: José Antonio, the team, the customers, the producers.
2. Make ordering one step: WhatsApp with the product already named.
3. Lead with proof that is true and specific: cupping score 85, organic, Chiclayo.
4. Keep the existing brand intact: logo, palette and type voice are identity, not a starting point.
5. Shop facts visible at once: address, hours, open now.
