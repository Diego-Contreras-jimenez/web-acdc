export type Ambito = 'sev' | 'cad';

export type RolMiembro = 'admin' | 'miembro';

export type ElaboracionChicharron = 'caseros' | 'externos' | 'desconocido';

export type TipoMensajeContacto =
  | 'sugerencia_local'
  | 'solicitud_socio'
  | 'otro';

export interface Miembro {
  id: string;
  username: string;
  nombre: string;
  cargo: string;
  biografia: string;
  rol: RolMiembro;
  orden: number;
  activo: boolean;
}

export interface ContenidoAmbito {
  ambito: Ambito;
  nombreCorto: string;
  nombreCompleto: string;
  subtituloChicharron: string;
  tituloPortada: string;
  descripcionAsociacion: string;
  enfoqueAmbito: string;
  criteriosCata: string[];
}

export interface PuntuacionMiembro {
  miembroId: string;
  nota: number; // 0.0 a 10.0 con 1 decimal
  comentarioBreve?: string;
}

export interface Resena {
  id: string;
  ambito: Ambito;
  slug: string;
  nombreRestaurante: string;
  barrioZona: string;
  direccion: string;
  enlaceMaps?: string;
  fechaVisita: string; // YYYY-MM-DD
  precioOrientativo: string;
  resumen: string;
  textoResena: string;
  esFavorito: boolean;
  paraComerAlli: boolean;
  paraLlevar: boolean;
  elaboracion: ElaboracionChicharron;
  esEjemplo?: boolean;
  fotoPrincipalUrl?: string;
  etiquetas: string[];
  puntuaciones: PuntuacionMiembro[];
  creadoPor: string; // miembroId
  createdAt: string;
  updatedAt: string;
}

export interface ResenaConRanking extends Resena {
  notaMedia: number; // redondeada a 1 decimal sobre 10
  posicionRanking: number;
}

export type DificultadReceta = 'Fácil' | 'Media' | 'Alta';

export interface Receta {
  id: string;
  ambito: Ambito;
  slug: string;
  titulo: string;
  descripcion: string;
  tiempoPreparacion: string;
  dificultad: DificultadReceta;
  raciones: string;
  ingredientes: string[];
  pasos: string[];
  consejoAcdc?: string;
  fotoUrl?: string;
  esEjemplo?: boolean;
  autorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Acta {
  id: string;
  numeroActa: string;
  titulo: string;
  fechaReunion: string; // YYYY-MM-DD
  lugar: string;
  asistentesIds: string[];
  resumen: string;
  contenido: string;
  archivoPdfNombre?: string;
  archivoPdfUrl?: string;
  esEjemplo?: boolean;
  creadoPor: string;
  createdAt: string;
  updatedAt: string;
}

export interface MensajeContacto {
  id: string;
  tipo: TipoMensajeContacto;
  ambitoSugerencia?: Ambito;
  nombreRemitente: string;
  emailRemitente: string;
  nombreLocal?: string;
  ubicacionLocal?: string;
  asunto?: string;
  mensaje: string;
  leido: boolean;
  createdAt: string;
}

export type ResenaInput = Omit<Resena, 'id' | 'slug' | 'createdAt' | 'updatedAt'>;
export type RecetaInput = Omit<Receta, 'id' | 'slug' | 'createdAt' | 'updatedAt'>;
export type ActaInput = Omit<Acta, 'id' | 'createdAt' | 'updatedAt'>;
export type MensajeContactoInput = Omit<MensajeContacto, 'id' | 'leido' | 'createdAt'>;
