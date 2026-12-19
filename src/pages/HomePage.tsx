import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Edit3,
  FileText,
  Globe,
  Lock,
  MapPin,
  MapPinPlus,
  Megaphone,
  Plus,
  Star,
  Trash2,
  UserPlus,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { RaeDictionaryCard } from '../components/RaeDictionaryCard';
import { useApp } from '../context/AppContext';
import type { Ambito, Convocatoria, Miembro } from '../types/domain';
import {
  emblemaAmbito,
  etiquetaAmbitoChicharron,
  formatearFechaEs,
  formatearNota,
} from '../utils/scoring';

export function HomePage() {
  const {
    ambito,
    contenidoAmbito,
    miembros,
    favoritos,
    resenas,
    recetas,
    actas,
    convocatorias,
    currentMember,
    updateMiembroPerfil,
    createConvocatoria,
    updateConvocatoria,
    deleteConvocatoria,
    notify,
  } = useApp();

  // Edición de perfil/alias del socio
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [aliasDraft, setAliasDraft] = useState('');
  const [cargoDraft, setCargoDraft] = useState('');
  const [bioDraft, setBioDraft] = useState('');

  // Formulario inline de convocatorias
  const today = new Date().toISOString().slice(0, 10);
  const [convFormOpen, setConvFormOpen] = useState(false);
  const [editingConv, setEditingConv] = useState<Convocatoria | null>(null);
  const [convTitulo, setConvTitulo] = useState('Próxima cata');
  const [convBar, setConvBar] = useState('');
  const [convUbicacion, setConvUbicacion] = useState('');
  const [convFecha, setConvFecha] = useState(today);
  const [convHora, setConvHora] = useState('');
  const [convAmbito, setConvAmbito] = useState<'sev' | 'cad' | ''>(ambito);
  const [convNotas, setConvNotas] = useState('');
  const [convPublica, setConvPublica] = useState(false);
  const [convSaving, setConvSaving] = useState(false);

  const startEditMember = (m: Miembro) => {
    setEditingMemberId(m.id);
    setAliasDraft(m.nombre);
    setCargoDraft(m.cargo);
    setBioDraft(m.biografia);
  };

  const saveEditMember = async (miembroId: string) => {
    const cleanAlias = aliasDraft.trim();
    if (!cleanAlias) {
      notify('El alias público no puede quedar vacío.', 'error');
      return;
    }
    await updateMiembroPerfil(miembroId, {
      nombre: cleanAlias,
      cargo: cargoDraft.trim() || 'Socio',
      biografia: bioDraft.trim(),
    });
    setEditingMemberId(null);
  };

  const openNewConvocatoria = () => {
    setEditingConv(null);
    setConvTitulo('Próxima cata');
    setConvBar('');
    setConvUbicacion('');
    setConvFecha(today);
    setConvHora('');
    setConvAmbito(ambito);
    setConvNotas('');
    setConvPublica(false);
    setConvFormOpen(true);
  };

  const openEditConvocatoria = (c: Convocatoria) => {
    setEditingConv(c);
    setConvTitulo(c.titulo);
    setConvBar(c.nombreBar);
    setConvUbicacion(c.ubicacion);
    setConvFecha(c.fechaCata);
    setConvHora(c.hora ?? '');
    setConvAmbito(c.ambito ?? '');
    setConvNotas(c.notas);
    setConvPublica(c.esPublica);
    setConvFormOpen(true);
  };

  const handleSaveConvocatoria = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentMember) return;
    setConvSaving(true);
    try {
      const payload = {
        titulo: convTitulo.trim() || 'Próxima cata',
        nombreBar: convBar.trim(),
        ubicacion: convUbicacion.trim(),
        fechaCata: convFecha,
        hora: convHora.trim() || undefined,
        ambito: (convAmbito || undefined) as Ambito | undefined,
        notas: convNotas.trim(),
        esPublica: convPublica,
        creadoPor: editingConv?.creadoPor ?? currentMember.id,
      };
      if (editingConv) {
        await updateConvocatoria(editingConv.id, payload);
      } else {
        await createConvocatoria(payload);
      }
      setConvFormOpen(false);
      setEditingConv(null);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo guardar la convocatoria.',
        'error',
      );
    } finally {
      setConvSaving(false);
    }
  };

  const handleDeleteConvocatoria = async (c: Convocatoria) => {
    const confirmed = window.confirm(
      `¿Eliminar la convocatoria «${c.titulo} — ${c.nombreBar}»?`,
    );
    if (!confirmed) return;
    await deleteConvocatoria(c.id);
  };

  const estiloChicharron = etiquetaAmbitoChicharron(ambito);
  const mostrarTarjetaConvocatorias =
    Boolean(currentMember) || convocatorias.length > 0;

  return (
    <div className="space-y-8">
      {/* 1. Definición de la RAE encabezando Inicio */}
      <RaeDictionaryCard />

      {/* 2. Presentación institucional con el emblema ACDC */}
      {contenidoAmbito && (
        <section className="classic-card overflow-hidden rounded-sm">
          <div
            className="grid items-center gap-6 p-6 sm:p-8 md:grid-cols-12"
            style={{
              backgroundColor: 'var(--acdc-header-bg)',
              color: 'var(--acdc-header-ink)',
            }}
          >
            <div className="md:col-span-5">
              <div
                className="overflow-hidden rounded-sm border-2 bg-black p-2 shadow-lg"
                style={{ borderColor: 'var(--acdc-accent)' }}
              >
                <img
                  src={emblemaAmbito(ambito, 'full')}
                  alt={`Emblema oficial de la ACDC — ${estiloChicharron}`}
                  className="mx-auto w-full max-w-[340px] object-contain"
                />
              </div>
            </div>

            <div className="space-y-3 md:col-span-7">
              <div
                className="font-ui inline-block rounded-sm border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{
                  borderColor: 'var(--acdc-accent)',
                  color: 'var(--acdc-accent)',
                }}
              >
                {contenidoAmbito.subtituloChicharron}
              </div>
              <h1 className="font-display text-2xl leading-tight font-bold sm:text-3xl">
                {contenidoAmbito.tituloPortada}
              </h1>
              <p
                className="font-serif-body text-sm leading-relaxed sm:text-[15px]"
                style={{ color: 'var(--acdc-header-muted)' }}
              >
                {contenidoAmbito.descripcionAsociacion}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/${ambito}/resenas`}
                  className="font-ui inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
                  style={{
                    backgroundColor: 'var(--acdc-primary)',
                    color: 'var(--acdc-primary-ink)',
                  }}
                >
                  Ver reseñas
                  <ChevronRight className="h-4 w-4" />
                </Link>
                <Link
                  to={`/${ambito}/contacto?tipo=sugerencia_local`}
                  className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-white/10"
                  style={{
                    borderColor: 'var(--acdc-accent)',
                    color: 'var(--acdc-header-ink)',
                  }}
                >
                  <MapPinPlus className="h-3.5 w-3.5" />
                  Sugerir un local
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <h2 className="font-display text-xl font-bold">
                Enfoque · {estiloChicharron}
              </h2>
              <p
                className="font-serif-body text-[15px] leading-relaxed"
                style={{ color: 'var(--acdc-ink-muted)' }}
              >
                {contenidoAmbito.enfoqueAmbito}
              </p>
            </div>

            <div
              className="rounded-sm border p-4 md:col-span-5"
              style={{
                backgroundColor: 'var(--acdc-surface-alt)',
                borderColor: 'var(--acdc-border)',
              }}
            >
              <h3
                className="font-ui mb-2.5 text-xs font-bold uppercase tracking-[0.15em]"
                style={{ color: 'var(--acdc-primary)' }}
              >
                Qué valoramos
              </h3>
              <ul className="space-y-2 text-sm">
                {contenidoAmbito.criteriosCata.map((criterio, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span
                      className="font-display font-bold"
                      style={{ color: 'var(--acdc-accent-deep)' }}
                    >
                      ·
                    </span>
                    <span style={{ color: 'var(--acdc-ink-muted)' }}>
                      {criterio}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 3. Tarjeta de Novedades / Convocatorias de próximas catas */}
      {mostrarTarjetaConvocatorias && (
        <section
          aria-label="Próximas catas y anuncios"
          className="classic-card rounded-sm border-l-4 p-5 sm:p-6"
          style={{ borderLeftColor: 'var(--acdc-accent)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span
                className="font-ui inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em]"
                style={{ color: 'var(--acdc-primary)' }}
              >
                <Megaphone className="h-3.5 w-3.5" />
                Novedades y convocatorias
              </span>
              <h2 className="font-display text-xl font-bold">
                Próximas catas y reuniones
              </h2>
            </div>

            {currentMember && !convFormOpen && (
              <button
                type="button"
                onClick={openNewConvocatoria}
                className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--acdc-primary)',
                  color: 'var(--acdc-primary-ink)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Nueva convocatoria
              </button>
            )}
          </div>

          {currentMember && convFormOpen && (
            <form
              onSubmit={handleSaveConvocatoria}
              className="mt-4 space-y-3 rounded-sm border p-4"
              style={{
                backgroundColor: 'var(--acdc-surface-alt)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">
                  {editingConv ? 'Editar convocatoria' : 'Añadir convocatoria'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setConvFormOpen(false);
                    setEditingConv(null);
                  }}
                  className="cursor-pointer rounded p-1 opacity-70 hover:opacity-100"
                  aria-label="Cerrar formulario"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Título *
                  </label>
                  <input
                    type="text"
                    required
                    value={convTitulo}
                    onChange={(e) => setConvTitulo(e.target.value)}
                    placeholder="Ej. Cata mensual, Reunión extraordinaria…"
                    className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--acdc-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                    }}
                  />
                </div>
                <div>
                  <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Bar / Lugar *
                  </label>
                  <input
                    type="text"
                    required
                    value={convBar}
                    onChange={(e) => setConvBar(e.target.value)}
                    placeholder="Nombre del bar o taberna"
                    className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--acdc-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    required
                    value={convFecha}
                    onChange={(e) => setConvFecha(e.target.value)}
                    className="font-ui w-full rounded-sm border px-2.5 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--acdc-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                    }}
                  />
                </div>
                <div>
                  <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Hora (opc.)
                  </label>
                  <input
                    type="text"
                    value={convHora}
                    onChange={(e) => setConvHora(e.target.value)}
                    placeholder="Ej. 13:30"
                    className="font-ui w-full rounded-sm border px-2.5 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--acdc-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                    }}
                  />
                </div>
                <div>
                  <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Chicharrón
                  </label>
                  <select
                    value={convAmbito}
                    onChange={(e) =>
                      setConvAmbito(e.target.value as 'sev' | 'cad' | '')
                    }
                    className="font-ui w-full rounded-sm border px-2.5 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--acdc-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                    }}
                  >
                    <option value="sev">Frito</option>
                    <option value="cad">De Cádiz</option>
                    <option value="">General / Reunión</option>
                  </select>
                </div>
                <div>
                  <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                    Barrio / Dirección
                  </label>
                  <input
                    type="text"
                    value={convUbicacion}
                    onChange={(e) => setConvUbicacion(e.target.value)}
                    placeholder="Ej. Triana"
                    className="font-serif-body w-full rounded-sm border px-2.5 py-1.5 text-sm"
                    style={{
                      backgroundColor: 'var(--acdc-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Notas (opcional)
                </label>
                <input
                  type="text"
                  value={convNotas}
                  onChange={(e) => setConvNotas(e.target.value)}
                  placeholder="Detalles del plan, punto de encuentro…"
                  className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="font-ui flex cursor-pointer items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={convPublica}
                    onChange={(e) => setConvPublica(e.target.checked)}
                    className="h-4 w-4 accent-[var(--acdc-primary)]"
                  />
                  {convPublica ? (
                    <span className="inline-flex items-center gap-1" style={{ color: '#1d6b3b' }}>
                      <Globe className="h-3.5 w-3.5" />
                      Visible para todo el público
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1" style={{ color: 'var(--acdc-ink-muted)' }}>
                      <Lock className="h-3.5 w-3.5" />
                      Privada (solo visible para socios)
                    </span>
                  )}
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConvFormOpen(false);
                      setEditingConv(null);
                    }}
                    className="font-ui cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ borderColor: 'var(--acdc-border-strong)' }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={convSaving}
                    className="font-ui cursor-pointer rounded-sm px-4 py-1.5 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--acdc-primary)',
                      color: 'var(--acdc-primary-ink)',
                    }}
                  >
                    {convSaving ? 'Guardando…' : editingConv ? 'Actualizar' : 'Publicar'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {convocatorias.length === 0 ? (
            <p
              className="font-serif-body mt-3 text-sm italic"
              style={{ color: 'var(--acdc-ink-muted)' }}
            >
              No hay convocatorias programadas todavía. Pulsa «Nueva convocatoria» para anunciar la próxima cata (pública o privada para socios).
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {convocatorias.map((c) => (
                <article
                  key={c.id}
                  className="rounded-sm border p-3.5"
                  style={{
                    backgroundColor: 'var(--acdc-surface-alt)',
                    borderColor: 'var(--acdc-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        {c.ambito && (
                          <span
                            className="font-ui rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                            style={{
                              backgroundColor: 'var(--acdc-badge-bg)',
                              color: 'var(--acdc-badge-ink)',
                            }}
                          >
                            {c.ambito === 'sev' ? 'Frito' : 'De Cádiz'}
                          </span>
                        )}
                        {currentMember && (
                          <span
                            className="font-ui inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                            style={{
                              borderColor: c.esPublica
                                ? '#2e7d4f'
                                : 'var(--acdc-border-strong)',
                              color: c.esPublica
                                ? '#1d6b3b'
                                : 'var(--acdc-ink-soft)',
                            }}
                          >
                            {c.esPublica ? (
                              <>
                                <Globe className="h-2.5 w-2.5" />
                                Pública
                              </>
                            ) : (
                              <>
                                <Lock className="h-2.5 w-2.5" />
                                Solo socios
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold leading-snug">
                        {c.nombreBar}
                      </h3>
                      <p
                        className="font-ui text-xs"
                        style={{ color: 'var(--acdc-ink-muted)' }}
                      >
                        {c.titulo}
                      </p>
                    </div>

                    {currentMember && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditConvocatoria(c)}
                          aria-label="Editar convocatoria"
                          className="cursor-pointer rounded p-1 opacity-70 hover:opacity-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConvocatoria(c)}
                          aria-label="Eliminar convocatoria"
                          className="cursor-pointer rounded p-1 opacity-70 hover:opacity-100"
                          style={{ color: '#8f1d18' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className="font-ui mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs"
                    style={{ color: 'var(--acdc-ink-soft)' }}
                  >
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--acdc-primary)' }}>
                      <Calendar className="h-3.5 w-3.5" />
                      {formatearFechaEs(c.fechaCata)}
                    </span>
                    {c.hora && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {c.hora}
                      </span>
                    )}
                    {c.ubicacion && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {c.ubicacion}
                      </span>
                    )}
                  </div>

                  {c.notas && (
                    <p
                      className="font-serif-body mt-2 text-xs leading-relaxed"
                      style={{ color: 'var(--acdc-ink-muted)' }}
                    >
                      {c.notas}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. Socios (mostrando alias público, editable por cada socio) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span
              className="font-ui inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{ color: 'var(--acdc-primary)' }}
            >
              <Users className="h-3.5 w-3.5" />
              Miembros de la Asociación
            </span>
            <h2 className="font-display text-2xl font-bold">
              Socios de la ACDC
            </h2>
          </div>

          <Link
            to={`/${ambito}/contacto?tipo=solicitud_socio`}
            className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
            style={{
              backgroundColor: 'var(--acdc-surface)',
              borderColor: 'var(--acdc-border-strong)',
              color: 'var(--acdc-primary)',
            }}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Solicitar ser socio
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {miembros.map((miembro) => {
            const canEdit =
              currentMember &&
              (currentMember.id === miembro.id || currentMember.rol === 'admin');
            const isEditing = editingMemberId === miembro.id;

            return (
              <article
                key={miembro.id}
                className="classic-card flex flex-col rounded-sm p-5"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div
                    className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-xl font-bold"
                    style={{
                      backgroundColor: 'var(--acdc-primary-soft)',
                      borderColor: 'var(--acdc-accent)',
                      color: 'var(--acdc-primary)',
                    }}
                  >
                    {miembro.nombre.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display truncate text-lg font-bold">
                      {miembro.nombre}
                    </h3>
                    {!isEditing && (
                      <p
                        className="font-ui text-xs font-medium"
                        style={{ color: 'var(--acdc-ink-soft)' }}
                      >
                        {miembro.cargo}
                      </p>
                    )}
                  </div>
                  {canEdit && !isEditing && (
                    <button
                      type="button"
                      onClick={() => startEditMember(miembro)}
                      title={`Editar alias y ficha de ${miembro.nombre}`}
                      className="cursor-pointer rounded p-1.5 opacity-65 hover:opacity-100"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2.5">
                    <div>
                      <label className="font-ui mb-0.5 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                        Alias público
                      </label>
                      <input
                        type="text"
                        value={aliasDraft}
                        onChange={(e) => setAliasDraft(e.target.value)}
                        placeholder="Pseudónimo visible en la web"
                        className="font-display w-full rounded-sm border px-2.5 py-1.5 text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--acdc-bg)',
                          borderColor: 'var(--acdc-border-strong)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="font-ui mb-0.5 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                        Cargo
                      </label>
                      <input
                        type="text"
                        value={cargoDraft}
                        onChange={(e) => setCargoDraft(e.target.value)}
                        className="font-ui w-full rounded-sm border px-2.5 py-1.5 text-xs"
                        style={{
                          backgroundColor: 'var(--acdc-bg)',
                          borderColor: 'var(--acdc-border-strong)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="font-ui mb-0.5 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                        Biografía
                      </label>
                      <textarea
                        rows={3}
                        value={bioDraft}
                        onChange={(e) => setBioDraft(e.target.value)}
                        className="font-serif-body w-full rounded-sm border px-2.5 py-1.5 text-xs"
                        style={{
                          backgroundColor: 'var(--acdc-bg)',
                          borderColor: 'var(--acdc-border-strong)',
                        }}
                      />
                    </div>
                    <p
                      className="font-ui text-[10px]"
                      style={{ color: 'var(--acdc-ink-soft)' }}
                    >
                      Tu usuario de acceso y contraseña no cambian al modificar el alias.
                    </p>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingMemberId(null)}
                        className="font-ui inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-xs"
                        style={{ borderColor: 'var(--acdc-border-strong)' }}
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditMember(miembro.id)}
                        className="font-ui inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--acdc-primary)',
                          color: 'var(--acdc-primary-ink)',
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Guardar
                      </button>
                    </div>
                  </div>
                ) : (
                  <p
                    className="font-serif-body flex-1 text-sm leading-relaxed"
                    style={{ color: 'var(--acdc-ink-muted)' }}
                  >
                    {miembro.biografia}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Accesos rápidos */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          to={`/${ambito}/resenas`}
          className="classic-card group rounded-sm p-5 transition-transform hover:-translate-y-0.5"
        >
          <Star className="h-5 w-5" style={{ color: 'var(--acdc-accent)' }} />
          <h3 className="font-display mt-3 text-lg font-bold group-hover:underline">
            Reseñas y Favoritos
          </h3>
          <p
            className="font-ui mt-1 text-xs"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            {resenas.length} {resenas.length === 1 ? 'reseña' : 'reseñas'} ·{' '}
            {favoritos.length}{' '}
            {favoritos.length === 1 ? 'favorito' : 'favoritos'}
            {favoritos[0] ? ` (top: ${formatearNota(favoritos[0].notaMedia)})` : ''}
          </p>
        </Link>

        <Link
          to={`/${ambito}/recetas`}
          className="classic-card group rounded-sm p-5 transition-transform hover:-translate-y-0.5"
        >
          <UtensilsCrossed
            className="h-5 w-5"
            style={{ color: 'var(--acdc-primary)' }}
          />
          <h3 className="font-display mt-3 text-lg font-bold group-hover:underline">
            Recetario
          </h3>
          <p
            className="font-ui mt-1 text-xs"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            {recetas.length} {recetas.length === 1 ? 'receta' : 'recetas'} ·{' '}
            {estiloChicharron}
          </p>
        </Link>

        <Link
          to={`/${ambito}/actas`}
          className="classic-card group rounded-sm p-5 transition-transform hover:-translate-y-0.5"
        >
          <FileText
            className="h-5 w-5"
            style={{ color: 'var(--acdc-primary)' }}
          />
          <h3 className="font-display mt-3 text-lg font-bold group-hover:underline">
            Libro de Actas
          </h3>
          <p
            className="font-ui mt-1 text-xs"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            {actas.length} {actas.length === 1 ? 'acta archivada' : 'actas archivadas'}
          </p>
        </Link>
      </section>
    </div>
  );
}
