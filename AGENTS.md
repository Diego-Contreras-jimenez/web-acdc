# AGENTS.md — `web-acdc`

## Propósito del proyecto
Web oficial en español de la **Asociación Cultural para la Degustación del Chicharrón (ACDC)** en Sevilla: reseñas de bares y tabernas, puntuaciones individuales de socios con historial de visitas, ranking permanente, recetario, convocatorias, archivo de actas y zona privada de socios.

## Arquitectura y decisiones acordadas
- **Stack técnico:** Frontend SPA en **React + Vite + TypeScript + Tailwind CSS** con capa de datos desacoplada (`DataRepository`: `MockRepository` en local y `SupabaseRepository` en producción con PostgreSQL + Auth cerrado + Storage).
- **Idioma:** Solo en español (`es-ES`).
- **Estanqueidad `Frito | De Cai` (ámbitos internos `sev` / `cad`):**
  - Todos los bares están en **Sevilla**; la separación distingue el tipo de chicharrón: **chicharrón frito** (`/sev/...`, por defecto) frente a **chicharrón de Cádiz** (`/cad/...`).
  - Conmutador discreto en cabecera (`Frito | De Cai`) manteniendo intactas las URLs `/sev/...` y `/cad/...`.
  - **Estanco por ámbito (`sev` / `cad`):** reseñas, favoritos, ranking lateral izquierdo, recetas, emblema y textos específicos del tipo de chicharrón.
  - **Compartido entre ambos ámbitos:** los socios de la asociación, las **actas**, las **convocatorias**, la lista interna de **bares pendientes** y el tablón de **mensajes entre socios**.
- **Sistema de puntuación y visitas:**
  - Nota numérica de `0` a `10` (con 1 decimal) únicamente por los socios que hayan participado en la cata, indicando siempre `1/3`, `2/3` o `3/3` socios.
  - **Historial de visitas / contador:** Al registrar una nueva visita (re-cata) a un bar ya reseñado, la valoración anterior se conserva en `historial_visitas` y se muestra la evolución (`+ / -`), contando siempre la visita más reciente para el Ranking.
- **Pseudónimos públicos:** El usuario de acceso (`username`) y la contraseña no cambian, pero el nombre visible (`nombre`) funciona como alias público editable por cada socio junto con su cargo y biografía.
- **Identidad visual:** Estética tradicional editorial/gastronómica basada en `Emblema-ACDC.png`. En modo *Frito*, tonos pergamino cálido, grana/burdeos y oro/albero con el emblema original; en modo *De Cai*, tonos más luminosos con acentos azul marino clásico y emblema alternativo con chicharrón de Cádiz en lonchas y limón en el centro (`public/images/emblema-acdc-cad*.jpg`).
- **Acceso de socios y Zona Socios:** Registro cerrado (solo miembros de la ACDC) con Supabase Auth y RLS. Al iniciar sesión aparece la pestaña **Zona Socios** (`/sev/socios`, `/cad/socios`) con la lista cronológica de bares pendientes de probar (alimentada automáticamente por trigger desde Contacto + alta manual) y el tablón privado de mensajes internos. En Inicio hay una tarjeta de convocatorias de próximas catas con casilla pública/privada.

## Historial de mejoras ejecutadas (desde `legacy/Sugerencias.txt`)
- **2026-12-19:**
  - Enfoque y textos cambiados a **Frito / De Cai** (bares de Sevilla por estilo de chicharrón) manteniendo URLs `/sev` y `/cad`, más nuevo emblema optimizado para *De Cai* (lonchas de chicharrón de Cádiz + limón en el rayo).
  - Pseudónimos públicos editables para cada socio sin alterar usuario/contraseña de acceso.
  - Participación parcial en catas (`1/3`, `2/3`, `3/3` socios) con cálculo de media solo entre participantes.
  - Contador de visitas e historial de re-catas en reseñas (conservando valoraciones anteriores, mostrando evolución y usando siempre la más reciente para el ranking).
  - Lista interna cronológica de bares pendientes de probar (solo socios, trigger automático desde sugerencias de Contacto + alta manual + botón "Crear reseña").
  - Tarjeta de convocatorias / próximas catas en portada con visibilidad pública o privada (`es_publica` protegido por RLS).
  - Tablón privado de mensajes internos entre socios en **Zona Socios** (invisible para no autenticados).
  - Migración SQL idempotente preparada en `supabase/migracion_v2.sql` y consolidada en `supabase/schema.sql`.

## Reglas de trabajo
1. **Carpeta `legacy/` solo como referencia (con excepción de `legacy/Sugerencias.txt`):** Tratar el resto de `legacy/` estrictamente como solo lectura; cualquier asset usado por la web debe copiarse optimizado a `public/`. El archivo `legacy/Sugerencias.txt` actúa como bandeja viva de mejoras del usuario: al ejecutar sus puntos, se eliminan de dicho archivo y se registran en este `AGENTS.md`.
2. **Sin contenido inventado de relleno:** En datos de ejemplo iniciales, incluir únicamente una entrada de muestra claramente etiquetada (*"Reseña de ejemplo"*, *"Receta de ejemplo"*, *"Acta de ejemplo"*) en lugar de inventar bares o actas ficticias.
3. **Medios y secretos:** Optimizar imágenes antes de publicar y nunca subir claves reales de APIs, `.env` ni contraseñas de producción al repositorio.
4. **Rama principal:** Trabajar sobre `main`.
