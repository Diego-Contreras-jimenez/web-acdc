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
  ContenidoAmbito,
  MensajeContacto,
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
  mensajesContacto: MensajeContacto[];
  unreadMensajesCount: number;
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
    patch: Pick<Miembro, 'cargo' | 'biografia'>,
  ) => Promise<void>;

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
  const [mensajesContacto, setMensajesContacto] = useState<MensajeContacto[]>([]);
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
      const msgs = await dataRepository.getMensajesContacto();
      setMensajesContacto(msgs);
    } catch {
      setMensajesContacto([]);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [m, c, res, rec, act, session] = await Promise.all([
        dataRepository.getMiembros(),
        dataRepository.getContenidoAmbito(ambito),
        dataRepository.getResenas(ambito),
        dataRepository.getRecetas(ambito),
        dataRepository.getActas(),
        dataRepository.getCurrentSession(),
      ]);
      setMiembros(m);
      setContenidoAmbito(c);
      setRawResenas(res);
      setRecetas(rec);
      setActas(act);
      setCurrentMember(session);

      if (session) {
        const msgs = await dataRepository.getMensajesContacto();
        setMensajesContacto(msgs);
      } else {
        setMensajesContacto([]);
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

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await dataRepository.login(identifier, password);
      if (res.ok && res.miembro) {
        setCurrentMember(res.miembro);
        await refreshMensajes();
        notify(`Sesión iniciada como ${res.miembro.nombre}.`);
      }
      return { ok: res.ok, error: res.error };
    },
    [notify, refreshMensajes],
  );

  const logout = useCallback(async () => {
    await dataRepository.logout();
    setCurrentMember(null);
    setMensajesContacto([]);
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
    async (miembroId: string, patch: Pick<Miembro, 'cargo' | 'biografia'>) => {
      await dataRepository.updateMiembroPerfil(miembroId, patch);
      await refreshData();
      notify('Perfil actualizado.');
    },
    [notify, refreshData],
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
    mensajesContacto,
    unreadMensajesCount,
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
