import { useState } from 'react';
import {
  Calendar,
  Download,
  Edit3,
  FileText,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { MinuteFormModal } from '../components/MinuteFormModal';
import { useApp } from '../context/AppContext';
import type { Acta } from '../types/domain';
import { formatearFechaEs } from '../utils/scoring';

export function MinutesPage() {
  const { actas, miembros, currentMember, deleteActa } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Acta | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    actas[0]?.id ?? null,
  );

  const getMemberNames = (ids: string[]) =>
    ids
      .map((id) => miembros.find((m) => m.id === id)?.nombre)
      .filter(Boolean)
      .join(', ');

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (acta: Acta) => {
    setEditing(acta);
    setFormOpen(true);
  };

  const handleDelete = async (acta: Acta) => {
    const confirmed = window.confirm(
      `¿Eliminar «${acta.numeroActa} — ${acta.titulo}»?`,
    );
    if (!confirmed) return;
    await deleteActa(acta.id);
  };

  return (
    <div className="space-y-8">
      <header className="classic-double-rule flex flex-wrap items-end justify-between gap-4 py-4">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Libro de Actas
          </h1>
          <p
            className="font-editorial mt-1 text-lg italic"
            style={{ color: 'var(--acdc-ink-muted)' }}
          >
            Reuniones y acuerdos de la asociación.
          </p>
        </div>

        {currentMember && (
          <button
            type="button"
            onClick={openNew}
            className="font-ui inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--acdc-primary)',
              color: 'var(--acdc-primary-ink)',
            }}
          >
            <Plus className="h-4 w-4" />
            Nueva acta
          </button>
        )}
      </header>

      {actas.length === 0 ? (
        <div
          className="classic-card rounded-sm p-8 text-center"
          style={{ color: 'var(--acdc-ink-muted)' }}
        >
          No hay actas registradas todavía.
        </div>
      ) : (
        <div className="space-y-4">
          {actas.map((acta) => {
            const isExpanded = expandedId === acta.id || actas.length === 1;
            const asistentes = getMemberNames(acta.asistentesIds);

            return (
              <article
                key={acta.id}
                className="classic-card overflow-hidden rounded-sm"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className="font-ui inline-flex items-center gap-1 rounded-sm px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: 'var(--acdc-badge-bg)',
                            color: 'var(--acdc-badge-ink)',
                          }}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          {acta.numeroActa}
                        </span>
                        {acta.esEjemplo && (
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
                      <h2 className="font-display text-2xl font-bold">
                        {acta.titulo}
                      </h2>
                    </div>

                    {currentMember && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(acta)}
                          className="font-ui inline-flex cursor-pointer items-center gap-1 rounded-sm border px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
                          style={{ borderColor: 'var(--acdc-border-strong)' }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(acta)}
                          className="font-ui inline-flex cursor-pointer items-center gap-1 rounded-sm border px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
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

                  <div
                    className="font-ui mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs"
                    style={{ color: 'var(--acdc-ink-soft)' }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatearFechaEs(acta.fechaReunion)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {acta.lugar}
                    </span>
                    {asistentes && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {asistentes}
                      </span>
                    )}
                  </div>

                  <p
                    className="font-serif-body mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--acdc-ink-muted)' }}
                  >
                    {acta.resumen}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {actas.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : acta.id)
                        }
                        className="font-ui cursor-pointer text-xs font-bold uppercase tracking-wider underline"
                        style={{ color: 'var(--acdc-primary)' }}
                      >
                        {isExpanded ? 'Ocultar texto' : 'Leer acta completa'}
                      </button>
                    )}

                    {acta.archivoPdfUrl && (
                      <a
                        href={acta.archivoPdfUrl}
                        download={acta.archivoPdfNombre ?? `${acta.numeroActa}.pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-ui inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--acdc-surface-alt)',
                          borderColor: 'var(--acdc-border-strong)',
                          color: 'var(--acdc-primary)',
                        }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Descargar PDF ({acta.archivoPdfNombre ?? 'acta.pdf'})
                      </a>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div
                    className="border-t px-5 py-5 sm:px-6"
                    style={{
                      backgroundColor: 'var(--acdc-surface-alt)',
                      borderColor: 'var(--acdc-border)',
                    }}
                  >
                    <div className="font-serif-body whitespace-pre-line text-sm leading-relaxed sm:text-[15px]">
                      {acta.contenido}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <MinuteFormModal
          open={formOpen}
          editing={editing}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}
