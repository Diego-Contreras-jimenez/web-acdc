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

export interface AuthResult {
  ok: boolean;
  miembro?: Miembro;
  error?: string;
}

export interface DataRepository {
  readonly mode: 'local' | 'supabase';

  // Lecturas
  getMiembros(): Promise<Miembro[]>;
  getContenidoAmbito(ambito: Ambito): Promise<ContenidoAmbito>;
  getResenas(ambito: Ambito): Promise<Resena[]>;
  getRecetas(ambito: Ambito): Promise<Receta[]>;
  getActas(): Promise<Acta[]>;

  // Escrituras (requieren socio autenticado)
  createResena(input: ResenaInput): Promise<Resena>;
  updateResena(id: string, input: Partial<ResenaInput>): Promise<Resena>;
  deleteResena(id: string): Promise<void>;

  createReceta(input: RecetaInput): Promise<Receta>;
  updateReceta(id: string, input: Partial<RecetaInput>): Promise<Receta>;
  deleteReceta(id: string): Promise<void>;

  createActa(input: ActaInput): Promise<Acta>;
  updateActa(id: string, input: Partial<ActaInput>): Promise<Acta>;
  deleteActa(id: string): Promise<void>;

  updateMiembroPerfil(
    miembroId: string,
    patch: Pick<Miembro, 'cargo' | 'biografia'>,
  ): Promise<Miembro>;

  // Subida de medios (WebP en Storage o dataURL en local)
  uploadImage(file: File, folder: 'resenas' | 'recetas'): Promise<string>;
  uploadPdf(file: File): Promise<{ url: string; fileName: string }>;

  // Contacto / Sugerencias / Solicitudes de socio
  createMensajeContacto(input: MensajeContactoInput): Promise<MensajeContacto>;
  getMensajesContacto(): Promise<MensajeContacto[]>;
  markMensajeLeido(id: string, leido: boolean): Promise<void>;
  deleteMensajeContacto(id: string): Promise<void>;

  // Autenticación cerrada de socios
  getCurrentSession(): Promise<Miembro | null>;
  login(identifier: string, password: string): Promise<AuthResult>;
  logout(): Promise<void>;
  changePassword(
    miembroId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ ok: boolean; error?: string }>;
}
