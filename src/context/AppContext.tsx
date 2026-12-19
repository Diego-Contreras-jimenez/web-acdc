import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { dataRepository } from '../services/dataService';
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
  MensajeSocio,
  Miembro,
  Receta,
  RecetaInput,
  Resena,
  ResenaConRanking,
  ResenaInput,
} from '../types/domain';
import { construirRanking } from '../utils/scoring';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'error';
}

interface AppContextValue {
  repositoryMode: 'local' | 'supabase';
  ambito: Ambito;
  miembros: Miembro[];
  contenidoAmbito: ContenidoAmbito | null;
  resenas: ResenaConRanking[];
  favoritos: ResenaConRanking[];
  recetas: Receta[];
  actas: Acta[];
  convocatorias: Convocatoria[];
  mensajesContacto: MensajeContacto[];
  unreadMensajesCount: number;
  baresPendientes: BarPendiente[];
  pendingBaresCount: number;
  mensajesSocios: MensajeSocio[];
  loading: boolean;
  currentMember: Miembro | null;

  loginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;

  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ ok: boolean; error?: string }>;

  createResena: (input: ResenaInput) => Promise<Resena>;
  updateResena: (id: string, input: Partial<ResenaInput>) => Promise<Resena>;
  deleteResena: (id: string) => Promise<void>;

  createReceta: (input: RecetaInput) => Promise<Receta>;
  updateReceta: (id: string, input: Partial<RecetaInput>) => Promise<Receta>;
  deleteReceta: (id: string) => Promise<void>;

  createActa: (input: ActaInput) => Promise<Acta>;
  updateActa: (id: string, input: Partial<ActaInput>) => Promise<Acta>;
  deleteActa: (id: string) => Promise<void>;

  updateMiembroPerfil: (
    miembroId: string,
    patch: Pick<Miembro, 'nombre' | 'cargo' | 'biografia'>,
  ) => Promise<void>;

  createConvocatoria: (input: ConvocatoriaInput) => Promise<Convocatoria>;
  updateConvocatoria: (
    id: string,
    input: Partial<ConvocatoriaInput>,
  ) => Promise<Convocatoria>;
  deleteConvocatoria: (id: string) => Promise<void>;

  refreshZonaSocios: () => Promise<void>;
  createBarPendiente: (input: BarPendienteInput) => Promise<BarPendiente>;
  toggleBarPendienteProbado: (id: string, probado: boolean) => Promise<void>;
  deleteBarPendiente: (id: string) => Promise<void>;

  createMensajeSocio: (contenido: string) => Promise<MensajeSocio>;
  deleteMensajeSocio: (id: string) => Promise<void>;

  uploadImage: (file: File, folder: 'resenas' | 'recetas') => Promise<string>;
  uploadPdf: (file: File) => Promise<{ url: string; fileName: string }>;

  refreshMensajes: () => Promise<void>;
  markMensajeLeido: (id: string, leido: boolean) => Promise<void>;
  deleteMensajeContacto: (id: string) => Promise<void>;

  notify: (text: string, tone?: 'info' | 'error') => void;
  toast: ToastMessage | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  ambito,
  children,
}: {
  ambito: Ambito;
  children: ReactNode;
}) {
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [contenidoAmbito, setContenidoAmbito] = useState<ContenidoAmbito | null>(null);
  const [rawResenas, setRawResenas] = useState<Resena[]>([]);
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [actas, setActas] = useState<Acta[]>([]);
  const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
  const [mensajesContacto, setMensajesContacto] = useState<MensajeContacto[]>([]);
  const [baresPendientes, setBaresPendientes] = useState<BarPendiente[]>([]);
  const [mensajesSocios, setMensajesSocios] = useState<MensajeSocio[]>([]);
  const [currentMember, setCurrentMember] = useState<Miembro | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshMensajes = useCallback(async () => {
    try {
      const [msgs, pendientes] = await Promise.all([
        dataRepository.getMensajesContacto(),
        dataRepository.getBaresPendientes(),
      ]);
      setMensajesContacto(msgs);
      setBaresPendientes(pendientes);
    } catch {
      setMensajesContacto([]);
    }
  }, []);

  const refreshZonaSocios = useCallback(async () => {
    try {
      const [pendientes, internos, convs] = await Promise.all([
        dataRepository.getBaresPendientes(),
        dataRepository.getMensajesSocios(),
        dataRepository.getConvocatorias(),
      ]);
      setBaresPendientes(pendientes);
      setMensajesSocios(internos);
      setConvocatorias(convs);
    } catch {
      setBaresPendientes([]);
      setMensajesSocios([]);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [m, c, res, rec, act, convs, session] = await Promise.all([
        dataRepository.getMiembros(),
        dataRepository.getContenidoAmbito(ambito),
        dataRepository.getResenas(ambito),
        dataRepository.getRecetas(ambito),
        dataRepository.getActas(),
        dataRepository.getConvocatorias(),
        dataRepository.getCurrentSession(),
      ]);
      setMiembros(m);
      setContenidoAmbito(c);
      setRawResenas(res);
      setRecetas(rec);
      setActas(act);
      setConvocatorias(convs);
      setCurrentMember(session);

      if (session) {
        const [msgs, pendientes, internos] = await Promise.all([
          dataRepository.getMensajesContacto(),
          dataRepository.getBaresPendientes(),
          dataRepository.getMensajesSocios(),
        ]);
        setMensajesContacto(msgs);
        setBaresPendientes(pendientes);
        setMensajesSocios(internos);
      } else {
        setMensajesContacto([]);
        setBaresPendientes([]);
        setMensajesSocios([]);
      }
    } catch (err) {
      console.error('Error cargando datos:', err);
      notify('No se pudieron cargar los datos.', 'error');
    } finally {
      setLoading(false);
    }
  }, [ambito, notify]);

  useEffect(() => {
    document.documentElement.setAttribute('data-ambito', ambito);
    void refreshData();
  }, [ambito, refreshData]);

  const resenas = useMemo(() => construirRanking(rawResenas), [rawResenas]);
  const favoritos = useMemo(
    () => resenas.filter((r) => r.esFavorito),
    [resenas],
  );
  const unreadMensajesCount = useMemo(
    () => mensajesContacto.filter((m) => !m.leido).length,
    [mensajesContacto],
  );
  const pendingBaresCount = useMemo(
    () => baresPendientes.filter((b) => !b.probado).length,
    [baresPendientes],
  );

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await dataRepository.login(identifier, password);
      if (res.ok && res.miembro) {
        setCurrentMember(res.miembro);
        await Promise.all([refreshMensajes(), refreshZonaSocios()]);
        notify(`Sesión iniciada como ${res.miembro.nombre}.`);
      }
      return { ok: res.ok, error: res.error };
    },
    [notify, refreshMensajes, refreshZonaSocios],
  );

  const logout = useCallback(async () => {
    await dataRepository.logout();
    setCurrentMember(null);
    setMensajesContacto([]);
    setBaresPendientes([]);
    setMensajesSocios([]);
    const publicConvs = await dataRepository.getConvocatorias();
    setConvocatorias(publicConvs);
    notify('Sesión cerrada.');
  }, [notify]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!currentMember) {
        return { ok: false, error: 'No hay ninguna sesión iniciada.' };
      }
      const res = await dataRepository.changePassword(
        currentMember.id,
        currentPassword,
        newPassword,
      );
      if (res.ok) {
        notify('Contraseña actualizada correctamente.');
      }
      return res;
    },
    [currentMember, notify],
  );

  const createResena = useCallback(
    async (input: ResenaInput) => {
      const created = await dataRepository.createResena(input);
      await refreshData();
      notify(`Reseña «${created.nombreRestaurante}» guardada.`);
      return created;
    },
    [notify, refreshData],
  );

  const updateResena = useCallback(
    async (id: string, input: Partial<ResenaInput>) => {
      const updated = await dataRepository.updateResena(id, input);
      await refreshData();
      notify(`Reseña «${updated.nombreRestaurante}» actualizada.`);
      return updated;
    },
    [notify, refreshData],
  );

  const deleteResena = useCallback(
    async (id: string) => {
      await dataRepository.deleteResena(id);
      await refreshData();
      notify('Reseña eliminada.');
    },
    [notify, refreshData],
  );

  const createReceta = useCallback(
    async (input: RecetaInput) => {
      const created = await dataRepository.createReceta(input);
      await refreshData();
      notify(`Receta «${created.titulo}» guardada.`);
      return created;
    },
    [notify, refreshData],
  );

  const updateReceta = useCallback(
    async (id: string, input: Partial<RecetaInput>) => {
      const updated = await dataRepository.updateReceta(id, input);
      await refreshData();
      notify(`Receta «${updated.titulo}» actualizada.`);
      return updated;
    },
    [notify, refreshData],
  );

  const deleteReceta = useCallback(
    async (id: string) => {
      await dataRepository.deleteReceta(id);
      await refreshData();
      notify('Receta eliminada.');
    },
    [notify, refreshData],
  );

  const createActa = useCallback(
    async (input: ActaInput) => {
      const created = await dataRepository.createActa(input);
      await refreshData();
      notify(`Acta «${created.numeroActa}» registrada.`);
      return created;
    },
    [notify, refreshData],
  );

  const updateActa = useCallback(
    async (id: string, input: Partial<ActaInput>) => {
      const updated = await dataRepository.updateActa(id, input);
      await refreshData();
      notify(`Acta «${updated.numeroActa}» actualizada.`);
      return updated;
    },
    [notify, refreshData],
  );

  const deleteActa = useCallback(
    async (id: string) => {
      await dataRepository.deleteActa(id);
      await refreshData();
      notify('Acta eliminada.');
    },
    [notify, refreshData],
  );

  const updateMiembroPerfil = useCallback(
    async (
      miembroId: string,
      patch: Pick<Miembro, 'nombre' | 'cargo' | 'biografia'>,
    ) => {
      await dataRepository.updateMiembroPerfil(miembroId, patch);
      await refreshData();
      notify('Perfil y alias actualizados.');
    },
    [notify, refreshData],
  );

  const createConvocatoria = useCallback(
    async (input: ConvocatoriaInput) => {
      const created = await dataRepository.createConvocatoria(input);
      const convs = await dataRepository.getConvocatorias();
      setConvocatorias(convs);
      notify(`Convocatoria en «${created.nombreBar}» publicada.`);
      return created;
    },
    [notify],
  );

  const updateConvocatoria = useCallback(
    async (id: string, input: Partial<ConvocatoriaInput>) => {
      const updated = await dataRepository.updateConvocatoria(id, input);
      const convs = await dataRepository.getConvocatorias();
      setConvocatorias(convs);
      notify('Convocatoria actualizada.');
      return updated;
    },
    [notify],
  );

  const deleteConvocatoria = useCallback(
    async (id: string) => {
      await dataRepository.deleteConvocatoria(id);
      const convs = await dataRepository.getConvocatorias();
      setConvocatorias(convs);
      notify('Convocatoria eliminada.');
    },
    [notify],
  );

  const createBarPendiente = useCallback(
    async (input: BarPendienteInput) => {
      const created = await dataRepository.createBarPendiente(input);
      const list = await dataRepository.getBaresPendientes();
      setBaresPendientes(list);
      notify(`«${created.nombreLocal}» añadido a bares pendientes.`);
      return created;
    },
    [notify],
  );

  const toggleBarPendienteProbado = useCallback(
    async (id: string, probado: boolean) => {
      await dataRepository.toggleBarPendienteProbado(id, probado);
      const list = await dataRepository.getBaresPendientes();
      setBaresPendientes(list);
      notify(probado ? 'Marcado como probado.' : 'Devuelto a pendientes.');
    },
    [notify],
  );

  const deleteBarPendiente = useCallback(
    async (id: string) => {
      await dataRepository.deleteBarPendiente(id);
      const list = await dataRepository.getBaresPendientes();
      setBaresPendientes(list);
      notify('Local eliminado de la lista de pendientes.');
    },
    [notify],
  );

  const createMensajeSocio = useCallback(
    async (contenido: string) => {
      if (!currentMember) {
        throw new Error('Debes iniciar sesión como socio.');
      }
      const created = await dataRepository.createMensajeSocio(
        currentMember.id,
        contenido,
      );
      const list = await dataRepository.getMensajesSocios();
      setMensajesSocios(list);
      notify('Mensaje publicado en el tablón interno.');
      return created;
    },
    [currentMember, notify],
  );

  const deleteMensajeSocio = useCallback(
    async (id: string) => {
      await dataRepository.deleteMensajeSocio(id);
      const list = await dataRepository.getMensajesSocios();
      setMensajesSocios(list);
      notify('Mensaje interno eliminado.');
    },
    [notify],
  );

  const uploadImage = useCallback(
    (file: File, folder: 'resenas' | 'recetas') =>
      dataRepository.uploadImage(file, folder),
    [],
  );

  const uploadPdf = useCallback(
    (file: File) => dataRepository.uploadPdf(file),
    [],
  );

  const markMensajeLeido = useCallback(
    async (id: string, leido: boolean) => {
      await dataRepository.markMensajeLeido(id, leido);
      await refreshMensajes();
    },
    [refreshMensajes],
  );

  const deleteMensajeContacto = useCallback(
    async (id: string) => {
      await dataRepository.deleteMensajeContacto(id);
      await refreshMensajes();
      notify('Mensaje eliminado.');
    },
    [notify, refreshMensajes],
  );

  const value: AppContextValue = {
    repositoryMode: dataRepository.mode,
    ambito,
    miembros,
    contenidoAmbito,
    resenas,
    favoritos,
    recetas,
    actas,
    convocatorias,
    mensajesContacto,
    unreadMensajesCount,
    baresPendientes,
    pendingBaresCount,
    mensajesSocios,
    loading,
    currentMember,
    loginModalOpen,
    setLoginModalOpen,
    login,
    logout,
    changePassword,
    createResena,
    updateResena,
    deleteResena,
    createReceta,
    updateReceta,
    deleteReceta,
    createActa,
    updateActa,
    deleteActa,
    updateMiembroPerfil,
    createConvocatoria,
    updateConvocatoria,
    deleteConvocatoria,
    refreshZonaSocios,
    createBarPendiente,
    toggleBarPendienteProbado,
    deleteBarPendiente,
    createMensajeSocio,
    deleteMensajeSocio,
    uploadImage,
    uploadPdf,
    refreshMensajes,
    markMensajeLeido,
    deleteMensajeContacto,
    notify,
    toast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
