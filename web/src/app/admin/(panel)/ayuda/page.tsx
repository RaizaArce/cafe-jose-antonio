import { Suspense } from "react";
import { requireStaff } from "@/lib/admin-auth";

export default function HelpPage() {
  return (
    <Suspense fallback={<p className="py-10 text-ink-soft">Cargando…</p>}>
      <Help />
    </Suspense>
  );
}

function Topic({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="sheet mt-5 px-4 py-4 sm:px-6">
      <h2 id={`${id}-t`} className="font-display text-[1.4rem] font-bold">
        {title}
      </h2>
      <div className="mt-2 max-w-[72ch] space-y-2 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </section>
  );
}

async function Help() {
  const me = await requireStaff();
  const admin = me.role !== "vendedor";
  const sup = me.role === "super";

  const topics = [
    { id: "venta", title: "Registrar una venta", show: true },
    { id: "pendiente", title: "Ventas pendientes y anulaciones", show: true },
    { id: "pagos", title: "Verificar pagos de WhatsApp", show: admin || me.canVerifyPayments },
    { id: "producto", title: "Crear o editar un producto", show: admin },
    { id: "fotos", title: "Fotos", show: admin },
    { id: "stock", title: "Precios y stock", show: admin },
    { id: "lotes", title: "Lotes y puntaje", show: admin },
    { id: "usuarios", title: "Usuarios y contraseñas", show: true },
  ].filter((t) => t.show);

  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Ayuda</h1>
      <p className="mt-2 max-w-[70ch] text-ink-soft">Guía corta del panel. Solo ves los temas de tu rol.</p>
      <nav aria-label="Temas" className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {topics.map((t) => (
          <a key={t.id} href={`#${t.id}`}>
            {t.title}
          </a>
        ))}
      </nav>

      <Topic id="venta" title="Registrar una venta">
        <ol>
          <li>
            Entra a <strong>Nueva venta</strong>.
          </li>
          <li>Busca el producto y pulsa «+ Añadir». Ajusta la cantidad con − y +; en café elige la molienda.</li>
          <li>
            Elige el canal: <strong>En tienda</strong> o <strong>WhatsApp</strong> (para WhatsApp el celular es obligatorio).
          </li>
          <li>
            Si ya pagó, deja marcado <strong>Ya pagó</strong>, elige el método y pulsa <strong>Cobrar</strong>. El stock baja solo.
          </li>
          <li>Se abre la nota de venta: puedes imprimirla. No es boleta ni factura; el comprobante electrónico se emite como siempre.</li>
        </ol>
        <p>Si un producto aparece «sin precio» o «agotado», no se puede vender: avisa a un administrador.</p>
      </Topic>

      <Topic id="pendiente" title="Ventas pendientes y anulaciones">
        <ul>
          <li>
            Si el cliente aún no paga (típico en WhatsApp), desmarca <strong>Ya pagó</strong> y guárdala como pendiente. El stock no se mueve.
          </li>
          <li>
            Cuando pague, abre la venta desde <strong>Ventas</strong> o <strong>Inicio</strong> y pulsa <strong>Registrar pago</strong>. Ahí baja el stock.
          </li>
          <li>Cuando el cliente se lleva el producto, pulsa «Marcar entregado».</li>
          <li>
            Solo un administrador puede <strong>anular</strong> una venta (con motivo). Si estaba pagada, el stock vuelve solo.
          </li>
          <li>En Ventas puedes filtrar por fechas, canal y estado; arriba ves el total cobrado y por método de pago.</li>
        </ul>
      </Topic>

      {(admin || me.canVerifyPayments) && (
        <Topic id="pagos" title="Verificar pagos de WhatsApp">
          <p>El asistente de WhatsApp registra el pedido, da los datos de pago y recibe la captura del cliente. Al cliente le dice «lo estamos verificando», nunca «pagado».</p>
          <ol>
            <li>
              Cuando llega una captura, aparece un número en <strong>Pagos</strong> y un aviso en Inicio.
            </li>
            <li>Mira la captura y lo que leyó la IA: ✓ coincide, ! revisar, ✕ algo no cuadra (monto distinto, número de operación repetido, otra cuenta).</li>
            <li>
              <strong>Abre la app de Yape o del banco del negocio</strong> y busca el abono por monto, hora y nombre. Una captura se puede falsificar; el abono en la cuenta no.
            </li>
            <li>
              Si el dinero está, pulsa <strong>Aprobar</strong>: el pedido queda pagado, baja el stock y la IA avisa al cliente.
            </li>
            <li>Si no está o no cuadra, elige el motivo y pulsa <strong>Rechazar</strong>: la IA le explica al cliente y le pide otra captura.</li>
          </ol>
          {admin && <p>Los datos de pago que da la IA (Yape, Plin, cuentas) se cambian en Configuración.</p>}
        </Topic>
      )}

      {admin && (
        <>
          <Topic id="producto" title="Crear o editar un producto">
            <ol>
              <li>
                En <strong>Productos</strong> pulsa «+ Nuevo producto», o el nombre de uno existente para editarlo.
              </li>
              <li>Llena nombre, categoría y descripción. Pon el origen y las características solo si están confirmados.</li>
              <li>Guarda; luego sube fotos y añade presentaciones (250 g, 500 g…).</li>
              <li>
                Marca <strong>Publicado</strong> cuando esté listo. Para sacarlo de la tienda sin perder nada, desmárcalo.
              </li>
            </ol>
            <p>
              Borrar es definitivo y solo se puede si el producto nunca se vendió; si ya tiene ventas, ocúltalo.
            </p>
          </Topic>

          <Topic id="fotos" title="Fotos">
            <ul>
              <li>Sube JPG, PNG o WebP desde la computadora o el celular, hasta 10 a la vez (8 MB cada una). Se ajustan solas.</li>
              <li>
                La foto marcada como <strong>★ Principal</strong> es la que se ve en la tienda. Usa «Hacer principal» para cambiarla.
              </li>
              <li>Si una foto o video se hizo con IA y muestra historia de la familia, debe decir «recreación histórica». No se altera el rostro del abuelo.</li>
            </ul>
          </Topic>

          <Topic id="stock" title="Precios y stock">
            <ul>
              <li>Cada presentación tiene su precio. Déjalo vacío si está por confirmar; marca «Precio validado» solo cuando la empresa lo apruebe.</li>
              <li>
                Para cambiar el stock usa <strong>Movimiento de stock</strong>: <em>Entrada</em> (llegó producción), <em>Salida / merma</em> (se dañó, regalo) o <em>Ajustar a</em> (después de contar).
              </li>
              <li>Con stock en 0 la presentación sale como agotada en la web. «Avisar stock bajo en» marca cuándo aparece la alerta en Inicio.</li>
              <li>
                «Sin control» significa que no se lleva la cuenta: se vende mientras esté marcada como disponible.
              </li>
              <li>
                Todo movimiento queda en <strong>Stock</strong> (historial) con fecha y persona.
              </li>
            </ul>
          </Topic>

          <Topic id="lotes" title="Lotes y puntaje">
            <ul>
              <li>Un lote solo se muestra en la web si está marcado «Validado» y «Activo».</li>
              <li>El puntaje de catación es de ese lote, nunca de la marca. No publiques puntajes ni orígenes sin validar.</li>
              <li>No se nombran productores, asociaciones ni cooperativas.</li>
            </ul>
          </Topic>
        </>
      )}

      <Topic id="usuarios" title="Usuarios y contraseñas">
        <ul>
          <li>
            Cambia tu contraseña en <strong>Mi cuenta</strong>. «Recordarme» mantiene la sesión 30 días en ese equipo: no lo uses en computadoras ajenas.
          </li>
          {sup ? (
            <>
              <li>
                En <strong>Usuarios</strong> creas cuentas: <em>Vendedor</em> (ventas), <em>Administrador</em> (productos, stock y ventas) o <em>Superusuario</em> (todo, incluidos usuarios).
              </li>
              <li>Si alguien olvida su contraseña, ponle una nueva desde Usuarios y pídele que la cambie en Mi cuenta.</li>
              <li>Si alguien deja de trabajar, desmarca «Activo»: no podrá entrar y su historial se conserva.</li>
              <li>
                <strong>Importante:</strong> ten al menos dos superusuarios (por ejemplo, tú y la gerencia). Si el único superusuario olvida su contraseña, se necesitará soporte técnico.
              </li>
            </>
          ) : (
            <li>Si olvidas tu contraseña, pídele al superusuario que te asigne una nueva.</li>
          )}
        </ul>
      </Topic>
    </>
  );
}
