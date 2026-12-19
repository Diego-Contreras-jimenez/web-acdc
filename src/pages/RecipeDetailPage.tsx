import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChefHat,
  Clock,
  Edit3,
  Lightbulb,
  Trash2,
  Users,
} from 'lucide-react';
import { RecipeFormModal } from '../components/RecipeFormModal';
import { useApp } from '../context/AppContext';
import { etiquetaAmbitoChicharron } from '../utils/scoring';

export function RecipeDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { ambito, recetas, miembros, currentMember, deleteReceta } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const receta = recetas.find((r) => r.slug === slug);
  const estiloChicharron = etiquetaAmbitoChicharron(ambito);

  if (!receta) {
    return (
      <div className="classic-card rounded-sm p-8 text-center">
        <h1 className="font-display text-2xl font-bold">Receta no encontrada</h1>
        <Link
          to={`/${ambito}/recetas`}
          className="font-ui mt-4 inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--acdc-primary)',
            color: 'var(--acdc-primary-ink)',
          }}
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a recetas
        </Link>
      </div>
    );
  }

  const autor =
    miembros.find((m) => m.id === receta.autorId)?.nombre ?? 'Socio ACDC';

  const handleDelete = async () => {
    const confirmed = window.confirm(`¿Eliminar la receta «${receta.titulo}»?`);
    if (!confirmed) return;
    await deleteReceta(receta.id);
    navigate(`/${ambito}/recetas`);
  };

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/${ambito}/recetas`}
          className="font-ui inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider hover:underline"
          style={{ color: 'var(--acdc-primary)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a recetas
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
        {receta.fotoUrl && (
          <img
            src={receta.fotoUrl}
            alt={receta.titulo}
            className="max-h-[360px] w-full object-cover"
          />
        )}

        <div className="p-6 sm:p-8">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className="font-ui rounded-sm px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-badge-bg)',
                color: 'var(--acdc-badge-ink)',
              }}
            >
              {estiloChicharron}
            </span>
            {receta.esEjemplo && (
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
            {receta.titulo}
          </h1>

          <p
            className="font-editorial mt-2 text-lg italic"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            {receta.descripcion}
          </p>

          <div
            className="font-ui my-5 flex flex-wrap gap-x-6 gap-y-2 border-y py-3 text-sm"
            style={{
              borderColor: 'var(--acdc-border)',
              color: 'var(--acdc-ink-muted)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" style={{ color: 'var(--acdc-primary)' }} />
              {receta.tiempoPreparacion}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" style={{ color: 'var(--acdc-primary)' }} />
              {receta.raciones}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ChefHat className="h-4 w-4" style={{ color: 'var(--acdc-primary)' }} />
              {receta.dificultad} · {autor}
            </span>
          </div>

          <div className="grid gap-8 md:grid-cols-12">
            <div
              className="rounded-sm border p-5 md:col-span-5"
              style={{
                backgroundColor: 'var(--acdc-surface-alt)',
                borderColor: 'var(--acdc-border)',
              }}
            >
              <h2 className="font-display mb-3 text-xl font-bold">Ingredientes</h2>
              <ul className="space-y-2 text-sm">
                {receta.ingredientes.map((ing, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span style={{ color: 'var(--acdc-primary)' }}>•</span>
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-7">
              <h2 className="font-display mb-3 text-xl font-bold">
                Elaboración
              </h2>
              <ol className="space-y-3.5 text-sm leading-relaxed sm:text-base">
                {receta.pasos.map((paso, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span
                      className="font-ui mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--acdc-primary)',
                        color: 'var(--acdc-primary-ink)',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <p className="m-0">{paso}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {receta.consejoAcdc && (
            <div
              className="mt-7 flex gap-3 rounded-sm border-l-4 p-4"
              style={{
                backgroundColor: 'var(--acdc-accent-soft)',
                borderColor: 'var(--acdc-accent)',
              }}
            >
              <Lightbulb
                className="mt-0.5 h-5 w-5 shrink-0"
                style={{ color: 'var(--acdc-accent-deep)' }}
              />
              <div>
                <h3
                  className="font-ui text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--acdc-accent-deep)' }}
                >
                  Consejo de la ACDC
                </h3>
                <p className="font-serif-body mt-1 text-sm">
                  {receta.consejoAcdc}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {editOpen && (
        <RecipeFormModal
          open={editOpen}
          editing={receta}
          onClose={() => setEditOpen(false)}
          onSaved={(saved) => {
            if (saved.slug !== slug) {
              navigate(`/${ambito}/recetas/${saved.slug}`, { replace: true });
            }
          }}
        />
      )}
    </article>
  );
}
