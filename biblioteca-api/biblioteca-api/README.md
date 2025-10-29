# Biblioteca API - Práctica

Estructura y código mínimo para una API de gestión de biblioteca usando Node.js, Express y PostgreSQL.

## Archivos incluidos
- db/schema.sql -> script para crear la base de datos
- src/ -> código fuente (controllers, routes, db, middlewares)
- package.json
- .env.example

## Pasos rápidos
1. Instala dependencias: `npm install`
2. Crea la BD y ejecuta `psql biblioteca -f db/schema.sql`
3. Copia `.env.example` a `.env` y ajusta `DATABASE_URL`
4. Ejecuta: `node src/server.js`
