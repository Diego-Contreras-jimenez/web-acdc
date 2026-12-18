import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Flame, ImagePlus, ShoppingBag, Star, Store, Truck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  ElaboracionChicharron,
  PuntuacionMiembro,
  Resena,
} from '../types/domain';
import { calcularNotaMedia, formatearNota, normalizarNota } from '../utils/scoring';

interface ReviewFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: Resena | null;
  onSaved?: (saved: Resena) => void;
}

export function ReviewFormModal({
  open,
  onClose,
  editing,
  onSaved,
}: ReviewFormModalProps) {
  const {
    ambito,
    miembros,
    currentMember,
    createResena,
    updateResena,
    uploadImage,
    notify,
  } = useApp();

  const today = new Date().toISOString().slice(0, 10);

  const [nombreRestaurante, setNombreRestaurante] = useState(
    editing?.nombreRestaurante ?? '',
  );
  const [barrioZona, setBarrioZona] = useState(editing?.barrioZona ?? '');
  const [direccion, setDireccion] = useState(editing?.direccion ?? '');
  const [enlaceMaps, setEnlaceMaps] = useState(editing?.enlaceMaps ?? '');
  const [fechaVisita, setFechaVisita] = useState(editing?.fechaVisita ?? today);
  const [precioOrientativo, setPrecioOrientativo] = useState(
    editing?.precioOrientativo ?? '',
  );
  const [resumen, setResumen] = useState(editing?.resumen ?? '');
  const [textoResena, setTextoResena] = useState(editing?.textoResena ?? '');
  const [esFavorito, setEsFavorito] = useState(editing?.esFavorito ?? false);
  const [paraComerAlli, setParaComerAlli] = useState(
    editing?.paraComerAlli ?? true,
  );
  const [paraLlevar, setParaLlevar] = useState(editing?.paraLlevar ?? false);
  const [elaboracion, setElaboracion] = useState<ElaboracionChicharron>(
    editing?.elaboracion ?? 'caseros',
  );
  const [etiquetasRaw, setEtiquetasRaw] = useState(
    editing?.etiquetas.join(', ') ?? '',
  );
  const [fotoPrincipalUrl, setFotoPrincipalUrl] = useState(
    editing?.fotoPrincipalUrl ?? '',
  );
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [puntuaciones, setPuntuaciones] = useState<PuntuacionMiembro[]>(() =>
    miembros.map((m) => {
      const existing = editing?.puntuaciones.find((p) => p.miembroId === m.id);
      return {
        miembroId: m.id,
        nota: existing?.nota ?? 8.0,
        comentarioBreve: existing?.comentarioBreve ?? '',
      };
    }),
  );

  const [saving, setSaving] = useState(false);

  if (!open || !currentMember) return null;

  const mediaPreview = calcularNotaMedia(puntuaciones);
  const ciudad = ambito === 'sev' ? 'Sevilla' : 'Cádiz';

  const handleScoreChange = (miembroId: string, rawVal: string) => {
    const parsed = Number(rawVal.replace(',', '.'));
    setPuntuaciones((prev) =>
      prev.map((p) =>
        p.miembroId === miembroId
          ? { ...p, nota: Number.isNaN(parsed) ? 0 : normalizarNota(parsed) }
          : p,
      ),
    );
  };

  const handleCommentChange = (miembroId: string, comentarioBreve: string) => {
    setPuntuaciones((prev) =>
      prev.map((p) =>
        p.miembroId === miembroId ? { ...p, comentarioBreve } : p,
      ),
    );
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadImage(file, 'resenas');
      setFotoPrincipalUrl(url);
      notify('Imagen lista.');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo subir la imagen.',
        'error',
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const etiquetas = etiquetasRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        ambito,
        nombreRestaurante: nombreRestaurante.trim(),
        barrioZona: barrioZona.trim(),
        direccion: direccion.trim(),
        enlaceMaps: enlaceMaps.trim() || undefined,
        fechaVisita,
        precioOrientativo: precioOrientativo.trim(),
        resumen: resumen.trim(),
        textoResena: textoResena.trim(),
        esFavorito,
        paraComerAlli,
        paraLlevar,
        elaboracion,
        fotoPrincipalUrl: fotoPrincipalUrl || undefined,
        etiquetas,
        puntuaciones: puntuaciones.map((p) => ({
          ...p,
          comentarioBreve: p.comentarioBreve?.trim() || undefined,
        })),
        creadoPor: editing?.creadoPor ?? currentMember.id,
      };

      const saved = editing
        ? await updateResena(editing.id, payload)
        : await createResena(payload);
      onSaved?.(saved);
      onClose();
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Error al guardar la reseña.',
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
      aria-label={editing ? 'Editar reseña' : 'Nueva reseña'}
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
            {ciudad}
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-bold">
            {editing ? 'Editar reseña' : 'Nueva reseña'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Nombre del local *
              </label>
              <input
                type="text"
                required
                value={nombreRestaurante}
                onChange={(e) => setNombreRestaurante(e.target.value)}
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>

            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Barrio / Zona *
              </label>
              <input
                type="text"
                required
                value={barrioZona}
                onChange={(e) => setBarrioZona(e.target.value)}
                placeholder={ambito === 'sev' ? 'Ej. Triana, Centro…' : 'Ej. La Viña, Centro…'}
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Dirección *
              </label>
              <input
                type="text"
                required
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Fecha de cata *
              </label>
              <input
                type="date"
                required
                value={fechaVisita}
                onChange={(e) => setFechaVisita(e.target.value)}
                className="font-ui w-full rounded-sm border px-3 py-2 text-sm"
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
                Precio orientativo
              </label>
              <input
                type="text"
                value={precioOrientativo}
                onChange={(e) => setPrecioOrientativo(e.target.value)}
                placeholder="Ej. 3,50 € la tapa"
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                Enlace a mapa (opcional)
              </label>
              <input
                type="url"
                value={enlaceMaps}
                onChange={(e) => setEnlaceMaps(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="font-ui w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>
          </div>

          {/* Casillas marcables: Servicio y Elaboración */}
          <div
            className="grid gap-4 rounded-sm border p-4 sm:grid-cols-2"
            style={{
              backgroundColor: 'var(--acdc-surface-alt)',
              borderColor: 'var(--acdc-border)',
            }}
          >
            <div>
              <span className="font-ui mb-2 block text-xs font-bold uppercase tracking-wider">
                Servicio del local
              </span>
              <div className="space-y-2">
                <label className="font-ui flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={paraComerAlli}
                    onChange={(e) => setParaComerAlli(e.target.checked)}
                    className="h-4 w-4 accent-[var(--acdc-primary)]"
                  />
                  <Store className="h-4 w-4" style={{ color: 'var(--acdc-primary)' }} />
                  <span>Para comer allí</span>
                </label>
                <label className="font-ui flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={paraLlevar}
                    onChange={(e) => setParaLlevar(e.target.checked)}
                    className="h-4 w-4 accent-[var(--acdc-primary)]"
                  />
                  <ShoppingBag
                    className="h-4 w-4"
                    style={{ color: 'var(--acdc-primary)' }}
                  />
                  <span>Para llevar</span>
                </label>
              </div>
            </div>

            <div>
              <span className="font-ui mb-2 block text-xs font-bold uppercase tracking-wider">
                Elaboración del chicharrón
              </span>
              <div className="space-y-2">
                <label className="font-ui flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={elaboracion === 'caseros'}
                    onChange={(e) =>
                      setElaboracion(e.target.checked ? 'caseros' : 'desconocido')
                    }
                    className="h-4 w-4 accent-[var(--acdc-primary)]"
                  />
                  <Flame className="h-4 w-4" style={{ color: 'var(--acdc-accent-deep)' }} />
                  <span>Caseros (elaboración propia)</span>
                </label>
                <label className="font-ui flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={elaboracion === 'externos'}
                    onChange={(e) =>
                      setElaboracion(e.target.checked ? 'externos' : 'desconocido')
                    }
                    className="h-4 w-4 accent-[var(--acdc-primary)]"
                  />
                  <Truck className="h-4 w-4" style={{ color: 'var(--acdc-ink-muted)' }} />
                  <span>Traídos de otro sitio</span>
                </label>
              </div>
            </div>
          </div>

          {/* Puntuaciones */}
          <div
            className="rounded-sm border p-4"
            style={{
              backgroundColor: 'var(--acdc-surface-alt)',
              borderColor: 'var(--acdc-border-strong)',
            }}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold">
                Puntuaciones (sobre 10)
              </h3>
              <div
                className="font-ui tabular-nums rounded-sm border px-3 py-1 text-sm font-bold"
                style={{
                  backgroundColor: 'var(--acdc-surface)',
                  borderColor: 'var(--acdc-primary)',
                  color: 'var(--acdc-primary)',
                }}
              >
                Media: {formatearNota(mediaPreview)} / 10
              </div>
            </div>

            <div className="space-y-2.5">
              {miembros.map((m) => {
                const score = puntuaciones.find((p) => p.miembroId === m.id);
                return (
                  <div
                    key={m.id}
                    className="grid items-center gap-2 rounded-sm border p-2.5 sm:grid-cols-12"
                    style={{
                      backgroundColor: 'var(--acdc-surface)',
                      borderColor: 'var(--acdc-border)',
                    }}
                  >
                    <div className="sm:col-span-3">
                      <span className="font-display text-sm font-bold">{m.nombre}</span>
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="number"
                        min={0}
                        max={10}
                        step={0.1}
                        required
                        aria-label={`Nota de ${m.nombre}`}
                        value={score?.nota ?? 0}
                        onChange={(e) => handleScoreChange(m.id, e.target.value)}
                        className="font-ui tabular-nums w-full rounded-sm border px-2.5 py-1.5 text-sm font-bold"
                        style={{
                          backgroundColor: 'var(--acdc-bg)',
                          borderColor: 'var(--acdc-border-strong)',
                        }}
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <input
                        type="text"
                        value={score?.comentarioBreve ?? ''}
                        onChange={(e) => handleCommentChange(m.id, e.target.value)}
                        placeholder={`Comentario de ${m.nombre} (opcional)`}
                        className="font-serif-body w-full rounded-sm border px-2.5 py-1.5 text-xs"
                        style={{
                          backgroundColor: 'var(--acdc-bg)',
                          borderColor: 'var(--acdc-border)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Favorito + Foto */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label
              className="flex cursor-pointer items-center gap-2.5 rounded-sm border p-3"
              style={{
                backgroundColor: esFavorito
                  ? 'var(--acdc-accent-soft)'
                  : 'var(--acdc-bg)',
                borderColor: esFavorito
                  ? 'var(--acdc-accent)'
                  : 'var(--acdc-border)',
              }}
            >
              <input
                type="checkbox"
                checked={esFavorito}
                onChange={(e) => setEsFavorito(e.target.checked)}
                className="h-4 w-4 accent-[var(--acdc-primary)]"
              />
              <Star className="h-4 w-4" style={{ color: 'var(--acdc-accent)' }} />
              <span className="font-ui text-sm font-semibold">
                Nuestros Favoritos
              </span>
            </label>

            <div className="flex items-center gap-2">
              <label
                className="font-ui inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 text-xs font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              >
                <ImagePlus className="h-4 w-4" />
                {uploadingPhoto
                  ? 'Subiendo…'
                  : fotoPrincipalUrl
                    ? 'Cambiar foto'
                    : 'Subir foto'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingPhoto}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {fotoPrincipalUrl && (
                <button
                  type="button"
                  onClick={() => setFotoPrincipalUrl('')}
                  className="font-ui cursor-pointer text-xs underline"
                  style={{ color: 'var(--acdc-primary)' }}
                >
                  Quitar
                </button>
              )}
            </div>
          </div>

          {fotoPrincipalUrl && (
            <img
              src={fotoPrincipalUrl}
              alt="Vista previa"
              className="h-36 w-full rounded-sm border object-cover"
              style={{ borderColor: 'var(--acdc-border)' }}
            />
          )}

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Resumen breve *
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
              Crónica de la cata *
            </label>
            <textarea
              required
              rows={5}
              value={textoResena}
              onChange={(e) => setTextoResena(e.target.value)}
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
          </div>

          <div>
            <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
              Etiquetas (separadas por comas)
            </label>
            <input
              type="text"
              value={etiquetasRaw}
              onChange={(e) => setEtiquetasRaw(e.target.value)}
              placeholder="Ej. Recién hecho, Papel de estraza"
              className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--acdc-bg)',
                borderColor: 'var(--acdc-border-strong)',
              }}
            />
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
              disabled={saving || uploadingPhoto}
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
