import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { DificultadReceta, Receta } from '../types/domain';
import { etiquetaAmbitoChicharron } from '../utils/scoring';

interface RecipeFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: Receta | null;
  onSaved?: (saved: Receta) => void;
}

export function RecipeFormModal({
  open,
  onClose,
  editing,
  onSaved,
}: RecipeFormModalProps) {
  const {
    ambito,
    currentMember,
    createReceta,
    updateReceta,
    uploadImage,
    notify,
  } = useApp();

  const [titulo, setTitulo] = useState(editing?.titulo ?? '');
  const [descripcion, setDescripcion] = useState(editing?.descripcion ?? '');
  const [tiempoPreparacion, setTiempoPreparacion] = useState(
    editing?.tiempoPreparacion ?? '',
  );
  const [dificultad, setDificultad] = useState<DificultadReceta>(
    editing?.dificultad ?? 'Media',
  );
  const [raciones, setRaciones] = useState(editing?.raciones ?? '');
  const [ingredientesRaw, setIngredientesRaw] = useState(
    editing?.ingredientes.join('\n') ?? '',
  );
  const [pasosRaw, setPasosRaw] = useState(editing?.pasos.join('\n') ?? '');
  const [consejoAcdc, setConsejoAcdc] = useState(editing?.consejoAcdc ?? '');
  const [fotoUrl, setFotoUrl] = useState(editing?.fotoUrl ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!open || !currentMember) return null;

  const estiloChicharron = etiquetaAmbitoChicharron(ambito);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, 'recetas');
      setFotoUrl(url);
      notify('Imagen lista.');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo subir la imagen.',
        'error',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ingredientes = ingredientesRaw
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const pasos = pasosRaw
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const payload = {
        ambito,
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        tiempoPreparacion: tiempoPreparacion.trim() || 'Por determinar',
        dificultad,
        raciones: raciones.trim() || '4 personas',
        ingredientes,
        pasos,
        consejoAcdc: consejoAcdc.trim() || undefined,
        fotoUrl: fotoUrl || undefined,
        autorId: editing?.autorId ?? currentMember.id,
      };

      const saved = editing
        ? await updateReceta(editing.id, payload)
        : await createReceta(payload);
      onSaved?.(saved);
      onClose();
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Error al guardar la receta.',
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
      aria-label={editing ? 'Editar receta' : 'Nueva receta'}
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
          <span
            className="font-ui text-[11px] font-bold uppercase tracking-[0.16em]"
            style={{ color: 'var(--acdc-primary)' }}
          >
            {estiloChicharron}
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-bold">
            {editing ? 'Editar receta' : 'Nueva receta'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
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

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Descripción *
            </label>
            <textarea
              required
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Tiempo
              </label>
              <input
                type="text"
                value={tiempoPreparacion}
                onChange={(e) => setTiempoPreparacion(e.target.value)}
                placeholder="Ej. 1 h 30 min"
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Dificultad
              </label>
              <select
                value={dificultad}
                onChange={(e) => setDificultad(e.target.value as DificultadReceta)}
                className="font-ui w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              >
                <option value="Fácil">Fácil</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
              </select>
            </div>
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Raciones
              </label>
              <input
                type="text"
                value={raciones}
                onChange={(e) => setRaciones(e.target.value)}
                placeholder="Ej. 4 personas"
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Ingredientes (uno por línea) *
            </label>
            <textarea
              required
              rows={4}
              value={ingredientesRaw}
              onChange={(e) => setIngredientesRaw(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Elaboración (un paso por línea) *
            </label>
            <textarea
              required
              rows={5}
              value={pasosRaw}
              onChange={(e) => setPasosRaw(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Consejo de la ACDC (opcional)
            </label>
            <textarea
              rows={2}
              value={consejoAcdc}
              onChange={(e) => setConsejoAcdc(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div className="flex items-center gap-3">
            <label
              className="font-ui inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            >
              <ImagePlus className="h-4 w-4" />
              {uploading ? 'Subiendo…' : fotoUrl ? 'Cambiar foto' : 'Añadir foto'}
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {fotoUrl && (
              <button
                type="button"
                onClick={() => setFotoUrl('')}
                className="font-ui cursor-pointer text-xs underline"
                style={{ color: 'var(--acdc-primary)' }}
              >
                Quitar
              </button>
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
              disabled={saving || uploading}
              className="font-ui cursor-pointer rounded-sm px-5 py-2 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Publicar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
