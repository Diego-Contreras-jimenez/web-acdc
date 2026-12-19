import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, Lock, Menu, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Ambito } from '../types/domain';
import { emblemaAmbito, etiquetaAmbitoChicharron } from '../utils/scoring';

export function Header() {
  const {
    ambito,
    currentMember,
    unreadMensajesCount,
    pendingBaresCount,
    setLoginModalOpen,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: `/${ambito}`, label: 'Inicio', end: true, badge: 0, privateOnly: false },
    { to: `/${ambito}/resenas`, label: 'Reseñas', end: false, badge: 0, privateOnly: false },
    { to: `/${ambito}/recetas`, label: 'Recetas', end: false, badge: 0, privateOnly: false },
    { to: `/${ambito}/actas`, label: 'Actas', end: false, badge: 0, privateOnly: false },
    {
      to: `/${ambito}/contacto`,
      label: 'Contacto',
      end: false,
      badge: currentMember ? unreadMensajesCount : 0,
      privateOnly: false,
    },
    ...(currentMember
      ? [
          {
            to: `/${ambito}/socios`,
            label: 'Zona Socios',
            end: false,
            badge: pendingBaresCount,
            privateOnly: true,
          },
        ]
      : []),
  ];

  const handleSwitchAmbito = (target: Ambito) => {
    if (target === ambito) return;

    const segments = location.pathname.split('/').filter(Boolean);
    const section = segments[1];

    if (!section) {
      navigate(`/${target}`);
    } else if (section === 'resenas') {
      navigate(`/${target}/resenas`);
    } else if (section === 'recetas') {
      navigate(`/${target}/recetas`);
    } else if (section === 'actas' || section === 'contacto' || section === 'socios') {
      const rest = segments.slice(1).join('/');
      navigate(`/${target}/${rest}`);
    } else {
      navigate(`/${target}`);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b-2 shadow-md"
      style={{
        backgroundColor: 'var(--acdc-header-bg)',
        borderColor: 'var(--acdc-accent)',
        color: 'var(--acdc-header-ink)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Marca + Emblema ACDC */}
        <Link
          to={`/${ambito}`}
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded border bg-black p-0.5 shadow-sm transition-transform group-hover:scale-[1.03] sm:h-14 sm:w-20"
            style={{ borderColor: 'var(--acdc-accent)' }}
          >
            <img
              src={emblemaAmbito(ambito, 'header')}
              alt={`Emblema ACDC (${etiquetaAmbitoChicharron(ambito)})`}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <span className="font-display block text-lg font-bold tracking-wide sm:text-xl">
              A.C.D.C.
            </span>
            <span
              className="font-ui hidden text-[11px] uppercase tracking-[0.14em] sm:block"
              style={{ color: 'var(--acdc-header-muted)' }}
            >
              {etiquetaAmbitoChicharron(ambito)}
            </span>
          </div>
        </Link>

        {/* Navegación principal escritorio */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `font-ui relative inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors xl:px-3 xl:text-sm ${
                  isActive ? 'text-white' : 'opacity-80 hover:opacity-100'
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? 'var(--acdc-header-ink)' : 'var(--acdc-header-muted)',
                borderBottom: isActive
                  ? '2px solid var(--acdc-accent)'
                  : '2px solid transparent',
              })}
            >
              {item.privateOnly && <Lock className="h-3 w-3 opacity-80" />}
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span
                  className="inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  style={{
                    backgroundColor: 'var(--acdc-accent)',
                    color: '#140f0d',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Utilidades derecha: Conmutador Frito | De Cai + Acceso Socios */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label="Seleccionar chicharrón frito o de Cádiz"
            className="font-ui flex items-center rounded border px-1 py-0.5 text-xs font-semibold tracking-wider"
            style={{
              backgroundColor: 'var(--acdc-header-surface)',
              borderColor: 'var(--acdc-header-border)',
            }}
          >
            <button
              type="button"
              onClick={() => handleSwitchAmbito('sev')}
              title="Chicharrón frito"
              aria-pressed={ambito === 'sev'}
              className="cursor-pointer rounded px-2 py-1 whitespace-nowrap transition-colors"
              style={
                ambito === 'sev'
                  ? {
                      backgroundColor: 'var(--acdc-accent)',
                      color: '#140f0d',
                    }
                  : {
                      color: 'var(--acdc-header-muted)',
                    }
              }
            >
              Frito
            </button>
            <span
              aria-hidden="true"
              className="mx-0.5 text-[10px] opacity-40"
              style={{ color: 'var(--acdc-header-muted)' }}
            >
              |
            </span>
            <button
              type="button"
              onClick={() => handleSwitchAmbito('cad')}
              title="Chicharrón de Cádiz"
              aria-pressed={ambito === 'cad'}
              className="cursor-pointer rounded px-2 py-1 whitespace-nowrap transition-colors"
              style={
                ambito === 'cad'
                  ? {
                      backgroundColor: '#3a7cb5',
                      color: '#ffffff',
                    }
                  : {
                      color: 'var(--acdc-header-muted)',
                    }
              }
            >
              De Cai
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLoginModalOpen(true)}
            className="font-ui flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:brightness-110"
            style={{
              backgroundColor: currentMember
                ? 'var(--acdc-primary)'
                : 'transparent',
              borderColor: currentMember
                ? 'var(--acdc-accent)'
                : 'var(--acdc-header-border)',
              color: 'var(--acdc-header-ink)',
            }}
            title={
              currentMember
                ? `Cuenta de ${currentMember.nombre}`
                : 'Acceso para socios'
            }
          >
            {currentMember ? (
              <>
                <UserCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="max-w-[96px] truncate">{currentMember.nombre}</span>
              </>
            ) : (
              <>
                <KeyRound className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Socios</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex cursor-pointer items-center justify-center rounded border p-1.5 lg:hidden"
            style={{
              borderColor: 'var(--acdc-header-border)',
              color: 'var(--acdc-header-ink)',
            }}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Navegación móvil desplegable */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="border-t px-4 py-3 lg:hidden"
          style={{
            backgroundColor: 'var(--acdc-header-surface)',
            borderColor: 'var(--acdc-header-border)',
          }}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className="font-ui flex items-center justify-between rounded px-3 py-2 text-sm font-semibold uppercase tracking-wider"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? 'var(--acdc-primary)' : 'transparent',
                  color: isActive ? '#ffffff' : 'var(--acdc-header-ink)',
                })}
              >
                <span className="inline-flex items-center gap-1.5">
                  {item.privateOnly && <Lock className="h-3.5 w-3.5 opacity-80" />}
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                    style={{ backgroundColor: 'var(--acdc-accent)', color: '#140f0d' }}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
