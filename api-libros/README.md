# 📚 API Libros — Express + PostgreSQL (lista para producción)

API REST sencilla de gestión de libros, construida con **Node.js + Express** y **PostgreSQL**, preparada para producción siguiendo buenas prácticas DevOps: variables de entorno, monitoreo, backups y despliegue automatizado (CI/CD).

Este proyecto fue desarrollado como actividad práctica para experimentar un flujo de trabajo DevOps real: desde la construcción del backend hasta su publicación y mantenimiento en la nube. Parte del código se generó con apoyo de herramientas de Inteligencia Artificial.

---

## 🧱 Arquitectura del proyecto

```
api-libros/
├── server.js                    # Punto de entrada del servidor
├── src/
│   ├── app.js                   # Configuración de Express, rutas y /health
│   ├── config/db.js             # Pool de conexión a PostgreSQL (usa variables de entorno)
│   ├── controllers/
│   │   └── libros.controller.js # Lógica de negocio (CRUD básico)
│   └── routes/
│       └── libros.routes.js     # Definición de rutas /api/libros
├── scripts/
│   └── initDb.js                # Inicializa la base de datos ejecutando sql/init.sql
├── sql/
│   └── init.sql                 # Esquema de la tabla "libros" + datos de ejemplo
├── tests/
│   └── health.test.js           # Pruebas automatizadas (usadas por el pipeline CI/CD)
├── docs/
│   └── BACKUP_PLAN.md           # Plan de respaldos documentado
├── .github/workflows/ci-cd.yml  # Pipeline de integración y despliegue continuo
├── .env.example                 # Variables de entorno requeridas (sin valores reales)
└── .gitignore
```

---

## 🚀 1. Ejecutar el proyecto en local

### Requisitos previos
- Node.js 18 o superior
- PostgreSQL 14+ (local o en un contenedor Docker)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/<tu-usuario>/api-libros.git
cd api-libros

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales locales de PostgreSQL

# 4. Crear la base de datos (si no existe) y luego inicializar el esquema
createdb api_libros
npm run db:init

# 5. Levantar el servidor en modo desarrollo
npm run dev
```

La API quedará disponible en `http://localhost:3000`.

### Endpoints disponibles

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Información general de la API |
| GET | `/health` | Estado de salud de la API y la conexión a la base de datos |
| GET | `/api/libros` | Lista todos los libros |
| GET | `/api/libros/:id` | Obtiene un libro por id |
| POST | `/api/libros` | Crea un nuevo libro (`titulo` y `autor` obligatorios) |

Ejemplo de creación:

```bash
curl -X POST http://localhost:3000/api/libros \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Rayuela","autor":"Julio Cortázar","anio_publicacion":1963,"genero":"Novela"}'
```

---

## 🔐 2. Variables de entorno

Todas las credenciales se gestionan mediante variables de entorno (ver `.env.example`). **Nunca** se almacenan contraseñas ni cadenas de conexión directamente en el código fuente ni se sube el archivo `.env` real al repositorio (está excluido en `.gitignore`).

En la plataforma cloud, estas variables se configuran desde su panel de administración ("Environment Variables"), no desde el código.

---

## ☁️ 3. Despliegue en la nube (Render)

1. Subir el repositorio a GitHub (público).
2. Entrar a [render.com](https://render.com) → **New +** → **Web Service** → conectar el repositorio.
3. Configuración del servicio:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
4. Crear una base de datos PostgreSQL en Render (**New +** → **PostgreSQL**) y copiar su `Internal Database URL`.
5. En el Web Service, agregar las variables de entorno (pestaña **Environment**):
   - `DATABASE_URL` → la URL interna generada por Render
   - `PG_SSL` → `true`
   - `NODE_ENV` → `production`
   - `CORS_ORIGIN` → dominio permitido (o `*` para pruebas)
6. Ejecutar `npm run db:init` una vez (por ejemplo desde el **Shell** de Render) para crear la tabla `libros`.
7. Al finalizar el despliegue, Render entrega una URL pública, por ejemplo: `https://api-libros.onrender.com`.
8. Verificar que la API responde correctamente: `https://api-libros.onrender.com/health`.

> El mismo procedimiento aplica, con variaciones menores en la interfaz, para Railway, Google Cloud Run o Azure App Service.

---

## 📈 4. Monitoreo

- El endpoint `GET /health` reporta el estado del servicio y de la conexión a la base de datos:
  ```json
  {
    "status": "ok",
    "uptime_segundos": 1234.5,
    "timestamp": "2026-08-02T10:00:00.000Z",
    "entorno": "production",
    "base_de_datos": "conectada"
  }
  ```
  Devuelve `200` cuando todo funciona correctamente y `503` cuando hay un problema (por ejemplo, la base de datos no responde).

- Se recomienda conectar este endpoint a un servicio externo de monitoreo (por ejemplo **UptimeRobot** o **Better Uptime**, gratuitos) que haga ping cada 5 minutos y notifique por correo/Slack si la API deja de responder.

---

## 💾 5. Plan de backups

El plan de respaldos completo (qué se respalda, frecuencia, almacenamiento y procedimiento de recuperación) está documentado en [`docs/BACKUP_PLAN.md`](./docs/BACKUP_PLAN.md).

---

## 🔄 6. Integración y despliegue continuo (CI/CD)

El pipeline está definido en [`.github/workflows/ci-cd.yml`](./.github/workflows/ci-cd.yml) y se ejecuta automáticamente en cada `push` a la rama `main`:

1. **Job `build-and-test`:** instala dependencias, verifica la sintaxis del proyecto y ejecuta las pruebas automatizadas (`tests/health.test.js`) contra una base de datos PostgreSQL temporal levantada en el propio workflow.
2. **Job `deploy`:** si las pruebas pasan y el push fue a `main`, dispara automáticamente el despliegue en Render mediante su *Deploy Hook*.

### Configurar el Secret necesario

En GitHub: **Settings → Secrets and variables → Actions → New repository secret**

| Nombre | Valor |
|---|---|
| `RENDER_DEPLOY_HOOK_URL` | URL del Deploy Hook, obtenida en Render: *Service → Settings → Deploy Hook* |

Sin este secret configurado, el job de despliegue se omite automáticamente (no falla el pipeline), quedando activa solo la validación continua.

---

## 🗂️ 7. Control de versiones

El desarrollo se realizó mediante commits incrementales y descriptivos (setup inicial, conexión a base de datos, endpoints CRUD, endpoint de salud, pipeline CI/CD, documentación), siguiendo buenas prácticas de trabajo colaborativo en Git.
