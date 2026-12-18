import { Link, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Header } from './Header';
import { LoginModal } from './LoginModal';
import { RankingMobileBar, RankingSidebarDesktop } from './RankingSidebar';

export function Layout() {
  const { ambito, toast } = useApp();

  return (
    <div
      data-ambito={ambito}
      className="ambito-root flex min-h-screen flex-col transition-colors duration-300"
      style={{
        backgroundColor: 'var(--acdc-bg)',
        color: 'var(--acdc-ink)',
      }}
    >
      <Header />
      <RankingMobileBar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-7 px-4 py-6 sm:px-6 lg:py-8">
        <RankingSidebarDesktop />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>

      <footer
        className="mt-10 border-t-2 py-6"
        style={{
          backgroundColor: 'var(--acdc-header-bg)',
          borderColor: 'var(--acdc-accent)',
          color: 'var(--acdc-header-muted)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <p
            className="font-display text-sm font-bold"
            style={{ color: 'var(--acdc-header-ink)' }}
          >
            A.C.D.C. — Asociación Cultural para la Degustación del Chicharrón
          </p>
          <div className="font-ui flex items-center gap-4 text-xs">
            <Link
              to={`/${ambito}/contacto?tipo=sugerencia_local`}
              className="hover:underline"
              style={{ color: 'var(--acdc-header-ink)' }}
            >
              Sugerir local
            </Link>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <Link
              to={`/${ambito}/contacto?tipo=solicitud_socio`}
              className="hover:underline"
              style={{ color: 'var(--acdc-header-ink)' }}
            >
              Solicitar ser socio
            </Link>
          </div>
        </div>
      </footer>

      <LoginModal />

      {toast && (
        <div
          role="status"
          className="font-ui fixed right-4 bottom-4 z-50 max-w-sm rounded-sm border px-4 py-3 text-sm font-medium shadow-xl"
          style={{
            backgroundColor:
              toast.tone === 'error' ? '#8f1d18' : 'var(--acdc-header-bg)',
            borderColor: 'var(--acdc-accent)',
            color: '#fffdf8',
          }}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
