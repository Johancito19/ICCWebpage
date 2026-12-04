# Conectar el Portal ICC con Supabase

## 1. Crear la base de datos

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Abre **SQL Editor → New query**, pega todo [`schema.sql`](./schema.sql) y pulsa **Run**.
   Se puede volver a ejecutar sin perder datos.

Esto crea las tablas, los roles, las reglas de seguridad (RLS), el bucket de archivos `portal` y carga el contenido que hoy está en `src/data`.

## 2. Crear el primer Coordinador

1. **Authentication → Users → Add user → Create new user**: escribe tu correo y contraseña y marca *Auto Confirm User*.
2. En el SQL Editor (cambia el correo y el nombre):

   ```sql
   update public.perfiles
      set rol = 'COORDINADOR', estado = 'activo', nombre = 'Tu Nombre'
    where correo = 'tu.correo@unicah.edu';
   ```

3. Recomendado: **Authentication → Sign In / Providers → Email** → desactiva *Allow new users to sign up*. Los demás usuarios se invitan desde el panel.

## 3. Variables de entorno

Copia `.env.example` como `.env.local` y llena los valores. Los encuentras en **Project Settings → API Keys** y **Data API**:

| Variable | Dónde está |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (o la anon key antigua) |
| `SUPABASE_SECRET_KEY` | Secret key (o service_role). **Solo servidor.** |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` en local, el dominio real en producción |

Reinicia `npm run dev` después de crear `.env.local`. En Vercel u otro hosting, agrega las mismas variables en su panel.

> Sin estas variables el sitio sigue funcionando con los datos estáticos y el login de demostración (solo en desarrollo).

## 4. Correos de invitación y recuperación

1. **Authentication → URL Configuration**
   - *Site URL*: la URL del sitio (`http://localhost:3000` en local).
   - *Redirect URLs*: agrega `http://localhost:3000/admin/auth/confirmar` y la del dominio real.
2. **Authentication → Email Templates**: cambia el enlace de estas plantillas.
   - **Invite user**:
     ```html
     <a href="{{ .SiteURL }}/admin/auth/confirmar?token_hash={{ .TokenHash }}&type=invite&next=/admin/activar">Crear mi contraseña</a>
     ```
   - **Reset password**:
     ```html
     <a href="{{ .SiteURL }}/admin/auth/confirmar?token_hash={{ .TokenHash }}&type=recovery&next=/admin/activar">Crear una nueva contraseña</a>
     ```

El correo gratuito de Supabase permite pocos envíos por hora. Para uso real configura un SMTP propio en **Project Settings → Authentication → SMTP**.

## Roles

| Acción | Editor | Coordinador |
|---|:-:|:-:|
| Ver el panel | ✅ | ✅ |
| Crear y editar hero, cifras, noticias, eventos, áreas, aliados, docentes, junta AEICC | ✅ | ✅ |
| Subir imágenes | ✅ | ✅ |
| Eliminar contenido | ❌ | ✅ |
| Misión/visión, datos de carrera, plan de estudios | ❌ | ✅ |
| Usuarios y accesos | ❌ | ✅ |

Las reglas se aplican en la base de datos (RLS), así que funcionan aunque alguien llame a la API directamente.

## Qué hay en el código

| Archivo | Para qué |
|---|---|
| `src/lib/supabase/` | Clientes de Supabase (servidor, navegador, público, admin), tipos y subida de archivos |
| `src/lib/auth/dal.ts` | Sesión del panel: `getAdminSession`, `requireAdminSession`, `requireCoordinador` |
| `src/proxy.ts` | Refresca la sesión y protege `/admin/*` |
| `src/lib/data/publico.ts` | Lecturas del sitio público (con datos estáticos de respaldo) |
| `src/lib/data/admin.ts` | Lecturas del panel (incluye borradores) |
| `src/lib/acciones/contenido.ts` | Guardar y eliminar contenido (`guardarNoticia`, `eliminarEvento`, …) |
| `src/lib/acciones/usuarios.ts` | Invitar, cambiar acceso, eliminar usuarios, recuperar contraseña |
| `src/app/admin/auth/confirmar` | Recibe los enlaces de los correos |
| `src/app/admin/activar` | El invitado crea su contraseña |

## Regenerar los tipos

Si cambias el esquema, regenera `database.types.ts`:

```bash
npx supabase gen types typescript --project-id <ID_PROYECTO> > src/lib/supabase/database.types.ts
```
