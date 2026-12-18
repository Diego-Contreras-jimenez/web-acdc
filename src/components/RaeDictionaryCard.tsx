import { BookOpen } from 'lucide-react';

/**
 * Definición oficial de la RAE con estética de entrada de diccionario clásico.
 */
export function RaeDictionaryCard() {
  return (
    <section
      aria-label="Definición de la Real Academia Española"
      className="rae-card relative rounded-sm px-6 py-6 sm:px-9 sm:py-7"
    >
      <div
        className="font-ui mb-3 flex items-center gap-1.5 border-b pb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
        style={{
          borderColor: 'var(--acdc-border)',
          color: 'var(--acdc-ink-soft)',
        }}
      >
        <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--acdc-primary)' }} />
        <span>Real Academia Española · Diccionario de la lengua española</span>
      </div>

      <div className="space-y-2.5">
        <h2
          className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: 'var(--acdc-primary)' }}
        >
          chicharrón, chicharrona
        </h2>

        <p
          className="font-editorial text-base italic sm:text-lg"
          style={{ color: 'var(--acdc-ink-muted)' }}
        >
          De <span className="not-italic font-semibold">chicharrar</span>.
        </p>

        <ol className="mt-3 space-y-2 pl-1 text-[15px] leading-relaxed sm:text-base">
          <li className="flex gap-2.5">
            <span
              className="font-ui shrink-0 font-bold"
              style={{ color: 'var(--acdc-primary)' }}
            >
              a.
            </span>
            <p className="m-0">
              <strong className="font-semibold">chicharrón</strong>{' '}
              <abbr
                title="masculino"
                className="font-editorial italic no-underline"
                style={{ color: 'var(--acdc-ink-soft)' }}
              >
                m.
              </abbr>{' '}
              Carne u otra vianda requemada.
            </p>
          </li>
          <li className="flex gap-2.5">
            <span
              className="font-ui shrink-0 font-bold"
              style={{ color: 'var(--acdc-primary)' }}
            >
              b.
            </span>
            <p className="m-0">
              <strong className="font-semibold">chicharrón</strong>{' '}
              <abbr
                title="masculino"
                className="font-editorial italic no-underline"
                style={{ color: 'var(--acdc-ink-soft)' }}
              >
                m.
              </abbr>{' '}
              Carne de cerdo con porciones de tocino adheridas, picada en trozos
              pequeños y frita en su propia grasa.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
