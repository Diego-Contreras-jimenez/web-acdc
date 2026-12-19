import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Lock, LogOut, ShieldCheck, UserPen, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function LoginModal() {
  const {
    repositoryMode,
    loginModalOpen,
    setLoginModalOpen,
    currentMember,
    login,
    logout,
    changePassword,
    updateMiembroPerfil,
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [aliasDraft, setAliasDraft] = useState('');
  const [aliasSaving, setAliasSaving] = useState(false);

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (currentMember) {
      setAliasDraft(currentMember.nombre);
    }
  }, [currentMember]);

  if (!loginModalOpen) return null;

  const close = () => {
    setError(null);
    setPwdMsg(null);
    setLoginModalOpen(false);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await login(identifier, password);
      if (res.ok) {
        setIdentifier('');
        setPassword('');
        setLoginModalOpen(false);
      } else {
        setError(res.error ?? 'No se pudo iniciar sesión.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (newPwd !== confirmPwd) {
      setPwdMsg({ text: 'La nueva contraseña y su confirmación no coinciden.', ok: false });
      return;
    }
    const res = await changePassword(currentPwd, newPwd);
    if (res.ok) {
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdMsg({ text: 'Contraseña actualizada correctamente.', ok: true });
    } else {
      setPwdMsg({ text: res.error ?? 'No se pudo cambiar la contraseña.', ok: false });
    }
  };

  const handleSaveAlias = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentMember) return;
    const clean = aliasDraft.trim();
    if (!clean) return;
    setAliasSaving(true);
    try {
      await updateMiembroPerfil(currentMember.id, {
        nombre: clean,
        cargo: currentMember.cargo,
        biografia: currentMember.biografia,
      });
    } finally {
      setAliasSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    close();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Acceso de socios"
    >
      <div
        className="classic-card relative w-full max-w-md rounded-sm p-6"
        style={{ backgroundColor: 'var(--acdc-surface)' }}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 cursor-pointer rounded p-1 opacity-70 hover:opacity-100"
        >
          <X className="h-5 w-5" />
        </button>

        {!currentMember ? (
          <>
            <div className="mb-4 flex items-center gap-2.5">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--acdc-primary-soft)',
                  color: 'var(--acdc-primary)',
                }}
              >
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">Acceso de Socios</h2>
                <p
                  className="font-ui text-xs"
                  style={{ color: 'var(--acdc-ink-muted)' }}
                >
                  Exclusivo para miembros de la ACDC
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Usuario
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Usuario o socio"
                  className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>

              <div>
                <label className="font-ui mb-1 block text-xs font-semibold uppercase tracking-wider">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  className="font-serif-body w-full rounded-sm border px-3 py-2 text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
              </div>

              {error && (
                <p
                  className="font-ui rounded border px-3 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: '#fdecea',
                    borderColor: '#d97b73',
                    color: '#8f1d18',
                  }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="font-ui w-full cursor-pointer rounded-sm px-4 py-2.5 text-sm font-semibold uppercase tracking-wider transition-colors disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--acdc-primary)',
                  color: 'var(--acdc-primary-ink)',
                }}
              >
                {submitting ? 'Verificando…' : 'Iniciar sesión'}
              </button>
            </form>

            {repositoryMode === 'local' && (
              <p
                className="font-ui mt-4 rounded-sm border p-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--acdc-surface-alt)',
                  borderColor: 'var(--acdc-border)',
                  color: 'var(--acdc-ink-muted)',
                }}
              >
                Modo local activo (sin variables de Supabase en <code>.env</code>).
              </p>
            )}
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--acdc-primary-soft)',
                  color: 'var(--acdc-primary)',
                }}
              >
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">
                  {currentMember.nombre}
                </h2>
                <p
                  className="font-ui text-xs"
                  style={{ color: 'var(--acdc-ink-muted)' }}
                >
                  {currentMember.cargo} · Usuario de acceso: <strong>{currentMember.username}</strong>
                </p>
              </div>
            </div>

            <div
              className="mb-4 border-t pt-4"
              style={{ borderColor: 'var(--acdc-border)' }}
            >
              <h3 className="font-ui mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <UserPen className="h-3.5 w-3.5" />
                Alias público (pseudónimo)
              </h3>
              <form onSubmit={handleSaveAlias} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={aliasDraft}
                  onChange={(e) => setAliasDraft(e.target.value)}
                  placeholder="Tu pseudónimo público"
                  className="font-serif-body flex-1 rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
                <button
                  type="submit"
                  disabled={aliasSaving || !aliasDraft.trim()}
                  className="font-ui cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--acdc-surface-alt)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                >
                  {aliasSaving ? '…' : 'Guardar'}
                </button>
              </form>
              <p
                className="font-ui mt-1 text-[11px]"
                style={{ color: 'var(--acdc-ink-soft)' }}
              >
                Solo cambia el nombre mostrado en la web; tu usuario de acceso sigue siendo «{currentMember.username}».
              </p>
            </div>

            <div
              className="mb-5 border-y py-4"
              style={{ borderColor: 'var(--acdc-border)' }}
            >
              <h3 className="font-ui mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Lock className="h-3.5 w-3.5" />
                Cambiar contraseña
              </h3>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="password"
                  required
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="Contraseña actual"
                  className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
                <input
                  type="password"
                  required
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="Nueva contraseña (mín. 6 caracteres)"
                  className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
                <input
                  type="password"
                  required
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  placeholder="Confirmar nueva contraseña"
                  className="font-serif-body w-full rounded-sm border px-3 py-1.5 text-sm"
                  style={{
                    backgroundColor: 'var(--acdc-bg)',
                    borderColor: 'var(--acdc-border-strong)',
                  }}
                />
                {pwdMsg && (
                  <p
                    className="font-ui text-xs font-medium"
                    style={{ color: pwdMsg.ok ? '#1d6b3b' : '#9b1b16' }}
                  >
                    {pwdMsg.text}
                  </p>
                )}
                <button
                  type="submit"
                  className="font-ui cursor-pointer rounded-sm border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--acdc-surface-alt)',
                    borderColor: 'var(--acdc-border-strong)',
                    color: 'var(--acdc-ink)',
                  }}
                >
                  Guardar contraseña
                </button>
              </form>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="font-ui flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--acdc-primary)',
                color: 'var(--acdc-primary-ink)',
              }}
            >
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </button>
          </>
        )}
      </div>
    </div>
  );
}
