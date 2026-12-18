# Web ACDC — Asociación Cultural para la Degustación del Chicharrón

Sitio web oficial en español de reseñas de bares, puntuaciones de socios, ranking, recetario, actas y contacto de la **Asociación Cultural para la Degustación del Chicharrón (ACDC)**.

## Estado actual

- **Fase:** Fase 2 implementada en código (lista para conectar proyecto Supabase y envío de correo siguiendo [SETUP_FASE2.md](SETUP_FASE2.md)).
- **Stack técnico:** React + Vite + TypeScript + Tailwind CSS + Supabase (PostgreSQL, Auth cerrado, Storage).
- **Universos:** Sevilla (`Sev`, por defecto) y Cádiz (`Cad`), con actas compartidas.

## Arranque en local

```bash
npm install
npm run dev
```

Si existe `.env` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, la web trabaja automáticamente contra **Supabase**. Sin `.env`, funciona en modo local con datos de ejemplo.

## Estructura del proyecto

- `AGENTS.md`: Reglas y decisiones de arquitectura.
- `ROADMAP.md`: Plan por fases e hitos del proyecto.
- `SETUP_FASE2.md`: Guía paso a paso para activar Supabase y el correo de Contacto.
- `.env.example`: Plantilla de variables de entorno.
- `supabase/`: Esquema SQL (`schema.sql`) y carga opcional de ejemplos (`seed_ejemplo.sql`).
- `public/images/`: Activos públicos optimizados (emblema de la ACDC).
- `src/`: Código fuente de la aplicación React + TypeScript.
- `legacy/` *(ignorado por Git)*: Material original solo como referencia.
