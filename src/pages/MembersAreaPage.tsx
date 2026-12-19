import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  KeyRound,
  Lock,
  MapPin,
  MessageSquareText,
  PenSquare,
  Plus,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import {
  ReviewFormModal,
  type ReviewPrefill,
} from '../components/ReviewFormModal';
import { useApp } from '../context/AppContext';
import type { Ambito, BarPendiente } from '../types/domain';
import { formatearFechaEs, formatearFechaHoraEs } from '../utils/scoring';

export function MembersAreaPage() {
  const {
    ambito,
    miembros,
    currentMember,
    baresPendientes,
    mensajesSocios,
    setLoginModalOpen,
    refreshZonaSocios,
    createBarPendiente,
    toggleBarPendienteProbado,
    deleteBarPendiente,
    createMensajeSocio,
    deleteMensajeSocio,
    notify,
  } = useApp();
  const navigate = useNavigate();

  // Estado lista de bares pendientes
  const [filtroAmbito, setFiltroAmbito] = useState<'todos' | Ambito>('todos');
  const [mostrarProbados, setMostrarProbados] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaUbicacion, setNuevaUbicacion] = useState('');
  const [nuevoAmbito, setNuevoAmbito] = useState<Ambito>(ambito);
  const [nuevasNotas, setNuevasNotas] = useState('');
  const [addingBar, setAddingBar] = useState(false);

  // Pre-relleno de reseña desde un bar pendiente
  const [reviewFromBar, setReviewFromBar] = useState<BarPendiente | null>(null);

  // Estado tablón de mensajes entre socios
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const baresFiltrados = useMemo(() => {
    return baresPendientes.filter((b) => {
      if (!mostrarProbados && b.probado) return false;
      if (filtroAmbito !== 'todos' && b.ambito !== filtroAmbito) return false;
      return true;
    });
  }, [baresPendientes, filtroAmbito, mostrarProbados]);

  const totalPendientesSinProbar = useMemo(
    () => baresPendientes.filter((b) => !b.probado).length,
    [baresPendientes],
  );

  if (!currentMember) {
    return (
      <div className="classic-card rounded-sm p-8 text-center">
        <Lock
          className="mx-auto h-10 w-10"
          style={{ color: 'var(--acdc-primary)' }}
        />
        <h1 className="font-display mt-3 text-2xl font-bold">
          Zona reservada a socios
        </h1>
        <p
          className="font-serif-body mx-auto mt-2 max-w-md text-sm"
          style={{ color: 'var(--acdc-ink-muted)' }}
        >
          Esta sección contiene la lista interna de bares pendientes de probar y
          el tablón privado de mensajes entre socios de la ACDC.
        </p>
        <button
          type="button"
          onClick={() => setLoginModalOpen(true)}
          className="font-ui mt-5 inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--acdc-primary)',
            color: 'var(--acdc-primary-ink)',
          }}
        >
          <KeyRound className="h-4 w-4" />
          Iniciar sesión como socio
        </button>
      </div>
    );
  }

  const getMemberAlias = (id: string) =>
    miembros.find((m) => m.id === id)?.nombre ?? 'Socio ACDC';

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshZonaSocios();
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddBar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre.trim()) return;
    setAddingBar(true);
    try {
      await createBarPendiente({
        ambito: nuevoAmbito,
        nombreLocal: nuevoNombre.trim(),
        ubicacionLocal: nuevaUbicacion.trim(),
        notas: nuevasNotas.trim(),
        sugeridoPor: currentMember.nombre,
        origen: 'socio',
        creadoPor: currentMember.id,
      });
      setNuevoNombre('');
      setNuevaUbicacion('');
      setNuevasNotas('');
      setAddOpen(false);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo añadir el bar.',
        'error',
      );
    } finally {
      setAddingBar(false);
    }
  };

  const handleDeleteBar = async (bar: BarPendiente) => {
    const confirmed = window.confirm(
      `¿Eliminar «${bar.nombreLocal}» de la lista de pendientes?`,
    );
    if (!confirmed) return;
    await deleteBarPendiente(bar.id);
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const clean = nuevoMensaje.trim();
    if (!clean) return;
    setSendingMsg(true);
    try {
      await createMensajeSocio(clean);
      setNuevoMensaje('');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo publicar el mensaje.',
        'error',
      );
    } finally {
      setSendingMsg(false);
    }
  };

  const prefillForModal: ReviewPrefill | null = reviewFromBar
    ? {
        ambito: reviewFromBar.ambito,
        nombreRestaurante: reviewFromBar.nombreLocal,
        barrioZona: reviewFromBar.ubicacionLocal,
        direccion: reviewFromBar.ubicacionLocal
          ? `${reviewFromBar.ubicacionLocal} · Sevilla`
          : '',
        resumen: reviewFromBar.notas,
      }
    : null;

  return (
    <div className="space-y-8">
      <header className="classic-double-rule flex flex-wrap items-end justify-between gap-4 py-4">
        <div>
          <span
            className="font-ui inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em]"
            style={{ color: 'var(--acdc-primary)' }}
          >
            <Lock className="h-3.5 w-3.5" />
            Área privada · Solo socios
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold">
            Zona Socios
          </h1>
          <p
            className="font-editorial mt-1 text-base italic"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            Bares pendientes de probar y tablón interno de mensajes entre socios.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
          style={{
            backgroundColor: 'var(--acdc-surface)',
            borderColor: 'var(--acdc-border-strong)',
          }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </header>

      {/* 1. Lista interna de bares pendientes de probar */}
      <section className="classic-card rounded-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--acdc-border)' }}>
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList
                className="h-5 w-5"
                style={{ color: 'var(--acdc-primary)' }}
              />
              <h2 className="font-display text-2xl font-bold">
                Bares pendientes de probar ({totalPendientesSinProbar})
              </h2>
            </div>
            <p
              className="font-ui mt-1 text-xs"
              style={{ color: 'var(--acdc-ink-soft)' }}
            >
              Ordenados cronológicamente por fecha de sugerencia. Se alimenta
              automáticamente con cada sugerencia recibida en Contacto y con los
              locales que añadáis manualmente.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNuevoAmbito(ambito);
              setAddOpen((v) => !v);
            }}
            className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--acdc-primary)',
              color: 'var(--acdc-primary-ink)',
            }}
          >
            <Plus className="h-4 w-4" />
            Añadir bar manualmente
          </button>
        </div>

        {addOpen && (
          <form
            onSubmit={handleAddBar}
            className="mt-4 space-y-3 rounded-sm border p-4"
            style={{
              backgroundColor: 'var(--acdc-surface-alt)',
              borderColor: 'var(--acdc-border-strong)',
            }}
          >
            <h3 className="font-display text-base font-bold">
              Nuevo bar pendiente
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Nombre del local *
                </label>
                <input
                  type="text"
                  required
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  placeholder="Bar, abacería, freiduría…"
                  className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>
              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Barrio / Dirección
                </label>
                <input
                  type="text"
                  value={nuevaUbicacion}
                  onChange={(e) => setNuevaUbicacion(e.target.value)}
                  placeholder="Ej. Triana, Calle Feria…"
                  className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>
              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Tipo de chicharrón
                </label>
                <select
                  value={nuevoAmbito}
                  onChange={(e) => setNuevoAmbito(e.target.value as Ambito)}
                  className="font-ui w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                >
                  <option value="sev">Chicharrón frito</option>
                  <option value="cad">Chicharrón de Cádiz</option>
                </select>
              </div>
            </div>
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Notas / Motivo (opcional)
              </label>
              <input
                type="text"
                value={nuevasNotas}
                onChange={(e) => setNuevasNotas(e.target.value)}
                placeholder="Quién lo recomendó, horarios, especialidad…"
                className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="font-ui cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
                style={{ borderColor: 'var(--acdc-border-strong)' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={addingBar}
                className="font-ui cursor-pointer rounded-sm px-4 py-1.5 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--acdc-primary)',
                  color: 'var(--acdc-primary-ink)',
                }}
              >
                {addingBar ? 'Guardando…' : 'Añadir a la lista'}
              </button>
            </div>
          </form>
        )}

        {/* Filtros de pendientes */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['todos', 'sev', 'cad'] as const).map((op) => {
              const active = filtroAmbito === op;
              const label =
                op === 'todos' ? 'Todos' : op === 'sev' ? 'Frito' : 'De Cádiz';
              return (
                <button
                  key={op}
                  type="button"
                  onClick={() => setFiltroAmbito(op)}
                  className="font-ui cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: active
                      ? 'var(--acdc-primary)'
                      : 'var(--acdc-surface-alt)',
                    borderColor: active
                      ? 'var(--acdc-primary)'
                      : 'var(--acdc-border-strong)',
                    color: active ? 'var(--acdc-primary-ink)' : 'var(--acdc-ink)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <label className="font-ui flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={mostrarProbados}
              onChange={(e) => setMostrarProbados(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--acdc-primary)]"
            />
            Mostrar también los ya probados
          </label>
        </div>

        {baresFiltrados.length === 0 ? (
          <p
            className="font-serif-body mt-5 rounded-sm border border-dashed p-6 text-center text-sm italic"
            style={{
              borderColor: 'var(--acdc-border-strong)',
              color: 'var(--acdc-ink-muted)',
            }}
          >
            No hay bares pendientes en esta vista.
          </p>
        ) : (
          <ol className="mt-4 space-y-3">
            {baresFiltrados.map((bar, idx) => (
              <li
                key={bar.id}
                className={`rounded-sm border p-4 ${bar.probado ? 'opacity-65' : ''}`}
                style={{
                  backgroundColor: 'var(--acdc-surface-alt)',
                  borderColor: 'var(--acdc-border)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className="font-ui rounded-sm border px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          borderColor: 'var(--acdc-border-strong)',
                          color: 'var(--acdc-ink-soft)',
                        }}
                      >
                        #{idx + 1}
                      </span>
                      <span
                        className="font-ui rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: 'var(--acdc-badge-bg)',
                          color: 'var(--acdc-badge-ink)',
                        }}
                      >
                        {bar.ambito === 'sev' ? 'Frito' : 'De Cádiz'}
                      </span>
                      <span
                        className="font-ui rounded-sm border px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          borderColor: 'var(--acdc-border-strong)',
                          color: 'var(--acdc-ink-soft)',
                        }}
                      >
                        {bar.origen === 'publico'
                          ? 'Sugerencia web'
                          : 'Añadido por socio'}
                      </span>
                      {bar.probado && (
                        <span
                          className="font-ui rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase"
                          style={{
                            backgroundColor: '#e9f6ee',
                            color: '#1d6b3b',
                          }}
                        >
                          Probado
                        </span>
                      )}
                    </div>

                    <h3
                      className={`font-display text-lg font-bold ${
                        bar.probado ? 'line-through' : ''
                      }`}
                    >
                      {bar.nombreLocal}
                    </h3>

                    <p
                      className="font-ui mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                      style={{ color: 'var(--acdc-ink-soft)' }}
                    >
                      {bar.ubicacionLocal && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {bar.ubicacionLocal}
                        </span>
                      )}
                      <span>
                        Sugerido por <strong>{bar.sugeridoPor || 'Anónimo'}</strong> el{' '}
                        {formatearFechaEs(bar.createdAt)}
                      </span>
                    </p>

                    {bar.notas && (
                      <p
                        className="font-serif-body mt-2 text-sm leading-relaxed"
                        style={{ color: 'var(--acdc-ink-muted)' }}
                      >
                        {bar.notas}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {!bar.probado && (
                      <button
                        type="button"
                        onClick={() => setReviewFromBar(bar)}
                        className="font-ui inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--acdc-primary)',
                          color: 'var(--acdc-primary-ink)',
                        }}
                      >
                        <PenSquare className="h-3.5 w-3.5" />
                        Crear reseña
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        toggleBarPendienteProbado(bar.id, !bar.probado)
                      }
                      className="font-ui inline-flex cursor-pointer items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--acdc-surface)',
                        borderColor: 'var(--acdc-border-strong)',
                      }}
                    >
                      {bar.probado ? (
                        <>
                          <Circle className="h-3.5 w-3.5" />
                          Reabrir
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Marcar probado
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBar(bar)}
                      aria-label="Eliminar de pendientes"
                      className="cursor-pointer rounded-sm border p-1.5"
                      style={{
                        borderColor: '#d97b73',
                        color: '#8f1d18',
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* 2. Tablón privado de mensajes entre socios */}
      <section className="classic-card rounded-sm p-5 sm:p-6">
        <div className="border-b pb-4" style={{ borderColor: 'var(--acdc-border)' }}>
          <div className="flex items-center gap-2">
            <MessageSquareText
              className="h-5 w-5"
              style={{ color: 'var(--acdc-primary)' }}
            />
            <h2 className="font-display text-2xl font-bold">
              Mensajes entre socios ({mensajesSocios.length})
            </h2>
          </div>
          <p
            className="font-ui mt-1 text-xs"
            style={{ color: 'var(--acdc-ink-soft)' }}
          >
            Espacio privado para dejar notas, proponer fechas o comentar catas
            entre socios. Totalmente invisible para visitantes externos.
          </p>
        </div>

        <form onSubmit={handleSendMessage} className="mt-4 space-y-2.5">
          <textarea
            rows={3}
            required
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            placeholder={`Escribe un mensaje interno como ${currentMember.nombre}…`}
            className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
            style={{
              backgroundColor: 'var(--acdc-bg)',
              borderColor: 'var(--acdc-border-strong)',
            }}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sendingMsg || !nuevoMensaje.trim()}
              className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              <Send className="h-3.5 w-3.5" />
              {sendingMsg ? 'Publicando…' : 'Publicar mensaje'}
            </button>
          </div>
        </form>

        {mensajesSocios.length === 0 ? (
          <p
            className="font-serif-body mt-5 rounded-sm border border-dashed p-6 text-center text-sm italic"
            style={{
              borderColor: 'var(--acdc-border-strong)',
              color: 'var(--acdc-ink-muted)',
            }}
          >
            Todavía no hay mensajes en el tablón interno. Escribe el primero
            arriba.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {mensajesSocios.map((msg) => {
              const alias = getMemberAlias(msg.autorId);
              const isOwn = msg.autorId === currentMember.id;
              const canDelete = isOwn || currentMember.rol === 'admin';
              return (
                <article
                  key={msg.id}
                  className="rounded-sm border p-4"
                  style={{
                    backgroundColor: isOwn
                      ? 'var(--acdc-primary-soft)'
                      : 'var(--acdc-surface-alt)',
                    borderColor: isOwn
                      ? 'var(--acdc-primary)'
                      : 'var(--acdc-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--acdc-surface)',
                          borderColor: 'var(--acdc-accent)',
                          color: 'var(--acdc-primary)',
                        }}
                      >
                        {alias.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-display block text-sm font-bold leading-tight">
                          {alias}
                        </span>
                        <span
                          className="font-ui text-[11px]"
                          style={{ color: 'var(--acdc-ink-soft)' }}
                        >
                          {formatearFechaHoraEs(msg.createdAt)}
                        </span>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteMensajeSocio(msg.id)}
                        aria-label="Eliminar mensaje"
                        className="cursor-pointer rounded p-1 opacity-65 hover:opacity-100"
                        style={{ color: '#8f1d18' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <p
                    className="font-serif-body mt-2.5 whitespace-pre-line text-sm leading-relaxed"
                    style={{ color: 'var(--acdc-ink)' }}
                  >
                    {msg.contenido}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {reviewFromBar && (
        <ReviewFormModal
          open={Boolean(reviewFromBar)}
          prefill={prefillForModal}
          onClose={() => setReviewFromBar(null)}
          onSaved={async (saved) => {
            const barId = reviewFromBar.id;
            setReviewFromBar(null);
            await toggleBarPendienteProbado(barId, true);
            navigate(`/${saved.ambito}/resenas/${saved.slug}`);
          }}
        />
      )}
    </div>
  );
}
