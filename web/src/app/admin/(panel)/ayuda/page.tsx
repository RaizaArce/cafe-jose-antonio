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
    { id: "empezar", title: "Primeros pasos", show: true },
    { id: "venta", title: "Registrar una venta", show: true },
    { id: "pendiente", title: "Ventas pendientes y anulaciones", show: true },
    { id: "pagos", title: "Verificar pagos de WhatsApp", show: admin || me.canVerifyPayments },
    { id: "negocio", title: "WhatsApp, horario y dirección", show: admin },
    { id: "articulos", title: "Artículos de Cultura", show: admin },
    { id: "portada", title: "Portada, aviso y textos legales", show: admin },
    { id: "producto", title: "Crear o editar un producto", show: admin },
    { id: "fotos", title: "Fotos", show: admin },
    { id: "stock", title: "Precios y stock", show: admin },
    { id: "lotes", title: "Lotes y puntaje", show: admin },
    { id: "usuarios", title: "Usuarios y contraseñas", show: true },
    { id: "celular", title: "Usarlo en el celular", show: true },
  ].filter((t) => t.show);

  return (
    <>
      <h1 className="font-display text-[2.4rem] font-bold leading-none">Ayuda</h1>
      <p className="mt-2 max-w-[70ch] text-ink-soft">Guías cortas, paso a paso. Solo ves los temas de tu rol.</p>
      <nav aria-label="Temas" className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {topics.map((t) => (
          <a key={t.id} href={`#${t.id}`}>
            {t.title}
          </a>
        ))}
      </nav>

      <Topic id="empezar" title="Primeros pasos">
        <ol>
          <li>
            El menú tiene 5 partes: <strong>Inicio</strong> (resumen del día), <strong>Vender</strong>
            {admin && (
              <>
                , <strong>Productos</strong>
              </>
            )}
            , <strong>Ajustes</strong> y <strong>Ayuda</strong>. Al entrar a una parte, debajo aparecen sus páginas.
          </li>
          <li>
            En <strong>Inicio</strong> ves lo que necesita atención: pagos por verificar, ventas esperando pago y productos por agotarse
            {admin ? " o sin terminar" : ""}.
          </li>
          <li>
            Lo primero: cambia tu contraseña en <strong>Ajustes → Mi cuenta</strong>.
          </li>
        </ol>
      </Topic>

      <Topic id="venta" title="Registrar una venta">
        <ol>
          <li>
            Entra a <strong>Vender → Nueva venta</strong>.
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
            Cuando pague, abre la venta desde <strong>Vender → Ventas</strong> o <strong>Inicio</strong> y pulsa <strong>Registrar pago</strong>. Ahí baja el stock.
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
              Cuando llega una captura, aparece un número amarillo en <strong>Vender → Pagos por verificar</strong> y un aviso en Inicio.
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
          {admin && <p>Los datos de pago que da la IA (Yape, Plin, cuentas) se cambian en Ajustes → Configuración.</p>}
        </Topic>
      )}

      {admin && (
        <>
          <Topic id="negocio" title="WhatsApp, horario y dirección">
            <ol>
              <li>
                Entra a <strong>Ajustes → Configuración</strong>, sección «Datos del negocio».
              </li>
              <li>Cambia el WhatsApp de ventas, la dirección, el horario de cada día o los enlaces de redes.</li>
              <li>
                Pulsa <strong>Guardar datos del negocio</strong>. El cambio sale al instante en la web.
              </li>
            </ol>
            <p>Comprueba bien el WhatsApp: a ese número llegan todos los pedidos de la tienda.</p>
          </Topic>

          <Topic id="articulos" title="Artículos de Cultura">
            <ol>
              <li>
                Entra a <strong>Web → Artículos</strong> y pulsa «+ Nuevo artículo», o el título de uno existente.
              </li>
              <li>Llena título, tema, resumen y texto. Los botones «Subtítulo», «Lista» y «Pasos» dan formato a la línea donde está el cursor.</li>
              <li>Pulsa «Ver vista previa» para ver cómo quedará.</li>
              <li>
                Sube una foto, marca <strong>Publicado</strong> y guarda. Sin esa marca queda como borrador y nadie lo ve.
              </li>
            </ol>
            <p>Si el artículo habla de salud, publícalo solo cuando esté revisado y con sus fuentes.</p>
          </Topic>

          <Topic id="portada" title="Portada, aviso y textos legales">
            <ol>
              <li>
                <strong>Web → Portada y aviso</strong>: cambia la foto grande, el lema y la frase de Inicio. Puedes volver a la foto original.
              </li>
              <li>
                El <strong>aviso temporal</strong> es una franja arriba de toda la web. Escribe el mensaje, marca «Mostrar el aviso en la web» y, si quieres, pon hasta qué día sale.
              </li>
              <li>
                <strong>Web → Textos legales</strong>: corrige Términos y Privacidad. Al marcar «revisado y aprobado» desaparece la palabra «Borrador» de la web.
              </li>
            </ol>
          </Topic>

          <Topic id="producto" title="Crear o editar un producto">
            <ol>
              <li>
                En <strong>Productos</strong> pulsa «+ Nuevo producto», o el nombre de uno existente para editarlo.
              </li>
              <li>Llena nombre, categoría y descripción. Pon el origen y la ficha técnica solo si están confirmados.</li>
              <li>Pulsa «Crear y seguir con fotos». Se abre la página del producto.</li>
              <li>Sube las fotos: al elegirlas ves una vista previa antes de pulsar «Subir».</li>
              <li>En «Tamaños, precios y stock» añade cada tamaño (250 g, 500 g…) con su precio.</li>
              <li>
                Marca <strong>Publicado</strong> en «Datos» y guarda. Para sacarlo de la tienda sin perder nada, desmárcalo.
              </li>
            </ol>
            <p>
              Arriba de cada producto, la caja <strong>«Qué le falta»</strong> muestra ✅ lo hecho y ⬜ lo pendiente; cada pendiente te lleva a su sección. En Inicio, «Productos sin terminar» lista los incompletos.
            </p>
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
              <li>Cada tamaño tiene su precio. Déjalo vacío si está por confirmar; marca «Precio validado» solo cuando la empresa lo apruebe.</li>
              <li>
                Para cambiar el stock usa <strong>Movimiento de stock</strong>: <em>Entrada</em> (llegó producción), <em>Salida / merma</em> (se dañó, regalo) o <em>Ajustar a</em> (después de contar).
              </li>
              <li>Con stock en 0 ese tamaño sale como agotado en la web. «Avisar stock bajo en» marca cuándo aparece la alerta en Inicio.</li>
              <li>
                Stock «no se cuenta» significa que no se lleva la cuenta: se vende mientras esté marcado como disponible.
              </li>
              <li>
                Todo movimiento queda en <strong>Productos → Stock</strong> (historial) con fecha y persona.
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
            Cambia tu contraseña en <strong>Ajustes → Mi cuenta</strong>. «Recordarme» mantiene la sesión 30 días en ese equipo: no lo uses en computadoras ajenas.
          </li>
          {sup ? (
            <>
              <li>
                En <strong>Ajustes → Usuarios</strong> creas cuentas: <em>Vendedor</em> (ventas), <em>Administrador</em> (productos, stock y ventas) o <em>Superusuario</em> (todo, incluidos usuarios).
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
      <Topic id="celular" title="Usarlo en el celular">
        <ol>
          <li>Abre panel.cafeycacaojoseantonio.pe en el celular e inicia sesión.</li>
          <li>
            <strong>Android (Chrome):</strong> menú ⋮ → «Agregar a la pantalla principal» o «Instalar app».
          </li>
          <li>
            <strong>iPhone (Safari):</strong> botón Compartir → «Agregar a inicio».
          </li>
          <li>Queda un ícono con el logo, como una app. Se abre directo en el panel.</li>
        </ol>
      </Topic>
    </>
  );
}
