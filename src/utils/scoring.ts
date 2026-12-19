import type {
  Ambito,
  PuntuacionMiembro,
  Resena,
  ResenaConRanking,
} from '../types/domain';

/**
 * Etiquetas visibles del tipo de chicharrón (todos los bares están en Sevilla).
 */
export function etiquetaAmbitoBoton(ambito: Ambito): string {
  return ambito === 'sev' ? 'Frito' : 'De Cai';
}

export function etiquetaAmbitoTexto(ambito: Ambito): string {
  return ambito === 'sev' ? 'frito' : 'de Cádiz';
}

export function etiquetaAmbitoChicharron(ambito: Ambito): string {
  return ambito === 'sev' ? 'Chicharrón frito' : 'Chicharrón de Cádiz';
}

export function emblemaAmbito(
  ambito: Ambito,
  variant: 'full' | 'header' = 'full',
): string {
  if (ambito === 'cad') {
    return variant === 'header'
      ? '/images/emblema-acdc-cad-header.jpg'
      : '/images/emblema-acdc-cad.jpg';
  }
  return variant === 'header'
    ? '/images/emblema-acdc-header.jpg'
    : '/images/emblema-acdc.jpg';
}

/**
 * Calcula la nota media con un decimal sobre 10 (ej. 8.7).
 */
export function calcularNotaMedia(puntuaciones: PuntuacionMiembro[]): number {
  if (!puntuaciones.length) return 0;
  const suma = puntuaciones.reduce((acc, item) => acc + item.nota, 0);
  return Math.round((suma / puntuaciones.length) * 10) / 10;
}

/**
 * Formatea una nota al estilo español con coma decimal (ej. "8,5").
 */
export function formatearNota(nota: number): string {
  return nota.toFixed(1).replace('.', ',');
}

/**
 * Formatea una diferencia de nota con signo (+0,6 / -0,3 / 0,0).
 */
export function formatearDiferenciaNota(delta: number): string {
  const redondeado = Math.round(delta * 10) / 10;
  if (redondeado > 0) return `+${formatearNota(redondeado)}`;
  if (redondeado < 0) return formatearNota(redondeado);
  return '0,0';
}

/**
 * Limita y redondea una entrada de nota al rango [0, 10] con 1 decimal.
 */
export function normalizarNota(valor: number): number {
  if (Number.isNaN(valor)) return 0;
  const clamped = Math.min(10, Math.max(0, valor));
  return Math.round(clamped * 10) / 10;
}

/**
 * Ordena las reseñas de un ámbito por nota media de la visita más reciente
 * (desempate alfabético), calcula el contador de visitas y la evolución respecto
 * a la visita inmediatamente anterior.
 */
export function construirRanking(resenas: Resena[]): ResenaConRanking[] {
  const conMedia = resenas.map((r) => {
    const historial = r.historialVisitas ?? [];
    const notaMedia = calcularNotaMedia(r.puntuaciones);
    const numeroVisitas = historial.length + 1;
    const ultimaAnterior =
      historial.length > 0 ? historial[historial.length - 1] : undefined;
    const diferenciaNotaAnterior =
      ultimaAnterior !== undefined
        ? Math.round((notaMedia - ultimaAnterior.notaMedia) * 10) / 10
        : undefined;

    return {
      ...r,
      historialVisitas: historial,
      notaMedia,
      numeroVisitas,
      diferenciaNotaAnterior,
    };
  });

  conMedia.sort((a, b) => {
    if (b.notaMedia !== a.notaMedia) return b.notaMedia - a.notaMedia;
    return a.nombreRestaurante.localeCompare(b.nombreRestaurante, 'es');
  });

  return conMedia.map((item, idx) => ({
    ...item,
    posicionRanking: idx + 1,
  }));
}

export function crearSlug(texto: string): string {
  return (
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || 'entrada'
  );
}

export function formatearFechaEs(isoDate: string): string {
  if (!isoDate) return '';
  const clean = isoDate.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatearFechaHoraEs(isoTimestamp: string): string {
  if (!isoTimestamp) return '';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
