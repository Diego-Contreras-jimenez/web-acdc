import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Calendar,
  Edit3,
  ExternalLink,
  Flame,
  MapPin,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { ReviewFormModal } from '../components/ReviewFormModal';
import { useApp } from '../context/AppContext';
import { formatearFechaEs, formatearNota } from '../utils/scoring';

export function ReviewDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { ambito, resenas, miembros, currentMember, deleteResena } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const resena = resenas.find((r) => r.slug === slug);
  const ciudad = ambito === 'sev' ? 'Sevilla' : 'Cádiz';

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

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `¿Eliminar la reseña «${resena.nombreRestaurante}»?`,
    );
    if (!confirmed) return;
    await deleteResena(resena.id);
    navigate(`/${ambito}/resenas`);
  };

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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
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
              {resena.posicionRanking}.º · {ciudad}
            </span>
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
              {formatearFechaEs(resena.fechaVisita)}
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

          {/* Cuadro de puntuaciones */}
          <section
            aria-label="Puntuaciones"
            className="my-6 rounded-sm border-2 p-5"
            style={{
              backgroundColor: 'var(--acdc-surface-alt)',
              borderColor: 'var(--acdc-border-strong)',
            }}
          >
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
                      className="rounded-sm border p-3"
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
                          style={{ color: 'var(--acdc-primary)' }}
                        >
                          {p ? `${formatearNota(p.nota)} / 10` : '—'}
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
            <h2 className="font-display text-2xl font-bold">Crónica</h2>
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

      {editOpen && (
        <ReviewFormModal
          open={editOpen}
          editing={resena}
          onClose={() => setEditOpen(false)}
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
