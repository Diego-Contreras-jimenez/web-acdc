import type {
  Acta,
  ActaInput,
  Ambito,
  BarPendiente,
  BarPendienteInput,
  ContenidoAmbito,
  Convocatoria,
  ConvocatoriaInput,
  MensajeContacto,
  MensajeContactoInput,
  MensajeSocio,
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

  // Lecturas públicas (o filtradas por RLS)
  getMiembros(): Promise<Miembro[]>;
  getContenidoAmbito(ambito: Ambito): Promise<ContenidoAmbito>;
  getResenas(ambito: Ambito): Promise<Resena[]>;
  getRecetas(ambito: Ambito): Promise<Receta[]>;
  getActas(): Promise<Acta[]>;
  getConvocatorias(): Promise<Convocatoria[]>;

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
    patch: Pick<Miembro, 'nombre' | 'cargo' | 'biografia'>,
  ): Promise<Miembro>;

  // Convocatorias / Próximas catas
  createConvocatoria(input: ConvocatoriaInput): Promise<Convocatoria>;
  updateConvocatoria(
    id: string,
    input: Partial<ConvocatoriaInput>,
  ): Promise<Convocatoria>;
  deleteConvocatoria(id: string): Promise<void>;

  // Lista interna de bares pendientes (solo socios)
  getBaresPendientes(): Promise<BarPendiente[]>;
  createBarPendiente(input: BarPendienteInput): Promise<BarPendiente>;
  toggleBarPendienteProbado(id: string, probado: boolean): Promise<void>;
  deleteBarPendiente(id: string): Promise<void>;

  // Tablón de mensajes internos entre socios (solo socios)
  getMensajesSocios(): Promise<MensajeSocio[]>;
  createMensajeSocio(autorId: string, contenido: string): Promise<MensajeSocio>;
  deleteMensajeSocio(id: string): Promise<void>;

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
