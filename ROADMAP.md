# ROADMAP — Web ACDC

## Fase 0 — Organización inicial y definición
- [x] Estructura base del repositorio (`README.md`, `AGENTS.md`, `ROADMAP.md`, `.gitignore`).
- [x] Inicialización de Git en rama `main`.
- [x] Definir arquitectura técnica (React + Vite + TypeScript + Tailwind + Supabase), identidad visual tradicional (`Sev` / `Cad`), estanqueidad de contenidos, escala de notas (`0–10`, 1 decimal) y socios iniciales (Diego, Guille, Emilio).
- [x] Enlazar repositorio remoto (GitHub/GitLab).

## Fase 1 — MVP navegable en local y mejoras funcionales
- [x] Inicializar aplicación React + Vite + TypeScript + Tailwind CSS.
- [x] Copiar y optimizar el emblema desde `legacy/Emblema-ACDC.png` a `public/images/` (manteniendo `legacy/` intacta).
- [x] Implementar identidad visual tradicional con variación luminosa/azul marino para Cádiz (`Cad`) y pergamino/grana/albero para Sevilla (`Sev`).
- [x] Implementar conmutador discreto `Sev | Cad` en cabecera (`/sev/...` y `/cad/...`) con estanqueidad total en reseñas, favoritos, ranking y recetas, y actas compartidas.
- [x] Implementar barra lateral izquierda persistente de **Ranking** (adaptada a drawer en móvil).
- [x] Construir las secciones principales (**Inicio** con definición RAE, **Reseñas** con *Nuestros Favoritos* y casillas *Para comer allí / Para llevar* y *Caseros / Traídos de otro sitio*, **Recetas**, **Actas** y **Contacto** con sugerencias de local, solicitud de socio y mensaje general).
- [x] Limpiar textos redundantes y mantener una única entrada de ejemplo por colección.

## Fase 2 — Backend real con Supabase y correo de contacto
- [x] Crear esquema SQL reproducible (`supabase/schema.sql` y `supabase/seed_ejemplo.sql`) con tablas, vista de ranking, políticas RLS y bucket de Storage (`acdc-media`).
- [x] Implementar `SupabaseRepository` (PostgreSQL, Auth cerrado con cambio de contraseña y subida optimizada a Storage) con conmutación automática vía `.env`.
- [x] Implementar envío por correo directo en Contacto (Web3Forms / Formspree) con respaldo en `mensajes_contacto` y buzón privado para socios.
- [x] Documentar la activación paso a paso en `SETUP_FASE2.md` y `.env.example`.
- [x] Crear el proyecto en Supabase, ejecutar `supabase/schema.sql`, dar de alta a Diego, Guille y Emilio y configurar `.env` con las claves reales.

## Fase 3 — Despliegue gratuito y puesta en producción
- [x] Preparar configuración de despliegue SPA (`vercel.json`, `public/_redirects`, optimización de chunks en Vite y `DEPLOY_FASE3.md`).
- [ ] Subir `main` a GitHub y desplegar en Vercel o Cloudflare Pages con las variables de entorno configuradas.
- [ ] Registrar la URL pública en Supabase (`Authentication -> URL Configuration`) y compartir con Diego, Guille y Emilio.

## Fase 4 — Evolución (opcional)
- [ ] Mapa interactivo de bares filtrado por `Sev / Cad`.
- [ ] Comparador y premios anuales de la ACDC.
- [ ] Gestión ampliada de galería y nuevos ámbitos si la asociación crece.
