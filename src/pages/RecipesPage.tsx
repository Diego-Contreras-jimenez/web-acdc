import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Clock, Plus, Users } from 'lucide-react';
import { RecipeFormModal } from '../components/RecipeFormModal';
import { useApp } from '../context/AppContext';
import { etiquetaAmbitoChicharron } from '../utils/scoring';

export function RecipesPage() {
  const { ambito, recetas, miembros, currentMember } = useApp();
  const [formOpen, setFormOpen] = useState(false);

  const estiloChicharron = etiquetaAmbitoChicharron(ambito);

  const getAuthorName = (autorId: string) =>
    miembros.find((m) => m.id === autorId)?.nombre ?? 'Socio ACDC';

  return (
    <div className="space-y-8">
      <header className="classic-double-rule flex flex-wrap items-end justify-between gap-4 py-4">
        <div>
          <span
            className="font-ui text-[11px] font-bold uppercase tracking-[0.18em]"
            style={{ color: 'var(--acdc-primary)' }}
          >
            {estiloChicharron}
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold">
            Recetas de Chicharrones
          </h1>
        </div>

        {currentMember && (
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--acdc-primary)',
              color: 'var(--acdc-primary-ink)',
            }}
          >
            <Plus className="h-4 w-4" />
            Nueva receta
          </button>
        )}
      </header>

      {recetas.length === 0 ? (
        <div
          className="classic-card rounded-sm p-8 text-center"
          style={{ color: 'var(--acdc-ink-muted)' }}
        >
          Todavía no hay recetas publicadas de {estiloChicharron.toLowerCase()}.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {recetas.map((receta) => (
            <article
              key={receta.id}
              className="classic-card flex flex-col overflow-hidden rounded-sm transition-shadow hover:shadow-md"
            >
              {receta.fotoUrl && (
                <Link to={`/${ambito}/recetas/${receta.slug}`}>
                  <img
                    src={receta.fotoUrl}
                    alt={receta.titulo}
                    className="h-44 w-full object-cover"
                  />
                </Link>
              )}

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className="font-ui rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--acdc-badge-bg)',
                      color: 'var(--acdc-badge-ink)',
                    }}
                  >
                    {receta.dificultad}
                  </span>
                  {receta.esEjemplo && (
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

                <Link to={`/${ambito}/recetas/${receta.slug}`}>
                  <h2 className="font-display text-xl font-bold hover:underline">
                    {receta.titulo}
                  </h2>
                </Link>

                <p
                  className="font-serif-body mt-2 flex-1 text-sm leading-relaxed"
                  style={{ color: 'var(--acdc-ink-muted)' }}
                >
                  {receta.descripcion}
                </p>

                <div
                  className="font-ui mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 text-xs"
                  style={{
                    borderColor: 'var(--acdc-border)',
                    color: 'var(--acdc-ink-soft)',
                  }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {receta.tiempoPreparacion}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {receta.raciones}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ChefHat className="h-3.5 w-3.5" />
                    {getAuthorName(receta.autorId)}
                  </span>
                </div>

                <div className="mt-3 text-right">
                  <Link
                    to={`/${ambito}/recetas/${receta.slug}`}
                    className="font-ui text-xs font-bold uppercase tracking-wider hover:underline"
                    style={{ color: 'var(--acdc-primary)' }}
                  >
                    Ver receta →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {formOpen && (
        <RecipeFormModal open={formOpen} onClose={() => setFormOpen(false)} />
      )}
    </div>
  );
}
