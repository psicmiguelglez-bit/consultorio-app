# Puesta en marcha

## 1. Base de datos (Supabase)
1. En su proyecto de Supabase abra **SQL Editor → New query**.
2. Pegue todo el contenido de `supabase/migrations/0001_base.sql` y presione **Run**. Debe decir «Success».

## 2. Seguridad del acceso
1. **Authentication → Sign In / Providers → Email**: deje **Email** activado.
2. En **Authentication → Settings** (o *Sign In / Providers*), **desactive «Allow new users to sign up»**.
   Así nadie puede crearse una cuenta por su cuenta; los usuarios solo los crea usted.

## 3. Su usuario
1. **Authentication → Users → Add user → Create new user**.
2. Escriba su correo y una contraseña segura, y marque **Auto Confirm User**.
3. Abra **SQL Editor**, pegue `supabase/vincular_mi_usuario.sql`, cambie `SU_CORREO` por su correo y presione **Run**.
   Al final debe aparecer una fila con su nombre.

## 4. Publicar en Netlify
1. En Netlify: **Add new site → Import an existing project → GitHub → consultorio-app**.
2. En **Environment variables** agregue:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://etoyitibdngrobofvizz.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = su **Publishable key** (`sb_publishable_…`) o la **anon public**.
3. **Deploy**. Al terminar, Netlify da una dirección provisional (`algo.netlify.app`): pruebe entrar ahí.
4. **Domain management → Add a domain** → `app.centropsicologicoaquiyahora.org`.
   Como su dominio ya está en Netlify, se configura solo (puede tardar unos minutos en activarse el candado HTTPS).

## 5. En Supabase, permitir su dominio
**Authentication → URL Configuration**:
- *Site URL*: `https://app.centropsicologicoaquiyahora.org`
- *Redirect URLs*: agregue también la dirección provisional `https://algo.netlify.app`.
