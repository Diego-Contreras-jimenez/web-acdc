import type { MensajeContactoInput } from '../types/domain';
import { dataRepository } from './dataService';

export interface ContactDispatchResult {
  emailed: boolean;
  savedInDb: boolean;
  emailConfigured: boolean;
}

function buildSubject(input: MensajeContactoInput): string {
  if (input.tipo === 'sugerencia_local') {
    const ambitoLabel =
      input.ambitoSugerencia === 'cad' ? 'De Cádiz' : 'Frito';
    return `[ACDC · Sugerencia ${ambitoLabel}] ${input.nombreLocal || 'Nuevo local'}`;
  }
  if (input.tipo === 'solicitud_socio') {
    return `[ACDC · Solicitud de socio] ${input.nombreRemitente}`;
  }
  return `[ACDC · Contacto] ${input.asunto || input.nombreRemitente}`;
}

function buildPlainTextBody(input: MensajeContactoInput): string {
  const lines: string[] = [];
  if (input.tipo === 'sugerencia_local') {
    lines.push('Tipo: Sugerencia de local');
    lines.push(
      `Tipo de chicharrón: ${input.ambitoSugerencia === 'cad' ? 'Chicharrón de Cádiz' : 'Chicharrón frito'}`,
    );
    if (input.nombreLocal) lines.push(`Local: ${input.nombreLocal}`);
    if (input.ubicacionLocal) lines.push(`Ubicación: ${input.ubicacionLocal}`);
  } else if (input.tipo === 'solicitud_socio') {
    lines.push('Tipo: Solicitud para hacerse socio de la ACDC');
  } else {
    lines.push('Tipo: Mensaje genérico');
    if (input.asunto) lines.push(`Asunto: ${input.asunto}`);
  }
  lines.push(`Remitente: ${input.nombreRemitente} <${input.emailRemitente}>`);
  lines.push('');
  lines.push(input.mensaje);
  return lines.join('\n');
}

/**
 * Envía el mensaje por correo directo (Web3Forms o Formspree, con Reply-To al remitente)
 * y además guarda una copia en el repositorio (Supabase / local) como respaldo.
 */
export async function submitContactMessage(
  input: MensajeContactoInput,
): Promise<ContactDispatchResult> {
  const web3formsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
  const formspreeEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT?.trim();

  const subject = buildSubject(input);
  const body = buildPlainTextBody(input);

  let emailed = false;
  let savedInDb = false;
  const emailConfigured = Boolean(web3formsKey || formspreeEndpoint);

  // 1. Envío por correo (Web3Forms prioritario, o Formspree)
  if (web3formsKey) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: web3formsKey,
        subject,
        from_name: `${input.nombreRemitente} (Web ACDC)`,
        email: input.emailRemitente,
        replyto: input.emailRemitente,
        message: body,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean };
      emailed = Boolean(json.success);
    }
  } else if (formspreeEndpoint) {
    const res = await fetch(formspreeEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: subject,
        _replyto: input.emailRemitente,
        name: input.nombreRemitente,
        email: input.emailRemitente,
        message: body,
      }),
    });
    emailed = res.ok;
  }

  // 2. Respaldo en base de datos (Supabase / local)
  try {
    await dataRepository.createMensajeContacto(input);
    savedInDb = true;
  } catch (err) {
    console.warn('No se pudo archivar copia en el buzón:', err);
  }

  if (!emailed && !savedInDb) {
    throw new Error(
      'No se pudo enviar tu mensaje en este momento. Inténtalo de nuevo más tarde.',
    );
  }

  return { emailed, savedInDb, emailConfigured };
}
