# Guía de puesta en marcha — Fase 2 (Supabase + Correo de Contacto)

El código de la web ya está 100 % preparado para conectarse a **Supabase** y enviar los formularios de **Contacto** a tu correo electrónico. Cuando rellenes el archivo `.env`, la aplicación cambia automáticamente del modo local a Supabase sin tocar código.

---

## Paso 1 — Crear proyecto gratuito en Supabase
1. Entra en [supabase.com](https://supabase.com/) y crea un proyecto nuevo (plan gratuito, región recomendada: `West EU (Ireland)` o `Central EU (Frankfurt)`).
2. Ve a **Authentication → Sign In / Providers → Email** y **desactiva** la opción **Allow new users to sign up** (*registro cerrado* para que nadie ajeno pueda registrarse).
3. Ve a **SQL Editor**, abre el contenido de `supabase/schema.sql`, pégalo entero y pulsa **Run**.
   - Esto crea todas las tablas (`miembros`, `resenas`, `puntuaciones_resena`, `recetas`, `actas`, `mensajes_contacto`), la vista de ranking, las políticas RLS, el bucket de fotos/PDFs (`acdc-media`) y los perfiles de **Diego**, **Guille** y **Emilio**.
   - *(Opcional)* Si quieres empezar con la entrada única de ejemplo en cada sección, ejecuta también `supabase/seed_ejemplo.sql`.

---

## Paso 2 — Dar de alta a Diego, Guille y Emilio
1. En Supabase ve a **Authentication → Users → Add user → Create new user** (marca **Auto Confirm User**).
2. Crea las 3 cuentas con sus correos (o ficticios tipo `diego@acdc.local`, `guille@acdc.local`, `emilio@acdc.local`) y las contraseñas iniciales:
   - **Diego:** `Diego_1234`
   - **Guille:** `Guille_1234`
   - **Emilio:** `Emilio_1234`
3. Vincula los 3 usuarios con sus perfiles ejecutando este bloque en el **SQL Editor** (sustituyendo los correos por los que hayas usado):

```sql
update public.miembros m
set auth_user_id = u.id
from auth.users u
where (m.username = 'Diego'  and u.email = 'diego@acdc.local')
   or (m.username = 'Guille' and u.email = 'guille@acdc.local')
   or (m.username = 'Emilio' and u.email = 'emilio@acdc.local');
```

> Una vez conectados, cada socio podrá cambiar su contraseña desde el botón con su nombre en la cabecera (*Cambiar contraseña*).

---

## Paso 3 — Configurar el envío por correo del formulario de Contacto
Para que todas las **sugerencias de local**, **solicitudes de socio** y mensajes lleguen directamente a tu bandeja de entrada (con botón *Responder* hacia el remitente):

1. Entra en [web3forms.com](https://web3forms.com/) (gratuito, sin tarjeta ni servidor).
2. Introduce tu dirección de correo electrónico y pulsa **Create Access Key**.
3. Copia la clave que te llegará al correo y pégala en `VITE_WEB3FORMS_ACCESS_KEY`.

*(Además, cada mensaje queda guardado automáticamente como copia de seguridad en la tabla `mensajes_contacto`, visible en el buzón privado de la pestaña Contacto cuando inicias sesión como socio).*

---

## Paso 4 — Variables de entorno locales (`.env`)
1. Copia `.env.example` a `.env` en la raíz del proyecto (`.env` está ignorado en `.gitignore` y nunca se sube a GitHub).
2. En Supabase ve a **Project Settings → API** y copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
3. Si usaste correos `@acdc.local`, pon `VITE_AUTH_EMAIL_DOMAIN=acdc.local` para poder iniciar sesión escribiendo simplemente `Diego`, `Guille` o `Emilio`.
4. Reinicia el servidor local (`npm.cmd run dev`).

Cuando pases a **Fase 3 (despliegue en Vercel o Cloudflare Pages)**, solo tendrás que introducir estas mismas variables en el panel del hosting.
