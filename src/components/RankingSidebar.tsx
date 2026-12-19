import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, ChevronRight, Star, Trophy, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatearNota } from '../utils/scoring';

function MedalBadge({ position }: { position: number }) {
  if (position === 1) {
    return (
      <span
        className="font-ui inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs"
        style={{ backgroundColor: '#c5852a', color: '#fffdf8' }}
      >
        1.º
      </span>
    );
  }
  if (position === 2) {
    return (
      <span
        className="font-ui inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
        style={{ backgroundColor: '#8d969e', color: '#ffffff' }}
      >
        2.º
      </span>
    );
  }
  if (position === 3) {
    return (
      <span
        className="font-ui inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
        style={{ backgroundColor: '#9c6438', color: '#ffffff' }}
      >
        3.º
      </span>
    );
  }
  return (
    <span
      className="font-ui inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold"
      style={{
        borderColor: 'var(--acdc-border-strong)',
        color: 'var(--acdc-ink-muted)',
      }}
    >
      {position}.º
    </span>
  );
}

function RankingListContent({ onSelect }: { onSelect?: () => void }) {
  const { ambito, resenas, miembros } = useApp();
  const { slug } = useParams();
  const etiquetaEstilo = ambito === 'sev' ? 'Frito' : 'De Cádiz';
  const totalSocios = Math.max(miembros.length, 3);

  return (
    <div
      className="rounded-sm border p-4 shadow-sm"
      style={{
        backgroundColor: 'var(--acdc-sidebar)',
        borderColor: 'var(--acdc-border)',
      }}
    >
      <div className="classic-double-rule mb-3 py-2.5 text-center">
        <div
          className="font-ui flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em]"
          style={{ color: 'var(--acdc-primary)' }}
        >
          <Trophy className="h-3.5 w-3.5" />
          <span>Cuadro de Honor</span>
        </div>
        <h2 className="font-display mt-0.5 text-lg font-bold tracking-tight">
          Ranking · {etiquetaEstilo}
        </h2>
      </div>

      {resenas.length === 0 ? (
        <div
          className="rounded border border-dashed p-4 text-center text-sm"
          style={{
            borderColor: 'var(--acdc-border-strong)',
            color: 'var(--acdc-ink-muted)',
          }}
        >
          Sin locales puntuados aún.
        </div>
      ) : (
        <ol className="space-y-2">
          {resenas.map((item) => {
            const isCurrent = slug === item.slug;
            const votos = item.puntuaciones.length;
            return (
              <li key={item.id}>
                <Link
                  to={`/${ambito}/resenas/${item.slug}`}
                  onClick={onSelect}
                  className="group flex items-center gap-2.5 rounded-sm border px-2.5 py-2 transition-all"
                  style={{
                    backgroundColor: isCurrent
                      ? 'var(--acdc-primary-soft)'
                      : 'var(--acdc-surface)',
                    borderColor: isCurrent
                      ? 'var(--acdc-primary)'
                      : 'var(--acdc-border)',
                  }}
                >
                  <MedalBadge position={item.posicionRanking} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="font-display truncate text-sm font-bold group-hover:underline">
                        {item.nombreRestaurante}
                      </span>
                      {item.esFavorito && (
                        <Star
                          className="h-3 w-3 shrink-0 fill-current"
                          style={{ color: 'var(--acdc-accent)' }}
                          aria-label="Favorito"
                        />
                      )}
                    </div>
                    <div
                      className="font-ui flex items-center gap-1.5 truncate text-[11px]"
                      style={{ color: 'var(--acdc-ink-soft)' }}
                    >
                      <span className="truncate">{item.barrioZona}</span>
                      <span>·</span>
                      <span className="shrink-0">
                        {votos}/{totalSocios}
                      </span>
                      {item.numeroVisitas > 1 && (
                        <>
                          <span>·</span>
                          <span className="shrink-0 font-semibold">
                            {item.numeroVisitas}.ª vis.
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div
                    className="font-ui tabular-nums shrink-0 rounded border px-2 py-0.5 text-sm font-bold"
                    style={{
                      backgroundColor: 'var(--acdc-badge-bg)',
                      borderColor: 'var(--acdc-border-strong)',
                      color: 'var(--acdc-primary)',
                    }}
                  >
                    {formatearNota(item.notaMedia)}
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}

      <div
        className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
        style={{
          borderColor: 'var(--acdc-border)',
          color: 'var(--acdc-ink-muted)',
        }}
      >
        <span className="font-ui">
          {resenas.length} {resenas.length === 1 ? 'local' : 'locales'}
        </span>
        <Link
          to={`/${ambito}/resenas`}
          onClick={onSelect}
          className="font-ui inline-flex items-center gap-0.5 font-semibold hover:underline"
          style={{ color: 'var(--acdc-primary)' }}
        >
          Ver todos
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function RankingSidebarDesktop() {
  return (
    <aside
      aria-label="Ranking de bares"
      className="hidden w-[290px] shrink-0 lg:block xl:w-[310px]"
    >
      <div className="sticky top-24">
        <RankingListContent />
      </div>
    </aside>
  );
}

export function RankingMobileBar() {
  const { ambito, resenas } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const etiquetaEstilo = ambito === 'sev' ? 'Frito' : 'De Cádiz';
  const lider = resenas[0];

  return (
    <>
      <div
        className="border-b px-4 py-2 lg:hidden"
        style={{
          backgroundColor: 'var(--acdc-sidebar)',
          borderColor: 'var(--acdc-border)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <Award
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--acdc-primary)' }}
            />
            <span className="font-ui truncate font-semibold">
              Ranking · {etiquetaEstilo}
              {lider ? (
                <span
                  className="ml-1.5 font-normal"
                  style={{ color: 'var(--acdc-ink-muted)' }}
                >
                  — 1.º {lider.nombreRestaurante} ({formatearNota(lider.notaMedia)})
                </span>
              ) : null}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="font-ui shrink-0 cursor-pointer rounded border px-2.5 py-1 text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--acdc-surface)',
              borderColor: 'var(--acdc-border-strong)',
              color: 'var(--acdc-primary)',
            }}
          >
            Ranking ({resenas.length})
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`Ranking chicharrón ${etiquetaEstilo}`}
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="relative z-10 flex h-full w-[86vw] max-w-sm flex-col overflow-y-auto p-4 shadow-2xl"
            style={{ backgroundColor: 'var(--acdc-bg)' }}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-base font-bold">
                Ranking · {etiquetaEstilo}
              </span>
              <button
                type="button"
                aria-label="Cerrar ranking"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer rounded border p-1"
                style={{ borderColor: 'var(--acdc-border-strong)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <RankingListContent onSelect={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
