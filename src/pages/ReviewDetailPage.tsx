import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Calendar,
  CalendarPlus,
  Edit3,
  ExternalLink,
  Flame,
  History,
  MapPin,
  Minus,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { ReviewFormModal } from '../components/ReviewFormModal';
import { useApp } from '../context/AppContext';
import {
  etiquetaAmbitoChicharron,
  formatearDiferenciaNota,
  formatearFechaEs,
  formatearNota,
} from '../utils/scoring';

export function ReviewDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { ambito, resenas, miembros, currentMember, deleteResena } = useApp();
  const [modalMode, setModalMode] = useState<'edit' | 'revisit' | null>(null);

  const resena = resenas.find((r) => r.slug === slug);
  const estiloChicharron = etiquetaAmbitoChicharron(ambito);
  const totalSocios = Math.max(miembros.length, 3);

  if (!resena) {
    return (
      <div className="classic-card rounded-sm p-8 text-center">
        <h1 className="font-display text-2xl font-bold">
          Reseña no encontrada
        </h1>
        <Link
          to={`/${ambito}/resenas`}
          className="font-ui mt-4 inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--acdc-primary)',
            color: 'var(--acdc-primary-ink)',
          }}
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a reseñas
        </Link>
      </div>
    );
  }

  const votos = resena.puntuaciones.length;
  const delta = resena.diferenciaNotaAnterior;
  const visitasAnterioresDesc = [...resena.historialVisitas].reverse();

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `¿Eliminar la reseña «${resena.nombreRestaurante}» y todo su historial de visitas?`,
    );
    if (!confirmed) return;
    await deleteResena(resena.id);
    navigate(`/${ambito}/resenas`);
  };

  const getMemberAlias = (miembroId: string) =>
    miembros.find((m) => m.id === miembroId)?.nombre ?? 'Socio ACDC';

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/${ambito}/resenas`}
          className="font-ui inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider hover:underline"
          style={{ color: 'var(--acdc-primary)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a reseñas
        </Link>

        {currentMember && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModalMode('revisit')}
              className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              Nueva visita ({resena.numeroVisitas + 1}.ª)
            </button>
            <button
              type="button"
              onClick={() => setModalMode('edit')}
              className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-surface)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            >
              <Edit3 className="h-3.5 w-3.5" />
              Editar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: '#fdecea',
                borderColor: '#d97b73',
                color: '#8f1d18',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </button>
          </div>
        )}
      </div>

      <div className="classic-card overflow-hidden rounded-sm">
        {resena.fotoPrincipalUrl && (
          <img
            src={resena.fotoPrincipalUrl}
            alt={resena.nombreRestaurante}
            className="max-h-[380px] w-full object-cover"
          />
        )}

        <div className="p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span
              className="font-ui inline-flex items-center gap-1 rounded-sm px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-badge-bg)',
                color: 'var(--acdc-badge-ink)',
              }}
            >
              <Award className="h-3.5 w-3.5" />
              {resena.posicionRanking}.º · {estiloChicharron}
            </span>
            <span
              className="font-ui inline-flex items-center gap-1 rounded-sm border px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--acdc-surface-alt)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            >
              <History className="h-3.5 w-3.5" style={{ color: 'var(--acdc-primary)' }} />
              {resena.numeroVisitas === 1
                ? '1 visita registrada'
                : `${resena.numeroVisitas} visitas registradas`}
            </span>
            {delta !== undefined && (
              <span
                className="font-ui inline-flex items-center gap-1 rounded-sm border px-2.5 py-0.5 text-xs font-bold"
                style={{
                  backgroundColor:
                    delta > 0
                      ? '#e9f6ee'
                      : delta < 0
                        ? '#fdecea'
                        : 'var(--acdc-surface-alt)',
                  borderColor:
                    delta > 0
                      ? '#2e7d4f'
                      : delta < 0
                        ? '#d97b73'
                        : 'var(--acdc-border-strong)',
                  color:
                    delta > 0
                      ? '#1d6b3b'
                      : delta < 0
                        ? '#8f1d18'
                        : 'var(--acdc-ink-muted)',
                }}
              >
                {delta > 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : delta < 0 ? (
                  <TrendingDown className="h-3.5 w-3.5" />
                ) : (
                  <Minus className="h-3.5 w-3.5" />
                )}
                {formatearDiferenciaNota(delta)} respecto a la visita anterior
              </span>
            )}
            {resena.esFavorito && (
              <span
                className="font-ui inline-flex items-center gap-1 rounded-sm px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--acdc-accent-soft)',
                  color: 'var(--acdc-accent-deep)',
                }}
              >
                <Star className="h-3.5 w-3.5 fill-current" />
                Nuestros Favoritos
              </span>
            )}
            {resena.esEjemplo && (
              <span
                className="font-ui rounded-sm border border-dashed px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  borderColor: 'var(--acdc-border-strong)',
                  color: 'var(--acdc-ink-soft)',
                }}
              >
                Ejemplo
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            {resena.nombreRestaurante}
          </h1>

          {/* Características marcables: Comer allí / Para llevar / Caseros / Traídos */}
          <div className="mt-3 flex flex-wrap gap-2">
            {resena.paraComerAlli && (
              <span
                className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--acdc-surface-alt)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              >
                <Store className="h-3.5 w-3.5" style={{ color: 'var(--acdc-primary)' }} />
                Para comer allí
              </span>
            )}
            {resena.paraLlevar && (
              <span
                className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--acdc-surface-alt)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              >
                <ShoppingBag
                  className="h-3.5 w-3.5"
                  style={{ color: 'var(--acdc-primary)' }}
                />
                Para llevar
              </span>
            )}
            {resena.elaboracion === 'caseros' && (
              <span
                className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--acdc-accent-soft)',
                  borderColor: 'var(--acdc-accent)',
                  color: 'var(--acdc-accent-deep)',
                }}
              >
                <Flame className="h-3.5 w-3.5" />
                Caseros (elaboración propia)
              </span>
            )}
            {resena.elaboracion === 'externos' && (
              <span
                className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--acdc-surface-alt)',
                  borderColor: 'var(--acdc-border-strong)',
                  color: 'var(--acdc-ink-muted)',
                }}
              >
                <Truck className="h-3.5 w-3.5" />
                Traídos de otro sitio
              </span>
            )}
          </div>

          <div
            className="font-ui mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b pb-5 text-sm"
            style={{
              borderColor: 'var(--acdc-border)',
              color: 'var(--acdc-ink-muted)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" style={{ color: 'var(--acdc-primary)' }} />
              {resena.direccion} ({resena.barrioZona})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" style={{ color: 'var(--acdc-primary)' }} />
              {resena.numeroVisitas > 1
                ? `Última visita: ${formatearFechaEs(resena.fechaVisita)}`
                : formatearFechaEs(resena.fechaVisita)}
            </span>
            {resena.precioOrientativo && (
              <span className="font-semibold">{resena.precioOrientativo}</span>
            )}
            {resena.enlaceMaps && (
              <a
                href={resena.enlaceMaps}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline"
                style={{ color: 'var(--acdc-primary)' }}
              >
                Ver mapa
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {/* Cuadro de puntuaciones de la visita actual (cuenta para el ranking) */}
          <section
            aria-label="Puntuaciones"
            className="my-6 rounded-sm border-2 p-5"
            style={{
              backgroundColor: 'var(--acdc-surface-alt)',
              borderColor: 'var(--acdc-border-strong)',
            }}
          >
            {resena.numeroVisitas > 1 && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="font-ui text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--acdc-primary)' }}
                >
                  Valoración vigente · Visita n.º {resena.numeroVisitas}
                </span>
                <span
                  className="font-ui text-[11px]"
                  style={{ color: 'var(--acdc-ink-soft)' }}
                >
                  Nota usada en el ranking
                </span>
              </div>
            )}

            <div className="grid items-center gap-5 md:grid-cols-12">
              <div
                className="rounded-sm border-2 p-4 text-center md:col-span-4"
                style={{
                  backgroundColor: 'var(--acdc-surface)',
                  borderColor: 'var(--acdc-primary)',
                }}
              >
                <span
                  className="font-ui block text-[11px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: 'var(--acdc-ink-soft)' }}
                >
                  Nota media
                </span>
                <div
                  className="font-display tabular-nums mt-1 text-5xl font-bold"
                  style={{ color: 'var(--acdc-primary)' }}
                >
                  {formatearNota(resena.notaMedia)}
                </div>
                <span
                  className="font-ui mt-1 block text-xs font-semibold"
                  style={{ color: 'var(--acdc-ink-muted)' }}
                >
                  / 10
                </span>
                <div
                  className="font-ui mt-2.5 inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--acdc-primary-soft)',
                    color: 'var(--acdc-primary)',
                  }}
                >
                  <Users className="h-3.5 w-3.5" />
                  Propuesta por {votos}/{totalSocios} socios
                </div>
              </div>

              <div className="space-y-2.5 md:col-span-8">
                {miembros.map((miembro) => {
                  const p = resena.puntuaciones.find(
                    (s) => s.miembroId === miembro.id,
                  );
                  const pct = p ? Math.min(100, Math.max(0, p.nota * 10)) : 0;
                  return (
                    <div
                      key={miembro.id}
                      className={`rounded-sm border p-3 ${p ? '' : 'opacity-60'}`}
                      style={{
                        backgroundColor: 'var(--acdc-surface)',
                        borderColor: 'var(--acdc-border)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-bold">
                          {miembro.nombre}
                        </span>
                        <span
                          className="font-ui tabular-nums text-base font-bold"
                          style={{
                            color: p
                              ? 'var(--acdc-primary)'
                              : 'var(--acdc-ink-soft)',
                          }}
                        >
                          {p ? `${formatearNota(p.nota)} / 10` : 'No participó'}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--acdc-bg-subtle)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'var(--acdc-primary)',
                          }}
                        />
                      </div>
                      {p?.comentarioBreve && (
                        <p
                          className="font-editorial mt-1.5 text-sm italic"
                          style={{ color: 'var(--acdc-ink-muted)' }}
                        >
                          «{p.comentarioBreve}»
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold">
              {resena.numeroVisitas > 1
                ? `Crónica de la visita n.º ${resena.numeroVisitas}`
                : 'Crónica'}
            </h2>
            <div className="space-y-3 text-base leading-relaxed">
              {resena.textoResena.split('\n\n').map((paragraph, i) => (
                <p key={i} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {resena.etiquetas.length > 0 && (
            <div
              className="mt-6 flex flex-wrap gap-2 border-t pt-4"
              style={{ borderColor: 'var(--acdc-border)' }}
            >
              {resena.etiquetas.map((tag) => (
                <span
                  key={tag}
                  className="font-ui rounded-sm border px-2.5 py-1 text-xs"
                  style={{
                    backgroundColor: 'var(--acdc-surface-alt)',
                    borderColor: 'var(--acdc-border)',
                    color: 'var(--acdc-ink-muted)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Historial de visitas anteriores */}
      {visitasAnterioresDesc.length > 0 && (
        <section className="classic-card rounded-sm p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--acdc-border)' }}>
            <div className="flex items-center gap-2">
              <History className="h-5 w-5" style={{ color: 'var(--acdc-primary)' }} />
              <h2 className="font-display text-2xl font-bold">
                Historial de visitas anteriores ({visitasAnterioresDesc.length})
              </h2>
            </div>
            <span
              className="font-ui text-xs"
              style={{ color: 'var(--acdc-ink-soft)' }}
            >
              Para el ranking siempre cuenta la valoración más reciente
            </span>
          </div>

          <div className="space-y-4">
            {visitasAnterioresDesc.map((visita) => (
              <div
                key={visita.id}
                className="rounded-sm border p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--acdc-surface-alt)',
                  borderColor: 'var(--acdc-border)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-ui rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: 'var(--acdc-badge-bg)',
                          color: 'var(--acdc-badge-ink)',
                        }}
                      >
                        Visita n.º {visita.numeroVisita}
                      </span>
                      <span
                        className="font-ui inline-flex items-center gap-1 text-xs"
                        style={{ color: 'var(--acdc-ink-soft)' }}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {formatearFechaEs(visita.fechaVisita)}
                      </span>
                      {visita.precioOrientativo && (
                        <span
                          className="font-ui text-xs"
                          style={{ color: 'var(--acdc-ink-soft)' }}
                        >
                          · {visita.precioOrientativo}
                        </span>
                      )}
                    </div>
                    <p
                      className="font-serif-body mt-2 text-sm font-medium"
                      style={{ color: 'var(--acdc-ink)' }}
                    >
                      {visita.resumen}
                    </p>
                  </div>

                  <div
                    className="font-ui tabular-nums shrink-0 rounded-sm border px-3 py-1.5 text-center"
                    style={{
                      backgroundColor: 'var(--acdc-surface)',
                      borderColor: 'var(--acdc-border-strong)',
                      color: 'var(--acdc-primary)',
                    }}
                  >
                    <span className="block text-lg leading-none font-bold">
                      {formatearNota(visita.notaMedia)} / 10
                    </span>
                    <span
                      className="mt-0.5 block text-[10px] font-semibold"
                      style={{ color: 'var(--acdc-ink-soft)' }}
                    >
                      {visita.participantesCount}/
                      {visita.totalSociosReferencia || totalSocios} socios
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {visita.puntuaciones.map((p) => (
                    <span
                      key={p.miembroId}
                      className="font-ui rounded-sm border px-2.5 py-1 text-xs"
                      style={{
                        backgroundColor: 'var(--acdc-surface)',
                        borderColor: 'var(--acdc-border)',
                      }}
                    >
                      <strong>{getMemberAlias(p.miembroId)}:</strong>{' '}
                      {formatearNota(p.nota)}
                      {p.comentarioBreve ? ` — «${p.comentarioBreve}»` : ''}
                    </span>
                  ))}
                </div>

                {visita.textoResena && (
                  <p
                    className="font-serif-body mt-3 whitespace-pre-line border-t pt-3 text-sm leading-relaxed"
                    style={{
                      borderColor: 'var(--acdc-border)',
                      color: 'var(--acdc-ink-muted)',
                    }}
                  >
                    {visita.textoResena}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {modalMode && (
        <ReviewFormModal
          open={Boolean(modalMode)}
          editing={resena}
          isRevisit={modalMode === 'revisit'}
          onClose={() => setModalMode(null)}
          onSaved={(saved) => {
            if (saved.slug !== slug) {
              navigate(`/${ambito}/resenas/${saved.slug}`, { replace: true });
            }
          }}
        />
      )}
    </article>
  );
}
