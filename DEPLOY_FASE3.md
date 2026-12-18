# Guía de despliegue público — Fase 3 (Vercel / Cloudflare Pages)

La aplicación está preparada para publicarse gratis con HTTPS y soporte completo para las rutas `/sev/...` y `/cad/...` (gracias a `vercel.json` y `public/_redirects`).

---

## Paso 1 — Subir los cambios a GitHub
Comprueba que `.env` y `legacy/` **no** aparezcan en `git status` (están ignorados por `.gitignore`) y sube `main` a tu repositorio:

```bash
git push origin main
```

---

## Paso 2 — Publicar gratis en Vercel (recomendado, 2 minutos)
1. Entra en [vercel.com](https://vercel.com/) e inicia sesión con tu cuenta de **GitHub**.
2. Pulsa **Add New → Project** e importa el repositorio **`Diego-Contreras-jimenez/web-acdc`**.
3. Vercel detectará automáticamente **Vite** (`Build Command: npm run build`, `Output Directory: dist`). No hace falta cambiar nada ahí.
4. Despliega el apartado **Environment Variables** y añade las **4 variables** de tu `.env` local:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_AUTH_EMAIL_DOMAIN` → `acdc.local`
   - `VITE_WEB3FORMS_ACCESS_KEY`
5. Pulsa **Deploy**. En ~30 segundos tendrás la URL pública (por ejemplo `https://web-acdc.vercel.app`) lista para compartir con Guille, Emilio y cualquier visitante.

> **Alternativa (Cloudflare Pages):** Igual de gratuito. Conecta el mismo repositorio de GitHub, elige preset **Vite** (`npm run build` / `dist`), añade las mismas 4 variables de entorno y despliega (`public/_redirects` ya está incluido).

---

## Paso 3 — Registrar la URL pública en Supabase
Una vez tengas tu URL definitiva (ej. `https://web-acdc.vercel.app`):
1. Entra en tu proyecto de **Supabase → Authentication → URL Configuration**.
2. En **Site URL**, pon tu nueva URL pública (`https://web-acdc.vercel.app`).
3. En **Redirect URLs**, añade `https://web-acdc.vercel.app/**` (y deja `http://localhost:5173/**` para seguir probando en local).

---

## Actualizaciones futuras
- **Contenido (reseñas, notas, recetas, actas, fotos):** Se edita directamente desde la web pública iniciando sesión como socio. Se guarda en Supabase al instante, sin tocar Git ni redesplegar.
- **Diseño o nuevas funciones (código):** Cada `git push origin main` despliega automáticamente la nueva versión en segundos.
