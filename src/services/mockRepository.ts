import {
  ACTAS_INICIALES,
  CONTENIDOS_AMBITO_INICIALES,
  CONTRASENAS_INICIALES_LOCAL,
  MIEMBROS_INICIALES,
  RECETAS_INICIALES,
  RESENAS_INICIALES,
} from '../data/seedData';
import type {
  Acta,
  ActaInput,
  Ambito,
  ContenidoAmbito,
  MensajeContacto,
  MensajeContactoInput,
  Miembro,
  Receta,
  RecetaInput,
  Resena,
  ResenaInput,
} from '../types/domain';
import { crearSlug, normalizarNota } from '../utils/scoring';
import { optimizeImageToDataUrl, readPdfToDataUrl } from './imageUtils';
import type { AuthResult, DataRepository } from './repository';

const STORAGE_KEY_STATE = 'acdc_web_state_v2';
const STORAGE_KEY_SESSION = 'acdc_web_session_v2';

interface LocalState {
  miembros: Miembro[];
  passwords: Record<string, string>;
  resenas: Resena[];
  recetas: Receta[];
  actas: Acta[];
  mensajesContacto: MensajeContacto[];
}

function createInitialState(): LocalState {
  return {
    miembros: structuredClone(MIEMBROS_INICIALES),
    passwords: { ...CONTRASENAS_INICIALES_LOCAL },
    resenas: structuredClone(RESENAS_INICIALES),
    recetas: structuredClone(RECETAS_INICIALES),
    actas: structuredClone(ACTAS_INICIALES),
    mensajesContacto: [],
  };
}

function loadState(): LocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (!raw) {
      const fresh = createInitialState();
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<LocalState>;
    const fresh = createInitialState();
    return {
      miembros: parsed.miembros?.length ? parsed.miembros : fresh.miembros,
      passwords: { ...fresh.passwords, ...(parsed.passwords ?? {}) },
      resenas: Array.isArray(parsed.resenas)
        ? parsed.resenas.map((r) => ({
            ...r,
            paraComerAlli: r.paraComerAlli ?? true,
            paraLlevar: r.paraLlevar ?? false,
            elaboracion: r.elaboracion ?? 'desconocido',
          }))
        : fresh.resenas,
      recetas: Array.isArray(parsed.recetas) ? parsed.recetas : fresh.recetas,
      actas: Array.isArray(parsed.actas) ? parsed.actas : fresh.actas,
      mensajesContacto: Array.isArray(parsed.mensajesContacto)
        ? parsed.mensajesContacto
        : [],
    };
  } catch {
    return createInitialState();
  }
}

function saveState(state: LocalState): void {
  try {
    localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
  } catch (err) {
    console.warn('No se pudo guardar en localStorage:', err);
    throw new Error(
      'No se pudo guardar en el almacenamiento local del navegador. Prueba con un archivo más ligero.',
    );
  }
}

function makeUniqueSlug(base: string, existingSlugs: string[]): string {
  const clean = crearSlug(base);
  if (!existingSlugs.includes(clean)) return clean;
  let counter = 2;
  while (existingSlugs.includes(`${clean}-${counter}`)) {
    counter += 1;
  }
  return `${clean}-${counter}`;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Repositorio local (fallback automático cuando no hay variables de Supabase en .env).
 */
export class MockRepository implements DataRepository {
  readonly mode = 'local' as const;

  async getMiembros(): Promise<Miembro[]> {
    const state = loadState();
    return [...state.miembros].sort((a, b) => a.orden - b.orden);
  }

  async getContenidoAmbito(ambito: Ambito): Promise<ContenidoAmbito> {
    return CONTENIDOS_AMBITO_INICIALES[ambito];
  }

  async getResenas(ambito: Ambito): Promise<Resena[]> {
    const state = loadState();
    return state.resenas.filter((r) => r.ambito === ambito);
  }

  async getRecetas(ambito: Ambito): Promise<Receta[]> {
    const state = loadState();
    return state.recetas
      .filter((r) => r.ambito === ambito)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getActas(): Promise<Acta[]> {
    const state = loadState();
    return [...state.actas].sort((a, b) =>
      b.fechaReunion.localeCompare(a.fechaReunion),
    );
  }

  async createResena(input: ResenaInput): Promise<Resena> {
    const state = loadState();
    const now = new Date().toISOString();
    const slugsEnAmbito = state.resenas
      .filter((r) => r.ambito === input.ambito)
      .map((r) => r.slug);

    const nueva: Resena = {
      ...input,
      id: generateId('resena'),
      slug: makeUniqueSlug(input.nombreRestaurante, slugsEnAmbito),
      puntuaciones: input.puntuaciones.map((p) => ({
        ...p,
        nota: normalizarNota(p.nota),
      })),
      esEjemplo: false,
      createdAt: now,
      updatedAt: now,
    };

    state.resenas.push(nueva);
    saveState(state);
    return nueva;
  }

  async updateResena(id: string, patch: Partial<ResenaInput>): Promise<Resena> {
    const state = loadState();
    const idx = state.resenas.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Reseña no encontrada');

    const current = state.resenas[idx];
    const updated: Resena = {
      ...current,
      ...patch,
      puntuaciones: patch.puntuaciones
        ? patch.puntuaciones.map((p) => ({ ...p, nota: normalizarNota(p.nota) }))
        : current.puntuaciones,
      esEjemplo: patch.esEjemplo ?? false,
      updatedAt: new Date().toISOString(),
    };

    state.resenas[idx] = updated;
    saveState(state);
    return updated;
  }

  async deleteResena(id: string): Promise<void> {
    const state = loadState();
    state.resenas = state.resenas.filter((r) => r.id !== id);
    saveState(state);
  }

  async createReceta(input: RecetaInput): Promise<Receta> {
    const state = loadState();
    const now = new Date().toISOString();
    const slugsEnAmbito = state.recetas
      .filter((r) => r.ambito === input.ambito)
      .map((r) => r.slug);

    const nueva: Receta = {
      ...input,
      id: generateId('receta'),
      slug: makeUniqueSlug(input.titulo, slugsEnAmbito),
      esEjemplo: false,
      createdAt: now,
      updatedAt: now,
    };

    state.recetas.push(nueva);
    saveState(state);
    return nueva;
  }

  async updateReceta(id: string, patch: Partial<RecetaInput>): Promise<Receta> {
    const state = loadState();
    const idx = state.recetas.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Receta no encontrada');

    const current = state.recetas[idx];
    const updated: Receta = {
      ...current,
      ...patch,
      esEjemplo: patch.esEjemplo ?? false,
      updatedAt: new Date().toISOString(),
    };

    state.recetas[idx] = updated;
    saveState(state);
    return updated;
  }

  async deleteReceta(id: string): Promise<void> {
    const state = loadState();
    state.recetas = state.recetas.filter((r) => r.id !== id);
    saveState(state);
  }

  async createActa(input: ActaInput): Promise<Acta> {
    const state = loadState();
    const now = new Date().toISOString();
    const nueva: Acta = {
      ...input,
      id: generateId('acta'),
      esEjemplo: false,
      createdAt: now,
      updatedAt: now,
    };
    state.actas.push(nueva);
    saveState(state);
    return nueva;
  }

  async updateActa(id: string, patch: Partial<ActaInput>): Promise<Acta> {
    const state = loadState();
    const idx = state.actas.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Acta no encontrada');

    const current = state.actas[idx];
    const updated: Acta = {
      ...current,
      ...patch,
      esEjemplo: patch.esEjemplo ?? false,
      updatedAt: new Date().toISOString(),
    };
    state.actas[idx] = updated;
    saveState(state);
    return updated;
  }

  async deleteActa(id: string): Promise<void> {
    const state = loadState();
    state.actas = state.actas.filter((a) => a.id !== id);
    saveState(state);
  }

  async updateMiembroPerfil(
    miembroId: string,
    patch: Pick<Miembro, 'cargo' | 'biografia'>,
  ): Promise<Miembro> {
    const state = loadState();
    const idx = state.miembros.findIndex((m) => m.id === miembroId);
    if (idx === -1) throw new Error('Socio no encontrado');
    state.miembros[idx] = { ...state.miembros[idx], ...patch };
    saveState(state);
    return state.miembros[idx];
  }

  async uploadImage(file: File): Promise<string> {
    return optimizeImageToDataUrl(file);
  }

  async uploadPdf(file: File): Promise<{ url: string; fileName: string }> {
    const url = await readPdfToDataUrl(file, 2);
    return { url, fileName: file.name };
  }

  async createMensajeContacto(
    input: MensajeContactoInput,
  ): Promise<MensajeContacto> {
    const state = loadState();
    const nuevo: MensajeContacto = {
      ...input,
      id: generateId('contacto'),
      leido: false,
      createdAt: new Date().toISOString(),
    };
    state.mensajesContacto.unshift(nuevo);
    saveState(state);
    return nuevo;
  }

  async getMensajesContacto(): Promise<MensajeContacto[]> {
    const state = loadState();
    return [...state.mensajesContacto].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  async markMensajeLeido(id: string, leido: boolean): Promise<void> {
    const state = loadState();
    const idx = state.mensajesContacto.findIndex((m) => m.id === id);
    if (idx !== -1) {
      state.mensajesContacto[idx].leido = leido;
      saveState(state);
    }
  }

  async deleteMensajeContacto(id: string): Promise<void> {
    const state = loadState();
    state.mensajesContacto = state.mensajesContacto.filter((m) => m.id !== id);
    saveState(state);
  }

  async getCurrentSession(): Promise<Miembro | null> {
    try {
      const miembroId = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!miembroId) return null;
      const state = loadState();
      return state.miembros.find((m) => m.id === miembroId && m.activo) ?? null;
    } catch {
      return null;
    }
  }

  async login(identifier: string, password: string): Promise<AuthResult> {
    const normalized = identifier.trim().toLowerCase();
    const state = loadState();
    const miembro = state.miembros.find(
      (m) =>
        m.activo &&
        (m.username.toLowerCase() === normalized ||
          m.nombre.toLowerCase() === normalized),
    );

    if (!miembro) {
      return {
        ok: false,
        error:
          'Usuario no reconocido. El acceso está reservado a socios de la ACDC.',
      };
    }

    const expected = state.passwords[miembro.id];
    if (password !== expected) {
      return { ok: false, error: 'Contraseña incorrecta.' };
    }

    localStorage.setItem(STORAGE_KEY_SESSION, miembro.id);
    return { ok: true, miembro };
  }

  async logout(): Promise<void> {
    localStorage.removeItem(STORAGE_KEY_SESSION);
  }

  async changePassword(
    miembroId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const state = loadState();
    if (state.passwords[miembroId] !== currentPassword) {
      return { ok: false, error: 'La contraseña actual no coincide.' };
    }
    if (newPassword.trim().length < 6) {
      return {
        ok: false,
        error: 'La nueva contraseña debe tener al menos 6 caracteres.',
      };
    }
    state.passwords[miembroId] = newPassword.trim();
    saveState(state);
    return { ok: true };
  }
}
