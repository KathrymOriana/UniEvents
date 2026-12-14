<div align="center">

<img src="docs/logo-unievents.jpg" alt="UniEvents" width="420">

### Plataforma web para la gestión de eventos académicos universitarios

![React](https://img.shields.io/badge/React-19-5b34b5?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-7c4dff?logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/pruebas-36%20Jest%20%2B%2011%20Cypress-5b34b5)

</div>

---

**UniEvents** centraliza la publicación, la inscripción y el seguimiento de conferencias, talleres, seminarios y actividades culturales o deportivas de una universidad. Es una aplicación React de una sola página que consume una API REST propia (Node.js + Express + PostgreSQL) y está pensada para tres tipos de usuario: **visitantes**, **participantes** (estudiantes y docentes) y **administradores**.

## Tabla de contenido

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Capturas de pantalla](#capturas-de-pantalla)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Variables de entorno](#variables-de-entorno)
- [Cuentas de demostración](#cuentas-de-demostración)
- [Scripts disponibles](#scripts-disponibles)
- [Pruebas](#pruebas)
- [API REST](#api-rest)
- [Reglas de negocio](#reglas-de-negocio)
- [Flujo de trabajo con Git](#flujo-de-trabajo-con-git)
- [Solución de problemas](#solución-de-problemas)
- [Autor](#autores)
- [Licencia](#licencia)

## Características

**Sitio público**
- Inicio con banner, categorías, próximos eventos y bloques temáticos.
- Catálogo con búsqueda por texto y filtro por categoría (los filtros viven en la URL y se pueden compartir).
- Detalle de evento con programa, ponentes, organizador, público objetivo, ocupación, eventos relacionados y botón para **agregar al calendario (.ics)**.
- Tema **claro y oscuro** y menú móvil que se abre de derecha a izquierda.

**Portal del participante (estudiante / docente)**
- Resumen con indicadores, actividad por mes, progreso y próximos eventos.
- Exploración de eventos con pestañas, filtros, paginación y vista en lista o cuadrícula.
- Inscripción con control de vacantes y cancelación con confirmación.

**Panel del administrador**
- Dashboard analítico con indicadores, variaciones mensuales y gráficas.
- CRUD de eventos con **subida de imagen de portada**, estados (borrador, publicado, cancelado, finalizado) y un único formulario para crear y editar.
- Registro de participantes y consulta de inscritos por evento.

**Transversales**
- Autenticación con roles y rutas protegidas; sesión mediante cookie `HttpOnly`.
- Estados de interfaz consistentes: cargando, error con reintento, vacío y éxito.
- HTML semántico, accesibilidad, diseño responsive y sistema de diseño con variables CSS.

## Tecnologías

| Capa | Tecnología |
| --- | --- |
| Frontend | React 19, Vite 6, React Router 7, Axios, Bootstrap 5.3, React Hook Form, React Hot Toast |
| Backend | Node.js 20+, Express 5, `pg`, Zod, bcryptjs, jsonwebtoken, Multer |
| Base de datos | PostgreSQL 17 (Docker) |
| Calidad | Jest, React Testing Library, Cypress |
| Herramientas | Visual Studio Code, Git y GitHub, GitHub Actions |

## Capturas de pantalla

| Inicio | Catálogo |
| --- | --- |
| ![Inicio](docs/screenshots/inicio.png) | ![Catálogo](docs/screenshots/catalogo.png) |

| Detalle del evento | Inicio de sesión |
| --- | --- |
| ![Detalle](docs/screenshots/detalle.png) | ![Login](docs/screenshots/login.png) |

| Dashboard (claro) | Dashboard (oscuro) |
| --- | --- |
| ![Dashboard claro](docs/screenshots/dashboard-claro.png) | ![Dashboard oscuro](docs/screenshots/dashboard-oscuro.png) |

## Arquitectura

```text
┌──────────────────────┐   HTTP / JSON    ┌──────────────────────┐   SQL    ┌──────────────┐
│  Cliente (React SPA) │ ───────────────► │  API REST (Express)  │ ───────► │ PostgreSQL 17│
│  páginas · hooks     │ ◄─────────────── │  rutas · middlewares │          │   (Docker)   │
│  servicios (Axios)   │  cookie HttpOnly │  reglas de negocio   │          └──────────────┘
└──────────────────────┘                  └──────────┬───────────┘
                                                     └── server/uploads (portadas)
```

- **Cliente:** presentación (páginas, layouts y componentes), estado (Context API, `useFetch`, React Hook Form) y servicios (Axios).
- **API:** rutas por recurso, middlewares de sesión, roles, validación (Zod) y subida de archivos (Multer), consultas SQL parametrizadas.
- **Seguridad:** contraseñas con hash (bcrypt), JWT de 8 horas en cookie `HttpOnly`, autorización por rol en cada endpoint sensible.

## Estructura del proyecto

```text
unievents/
├─ client/                      # Aplicación React
│  ├─ cypress/e2e/              # Pruebas funcionales (Cypress)
│  ├─ public/images/            # Logotipo e imágenes de eventos
│  └─ src/
│     ├─ components/            # common · layout · public · panel · charts
│     ├─ context/  hooks/       # AuthContext · useFetch · useTheme
│     ├─ pages/                 # public · participant · admin · panel
│     ├─ routes/                # AppRouter · ProtectedRoute
│     ├─ services/              # apiClient y servicios por recurso
│     ├─ styles/                # variables.css · global.css · public.css · panel.css · login.css
│     ├─ utils/  constants/
│     └─ test/                  # Pruebas de Jest + React Testing Library
├─ server/                      # API REST
│  └─ src/                      # config · db · middleware · routes · schemas · utils
├─ docs/                        # Logotipo y capturas
├─ docker-compose.yml           # PostgreSQL 17
└─ .github/workflows/ci.yml     # Integración continua
```

## Instalación y ejecución

### Requisitos

- [Node.js](https://nodejs.org/) **20 o superior**
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (para PostgreSQL)
- [Git](https://git-scm.com/)

### Pasos

```bash
# 1. Clonar e instalar dependencias (cliente y servidor)
git clone https://github.com/kathrymoriana/unievents.git
cd unievents
npm install

# 2. Crear el archivo de entorno del servidor
cp server/.env.example server/.env            # PowerShell: Copy-Item server/.env.example server/.env

# 3. Levantar PostgreSQL en Docker
npm run db:up

# 4. Crear tablas y cargar datos de ejemplo
npm run db:setup

# 5. Iniciar API y aplicación web
npm run dev
```

| Servicio | URL |
| --- | --- |
| Aplicación web | http://localhost:5173 |
| API REST | http://localhost:4000/api |
| Estado del servidor | http://localhost:4000/api/health |

## Variables de entorno

Archivo `server/.env` (se crea a partir de `server/.env.example`; **nunca se sube a GitHub**):

| Variable | Descripción | Valor de ejemplo |
| --- | --- | --- |
| `PORT` | Puerto de la API | `4000` |
| `CLIENT_URL` | Origen permitido para CORS | `http://localhost:5173` |
| `DATABASE_URL` | Conexión a PostgreSQL | `postgres://unievents:unievents@localhost:5432/unievents` |
| `JWT_SECRET` | Clave para firmar la sesión (cámbiala por una larga y aleatoria) | — |

En desarrollo, Vite redirige `/api` y `/uploads` a la API, por lo que el cliente no necesita variables propias.

## Cuentas de demostración

Se crean con `npm run db:setup` y **son solo para desarrollo**:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@unievents.edu.pe` | `Admin123!` |
| Estudiante | `ana@unievents.edu.pe` | `Student123!` |
| Docente | `luis@unievents.edu.pe` | `Teacher123!` |

## Scripts disponibles

Desde la raíz del repositorio:

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia API y aplicación web en paralelo |
| `npm run db:up` | Levanta PostgreSQL con Docker Compose |
| `npm run db:setup` | Crea el esquema y los datos de ejemplo |
| `npm test` | Ejecuta las pruebas de Jest |
| `npm run test:coverage` | Pruebas con reporte de cobertura (`client/coverage`) |
| `npm run test:e2e` | Pruebas de Cypress en consola (requiere `npm run dev` activo) |
| `npm run build` | Compila el cliente para producción |

## Pruebas

| Nivel | Herramienta | Alcance |
| --- | --- | --- |
| Unitarias | Jest + React Testing Library | Componentes, utilidades y gráficos |
| Integración | Jest + React Testing Library | Páginas con servicios simulados, rutas protegidas, formularios y errores |
| Funcionales (E2E) | Cypress | Catálogo, autenticación y permisos, inscripción completa y CRUD de eventos |

```bash
npm test                    # 8 suites · 36 pruebas
npm run test:coverage       # reporte en client/coverage/lcov-report/index.html
npm run dev                 # en una terminal…
npm run test:e2e            # …y Cypress en otra (11 casos)
npm -w client run cy:open    # modo interactivo
```

## API REST

| Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Público | Inicia sesión |
| POST | `/api/auth/logout` | Autenticado | Cierra sesión |
| GET | `/api/auth/me` | Autenticado | Usuario de la sesión |
| GET | `/api/categories` | Público | Categorías |
| GET | `/api/events` | Público | Lista y filtra eventos (`search`, `category`) |
| GET | `/api/events/:id` | Público | Detalle del evento |
| POST · PUT · DELETE | `/api/events[/:id]` | Administrador | Crear, actualizar y eliminar (multipart con imagen) |
| GET | `/api/events/:id/registrations` | Administrador | Inscritos del evento |
| GET | `/api/registrations/me` | Autenticado | Mis inscripciones |
| POST | `/api/registrations` | Estudiante / docente | Inscribirse |
| DELETE | `/api/registrations/:id` | Autenticado | Cancelar inscripción propia |
| GET · POST | `/api/admin/participants` | Administrador | Listar y registrar participantes |
| GET | `/api/admin/stats` | Administrador | Indicadores del dashboard |

Códigos habituales: `400` datos inválidos, `401` sin sesión, `403` sin permisos, `404` no existe, `409` conflicto (ya inscrito, sin vacantes, evento con inscripciones).

## Reglas de negocio

- Un usuario no puede inscribirse dos veces en el mismo evento.
- No se puede superar la capacidad: la comprobación se hace en el servidor dentro de una transacción con bloqueo de fila.
- Solo se admiten inscripciones en eventos **publicados** que aún no comenzaron.
- Un evento con inscripciones no se elimina: se cambia a *Cancelado* para conservar el historial.
- Solo el administrador gestiona eventos y participantes.
- Las portadas deben ser PNG, JPG, WEBP o GIF de hasta 3 MB.

## Solución de problemas

| Problema | Solución |
| --- | --- |
| `No se pudo preparar la base de datos` | Verifica que Docker Desktop esté en ejecución y que el contenedor esté activo (`docker compose ps`). |
| El puerto `5432` está ocupado | Cambia el puerto publicado en `docker-compose.yml` y actualiza `DATABASE_URL`. |
| `Cannot find module …` tras actualizar el código | Ejecuta `npm install` en la raíz. |
| La instalación de Cypress tarda mucho | Es normal en la primera vez (descarga su binario). Para omitirlo: `npm install --ignore-scripts`. |
| No se ven las imágenes de un evento | Comprueba que el archivo exista en `client/public/images/events/`; si falta, se muestra un degradado de respaldo. |

## Autores

| Integrante |
| --- |
| Kathrym Oriana Paredes Calisaya |

## Licencia

Distribuido bajo la licencia MIT. Consulta [`LICENSE`](LICENSE) para más información.