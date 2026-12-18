import type { PuntuacionMiembro, Resena, ResenaConRanking } from '../types/domain';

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
 * Limita y redondea una entrada de nota al rango [0, 10] con 1 decimal.
 */
export function normalizarNota(valor: number): number {
  if (Number.isNaN(valor)) return 0;
  const clamped = Math.min(10, Math.max(0, valor));
  return Math.round(clamped * 10) / 10;
}

/**
 * Ordena las reseñas de un ámbito por nota media descendente (desempate alfabético)
 * y asigna su posición en el ranking.
 */
export function construirRanking(resenas: Resena[]): ResenaConRanking[] {
  const conMedia = resenas.map((r) => ({
    ...r,
    notaMedia: calcularNotaMedia(r.puntuaciones),
  }));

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
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '') || 'entrada';
}

export function formatearFechaEs(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
