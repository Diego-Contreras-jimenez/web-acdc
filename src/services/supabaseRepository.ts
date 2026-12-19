import { CONTENIDOS_AMBITO_INICIALES } from '../data/seedData';
import type {
  Acta,
  ActaInput,
  Ambito,
  BarPendiente,
  BarPendienteInput,
  ContenidoAmbito,
  Convocatoria,
  ConvocatoriaInput,
  ElaboracionChicharron,
  MensajeContacto,
  MensajeContactoInput,
  MensajeSocio,
  Miembro,
  OrigenBarPendiente,
  PuntuacionMiembro,
  Receta,
  RecetaInput,
  Resena,
  ResenaInput,
  RolMiembro,
  TipoMensajeContacto,
  VisitaHistorial,
} from '../types/domain';
import { crearSlug, normalizarNota } from '../utils/scoring';
import { optimizeImageToBlob } from './imageUtils';
import type { AuthResult, DataRepository } from './repository';
import { supabase } from './supabaseClient';

const MEDIA_BUCKET = 'acdc-media';

interface DbMiembro {
  id: string;
  username: string;
  nombre: string;
  cargo: string;
  biografia: string;
  rol: RolMiembro;
  orden: number;
  activo: boolean;
}

interface DbPuntuacion {
  miembro_id: string;
  nota: number | string;
  comentario_breve: string | null;
}

interface DbResena {
  id: string;
  ambito: Ambito;
  slug: string;
  nombre_restaurante: string;
  barrio_zona: string;
  direccion: string;
  enlace_maps: string | null;
  fecha_visita: string;
  precio_orientativo: string | null;
  resumen: string;
  texto_resena: string;
  es_favorito: boolean;
  para_comer_alli: boolean;
  para_llevar: boolean;
  elaboracion: ElaboracionChicharron;
  es_ejemplo: boolean;
  foto_principal_url: string | null;
  etiquetas: string[] | null;
  historial_visitas?: VisitaHistorial[] | null;
  creado_por: string | null;
  created_at: string;
  updated_at: string;
  puntuaciones_resena?: DbPuntuacion[];
}

interface DbReceta {
  id: string;
  ambito: Ambito;
  slug: string;
  titulo: string;
  descripcion: string;
  tiempo_preparacion: string;
  dificultad: 'Fácil' | 'Media' | 'Alta';
  raciones: string;
  ingredientes: string[] | null;
  pasos: string[] | null;
  consejo_acdc: string | null;
  foto_url: string | null;
  es_ejemplo: boolean;
  autor_id: string | null;
  created_at: string;
  updated_at: string;
}

interface DbActa {
  id: string;
  numero_acta: string;
  titulo: string;
  fecha_reunion: string;
  lugar: string;
  asistentes_ids: string[] | null;
  resumen: string;
  contenido: string;
  archivo_pdf_nombre: string | null;
  archivo_pdf_url: string | null;
  es_ejemplo: boolean;
  creado_por: string | null;
  created_at: string;
  updated_at: string;
}

interface DbMensajeContacto {
  id: string;
  tipo: TipoMensajeContacto;
  ambito_sugerencia: Ambito | null;
  nombre_remitente: string;
  email_remitente: string;
  nombre_local: string | null;
  ubicacion_local: string | null;
  asunto: string | null;
  mensaje: string;
  leido: boolean;
  created_at: string;
}

interface DbBarPendiente {
  id: string;
  ambito: Ambito;
  nombre_local: string;
  ubicacion_local: string;
  notas: string;
  sugerido_por: string;
  origen: OrigenBarPendiente;
  probado: boolean;
  mensaje_contacto_id: string | null;
  creado_por: string | null;
  created_at: string;
}

interface DbConvocatoria {
  id: string;
  titulo: string;
  nombre_bar: string;
  ubicacion: string;
  fecha_cata: string;
  hora: string | null;
  ambito: Ambito | null;
  notas: string;
  es_publica: boolean;
  creado_por: string | null;
  created_at: string;
}

interface DbMensajeSocio {
  id: string;
  autor_id: string;
  contenido: string;
  created_at: string;
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado en las variables de entorno.');
  }
  return supabase;
}

function mapMiembro(row: DbMiembro): Miembro {
  return {
    id: row.id,
    username: row.username,
    nombre: row.nombre,
    cargo: row.cargo,
    biografia: row.biografia,
    rol: row.rol,
    orden: row.orden,
    activo: row.activo,
  };
}

function mapResena(row: DbResena): Resena {
  const puntuaciones: PuntuacionMiembro[] = (row.puntuaciones_resena ?? []).map(
    (p) => ({
      miembroId: p.miembro_id,
      nota: Number(p.nota),
      comentarioBreve: p.comentario_breve ?? undefined,
    }),
  );

  return {
    id: row.id,
    ambito: row.ambito,
    slug: row.slug,
    nombreRestaurante: row.nombre_restaurante,
    barrioZona: row.barrio_zona,
    direccion: row.direccion,
    enlaceMaps: row.enlace_maps ?? undefined,
    fechaVisita: row.fecha_visita,
    precioOrientativo: row.precio_orientativo ?? '',
    resumen: row.resumen,
    textoResena: row.texto_resena,
    esFavorito: row.es_favorito,
    paraComerAlli: row.para_comer_alli,
    paraLlevar: row.para_llevar,
    elaboracion: row.elaboracion ?? 'desconocido',
    esEjemplo: row.es_ejemplo,
    fotoPrincipalUrl: row.foto_principal_url ?? undefined,
    etiquetas: row.etiquetas ?? [],
    puntuaciones,
    historialVisitas: Array.isArray(row.historial_visitas)
      ? row.historial_visitas
      : [],
    creadoPor: row.creado_por ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapReceta(row: DbReceta): Receta {
  return {
    id: row.id,
    ambito: row.ambito,
    slug: row.slug,
    titulo: row.titulo,
    descripcion: row.descripcion,
    tiempoPreparacion: row.tiempo_preparacion,
    dificultad: row.dificultad,
    raciones: row.raciones,
    ingredientes: row.ingredientes ?? [],
    pasos: row.pasos ?? [],
    consejoAcdc: row.consejo_acdc ?? undefined,
    fotoUrl: row.foto_url ?? undefined,
    esEjemplo: row.es_ejemplo,
    autorId: row.autor_id ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapActa(row: DbActa): Acta {
  return {
    id: row.id,
    numeroActa: row.numero_acta,
    titulo: row.titulo,
    fechaReunion: row.fecha_reunion,
    lugar: row.lugar,
    asistentesIds: row.asistentes_ids ?? [],
    resumen: row.resumen,
    contenido: row.contenido,
    archivoPdfNombre: row.archivo_pdf_nombre ?? undefined,
    archivoPdfUrl: row.archivo_pdf_url ?? undefined,
    esEjemplo: row.es_ejemplo,
    creadoPor: row.creado_por ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMensaje(row: DbMensajeContacto): MensajeContacto {
  return {
    id: row.id,
    tipo: row.tipo,
    ambitoSugerencia: row.ambito_sugerencia ?? undefined,
    nombreRemitente: row.nombre_remitente,
    emailRemitente: row.email_remitente,
    nombreLocal: row.nombre_local ?? undefined,
    ubicacionLocal: row.ubicacion_local ?? undefined,
    asunto: row.asunto ?? undefined,
    mensaje: row.mensaje,
    leido: row.leido,
    createdAt: row.created_at,
  };
}

function mapBarPendiente(row: DbBarPendiente): BarPendiente {
  return {
    id: row.id,
    ambito: row.ambito,
    nombreLocal: row.nombre_local,
    ubicacionLocal: row.ubicacion_local,
    notas: row.notas,
    sugeridoPor: row.sugerido_por,
    origen: row.origen,
    probado: row.probado,
    mensajeContactoId: row.mensaje_contacto_id ?? undefined,
    creadoPor: row.creado_por ?? undefined,
    createdAt: row.created_at,
  };
}

function mapConvocatoria(row: DbConvocatoria): Convocatoria {
  return {
    id: row.id,
    titulo: row.titulo,
    nombreBar: row.nombre_bar,
    ubicacion: row.ubicacion,
    fechaCata: row.fecha_cata,
    hora: row.hora ?? undefined,
    ambito: row.ambito ?? undefined,
    notas: row.notas,
    esPublica: row.es_publica,
    creadoPor: row.creado_por ?? undefined,
    createdAt: row.created_at,
  };
}

function mapMensajeSocio(row: DbMensajeSocio): MensajeSocio {
  return {
    id: row.id,
    autorId: row.autor_id,
    contenido: row.contenido,
    createdAt: row.created_at,
  };
}

async function resolveUniqueSlug(
  table: 'resenas' | 'recetas',
  ambito: Ambito,
  title: string,
): Promise<string> {
  const client = getClient();
  const base = crearSlug(title);
  const { data } = await client
    .from(table)
    .select('slug')
    .eq('ambito', ambito)
    .ilike('slug', `${base}%`);

  const existing = new Set((data ?? []).map((row) => String(row.slug)));
  if (!existing.has(base)) return base;
  let counter = 2;
  while (existing.has(`${base}-${counter}`)) counter += 1;
  return `${base}-${counter}`;
}

export class SupabaseRepository implements DataRepository {
  readonly mode = 'supabase' as const;

  async getMiembros(): Promise<Miembro[]> {
    const client = getClient();
    const { data, error } = await client
      .from('miembros')
      .select('id, username, nombre, cargo, biografia, rol, orden, activo')
      .eq('activo', true)
      .order('orden', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as DbMiembro[]).map(mapMiembro);
  }

  async getContenidoAmbito(ambito: Ambito): Promise<ContenidoAmbito> {
    return CONTENIDOS_AMBITO_INICIALES[ambito];
  }

  async getResenas(ambito: Ambito): Promise<Resena[]> {
    const client = getClient();
    const { data, error } = await client
      .from('resenas')
      .select(
        `
        *,
        puntuaciones_resena (
          miembro_id,
          nota,
          comentario_breve
        )
      `,
      )
      .eq('ambito', ambito);

    if (error) throw new Error(error.message);
    return (data as DbResena[]).map(mapResena);
  }

  async getRecetas(ambito: Ambito): Promise<Receta[]> {
    const client = getClient();
    const { data, error } = await client
      .from('recetas')
      .select('*')
      .eq('ambito', ambito)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as DbReceta[]).map(mapReceta);
  }

  async getActas(): Promise<Acta[]> {
    const client = getClient();
    const { data, error } = await client
      .from('actas')
      .select('*')
      .order('fecha_reunion', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as DbActa[]).map(mapActa);
  }

  async getConvocatorias(): Promise<Convocatoria[]> {
    const client = getClient();
    const { data, error } = await client
      .from('convocatorias')
      .select('*')
      .order('fecha_cata', { ascending: true });

    if (error) {
      console.warn('No se pudieron cargar convocatorias:', error.message);
      return [];
    }
    return (data as DbConvocatoria[]).map(mapConvocatoria);
  }

  async createResena(input: ResenaInput): Promise<Resena> {
    const client = getClient();
    const slug = await resolveUniqueSlug(
      'resenas',
      input.ambito,
      input.nombreRestaurante,
    );

    const payload: Record<string, unknown> = {
      ambito: input.ambito,
      slug,
      nombre_restaurante: input.nombreRestaurante,
      barrio_zona: input.barrioZona,
      direccion: input.direccion,
      enlace_maps: input.enlaceMaps ?? null,
      fecha_visita: input.fechaVisita,
      precio_orientativo: input.precioOrientativo || null,
      resumen: input.resumen,
      texto_resena: input.textoResena,
      es_favorito: input.esFavorito,
      para_comer_alli: input.paraComerAlli,
      para_llevar: input.paraLlevar,
      elaboracion: input.elaboracion,
      es_ejemplo: false,
      foto_principal_url: input.fotoPrincipalUrl ?? null,
      etiquetas: input.etiquetas,
      creado_por: input.creadoPor || null,
    };

    if (input.historialVisitas && input.historialVisitas.length > 0) {
      payload.historial_visitas = input.historialVisitas;
    }

    const { data, error } = await client
      .from('resenas')
      .insert(payload)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    const createdRow = data as DbResena;

    if (input.puntuaciones.length > 0) {
      const scoresPayload = input.puntuaciones.map((p) => ({
        resena_id: createdRow.id,
        miembro_id: p.miembroId,
        nota: normalizarNota(p.nota),
        comentario_breve: p.comentarioBreve ?? null,
      }));
      const { error: scoreErr } = await client
        .from('puntuaciones_resena')
        .insert(scoresPayload);
      if (scoreErr) throw new Error(scoreErr.message);
    }

    return mapResena({
      ...createdRow,
      puntuaciones_resena: input.puntuaciones.map((p) => ({
        miembro_id: p.miembroId,
        nota: normalizarNota(p.nota),
        comentario_breve: p.comentarioBreve ?? null,
      })),
    });
  }

  async updateResena(id: string, patch: Partial<ResenaInput>): Promise<Resena> {
    const client = getClient();
    const dbPatch: Record<string, unknown> = {
      es_ejemplo: patch.esEjemplo ?? false,
      updated_at: new Date().toISOString(),
    };

    if (patch.nombreRestaurante !== undefined)
      dbPatch.nombre_restaurante = patch.nombreRestaurante;
    if (patch.barrioZona !== undefined) dbPatch.barrio_zona = patch.barrioZona;
    if (patch.direccion !== undefined) dbPatch.direccion = patch.direccion;
    if (patch.enlaceMaps !== undefined)
      dbPatch.enlace_maps = patch.enlaceMaps || null;
    if (patch.fechaVisita !== undefined) dbPatch.fecha_visita = patch.fechaVisita;
    if (patch.precioOrientativo !== undefined)
      dbPatch.precio_orientativo = patch.precioOrientativo || null;
    if (patch.resumen !== undefined) dbPatch.resumen = patch.resumen;
    if (patch.textoResena !== undefined) dbPatch.texto_resena = patch.textoResena;
    if (patch.esFavorito !== undefined) dbPatch.es_favorito = patch.esFavorito;
    if (patch.paraComerAlli !== undefined)
      dbPatch.para_comer_alli = patch.paraComerAlli;
    if (patch.paraLlevar !== undefined) dbPatch.para_llevar = patch.paraLlevar;
    if (patch.elaboracion !== undefined) dbPatch.elaboracion = patch.elaboracion;
    if (patch.fotoPrincipalUrl !== undefined)
      dbPatch.foto_principal_url = patch.fotoPrincipalUrl || null;
    if (patch.etiquetas !== undefined) dbPatch.etiquetas = patch.etiquetas;
    if (patch.historialVisitas !== undefined)
      dbPatch.historial_visitas = patch.historialVisitas;

    const { error } = await client.from('resenas').update(dbPatch).eq('id', id);
    if (error) throw new Error(error.message);

    if (patch.puntuaciones) {
      const participatingIds = patch.puntuaciones.map((p) => p.miembroId);

      if (participatingIds.length > 0) {
        const upsertRows = patch.puntuaciones.map((p) => ({
          resena_id: id,
          miembro_id: p.miembroId,
          nota: normalizarNota(p.nota),
          comentario_breve: p.comentarioBreve ?? null,
        }));
        const { error: scoreErr } = await client
          .from('puntuaciones_resena')
          .upsert(upsertRows, { onConflict: 'resena_id,miembro_id' });
        if (scoreErr) throw new Error(scoreErr.message);

        // Eliminar puntuaciones de socios que ya no figuran como participantes
        const { error: cleanupErr } = await client
          .from('puntuaciones_resena')
          .delete()
          .eq('resena_id', id)
          .not('miembro_id', 'in', `(${participatingIds.join(',')})`);
        if (cleanupErr) throw new Error(cleanupErr.message);
      } else {
        const { error: delErr } = await client
          .from('puntuaciones_resena')
          .delete()
          .eq('resena_id', id);
        if (delErr) throw new Error(delErr.message);
      }
    }

    const { data, error: fetchErr } = await client
      .from('resenas')
      .select('*, puntuaciones_resena(miembro_id, nota, comentario_breve)')
      .eq('id', id)
      .single();

    if (fetchErr) throw new Error(fetchErr.message);
    return mapResena(data as DbResena);
  }

  async deleteResena(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client.from('resenas').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async createReceta(input: RecetaInput): Promise<Receta> {
    const client = getClient();
    const slug = await resolveUniqueSlug('recetas', input.ambito, input.titulo);

    const { data, error } = await client
      .from('recetas')
      .insert({
        ambito: input.ambito,
        slug,
        titulo: input.titulo,
        descripcion: input.descripcion,
        tiempo_preparacion: input.tiempoPreparacion,
        dificultad: input.dificultad,
        raciones: input.raciones,
        ingredientes: input.ingredientes,
        pasos: input.pasos,
        consejo_acdc: input.consejoAcdc ?? null,
        foto_url: input.fotoUrl ?? null,
        es_ejemplo: false,
        autor_id: input.autorId || null,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapReceta(data as DbReceta);
  }

  async updateReceta(id: string, patch: Partial<RecetaInput>): Promise<Receta> {
    const client = getClient();
    const dbPatch: Record<string, unknown> = {
      es_ejemplo: patch.esEjemplo ?? false,
      updated_at: new Date().toISOString(),
    };
    if (patch.titulo !== undefined) dbPatch.titulo = patch.titulo;
    if (patch.descripcion !== undefined) dbPatch.descripcion = patch.descripcion;
    if (patch.tiempoPreparacion !== undefined)
      dbPatch.tiempo_preparacion = patch.tiempoPreparacion;
    if (patch.dificultad !== undefined) dbPatch.dificultad = patch.dificultad;
    if (patch.raciones !== undefined) dbPatch.raciones = patch.raciones;
    if (patch.ingredientes !== undefined) dbPatch.ingredientes = patch.ingredientes;
    if (patch.pasos !== undefined) dbPatch.pasos = patch.pasos;
    if (patch.consejoAcdc !== undefined)
      dbPatch.consejo_acdc = patch.consejoAcdc || null;
    if (patch.fotoUrl !== undefined) dbPatch.foto_url = patch.fotoUrl || null;

    const { data, error } = await client
      .from('recetas')
      .update(dbPatch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapReceta(data as DbReceta);
  }

  async deleteReceta(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client.from('recetas').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async createActa(input: ActaInput): Promise<Acta> {
    const client = getClient();
    const { data, error } = await client
      .from('actas')
      .insert({
        numero_acta: input.numeroActa,
        titulo: input.titulo,
        fecha_reunion: input.fechaReunion,
        lugar: input.lugar,
        asistentes_ids: input.asistentesIds,
        resumen: input.resumen,
        contenido: input.contenido,
        archivo_pdf_nombre: input.archivoPdfNombre ?? null,
        archivo_pdf_url: input.archivoPdfUrl ?? null,
        es_ejemplo: false,
        creado_por: input.creadoPor || null,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapActa(data as DbActa);
  }

  async updateActa(id: string, patch: Partial<ActaInput>): Promise<Acta> {
    const client = getClient();
    const dbPatch: Record<string, unknown> = {
      es_ejemplo: patch.esEjemplo ?? false,
      updated_at: new Date().toISOString(),
    };
    if (patch.numeroActa !== undefined) dbPatch.numero_acta = patch.numeroActa;
    if (patch.titulo !== undefined) dbPatch.titulo = patch.titulo;
    if (patch.fechaReunion !== undefined) dbPatch.fecha_reunion = patch.fechaReunion;
    if (patch.lugar !== undefined) dbPatch.lugar = patch.lugar;
    if (patch.asistentesIds !== undefined)
      dbPatch.asistentes_ids = patch.asistentesIds;
    if (patch.resumen !== undefined) dbPatch.resumen = patch.resumen;
    if (patch.contenido !== undefined) dbPatch.contenido = patch.contenido;
    if (patch.archivoPdfNombre !== undefined)
      dbPatch.archivo_pdf_nombre = patch.archivoPdfNombre || null;
    if (patch.archivoPdfUrl !== undefined)
      dbPatch.archivo_pdf_url = patch.archivoPdfUrl || null;

    const { data, error } = await client
      .from('actas')
      .update(dbPatch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapActa(data as DbActa);
  }

  async deleteActa(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client.from('actas').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async updateMiembroPerfil(
    miembroId: string,
    patch: Pick<Miembro, 'nombre' | 'cargo' | 'biografia'>,
  ): Promise<Miembro> {
    const client = getClient();
    const { data, error } = await client
      .from('miembros')
      .update({
        nombre: patch.nombre,
        cargo: patch.cargo,
        biografia: patch.biografia,
      })
      .eq('id', miembroId)
      .select('id, username, nombre, cargo, biografia, rol, orden, activo')
      .single();

    if (error) throw new Error(error.message);
    return mapMiembro(data as DbMiembro);
  }

  async createConvocatoria(input: ConvocatoriaInput): Promise<Convocatoria> {
    const client = getClient();
    const { data, error } = await client
      .from('convocatorias')
      .insert({
        titulo: input.titulo,
        nombre_bar: input.nombreBar,
        ubicacion: input.ubicacion,
        fecha_cata: input.fechaCata,
        hora: input.hora || null,
        ambito: input.ambito ?? null,
        notas: input.notas,
        es_publica: input.esPublica,
        creado_por: input.creadoPor || null,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapConvocatoria(data as DbConvocatoria);
  }

  async updateConvocatoria(
    id: string,
    patch: Partial<ConvocatoriaInput>,
  ): Promise<Convocatoria> {
    const client = getClient();
    const dbPatch: Record<string, unknown> = {};
    if (patch.titulo !== undefined) dbPatch.titulo = patch.titulo;
    if (patch.nombreBar !== undefined) dbPatch.nombre_bar = patch.nombreBar;
    if (patch.ubicacion !== undefined) dbPatch.ubicacion = patch.ubicacion;
    if (patch.fechaCata !== undefined) dbPatch.fecha_cata = patch.fechaCata;
    if (patch.hora !== undefined) dbPatch.hora = patch.hora || null;
    if (patch.ambito !== undefined) dbPatch.ambito = patch.ambito ?? null;
    if (patch.notas !== undefined) dbPatch.notas = patch.notas;
    if (patch.esPublica !== undefined) dbPatch.es_publica = patch.esPublica;

    const { data, error } = await client
      .from('convocatorias')
      .update(dbPatch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapConvocatoria(data as DbConvocatoria);
  }

  async deleteConvocatoria(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client.from('convocatorias').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async getBaresPendientes(): Promise<BarPendiente[]> {
    const client = getClient();
    const { data, error } = await client
      .from('bares_pendientes')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) return [];
    return (data as DbBarPendiente[]).map(mapBarPendiente);
  }

  async createBarPendiente(input: BarPendienteInput): Promise<BarPendiente> {
    const client = getClient();
    const { data, error } = await client
      .from('bares_pendientes')
      .insert({
        ambito: input.ambito,
        nombre_local: input.nombreLocal,
        ubicacion_local: input.ubicacionLocal,
        notas: input.notas,
        sugerido_por: input.sugeridoPor,
        origen: input.origen,
        mensaje_contacto_id: input.mensajeContactoId ?? null,
        creado_por: input.creadoPor || null,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapBarPendiente(data as DbBarPendiente);
  }

  async toggleBarPendienteProbado(id: string, probado: boolean): Promise<void> {
    const client = getClient();
    const { error } = await client
      .from('bares_pendientes')
      .update({ probado })
      .eq('id', id);
    if (error) throw new Error(error.message);
  }

  async deleteBarPendiente(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client
      .from('bares_pendientes')
      .delete()
      .eq('id', id);
    if (error) throw new Error(error.message);
  }

  async getMensajesSocios(): Promise<MensajeSocio[]> {
    const client = getClient();
    const { data, error } = await client
      .from('mensajes_socios')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return [];
    return (data as DbMensajeSocio[]).map(mapMensajeSocio);
  }

  async createMensajeSocio(
    autorId: string,
    contenido: string,
  ): Promise<MensajeSocio> {
    const client = getClient();
    const { data, error } = await client
      .from('mensajes_socios')
      .insert({
        autor_id: autorId,
        contenido: contenido.trim(),
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapMensajeSocio(data as DbMensajeSocio);
  }

  async deleteMensajeSocio(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client
      .from('mensajes_socios')
      .delete()
      .eq('id', id);
    if (error) throw new Error(error.message);
  }

  async uploadImage(
    file: File,
    folder: 'resenas' | 'recetas',
  ): Promise<string> {
    const client = getClient();
    const { blob, ext, mimeType } = await optimizeImageToBlob(file);
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const path = `${folder}/${unique}.${ext}`;

    const { error } = await client.storage
      .from(MEDIA_BUCKET)
      .upload(path, blob, { contentType: mimeType, upsert: false });

    if (error) throw new Error(`Error al subir la imagen: ${error.message}`);

    const { data } = client.storage.from(MEDIA_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  async uploadPdf(file: File): Promise<{ url: string; fileName: string }> {
    if (file.type !== 'application/pdf') {
      throw new Error('Por favor, selecciona un archivo PDF.');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('El PDF no puede superar los 10 MB.');
    }
    const client = getClient();
    const safeName = crearSlug(file.name.replace(/\.pdf$/i, '')) || 'acta';
    const path = `actas/${Date.now()}-${safeName}.pdf`;

    const { error } = await client.storage
      .from(MEDIA_BUCKET)
      .upload(path, file, { contentType: 'application/pdf', upsert: false });

    if (error) throw new Error(`Error al subir el PDF: ${error.message}`);

    const { data } = client.storage.from(MEDIA_BUCKET).getPublicUrl(path);
    return { url: data.publicUrl, fileName: file.name };
  }

  async createMensajeContacto(
    input: MensajeContactoInput,
  ): Promise<MensajeContacto> {
    const client = getClient();
    const { data, error } = await client
      .from('mensajes_contacto')
      .insert({
        tipo: input.tipo,
        ambito_sugerencia: input.ambitoSugerencia ?? null,
        nombre_remitente: input.nombreRemitente,
        email_remitente: input.emailRemitente,
        nombre_local: input.nombreLocal ?? null,
        ubicacion_local: input.ubicacionLocal ?? null,
        asunto: input.asunto ?? null,
        mensaje: input.mensaje,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapMensaje(data as DbMensajeContacto);
  }

  async getMensajesContacto(): Promise<MensajeContacto[]> {
    const client = getClient();
    const { data, error } = await client
      .from('mensajes_contacto')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return [];
    return (data as DbMensajeContacto[]).map(mapMensaje);
  }

  async markMensajeLeido(id: string, leido: boolean): Promise<void> {
    const client = getClient();
    const { error } = await client
      .from('mensajes_contacto')
      .update({ leido })
      .eq('id', id);
    if (error) throw new Error(error.message);
  }

  async deleteMensajeContacto(id: string): Promise<void> {
    const client = getClient();
    const { error } = await client.from('mensajes_contacto').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async getCurrentSession(): Promise<Miembro | null> {
    const client = getClient();
    const { data: userData } = await client.auth.getUser();
    const user = userData.user;
    if (!user) return null;

    const { data, error } = await client
      .from('miembros')
      .select('id, username, nombre, cargo, biografia, rol, orden, activo')
      .eq('auth_user_id', user.id)
      .eq('activo', true)
      .maybeSingle();

    if (error || !data) return null;
    return mapMiembro(data as DbMiembro);
  }

  async login(identifier: string, password: string): Promise<AuthResult> {
    const client = getClient();
    const trimmed = identifier.trim();
    const defaultDomain = import.meta.env.VITE_AUTH_EMAIL_DOMAIN?.trim();

    let email = trimmed;
    if (!trimmed.includes('@')) {
      if (defaultDomain) {
        email = `${trimmed.toLowerCase()}@${defaultDomain}`;
      } else {
        return {
          ok: false,
          error: 'Introduce el correo electrónico de tu cuenta de socio.',
        };
      }
    }

    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: 'Credenciales incorrectas.' };
    }

    const { data: miembroRow, error: miembroErr } = await client
      .from('miembros')
      .select('id, username, nombre, cargo, biografia, rol, orden, activo')
      .eq('auth_user_id', data.user.id)
      .eq('activo', true)
      .maybeSingle();

    if (miembroErr || !miembroRow) {
      await client.auth.signOut();
      return {
        ok: false,
        error: 'Tu cuenta no está vinculada a un socio activo de la ACDC.',
      };
    }

    return { ok: true, miembro: mapMiembro(miembroRow as DbMiembro) };
  }

  async logout(): Promise<void> {
    const client = getClient();
    await client.auth.signOut();
  }

  async changePassword(
    _miembroId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ ok: boolean; error?: string }> {
    if (newPassword.trim().length < 6) {
      return {
        ok: false,
        error: 'La nueva contraseña debe tener al menos 6 caracteres.',
      };
    }
    const client = getClient();
    const { data: userData } = await client.auth.getUser();
    const email = userData.user?.email;
    if (!email) {
      return { ok: false, error: 'No se pudo comprobar la sesión activa.' };
    }

    const { error: verifyErr } = await client.auth.signInWithPassword({
      email,
      password: currentPassword,
    });
    if (verifyErr) {
      return { ok: false, error: 'La contraseña actual no coincide.' };
    }

    const { error: updateErr } = await client.auth.updateUser({
      password: newPassword.trim(),
    });
    if (updateErr) {
      return { ok: false, error: updateErr.message };
    }
    return { ok: true };
  }
}
