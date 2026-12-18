import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Edit3,
  FileText,
  MapPinPlus,
  Star,
  UserPlus,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { RaeDictionaryCard } from '../components/RaeDictionaryCard';
import { useApp } from '../context/AppContext';
import type { Miembro } from '../types/domain';
import { formatearNota } from '../utils/scoring';

export function HomePage() {
  const {
    ambito,
    contenidoAmbito,
    miembros,
    favoritos,
    resenas,
    recetas,
    actas,
    currentMember,
    updateMiembroPerfil,
  } = useApp();

  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [cargoDraft, setCargoDraft] = useState('');
  const [bioDraft, setBioDraft] = useState('');

  const startEditMember = (m: Miembro) => {
    setEditingMemberId(m.id);
    setCargoDraft(m.cargo);
    setBioDraft(m.biografia);
  };

  const saveEditMember = async (miembroId: string) => {
    await updateMiembroPerfil(miembroId, {
      cargo: cargoDraft.trim(),
      biografia: bioDraft.trim(),
    });
    setEditingMemberId(null);
  };

  const ciudad = ambito === 'sev' ? 'Sevilla' : 'Cádiz';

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
                  src="/images/emblema-acdc.jpg"
                  alt="Emblema oficial de la ACDC"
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
                La Asociación en {ciudad}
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

      {/* 3. Socios: Diego, Guille y Emilio */}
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
                    {miembro.nombre.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold">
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
                      title={`Editar ficha de ${miembro.nombre}`}
                      className="cursor-pointer rounded p-1.5 opacity-65 hover:opacity-100"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2.5">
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

      {/* 4. Accesos rápidos */}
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
            {recetas.length} {recetas.length === 1 ? 'receta' : 'recetas'} en{' '}
            {ciudad}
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
