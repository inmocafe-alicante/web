/**
 * Envío de correos (§1). Todo pasa por `enviarCorreo()`, para poder cambiar de
 * proveedor sin tocar el resto.
 *
 * - CORREO_PROVEEDOR=registro (por defecto): no envía; escribe el correo en el
 *   registro de Vercel con la dirección oculta (§6.3: sin datos personales).
 * - CORREO_PROVEEDOR=resend + RESEND_API_KEY + CORREO_REMITENTE: envía con Resend.
 */
export interface Correo {
  para: string;
  asunto: string;
  texto: string;
  /** Enlace de baja de un clic (cabeceras List-Unsubscribe). */
  baja?: string;
}

/** «persona@example.com» → «p•••@example.com» */
export function ocultarCorreo(correo: string): string {
  const [usuario, dominio] = correo.split('@');
  return `${usuario?.[0] ?? ''}•••@${dominio ?? ''}`;
}

export async function enviarCorreo(correo: Correo): Promise<void> {
  const proveedor = process.env.CORREO_PROVEEDOR ?? 'registro';
  const clave = process.env.RESEND_API_KEY;

  if (proveedor === 'resend' && clave) {
    const remitente = process.env.CORREO_REMITENTE;
    if (!remitente) throw new Error('Falta CORREO_REMITENTE (p. ej. «InmoCafé <eventos@inmocafealicante.com>»).');
    const respuesta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: remitente,
        to: [correo.para],
        subject: correo.asunto,
        text: correo.texto,
        headers: correo.baja
          ? { 'List-Unsubscribe': `<${correo.baja}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
          : undefined,
      }),
    });
    if (!respuesta.ok) throw new Error(`Resend respondió ${respuesta.status}.`);
    return;
  }

  // Proveedor de pruebas: solo registro, con la dirección oculta.
  console.info(
    `[correo:registro] para=${ocultarCorreo(correo.para)} asunto=${JSON.stringify(correo.asunto)}\n${correo.texto}`,
  );
}

/** Rellena los huecos {nombre}, {evento}, {fecha}, {hora}, {enlace}, {baja}. */
export function rellenar(plantilla: string, valores: Record<string, string>): string {
  return plantilla.replace(/\{(\w+)\}/g, (todo, clave: string) => valores[clave] ?? todo);
}
