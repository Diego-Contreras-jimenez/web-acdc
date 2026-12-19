import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Flame,
  History,
  MapPin,
  MapPinPlus,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Store,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { ReviewFormModal } from '../components/ReviewFormModal';
import { useApp } from '../context/AppContext';
import type { ResenaConRanking } from '../types/domain';
import {
  etiquetaAmbitoChicharron,
  formatearDiferenciaNota,
  formatearFechaEs,
  formatearNota,
} from '../utils/scoring';

function ReviewAttributes({ item }: { item: ResenaConRanking }) {
  const hasAny =
    item.paraComerAlli ||
    item.paraLlevar ||
    item.elaboracion === 'caseros' ||
    item.elaboracion === 'externos';
  if (!hasAny) return null;

  return (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {item.paraComerAlli && (
        <span
          className="font-ui inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--acdc-surface-alt)',
            borderColor: 'var(--acdc-border)',
            color: 'var(--acdc-ink)',
          }}
        >
          <Store className="h-3 w-3" style={{ color: 'var(--acdc-primary)' }} />
          Comer allí
        </span>
      )}
      {item.paraLlevar && (
        <span
          className="font-ui inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--acdc-surface-alt)',
            borderColor: 'var(--acdc-border)',
            color: 'var(--acdc-ink)',
          }}
        >
          <ShoppingBag className="h-3 w-3" style={{ color: 'var(--acdc-primary)' }} />
          Para llevar
        </span>
      )}
      {item.elaboracion === 'caseros' && (
        <span
          className="font-ui inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--acdc-accent-soft)',
            borderColor: 'var(--acdc-accent)',
            color: 'var(--acdc-accent-deep)',
          }}
        >
          <Flame className="h-3 w-3" />
          Caseros
        </span>
      )}
      {item.elaboracion === 'externos' && (
        <span
          className="font-ui inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-medium"
          style={{
            backgroundColor: 'var(--acdc-surface-alt)',
            borderColor: 'var(--acdc-border-strong)',
            color: 'var(--acdc-ink-muted)',
          }}
        >
          <Truck className="h-3 w-3" />
          Traídos de otro sitio
        </span>
      )}
    </div>
  );
}

function ReviewCard({
  item,
  highlighted = false,
}: {
  item: ResenaConRanking;
  highlighted?: boolean;
}) {
  const { ambito, miembros } = useApp();
  const totalSocios = Math.max(miembros.length, 3);
  const votos = item.puntuaciones.length;
  const delta = item.diferenciaNotaAnterior;

  return (
    <article
      className="classic-card flex flex-col overflow-hidden rounded-sm transition-shadow hover:shadow-md"
      style={
        highlighted
          ? {
              borderColor: 'var(--acdc-accent)',
              boxShadow: '0 4px 16px rgba(197, 133, 42, 0.14)',
            }
          : undefined
      }
    >
      {item.fotoPrincipalUrl && (
        <Link to={`/${ambito}/resenas/${item.slug}`} className="block overflow-hidden">
          <img
            src={item.fotoPrincipalUrl}
            alt={item.nombreRestaurante}
            className="h-44 w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <span
                className="font-ui rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--acdc-badge-bg)',
                  color: 'var(--acdc-badge-ink)',
                }}
              >
                {item.posicionRanking}.º
              </span>
              {item.esFavorito && (
                <span
                  className="font-ui inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--acdc-accent-soft)',
                    color: 'var(--acdc-accent-deep)',
                  }}
                >
                  <Star className="h-3 w-3 fill-current" />
                  Favorito
                </span>
              )}
              {item.numeroVisitas > 1 && (
                <span
                  className="font-ui inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--acdc-surface-alt)',
                    borderColor: 'var(--acdc-border-strong)',
                    color: 'var(--acdc-ink)',
                  }}
                >
                  <History className="h-3 w-3" />
                  {item.numeroVisitas}.ª visita
                  {delta !== undefined && (
                    <span
                      className="inline-flex items-center gap-0.5 font-bold"
                      style={{
                        color:
                          delta > 0
                            ? '#1d6b3b'
                            : delta < 0
                              ? '#8f1d18'
                              : 'var(--acdc-ink-soft)',
                      }}
                    >
                      {delta > 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : delta < 0 ? (
                        <TrendingDown className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                      {formatearDiferenciaNota(delta)}
                    </span>
                  )}
                </span>
              )}
              {item.esEjemplo && (
                <span
                  className="font-ui rounded-sm border border-dashed px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    borderColor: 'var(--acdc-border-strong)',
                    color: 'var(--acdc-ink-soft)',
                  }}
                >
                  Ejemplo
                </span>
              )}
            </div>
            <Link to={`/${ambito}/resenas/${item.slug}`}>
              <h3 className="font-display text-xl font-bold leading-snug hover:underline">
                {item.nombreRestaurante}
              </h3>
            </Link>
          </div>

          <div
            className="font-ui tabular-nums shrink-0 rounded-sm border-2 px-3 py-1.5 text-center"
            style={{
              backgroundColor: 'var(--acdc-primary-soft)',
              borderColor: 'var(--acdc-primary)',
              color: 'var(--acdc-primary)',
            }}
          >
            <span className="block text-xl leading-none font-bold">
              {formatearNota(item.notaMedia)}
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider opacity-80">
              / 10
            </span>
            <span
              className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold"
              title={`Nota propuesta por ${votos} de ${totalSocios} socios`}
            >
              <Users className="h-2.5 w-2.5" />
              {votos}/{totalSocios}
            </span>
          </div>
        </div>

        <div
          className="font-ui mb-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs"
          style={{ color: 'var(--acdc-ink-soft)' }}
        >
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {item.barrioZona}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatearFechaEs(item.fechaVisita)}
          </span>
          {item.precioOrientativo && <span>{item.precioOrientativo}</span>}
        </div>

        <ReviewAttributes item={item} />

        <p
          className="font-serif-body mb-4 flex-1 text-sm leading-relaxed"
          style={{ color: 'var(--acdc-ink-muted)' }}
        >
          {item.resumen}
        </p>

        <div
          className="mb-4 grid grid-cols-3 gap-2 rounded-sm border p-2.5 text-center"
          style={{
            backgroundColor: 'var(--acdc-surface-alt)',
            borderColor: 'var(--acdc-border)',
          }}
        >
          {miembros.map((m) => {
            const p = item.puntuaciones.find((s) => s.miembroId === m.id);
            return (
              <div key={m.id} className={p ? '' : 'opacity-50'}>
                <span
                  className="font-ui block truncate text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--acdc-ink-soft)' }}
                >
                  {m.nombre}
                </span>
                <span className="font-display tabular-nums text-base font-bold">
                  {p ? formatearNota(p.nota) : '—'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {item.etiquetas.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="font-ui rounded-sm border px-2 py-0.5 text-[11px]"
                style={{
                  borderColor: 'var(--acdc-border)',
                  color: 'var(--acdc-ink-muted)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
          <Link
            to={`/${ambito}/resenas/${item.slug}`}
            className="font-ui shrink-0 text-xs font-bold uppercase tracking-wider hover:underline"
            style={{ color: 'var(--acdc-primary)' }}
          >
            Leer ficha →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ReviewsPage() {
  const { ambito, resenas, favoritos, currentMember } = useApp();
  const [query, setQuery] = useState('');
  const [orden, setOrden] = useState<'nota' | 'fecha'>('nota');
  const [formOpen, setFormOpen] = useState(false);

  const estiloChicharron = etiquetaAmbitoChicharron(ambito);

  const filtradas = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? resenas.filter(
          (r) =>
            r.nombreRestaurante.toLowerCase().includes(q) ||
            r.barrioZona.toLowerCase().includes(q) ||
            r.etiquetas.some((t) => t.toLowerCase().includes(q)),
        )
      : [...resenas];

    if (orden === 'fecha') {
      list.sort((a, b) => b.fechaVisita.localeCompare(a.fechaVisita));
    }
    return list;
  }, [resenas, query, orden]);

  return (
    <div className="space-y-8">
      <header className="classic-double-rule flex flex-wrap items-end justify-between gap-4 py-4">
        <div>
          <span
            className="font-ui text-[11px] font-bold uppercase tracking-[0.18em]"
            style={{ color: 'var(--acdc-primary)' }}
          >
            {estiloChicharron} · Sevilla
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold">
            Reseñas de Bares y Tabernas
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/${ambito}/contacto?tipo=sugerencia_local`}
            className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--acdc-surface)',
              borderColor: 'var(--acdc-border-strong)',
              color: 'var(--acdc-primary)',
            }}
          >
            <MapPinPlus className="h-4 w-4" />
            Sugerir un local
          </Link>

          {currentMember && (
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider shadow-xs"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              <Plus className="h-4 w-4" />
              Nueva reseña
            </button>
          )}
        </div>
      </header>

      {/* Nuestros Favoritos */}
      <section
        aria-label="Nuestros Favoritos"
        className="rounded-sm border-2 p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--acdc-accent-soft)',
          borderColor: 'var(--acdc-accent)',
        }}
      >
        <div className="mb-4 flex items-center gap-2">
          <Star
            className="h-5 w-5 fill-current"
            style={{ color: 'var(--acdc-accent)' }}
          />
          <h2 className="font-display text-2xl font-bold">
            Nuestros Favoritos
          </h2>
        </div>

        {favoritos.length === 0 ? (
          <p
            className="font-serif-body text-sm italic"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            Todavía no hay locales marcados como favoritos en {estiloChicharron.toLowerCase()}.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {favoritos.map((fav) => (
              <ReviewCard key={fav.id} item={fav} highlighted />
            ))}
          </div>
        )}
      </section>

      {/* Listado completo */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">
            Todos los locales ({filtradas.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4"
                style={{ color: 'var(--acdc-ink-soft)' }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar bar o barrio…"
                className="font-ui rounded-sm border py-1.5 pr-3 pl-8 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-surface)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>

            <select
              aria-label="Ordenar reseñas"
              value={orden}
              onChange={(e) => setOrden(e.target.value as 'nota' | 'fecha')}
              className="font-ui rounded-sm border px-3 py-1.5 text-sm"
              style={{
                backgroundColor: 'var(--acdc-surface)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            >
              <option value="nota">Por nota media</option>
              <option value="fecha">Más recientes</option>
            </select>
          </div>
        </div>

        {filtradas.length === 0 ? (
          <div
            className="classic-card rounded-sm p-8 text-center"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            No se encontraron reseñas con ese criterio.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filtradas.map((item) => (
              <ReviewCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {formOpen && (
        <ReviewFormModal open={formOpen} onClose={() => setFormOpen(false)} />
      )}
    </div>
  );
}
