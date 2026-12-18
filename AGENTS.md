# AGENTS.md — `web-acdc`

## Propósito del proyecto
Web oficial en español de la **Asociación Cultural para la Degustación del Chicharrón (ACDC)**: reseñas de bares y restaurantes, puntuaciones individuales de socios, ranking permanente, recetario y archivo de actas.

## Arquitectura y decisiones acordadas
- **Stack técnico:** Frontend SPA en **React + Vite + TypeScript + Tailwind CSS** con capa de datos desacoplada (`DataRepository`: `MockRepository` en Fase 1 local y `SupabaseRepository` en Fase 2 con PostgreSQL + Auth cerrado + Storage).
- **Idioma:** Solo en español (`es-ES`).
- **Estanqueidad `Sev / Cad`:**
  - Conmutador discreto en cabecera (`Sev | Cad`, estilo selector de idioma) con rutas `/sev/...` y `/cad/...` (Sevilla por defecto).
  - **Estanco por ámbito (`sev` / `cad`):** reseñas, favoritos, ranking lateral izquierdo, recetas y textos específicos del ámbito. Nunca se mezclan contenidos entre Sevilla y Cádiz.
  - **Compartido entre ambos ámbitos:** los socios de la asociación (Diego, Guille y Emilio) y las **actas** de reuniones.
- **Sistema de puntuación:** Nota numérica de `0` a `10` (con 1 decimal) por cada socio. La ficha muestra las notas individuales y la **nota media calculada automáticamente con 1 decimal**, que ordena la barra lateral izquierda fija de Ranking.
- **Identidad visual:** Estética tradicional editorial/gastronómica basada en `Emblema-ACDC.png`. Sevilla en tonos pergamino cálido, grana/burdeos y oro/albero; Cádiz más luminoso con acentos azul marino clásico.
- **Acceso de socios:** Registro cerrado (solo miembros de la ACDC). En Fase 1 funciona con sesión local de prueba; en Fase 2 con Supabase Auth y RLS.

## Reglas de trabajo
1. **Carpeta `legacy/` solo como referencia:** Tratar `legacy/` estrictamente como solo lectura. No borrar ni editar sus archivos; cualquier asset usado por la web debe copiarse optimizado a `public/`.
2. **Sin contenido inventado de relleno:** En datos de ejemplo iniciales, incluir únicamente una entrada de muestra claramente etiquetada (*"Reseña de ejemplo"*, *"Receta de ejemplo"*, *"Acta de ejemplo"*) en lugar de inventar bares o actas ficticias.
3. **Medios y secretos:** Optimizar imágenes antes de publicar y nunca subir claves reales de APIs, `.env` ni contraseñas de producción al repositorio.
4. **Rama principal:** Trabajar sobre `main`.
