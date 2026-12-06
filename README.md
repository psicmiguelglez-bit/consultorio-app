# consultorio-app

Plataforma piloto del consultorio del **Centro Psicológico Aquí y Ahora A.C.**
Se publicará en `app.centropsicologicoaquiyahora.org`.

- **Aplicación:** Next.js 15 (React, TypeScript)
- **Base de datos y acceso:** Supabase (PostgreSQL + Auth) con seguridad por fila (RLS)
- **Publicación:** Netlify (se publica sola con cada cambio en GitHub)

El sistema actual en Google Sheets sigue funcionando en paralelo hasta que este piloto esté probado.

## Puesta en marcha (una sola vez)
Ver [`docs/INSTALACION.md`](docs/INSTALACION.md).

## Avance
Ver [`docs/PLAN.md`](docs/PLAN.md).

## Trabajar en una computadora
```bash
cp .env.example .env.local   # y escriba la clave pública
npm install
npm run dev                  # http://localhost:3000
```
