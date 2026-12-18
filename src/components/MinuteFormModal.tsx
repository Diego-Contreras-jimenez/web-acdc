import { useState, type ChangeEvent, type FormEvent } from 'react';
import { FileUp, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Acta } from '../types/domain';

interface MinuteFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: Acta | null;
}

export function MinuteFormModal({ open, onClose, editing }: MinuteFormModalProps) {
  const { miembros, currentMember, createActa, updateActa, uploadPdf, notify } =
    useApp();
  const today = new Date().toISOString().slice(0, 10);

  const [numeroActa, setNumeroActa] = useState(editing?.numeroActa ?? '');
  const [titulo, setTitulo] = useState(editing?.titulo ?? '');
  const [fechaReunion, setFechaReunion] = useState(editing?.fechaReunion ?? today);
  const [lugar, setLugar] = useState(editing?.lugar ?? '');
  const [asistentesIds, setAsistentesIds] = useState<string[]>(
    editing?.asistentesIds ?? miembros.map((m) => m.id),
  );
  const [resumen, setResumen] = useState(editing?.resumen ?? '');
  const [contenido, setContenido] = useState(editing?.contenido ?? '');
  const [archivoPdfNombre, setArchivoPdfNombre] = useState(
    editing?.archivoPdfNombre ?? '',
  );
  const [archivoPdfUrl, setArchivoPdfUrl] = useState(editing?.archivoPdfUrl ?? '');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!open || !currentMember) return null;

  const toggleAsistente = (id: string) => {
    setAsistentesIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const { url, fileName } = await uploadPdf(file);
      setArchivoPdfNombre(fileName);
      setArchivoPdfUrl(url);
      notify(`PDF «${fileName}» listo.`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo cargar el archivo PDF.',
        'error',
      );
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        numeroActa: numeroActa.trim(),
        titulo: titulo.trim(),
        fechaReunion,
        lugar: lugar.trim(),
        asistentesIds,
        resumen: resumen.trim(),
        contenido: contenido.trim(),
        archivoPdfNombre: archivoPdfNombre || undefined,
        archivoPdfUrl: archivoPdfUrl || undefined,
        creadoPor: editing?.creadoPor ?? currentMember.id,
      };

      if (editing) {
        await updateActa(editing.id, payload);
      } else {
        await createActa(payload);
      }
      onClose();
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo guardar el acta.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-[1px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Editar acta' : 'Nueva acta'}
    >
      <div
        className="classic-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-sm p-5 sm:p-7"
        style={{ backgroundColor: 'var(--acdc-surface)' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar formulario"
          className="absolute top-4 right-4 cursor-pointer rounded p-1 opacity-70 hover:opacity-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 border-b pb-3" style={{ borderColor: 'var(--acdc-border)' }}>
          <h2 className="font-display text-2xl font-bold">
            {editing ? 'Editar acta' : 'Registrar nueva acta'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                N.º de acta *
              </label>
              <input
                type="text"
                required
                value={numeroActa}
                onChange={(e) => setNumeroActa(e.target.value)}
                placeholder="Acta N.º 01/2026"
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Título *
              </label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Fecha *
              </label>
              <input
                type="date"
                required
                value={fechaReunion}
                onChange={(e) => setFechaReunion(e.target.value)}
                className="font-ui w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Lugar *
              </label>
              <input
                type="text"
                required
                value={lugar}
                onChange={(e) => setLugar(e.target.value)}
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
          </div>

          <div>
            <span className="font-ui mb-1.5 block text-xs font-semibold uppercase tracking-wider">
              Asistentes
            </span>
            <div className="flex flex-wrap gap-2">
              {miembros.map((m) => {
                const checked = asistentesIds.includes(m.id);
                return (
                  <label
                    key={m.id}
                    className="font-ui flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-1.5 text-sm"
                    style={{
                      backgroundColor: checked
                        ? 'var(--acdc-primary-soft)'
                        : 'var(--acdc-bg)',
                      borderColor: checked
                        ? 'var(--acdc-primary)'
                        : 'var(--acdc-border)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAsistente(m.id)}
                      className="accent-[var(--acdc-primary)]"
                    />
                    {m.nombre}
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Resumen *
            </label>
            <textarea
              required
              rows={2}
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Contenido del acta *
            </label>
            <textarea
              required
              rows={6}
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              className="font-ui inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            >
              <FileUp className="h-4 w-4" />
              {uploadingPdf
                ? 'Subiendo PDF…'
                : archivoPdfNombre
                  ? 'Cambiar PDF'
                  : 'Adjuntar PDF (opcional)'}
              <input
                type="file"
                accept="application/pdf"
                disabled={uploadingPdf}
                onChange={handlePdfUpload}
                className="hidden"
              />
            </label>
            {archivoPdfNombre && (
              <div className="font-ui flex items-center gap-2 text-xs">
                <span>{archivoPdfNombre}</span>
                <button
                  type="button"
                  onClick={() => {
                    setArchivoPdfNombre('');
                    setArchivoPdfUrl('');
                  }}
                  className="cursor-pointer underline"
                  style={{ color: 'var(--acdc-primary)' }}
                >
                  Quitar
                </button>
              </div>
            )}
          </div>

          <div
            className="flex justify-end gap-3 border-t pt-4"
            style={{ borderColor: 'var(--acdc-border)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="font-ui cursor-pointer rounded-sm border px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{ borderColor: 'var(--acdc-border-strong)' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPdf}
              className="font-ui cursor-pointer rounded-sm px-5 py-2 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
