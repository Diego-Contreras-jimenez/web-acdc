import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Inbox,
  Mail,
  MapPinPlus,
  MessageSquare,
  Reply,
  Send,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitContactMessage } from '../services/contactService';
import type { Ambito, TipoMensajeContacto } from '../types/domain';
import { formatearFechaEs } from '../utils/scoring';

const TIPOS: {
  id: TipoMensajeContacto;
  label: string;
  desc: string;
  icon: typeof MapPinPlus;
}[] = [
  {
    id: 'sugerencia_local',
    label: 'Sugerencia de local',
    desc: 'Recomiéndanos un bar, abacería o freiduría',
    icon: MapPinPlus,
  },
  {
    id: 'solicitud_socio',
    label: 'Solicitud de socio',
    desc: 'Pide entrar a formar parte de la ACDC',
    icon: UserPlus,
  },
  {
    id: 'otro',
    label: 'Otro mensaje',
    desc: 'Cualquier consulta o comentario general',
    icon: MessageSquare,
  },
];

function etiquetaTipo(tipo: TipoMensajeContacto): string {
  if (tipo === 'sugerencia_local') return 'Sugerencia de local';
  if (tipo === 'solicitud_socio') return 'Solicitud de socio';
  return 'Mensaje general';
}

export function ContactPage() {
  const {
    ambito,
    currentMember,
    mensajesContacto,
    markMensajeLeido,
    deleteMensajeContacto,
    refreshMensajes,
    notify,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialParam = searchParams.get('tipo');
  const validParam: TipoMensajeContacto =
    initialParam === 'sugerencia_local' ||
    initialParam === 'solicitud_socio' ||
    initialParam === 'otro'
      ? initialParam
      : 'sugerencia_local';

  const [tipo, setTipo] = useState<TipoMensajeContacto>(validParam);
  const [ambitoSugerencia, setAmbitoSugerencia] = useState<Ambito>(ambito);
  const [nombreRemitente, setNombreRemitente] = useState('');
  const [emailRemitente, setEmailRemitente] = useState('');
  const [nombreLocal, setNombreLocal] = useState('');
  const [ubicacionLocal, setUbicacionLocal] = useState('');
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [sending, setSending] = useState(false);
  const [sentInfo, setSentInfo] = useState<{
    emailed: boolean;
    savedInDb: boolean;
  } | null>(null);

  useEffect(() => {
    const p = searchParams.get('tipo');
    if (
      p === 'sugerencia_local' ||
      p === 'solicitud_socio' ||
      p === 'otro'
    ) {
      setTipo(p);
    }
  }, [searchParams]);

  useEffect(() => {
    setAmbitoSugerencia(ambito);
  }, [ambito]);

  const handleSelectTipo = (next: TipoMensajeContacto) => {
    setTipo(next);
    setSentInfo(null);
    setSearchParams({ tipo: next }, { replace: true });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const result = await submitContactMessage({
        tipo,
        ambitoSugerencia: tipo === 'sugerencia_local' ? ambitoSugerencia : undefined,
        nombreRemitente: nombreRemitente.trim(),
        emailRemitente: emailRemitente.trim(),
        nombreLocal:
          tipo === 'sugerencia_local' ? nombreLocal.trim() || undefined : undefined,
        ubicacionLocal:
          tipo === 'sugerencia_local'
            ? ubicacionLocal.trim() || undefined
            : undefined,
        asunto: tipo === 'otro' ? asunto.trim() || undefined : undefined,
        mensaje: mensaje.trim(),
      });

      setSentInfo({ emailed: result.emailed, savedInDb: result.savedInDb });
      setNombreRemitente('');
      setEmailRemitente('');
      setNombreLocal('');
      setUbicacionLocal('');
      setAsunto('');
      setMensaje('');
      if (currentMember) {
        await refreshMensajes();
      }
      notify('Mensaje enviado correctamente.');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'No se pudo enviar el mensaje.',
        'error',
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="classic-double-rule py-4">
        <h1 className="font-display text-3xl font-bold">Contacta con la ACDC</h1>
        <p
          className="font-editorial mt-1 text-lg italic"
          style={{ color: 'var(--acdc-ink-muted)' }}
        >
          Sugiérenos un local, solicita unirte a la asociación o escríbenos un
          mensaje.
        </p>
      </header>

      {/* Selector de tipo de mensaje */}
      <div className="grid gap-3 sm:grid-cols-3">
        {TIPOS.map((item) => {
          const Icon = item.icon;
          const active = tipo === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTipo(item.id)}
              className="cursor-pointer rounded-sm border-2 p-4 text-left transition-all"
              style={{
                backgroundColor: active
                  ? 'var(--acdc-primary-soft)'
                  : 'var(--acdc-surface)',
                borderColor: active
                  ? 'var(--acdc-primary)'
                  : 'var(--acdc-border)',
              }}
            >
              <Icon
                className="h-5 w-5"
                style={{
                  color: active ? 'var(--acdc-primary)' : 'var(--acdc-ink-soft)',
                }}
              />
              <span className="font-display mt-2 block text-base font-bold">
                {item.label}
              </span>
              <span
                className="font-ui mt-0.5 block text-xs"
                style={{ color: 'var(--acdc-ink-muted)' }}
              >
                {item.desc}
              </span>
            </button>
          );
        })}
      </div>

      {/* Formulario */}
      <section className="classic-card rounded-sm p-6 sm:p-8">
        {sentInfo ? (
          <div className="py-6 text-center">
            <CheckCircle2
              className="mx-auto h-12 w-12"
              style={{ color: 'var(--acdc-primary)' }}
            />
            <h2 className="font-display mt-3 text-2xl font-bold">
              ¡Mensaje recibido!
            </h2>
            <p
              className="font-serif-body mx-auto mt-2 max-w-md text-sm"
              style={{ color: 'var(--acdc-ink-muted)' }}
            >
              Gracias por escribir a la ACDC. Te responderemos a tu correo
              electrónico lo antes posible.
            </p>
            <button
              type="button"
              onClick={() => setSentInfo(null)}
              className="font-ui mt-5 cursor-pointer rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              Enviar otro mensaje
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Tu nombre *
                </label>
                <input
                  type="text"
                  required
                  value={nombreRemitente}
                  onChange={(e) => setNombreRemitente(e.target.value)}
                  placeholder="Nombre"
                  className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>

              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Tu correo electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={emailRemitente}
                  onChange={(e) => setEmailRemitente(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="font-ui w-full rounded-sm border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>
            </div>

            {tipo === 'sugerencia_local' && (
              <>
                <div>
                  <span className="font-ui mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                    Tipo de chicharrón *
                  </span>
                  <div className="flex flex-wrap gap-3">
                    <label
                      className="font-ui flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 text-sm font-semibold"
                      style={{
                        backgroundColor:
                          ambitoSugerencia === 'sev'
                            ? 'var(--acdc-primary-soft)'
                            : 'var(--acdc-bg)',
                        borderColor:
                          ambitoSugerencia === 'sev'
                            ? 'var(--acdc-primary)'
                            : 'var(--acdc-border-strong)',
                      }}
                    >
                      <input
                        type="radio"
                        name="ambitoSugerencia"
                        checked={ambitoSugerencia === 'sev'}
                        onChange={() => setAmbitoSugerencia('sev')}
                        className="accent-[var(--acdc-primary)]"
                      />
                      Chicharrón frito
                    </label>
                    <label
                      className="font-ui flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 text-sm font-semibold"
                      style={{
                        backgroundColor:
                          ambitoSugerencia === 'cad'
                            ? 'var(--acdc-primary-soft)'
                            : 'var(--acdc-bg)',
                        borderColor:
                          ambitoSugerencia === 'cad'
                            ? 'var(--acdc-primary)'
                            : 'var(--acdc-border-strong)',
                      }}
                    >
                      <input
                        type="radio"
                        name="ambitoSugerencia"
                        checked={ambitoSugerencia === 'cad'}
                        onChange={() => setAmbitoSugerencia('cad')}
                        className="accent-[var(--acdc-primary)]"
                      />
                      Chicharrón de Cádiz
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                      Nombre del local *
                    </label>
                    <input
                      type="text"
                      required
                      value={nombreLocal}
                      onChange={(e) => setNombreLocal(e.target.value)}
                      placeholder="Bar, abacería, freiduría…"
                      className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                      style={{
                        backgroundColor: 'var(--acdc-bg)',
                        borderColor: 'var(--acdc-border-strong)',
                      }}
                    />
                  </div>
                  <div>
                    <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                      Barrio / dirección (Sevilla) *
                    </label>
                    <input
                      type="text"
                      required
                      value={ubicacionLocal}
                      onChange={(e) => setUbicacionLocal(e.target.value)}
                      placeholder="Ej. Triana, Calle Feria…"
                      className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                      style={{
                        backgroundColor: 'var(--acdc-bg)',
                        borderColor: 'var(--acdc-border-strong)',
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            {tipo === 'otro' && (
              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Asunto *
                </label>
                <input
                  type="text"
                  required
                  value={asunto}
                  onChange={(e) => setAsunto(e.target.value)}
                  placeholder="Motivo del mensaje"
                  className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>
            )}

            <div>
              <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                {tipo === 'sugerencia_local'
                  ? '¿Por qué nos recomiendas este sitio? *'
                  : tipo === 'solicitud_socio'
                    ? 'Cuéntanos un poco sobre ti y tu afición al chicharrón *'
                    : 'Mensaje *'}
              </label>
              <textarea
                required
                rows={5}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--acdc-bg)',
                  borderColor: 'var(--acdc-border-strong)',
                }}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={sending}
                className="font-ui inline-flex cursor-pointer items-center gap-2 rounded-sm px-5 py-2.5 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--acdc-primary)',
                  color: 'var(--acdc-primary-ink)',
                }}
              >
                <Send className="h-4 w-4" />
                {sending ? 'Enviando…' : 'Enviar mensaje'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Buzón privado visible únicamente para socios autenticados */}
      {currentMember && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Inbox className="h-5 w-5" style={{ color: 'var(--acdc-primary)' }} />
            <h2 className="font-display text-2xl font-bold">
              Buzón de mensajes ({mensajesContacto.length})
            </h2>
          </div>

          {mensajesContacto.length === 0 ? (
            <div
              className="classic-card rounded-sm p-6 text-center text-sm"
              style={{ color: 'var(--acdc-ink-muted)' }}
            >
              No hay mensajes recibidos todavía.
            </div>
          ) : (
            <div className="space-y-3">
              {mensajesContacto.map((msg) => {
                const replySubject = encodeURIComponent(
                  `Re: ${etiquetaTipo(msg.tipo)} — ACDC`,
                );
                return (
                  <article
                    key={msg.id}
                    className="classic-card rounded-sm p-5"
                    style={
                      !msg.leido
                        ? { borderLeft: '4px solid var(--acdc-primary)' }
                        : { opacity: 0.85 }
                    }
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="font-ui rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                            style={{
                              backgroundColor: 'var(--acdc-badge-bg)',
                              color: 'var(--acdc-badge-ink)',
                            }}
                          >
                            {etiquetaTipo(msg.tipo)}
                          </span>
                          {msg.ambitoSugerencia && (
                            <span
                              className="font-ui rounded-sm border px-2 py-0.5 text-[11px] font-semibold"
                              style={{ borderColor: 'var(--acdc-border-strong)' }}
                            >
                              {msg.ambitoSugerencia === 'sev' ? 'Frito' : 'De Cádiz'}
                            </span>
                          )}
                          {!msg.leido && (
                            <span
                              className="font-ui rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase"
                              style={{
                                backgroundColor: 'var(--acdc-primary)',
                                color: 'var(--acdc-primary-ink)',
                              }}
                            >
                              Nuevo
                            </span>
                          )}
                        </div>
                        <h3 className="font-display mt-1.5 text-lg font-bold">
                          {msg.nombreLocal || msg.asunto || msg.nombreRemitente}
                        </h3>
                        <p
                          className="font-ui text-xs"
                          style={{ color: 'var(--acdc-ink-soft)' }}
                        >
                          <Mail className="mr-1 inline h-3.5 w-3.5" />
                          {msg.nombreRemitente} ({msg.emailRemitente}) ·{' '}
                          {formatearFechaEs(msg.createdAt.slice(0, 10))}
                          {msg.ubicacionLocal ? ` · ${msg.ubicacionLocal}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`mailto:${msg.emailRemitente}?subject=${replySubject}`}
                          className="font-ui inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--acdc-primary-soft)',
                            borderColor: 'var(--acdc-primary)',
                            color: 'var(--acdc-primary)',
                          }}
                        >
                          <Reply className="h-3.5 w-3.5" />
                          Responder
                        </a>
                        <button
                          type="button"
                          onClick={() => markMensajeLeido(msg.id, !msg.leido)}
                          className="font-ui cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-semibold"
                          style={{ borderColor: 'var(--acdc-border-strong)' }}
                        >
                          {msg.leido ? 'Marcar no leído' : 'Marcar leído'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMensajeContacto(msg.id)}
                          aria-label="Eliminar mensaje"
                          className="cursor-pointer rounded-sm border p-1.5"
                          style={{
                            borderColor: '#d97b73',
                            color: '#8f1d18',
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p
                      className="font-serif-body mt-3 whitespace-pre-line text-sm leading-relaxed"
                      style={{ color: 'var(--acdc-ink-muted)' }}
                    >
                      {msg.mensaje}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
