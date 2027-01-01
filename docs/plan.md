# Plan de implementación — Sala 15

> Basado en `docs/documentacion-plataforma-cortometrajes.md` (versión 0.3, borrador) · Creado el 22/12/2026 · Actualizado el 23/12/2026
>
> Plan vivo: se actualiza cuando llegan decisiones del promotor o cuando una tarea resulta mayor de lo previsto.

## Cómo usar este plan

### Estructura

- **Etapas** (0–9): las mismas fases del apartado 14 del documento. Aquí se llaman _etapas_ para no confundirlas con las fases cortas.
- **Fases**: bloques cortos dentro de cada etapa. Cada fase es **una rama `feature/...` y un pull request**.
- **Tareas**: la unidad de trabajo. Cada tarea es **un commit** (Conventional Commits) que se puede revisar de una sentada.

### Tamaño de una tarea

- Objetivo orientativo: entre 50 y 250 líneas escritas a mano. No cuentan el código que generan los CLI (Nest, Angular, Ionic), los `package-lock.json` ni el SQL que genera Prisma, aunque también se revisan.
- Si una tarea crece más de la cuenta, se parte en dos antes de seguir.

### Ciclo de cada tarea

1. Antes de escribir código: qué se va a hacer, qué conceptos entran y por qué se hace así.
2. Implementación. En la lógica de negocio, primero el test que falla (TDD).
3. Revisión: lees el diff y preguntas lo que no entiendas. No se pasa a la siguiente tarea hasta que esté claro.
4. Commit cuando des el visto bueno.

Al terminar cada fase: pull request, CI en verde y fusión en `main`. La fusión la haces tú.

**Una tarea está hecha cuando** sus tests pasan, el lint y el build no dan errores y, si tiene interfaz, se ha comprobado a mano. Desde la etapa 1, fusionar en `main` despliega en la demo.

### Marcas

| Marca      | Significado                                                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| (TDD)      | Se empieza por el test                                                                                                                             |
| (VPS)      | Se trabaja en el servidor. Lo haces tú, o yo con tu autorización expresa en esa sesión                                                             |
| (ADR)      | Termina con un registro de decisión en `docs/adr/`                                                                                                 |
| (Decisión) | Depende de una decisión pendiente: ver [Decisiones que bloquean tareas](#decisiones-que-bloquean-tareas)                                           |
| (Añadida)  | No está en el documento; se añade por buenas prácticas: ver [Tareas añadidas](#tareas-añadidas-que-no-están-en-el-documento)                       |
| (Opus)     | Diseño de base, seguridad, dinero o trampas sutiles: se hace con Opus. Antes de empezarla, Claude avisa para cambiar de modelo (`/model`) y espera |

### Nivel de detalle

Las etapas 0 a 7 están detalladas tarea a tarea. Las etapas 8 y 9 están en esbozo, porque su orden depende del promotor, y se detallan al llegar. Es lo que haría una persona: planificar en detalle lo cercano y a grandes rasgos lo lejano.

## Desviaciones respecto al apartado 14

Al ordenar las tareas aparecen dependencias que obligan a mover algunas piezas:

1. **El login se adelanta a la etapa 2.** El panel de administración se despliega en una URL pública desde la etapa 2, así que tiene que estar protegido desde el primer día. En la etapa 2 se construyen el login, los JWT y los refresh tokens rotativos, con un admin creado por comando. El registro público, la verificación de email y la recuperación de contraseña siguen en la etapa 4.
2. **La tabla `users` nace en la etapa 2**: cada corto necesita su propietario (`uploaded_by`) y el admin necesita iniciar sesión.
3. **La máquina de estados de los cortos va en la etapa 3.** Sin vídeo no existen `processing` ni `ready`. En la etapa 2, los cortos publicados vienen de los datos de prueba (seed) y el admin crea borradores.
4. **Reproducir exige sesión desde la etapa 4.** En la etapa 3 cualquiera puede reproducir (todo es gratis). En la etapa 4 llegan las sesiones de reproducción, que necesitan un usuario. El bloqueo por suscripción llega en la etapa 5, como dice el documento.

## Mapa del plan

| Etapa                                                     | Fases    | Resultado                                                      |
| --------------------------------------------------------- | -------- | -------------------------------------------------------------- |
| [0. Cimientos](#etapa-0--cimientos)                       | 0.1–0.5  | El proyecto arranca y el CI pasa                               |
| [1. Esqueleto desplegado](#etapa-1--esqueleto-desplegado) | 1.1–1.4  | Un enlace público que funciona                                 |
| [2. Catálogo](#etapa-2--catálogo)                         | 2.1–2.10 | Catálogo navegable en los idiomas activos, con admin protegido |
| [3. Vídeo](#etapa-3--vídeo)                               | 3.1–3.6  | Se ven cortos (todos gratis por ahora)                         |
| [4. Usuarios](#etapa-4--usuarios)                         | 4.1–4.7  | Cuentas y "continuar viendo"                                   |
| [5. Pagos](#etapa-5--pagos)                               | 5.1–5.5  | Suscripción funcional                                          |
| [6. Cuenta y RGPD](#etapa-6--cuenta-y-rgpd)               | 6.1–6.5  | **Demo pública completa**                                      |
| [7. Apps](#etapa-7--apps)                                 | 7.1–7.2  | Apps en las tiendas                                            |
| [8. Extras](#etapa-8--extras-esbozo)                      | Esbozo   | Diferenciación                                                 |
| [9. Cineastas](#etapa-9--cineastas-esbozo)                | Esbozo   | Cineastas invitados suben sus cortos                           |

## Etapa 0 — Cimientos

**Resultado:** el proyecto arranca en local y el CI pasa.

### Fase 0.1 — Repositorio y monorepo

**Conceptos:** npm workspaces, por qué un monorepo, ADRs.

- [x] **0.1.1** Ficheros base de la raíz: ampliar `.gitignore` (`node_modules`, `dist`, `coverage`, `.env`), `.editorconfig`, `.nvmrc` con la versión LTS de Node y un `README.md` mínimo.
- [x] **0.1.2** `package.json` raíz con npm workspaces (`apps/*`, `libs/*`) y las carpetas `apps/`, `libs/` e `infra/`. Comprobación: `npm install` en la raíz funciona.
- [x] **0.1.3** Prettier compartido en la raíz, con los scripts `format` y `format:check`.
- [x] **0.1.4** (ADR) Carpeta `docs/adr/` con plantilla, ADR-0001 "Registrar las decisiones de arquitectura" y ADR-0002 "Monorepo con npm workspaces, sin Nx".

### Fase 0.2 — API "hola mundo" (NestJS)

**Conceptos:** módulos, controladores y proveedores de NestJS; inyección de dependencias; tests con Supertest.

- [x] **0.2.1** Generar `apps/api` con el CLI de Nest dentro del workspace, con Oxlint y Vitest, que son los que trae el CLI de Nest 12 (proyecto ESM). Se retira lo que no se necesita: la telemetría `@nestjs/observe`, `@nestjs/mau`, los ficheros para agentes y el README generados. Revisión guiada de lo que genera.
- [x] **0.2.2** Prefijo global `/api/v1` y `GET /api/v1/health` → `{ status: "ok" }`, con su test (Supertest).
- [x] **0.2.3** (Añadida) Configuración tipada con `@nestjs/config`: las variables de entorno se validan al arrancar y la API no arranca si falta alguna. `.env.example` sin valores reales.
- [x] **0.2.4** Documentación automática con Swagger en `/api/docs`.

### Fase 0.3 — Cliente "hola mundo" (Angular + Ionic)

**Conceptos:** componentes standalone, rutas, Ionic, proxy de desarrollo, `HttpTestingController`.

- [x] **0.3.1** Generar `apps/client` (Angular + Ionic, sin SSR) dentro del workspace. Revisión guiada de lo que genera.
- [x] **0.3.2** Página `home` con su ruta, siguiendo la estructura `core/`, `shared/` y `pages/` del apartado 4. Las carpetas se crean cuando hacen falta, no vacías.
- [x] **0.3.3** Proxy de desarrollo `/api` → API (mismo origen, como en producción) y un `HealthService` que la portada usa para mostrar "API: ok". Test del servicio con `HttpTestingController`.
- [x] **0.3.4** ESLint (angular-eslint) y el runner de tests que trae el CLI, con un test de componente de ejemplo.

### Fase 0.4 — Tipos compartidos y base de datos local

**Conceptos:** paquetes internos del workspace, Docker Compose, Prisma, Testcontainers.

- [x] **0.4.1** `libs/shared-types` con el primer tipo compartido (`HealthResponse`), importado desde la API y desde el cliente.
- [x] **0.4.2** `infra/docker-compose.yml` con PostgreSQL (volumen persistente y _healthcheck_). Comprobación: conectar con `psql`.
- [x] **0.4.3** Prisma en la API: `schema.prisma` sin modelos, `PrismaService` como proveedor de Nest, y `/health` comprueba también la base de datos.
- [x] **0.4.4** Base de los tests de integración con Testcontainers: levanta un PostgreSQL desechable, aplica las migraciones y prueba `/health`. Todos los tests de integración posteriores usarán esta base.

### Fase 0.5 — CI básico

**Conceptos:** GitHub Actions, caché de dependencias, el CI como árbitro.

- [x] **0.5.1** Scripts raíz `lint`, `test`, `test:integration` y `build` que recorren todos los workspaces.
- [x] **0.5.2** Workflow `ci.yml` en cada pull request y en cada push a `main`: `npm ci`, lint, `format:check`, tests unitarios y build.
- [x] **0.5.3** Job de tests de integración en el CI (Testcontainers usa el Docker del runner).
- [x] **0.5.4** (Añadida) Proteger `main`: solo por pull request y con el CI en verde. En repositorios privados requiere GitHub Pro (incluido en el GitHub Student Developer Pack); comprobarlo al llegar. Si no está disponible, la regla se cumple por disciplina.

## Etapa 1 — Esqueleto desplegado

**Resultado:** un enlace público con HTTPS que muestra el "hola mundo".

### Fase 1.1 — Imágenes Docker

**Conceptos:** Dockerfile multietapa, imágenes pequeñas y sin root, redes de Docker.

- [x] **1.1.1** Dockerfile multietapa de la API (compilar → imagen final ligera con usuario sin privilegios) y `.dockerignore`. Comprobación: `docker run` responde en `/health`.
- [x] **1.1.2** (ADR, Opus) Cómo se sirve el frontend estático y dónde viven las reglas de Caddy del proyecto (por ejemplo, un fichero del repositorio que el Caddy compartido importa). Se decide con las opciones delante.
- [x] **1.1.3** Empaquetar el build del cliente según el ADR anterior.
- [x] **1.1.4** `infra/docker-compose.prod.yml`: servicios sin puertos publicados, red interna y red externa `proxy`, PostgreSQL con volumen, límites de CPU y memoria. Comprobación: arranca en local junto a un Caddy de prueba.

### Fase 1.2 — Preparar el VPS (VPS)

**Conceptos:** administración básica de Linux, firewall, swap, proxy inverso compartido.

- [x] **1.2.1** Inventario sin tocar nada: qué escucha en los puertos 80 y 443, cómo está desplegado el otro proyecto, versiones de Debian y Docker, RAM y disco libres. Conclusiones anotadas en `docs/`, sin datos sensibles.
- [x] **1.2.2** Seguridad básica, comprobando antes lo que ya esté hecho: SSH solo con clave, firewall (22, 80, 443) y actualizaciones automáticas. Con una segunda sesión SSH abierta para no quedarse fuera.
- [x] **1.2.3** Fichero de swap de 2 GB.
- [x] **1.2.4** (Opus) Caddy compartido en `~/infra` con la red `proxy`, y el otro proyecto pasado detrás de él, con plan de vuelta atrás y en un momento de poco uso. Comprobación: el otro proyecto sigue funcionando con HTTPS.
- [x] **1.2.5** DNS: `sala15.antonvaldev.com` (dominio personal) apunta al VPS mientras no haya nombre comercial.

### Fase 1.3 — Primer despliegue a mano

**Conceptos:** GitHub Container Registry, etiquetas de imagen, ciclo completo de un despliegue. Se hace a mano primero porque automatizar algo que nunca se ha hecho a mano obliga a depurar dos cosas a la vez.

- [x] **1.3.1** Publicar las imágenes en GitHub Container Registry desde el PC, como paquetes públicos. El VPS las descarga sin credenciales.
- [x] **1.3.2** (VPS) Desplegar a mano en `~/sala15` (compose y `.env` de producción) y añadir el sitio al Caddy compartido, que lo reenvía al contenedor `web` (ADR-0003). Las cabeceras de seguridad básicas van en `infra/Caddyfile` (Añadida): HSTS, `X-Content-Type-Options: nosniff` y `Content-Security-Policy: frame-ancestors 'none'`. Comprobación: el subdominio muestra el cliente, `/api/v1/health` responde y `curl -I` muestra las cabeceras.

### Fase 1.4 — Despliegue automático

**Conceptos:** CD, secretos de GitHub, claves de despliegue, migraciones en producción.

- [x] **1.4.1** Workflow de despliegue: en cada push a `main`, tras los tests, construir y publicar las imágenes en GHCR con la etiqueta del commit.
- [x] **1.4.2** Paso de despliegue por SSH con una clave dedicada solo a esto: `docker compose pull && docker compose up -d`, migraciones (`prisma migrate deploy`) y comprobación de `/health`.
- [x] **1.4.3** Documentar en el README cómo se despliega y cómo volver a la versión anterior (desplegar la etiqueta de imagen anterior). Comprobación: un cambio pequeño fusionado en `main` aparece en la demo sin intervenir.

## Etapa 2 — Catálogo

**Resultado:** catálogo navegable en los idiomas activos, con el panel de administración protegido por login.

### Fase 2.1 — Idiomas y taxonomía

**Conceptos:** tablas de traducción, claves compuestas, migraciones y seeds de Prisma, cabecera `Accept-Language`.

- [x] **2.1.1** Modelo `locales` y seed con los cinco idiomas: `es` activo y el resto inactivos hasta su revisión (propuesta 4). `GET /locales` devuelve solo los activos.
- [x] **2.1.2** (TDD) Resolución del idioma: una función pura que elige el idioma a partir de `Accept-Language` y los idiomas activos, y otra que elige la traducción con respaldo en español.
- [x] **2.1.3** (Decisión) Modelo `categories` + `category_translations`, seed de las cuatro categorías con su orden y `GET /categories`. Slug provisional `cortometrajes` (propuesta 6).
- [x] **2.1.4** Modelo `genres` + `genre_translations`, seed de géneros iniciales y `GET /genres`.

### Fase 2.2 — Modelo de cortos y directores

**Conceptos:** relaciones N:M, índices, búsqueda por similitud con `pg_trgm`, revisar el SQL de cada migración.

- [x] **2.2.1** Modelo `users` según el apartado 5 (con el rol `creator` ★), todavía sin endpoints.
- [x] **2.2.2** Modelo `directors` + `director_translations`, con sus campos ★.
- [x] **2.2.3** (Opus) Modelo `films` + `film_translations`, con los índices del apartado 5 y el índice GIN con `pg_trgm` sobre el título. Cambios respecto al apartado 5: `status` incluye `failed`, se añade `processing_error text null`, y `duration_seconds`, `poster_url` y `backdrop_url` admiten `null` (ver [Decisiones tomadas](#decisiones-tomadas)).
- [x] **2.2.4** Relaciones `film_directors`, `film_genres` y `film_subtitles`.
- [x] **2.2.5** Tablas ★ sin código que las use: `tags` (con traducciones y `film_tags`, que lleva `position smallint null` para ordenar las colecciones), `credits`, `film_extras` (con traducciones), `premieres` (con traducciones) y `creator_invitations`. El documento las quiere desde el principio para que los extras no exijan migraciones costosas.
- [x] **2.2.6** Seed de desarrollo: unos 8 cortos y 3 directores ficticios, publicados, con textos en español (algunos también en inglés), pósters de relleno y la etiqueta `destacados` (tipo `collection`) en algunos de ellos. Comprobación: tras el seed, hay datos navegables.

### Fase 2.3 — API pública del catálogo

**Conceptos:** DTOs, validación, paginación por cursor, consultas con Prisma, tests de integración contra una base real.

- [x] **2.3.1** (Opus) Convenciones de la API: DTOs documentados en Swagger, formato de errores y de listas por cursor, y tipos de respuesta en `shared-types`.
- [x] **2.3.2** (TDD) Reglas de dominio de los cortos: categoría obligatoria, de 1 a 3 géneros, y cuándo un corto es público (`published` con `published_at` ya pasado).
- [x] **2.3.3** `GET /films/:slug`: ficha con traducción y respaldo en español, directores, géneros, categoría y subtítulos disponibles. 404 si no es público.
- [x] **2.3.4** `GET /films` con filtros `category` y `genre`, orden y cursor. Sirve tanto al catálogo como a las filas de la portada, que piden más cortos al desplazarse.
- [x] **2.3.5** Búsqueda por título (`q=`) con `pg_trgm`.
- [x] **2.3.6** `GET /home` con las filas de la portada: novedades, por categoría, por género y destacados. Cada fila trae sus primeros cortos y el cursor para pedir los siguientes. "Destacados" son los cortos con la etiqueta `collection` de slug `destacados`, ordenados por `position` y, si no la tienen, por fecha de publicación.
- [x] **2.3.7** `GET /directors/:slug`: ficha básica con biografía, foto y cortos publicados.

### Fase 2.4 — Base del frontend

**Conceptos:** Transloco, rutas con parámetros, guards, interceptores HTTP, abstraer `window` y `localStorage`.

- [x] **2.4.1** Transloco con los cinco idiomas, el fichero `es` como referencia y respaldo en español.
- [x] **2.4.2** Rutas con idioma (`/:locale/...`): `/` redirige al idioma del navegador entre los activos (por defecto, `es`) y un guard valida el idioma de la URL y lo activa.
- [x] **2.4.3** Interceptor que añade `Accept-Language` con el idioma de la URL a cada petición a la API.
- [x] **2.4.4** Servicios que envuelven `window`, `document` y `localStorage` (apartado 4) y (Añadida) una regla de lint que prohíbe usarlos directamente.
- [x] **2.4.5** Estructura visual con Ionic: cabecera con selector de idioma (solo los activos), navegación y pie.

### Fase 2.5 — Páginas públicas

**Conceptos:** patrón contenedor-presentacional, entradas y salidas de componentes, query params como estado, _debounce_.

- [x] **2.5.1** Componentes presentacionales `film-card` y `film-row` (con desplazamiento lateral), con sus tests ("con estas entradas, muestran esto").
- [x] **2.5.2** Portada: consume `/home`, pinta las filas y pide más cortos de una fila al llegar a su final.
- [x] **2.5.3** Ficha del corto (`/:locale/film/:slug`), con el botón "Ver" desactivado hasta la etapa 3. El fondo es opcional: desde la etapa 3, si falta, se usa la miniatura del vídeo.
- [x] **2.5.4** Catálogo (`/:locale/browse`) con filtros de categoría y género guardados en la URL, y scroll infinito.
- [x] **2.5.5** Búsqueda por título con _debounce_ dentro del catálogo.
- [x] **2.5.6** Ficha básica del director (`/:locale/director/:slug`).

### Fase 2.6 — Login del administrador (adelantado)

**Conceptos:** hash de contraseñas, JWT, guards de Nest, cookies `httpOnly`, rotación de refresh tokens y detección de robo.

- [x] **2.6.1** Hash de contraseñas con argon2 y un comando para crear el admin inicial: pide email y contraseña por consola; nada queda en Git.
- [x] **2.6.2** `POST /auth/login`: comprueba las credenciales y devuelve un access token JWT de 15 minutos. Mismo error para email inexistente y para contraseña incorrecta.
- [x] **2.6.3** Guard de JWT, decorador de roles y un `GET /me` mínimo.
- [x] **2.6.4** (TDD, Opus) Lógica de refresh tokens: guardado hasheado, rotación en cada uso y revocación de toda la familia si se reutiliza uno ya usado. Tabla `refresh_tokens`.
- [x] **2.6.5** (Opus) `POST /auth/refresh` y `POST /auth/logout`, con la cookie `httpOnly` + `Secure` + `SameSite=Strict` limitada a `/api/v1/auth` (login, refresh y logout). Un 401 al refrescar no borra la cookie (borraría la nueva de otra pestaña) y una petición sin cookie da 401, no 500.
- [x] **2.6.6** (Añadida) Límite de intentos en `POST /auth/login` con `@nestjs/throttler`: el login es público desde esta etapa. Los intentos fallidos se registran en el log, sin contraseñas ni emails.
- [x] **2.6.7** (Opus) Cliente: `AuthService` con el access token en memoria, e interceptor que añade el token y, ante un 401, refresca una sola vez y repite la petición. Si el propio refresco da 401, lo reintenta una vez: otra pestaña pudo renovar a la vez (margen de 10 segundos de la 2.6.4).
- [x] **2.6.8** Cliente: página de login y guard de las rutas de admin.
- [ ] **2.6.9** Playwright configurado y primer E2E crítico: el login (apartado 10). Los E2E se ejecutan en el CI al fusionar en `main`.

### Fase 2.7 — Permisos y API de administración

**Conceptos:** autorización basada en políticas, tests de permisos, transacciones con Prisma.

- [ ] **2.7.1** (TDD, Opus) Política única de permisos sobre los cortos: el admin puede todo y el propietario, solo lo suyo.
- [ ] **2.7.2** Admin de taxonomía: editar los textos de las categorías y CRUD de géneros con sus traducciones.
- [ ] **2.7.3** Admin de directores: CRUD con traducciones y slug.
- [ ] **2.7.4** Admin de cortos (1/2): crear (borrador, con `uploaded_by` = quien lo crea) y editar datos, categoría, géneros (1–3), directores y si es destacado (añade o quita la etiqueta `destacados`). Cada endpoint con su test de permisos.
- [ ] **2.7.5** Admin de cortos (2/2): traducciones por idioma, guardadas en una transacción.

### Fase 2.8 — Imágenes

**Conceptos:** puertos y adaptadores con un caso sencillo, subida segura de ficheros.

- [ ] **2.8.1** (ADR, Opus) Almacenamiento de ficheros: disco o MinIO para pósters y vídeos procesados (apartado 3), y almacenamiento S3 externo para los originales. Puerto `FileStorage` con adaptador local y otro falso para tests.
- [ ] **2.8.2** Subida de pósters, fondos y fotos de director en el admin: validación del tipo real y del tamaño, y nombre generado (nunca el que trae el fichero).
- [ ] **2.8.3** Servir las imágenes en local y en producción a través de Caddy.

### Fase 2.9 — Panel de administración (cliente)

**Conceptos:** formularios reactivos, validaciones, formularios con pestañas por idioma.

- [ ] **2.9.1** Layout del admin (solo web) y listado de cortos con su estado. Ionic esconde las páginas al salir, no las destruye: al cambiar de cuenta no deben quedar datos de la anterior en el panel oculto.
- [ ] **2.9.2** Formulario de corto: datos, categoría, géneros (1–3), directores y la casilla "Destacado".
- [ ] **2.9.3** Traducciones del corto por idioma (título y sinopsis), con el español obligatorio.
- [ ] **2.9.4** Subida del póster y del fondo desde el formulario.
- [ ] **2.9.5** Admin de directores: listado, formulario, foto y biografía por idioma.
- [ ] **2.9.6** Admin de géneros y de los textos de las categorías.

### Fase 2.10 — SEO

**Conceptos:** Open Graph, `hreflang`, sitemaps, escapado de HTML contra XSS.

- [ ] **2.10.1** (TDD) Función pura que inyecta `<title>` y las metaetiquetas Open Graph en el `index.html`, escapando los textos.
- [ ] **2.10.2** Rutas `/:locale/film/:slug` y `/:locale/director/:slug` en la API, con enlaces `hreflang` a los idiomas activos y `x-default`.
- [ ] **2.10.3** Reglas de Caddy: esas rutas van a la API y el resto, al frontend estático. Comprobación con `curl`.
- [ ] **2.10.4** (TDD) `sitemap.xml` generado desde la base de datos, con las versiones de cada página en los idiomas activos, y `robots.txt`.
- [ ] **2.10.5** Título y metaetiquetas actualizados también al navegar dentro de la SPA.

## Etapa 3 — Vídeo

**Resultado:** se ven cortos en la demo (todos gratis por ahora).

### Fase 3.1 — Puerto de vídeo y estados del corto

**Conceptos:** arquitectura hexagonal, eventos de dominio, máquinas de estados.

- [ ] **3.1.1** (ADR, Opus) Puerto `VideoProvider` (apartado 7), `FakeVideoProvider` y el evento de dominio "vídeo listo".
- [ ] **3.1.2** (TDD, Opus) Máquina de estados del corto: `draft → processing → ready → published → archived`; `in_review` y `rejected` cuando el propietario no es admin. Los cortos de un admin se saltan la revisión. Si el procesado falla de forma definitiva, `processing → failed`, y desde `failed` se vuelve a `processing` (reintento o nuevo original). Para publicar hacen falta el póster y el vídeo listo.
- [ ] **3.1.3** Endpoints de admin para publicar y archivar, y los de revisión preparados para los cineastas, usando la política de permisos.

### Fase 3.2 — Originales y subida

**Conceptos:** almacenamiento compatible con S3, URLs prefirmadas, por qué el fichero no pasa por la API.

- [ ] **3.2.1** (Decisión) MinIO en el Docker Compose local como sustituto del almacenamiento externo de originales, y adaptador S3. El mismo código servirá para OVHcloud u otro proveedor.
- [ ] **3.2.2** (Opus) Subida del original con URL prefirmada: el navegador sube directamente al almacenamiento y, al terminar, la API pasa el corto a `processing` y encola el trabajo.
- [ ] **3.2.3** Admin: subida del vídeo con barra de progreso.
- [ ] **3.2.4** Subida multiparte para originales grandes (una subida simple tiene límite: 5 GB en AWS S3). Puede esperar si los cortos de la demo son pequeños.

### Fase 3.3 — Transcodificación

**Conceptos:** colas de trabajos, procesos hijo, ffmpeg y ffprobe, HLS.

- [ ] **3.3.1** pg-boss: módulo `jobs`, arranque y un trabajo de prueba con su test de integración.
- [ ] **3.3.2** (TDD) Argumentos de ffmpeg como funciones puras: HLS en 360p, 720p y 1080p sin ampliar por encima del original, preview MP4 sin audio y miniatura.
- [ ] **3.3.3** Ejecución de ffmpeg y ffprobe (duración) como proceso hijo, probada con un vídeo de 2 segundos. ffmpeg instalado en la imagen Docker.
- [ ] **3.3.4** (Opus) Trabajo de transcodificación completo: copia temporal del original, ffmpeg, guardar HLS, preview y miniatura, borrar la copia temporal y emitir "vídeo listo" (se guardan `video_asset_id` y `duration_seconds`, y el corto pasa a `ready`). Si falla cuando pg-boss ya agotó los reintentos, el corto pasa a `failed` con el motivo en `processing_error`, y el admin puede reintentarlo.
- [ ] **3.3.5** El worker en su propio contenedor (misma imagen, otro comando) con la CPU limitada, para que ffmpeg no ralentice la API.
- [ ] **3.3.6** (Añadida, TDD) Tarea programada diaria que borra de `refresh_tokens` las familias cuyos tokens han caducado todos. Siempre familias enteras: si se borra solo el sucesor de un token gastado, deja de detectarse su reutilización.

### Fase 3.4 — Reproducción protegida

**Conceptos:** firmas HMAC, comparación en tiempo constante, `forward_auth` de Caddy.

- [ ] **3.4.1** (TDD, Opus) Firma y verificación de URLs con HMAC y caducidad. La firma va en la ruta y no en la query: hls.js pide los fragmentos con rutas relativas y la query se perdería.
- [ ] **3.4.2** (Opus) Endpoint de verificación para `forward_auth` (solo HMAC, sin base de datos) y `POST /films/:id/playback`, que de momento solo exige que el corto sea público.
- [ ] **3.4.3** Caddy en el Docker Compose local, sirviendo `/media` con `forward_auth`. Comprobación con `curl`: firma válida → 200; inválida o caducada → 403.
- [ ] **3.4.4** `GET /films/:id/preview`: URL pública del clip de preview.

### Fase 3.5 — Reproductor, subtítulos y preview

**Conceptos:** hls.js, WebVTT y `<track>`, directivas, temporizadores en los tests.

- [ ] **3.5.1** Componente `player` con hls.js (y HLS nativo en Safari) y página `watch`. El botón "Ver" de la ficha se activa.
- [ ] **3.5.2** Subtítulos en el admin: subida de un fichero WebVTT por idioma (`film_subtitles`).
- [ ] **3.5.3** Subtítulos en el reproductor, con el idioma de la interfaz preseleccionado si existe.
- [ ] **3.5.4** Preview en `film-card`: tras ~600 ms de hover o focus, sin sonido, en bucle, cargada solo bajo demanda y detenida al salir.

### Fase 3.6 — Vídeo en producción

- [ ] **3.6.1** (Decisión) Almacenamiento externo de originales elegido, con bucket y credenciales en el `.env` del VPS. Si aún no hay decisión, alternativa temporal para la demo: los pocos originales, pequeños, en un MinIO del VPS, para migrarlos después.
- [ ] **3.6.2** (VPS) Worker, volumen de media y `forward_auth` en el Caddy del contenedor `web` (ADR-0003).
- [ ] **3.6.3** Subir 2 o 3 cortos con licencia Creative Commons (por ejemplo, las películas abiertas de Blender) con la atribución que exige su licencia. Comprobación: se reproducen en la demo.

## Etapa 4 — Usuarios

**Resultado:** cuentas de usuario, mi lista y "continuar viendo".

### Fase 4.1 — Emails

**Conceptos:** otro puerto con su adaptador, plantillas traducidas.

- [ ] **4.1.1** Puerto `Mailer` con adaptador SMTP, Mailpit en el Docker Compose local y adaptador falso para tests.
- [ ] **4.1.2** Plantillas de email en el idioma del usuario, con respaldo en español.

### Fase 4.2 — Registro y verificación de email

**Conceptos:** tokens de un solo uso, consentimiento RGPD.

- [ ] **4.2.1** (TDD) Tokens de un solo uso: hasheados, con caducidad y marcados al usarse. Los usan la verificación de email y la recuperación de contraseña.
- [ ] **4.2.2** `POST /auth/register` (solo web): validación, hash, idioma y `marketing_consent` desmarcado por defecto. Envía el email de verificación.
- [ ] **4.2.3** `GET /auth/verify-email`.
- [ ] **4.2.4** Cliente: página de registro (oculta en las apps) y página de verificación.

### Fase 4.3 — Recuperar contraseña y protección

**Conceptos:** no revelar qué emails existen, limitar intentos.

- [ ] **4.3.1** `POST /auth/forgot-password`, que responde siempre lo mismo, exista o no el email.
- [ ] **4.3.2** `POST /auth/reset-password`: token de un uso, nueva contraseña y cierre de todas las sesiones del usuario.
- [ ] **4.3.3** Cliente: páginas "He olvidado mi contraseña" y "Nueva contraseña".
- [ ] **4.3.4** (Añadida) Límite de intentos en el registro y la recuperación de contraseña, con el mismo mecanismo que el login (2.6.6).

### Fase 4.4 — Sesión del usuario en el cliente

- [ ] **4.4.1** `GET /me` completo (el estado de la suscripción se añade en la etapa 5).
- [ ] **4.4.2** Login para todos los usuarios (reutiliza el del admin), menú de usuario en la cabecera, logout y página de cuenta básica.

### Fase 4.5 — Mi lista

- [ ] **4.5.1** API de mi lista: `GET`, `POST` y `DELETE` en `/me/watchlist`, idempotentes.
- [ ] **4.5.2** Cliente: botón en la ficha y en la tarjeta, y página "Mi lista".

### Fase 4.6 — Sesiones de reproducción y "continuar viendo"

**Conceptos:** idempotencia, no confiar en el cliente, enviar datos al cerrar la página.

- [ ] **4.6.1** (TDD) Cálculo de los segundos vistos: un heartbeat nunca suma más que el tiempo real transcurrido desde el anterior, y los `seq` repetidos o antiguos se ignoran.
- [ ] **4.6.2** `POST /films/:id/playback` pasa a exigir sesión y crea la `playback_session` con la plataforma y el `access_type` (hasta la etapa 5: `staff` para los admins y `free` para el resto, solo con datos de desarrollo).
- [ ] **4.6.3** `POST /playback-sessions/:id/heartbeat`: solo el dueño de la sesión; actualiza la sesión y `watch_progress`.
- [ ] **4.6.4** Cliente: heartbeat cada 30 s y al salir. Al salir se usa `fetch` con `keepalive` y no `sendBeacon`, porque `sendBeacon` no puede enviar la cabecera `Authorization`.
- [ ] **4.6.5** "Continuar viendo": `GET /me/continue-watching`, fila en la portada y reanudación en la posición guardada.

### Fase 4.7 — Usuarios en producción

- [ ] **4.7.1** (ADR, Decisión) Proveedor de email para producción (Resend, Brevo o Amazon SES), con SPF y DKIM en el DNS de `antonvaldev.com` (o del dominio comercial, si ya existe).
- [ ] **4.7.2** Admin: listado de usuarios, solo lectura y paginado.

## Etapa 5 — Pagos

**Resultado:** suscripción funcional con Stripe en modo test.

### Fase 5.1 — Regla de acceso y modelo

**Conceptos:** una regla de negocio en un solo sitio.

- [ ] **5.1.1** (TDD) `hasAccess(subscription)`: `active`, `trialing` y `past_due` dan acceso; el resto de estados y la ausencia de suscripción, no.
- [ ] **5.1.2** (TDD, Opus) Decisión de reproducción en un solo sitio: combina `hasAccess()`, el corto gratuito y el rol admin, y devuelve el `access_type` (`paid`, `trial`, `free`, `staff`) que se guarda en la sesión.
- [ ] **5.1.3** Modelos `plans`, `subscriptions` y `stripe_events`.

### Fase 5.2 — Planes y checkout

**Conceptos:** Stripe Checkout, clientes de Stripe, adaptador de pagos.

- [ ] **5.2.1** Puerto de pagos con adaptador de Stripe (modo test) y adaptador falso para tests.
- [ ] **5.2.2** Planes en Stripe (mensual, y anual igual a 10 mensualidades, con precios ficticios), comando que los sincroniza en `plans` y `GET /plans`.
- [ ] **5.2.3** `POST /billing/checkout`: crea el cliente de Stripe si no existe (guarda `stripe_customer_id`) y la Checkout Session.
- [ ] **5.2.4** Cliente: página de planes (solo web), redirección a Checkout y páginas de éxito y cancelación.

### Fase 5.3 — Webhooks

**Conceptos:** firma de webhooks, idempotencia, por qué no se confía en el orden de los eventos.

- [ ] **5.3.1** (Opus) `POST /webhooks/stripe` con el cuerpo sin procesar y verificación de la firma. Test con un evento firmado con el secreto de test.
- [ ] **5.3.2** (Opus) Idempotencia con `stripe_events`: un evento repetido se ignora.
- [ ] **5.3.3** (Opus) `customer.subscription.*`: se pide la suscripción actual a Stripe y se guarda (upsert por `stripe_subscription_id`).
- [ ] **5.3.4** `invoice.payment_failed` (email al usuario) e `invoice.paid` (confirmar la renovación).
- [ ] **5.3.5** Pruebas manuales con Stripe CLI, documentadas en el README.

### Fase 5.4 — Bloqueo, portal y periodo de gracia

- [ ] **5.4.1** `POST /films/:id/playback` usa la decisión de 5.1.2: 403 si no hay acceso; guarda `access_type` y `subscription_id` en la sesión. Tests: suscriptor, sin suscripción, `past_due`, corto gratuito y admin.
- [ ] **5.4.2** `/me` con el estado de la suscripción. Cliente: aviso para suscribirse en la web y texto neutro en las apps.
- [ ] **5.4.3** `POST /billing/portal` y botón en la cuenta.
- [ ] **5.4.4** Aviso de `past_due`: en la web, para actualizar la tarjeta; en las apps, neutro.
- [ ] **5.4.5** Admin: estado de la suscripción en el listado de usuarios.
- [ ] **5.4.6** E2E: un suscriptor reproduce un corto y un usuario sin suscripción ve el bloqueo.
- [ ] **5.4.7** E2E: pago con Stripe en modo test.
- [ ] **5.4.8** (Añadida, TDD) Límite de reproducciones simultáneas por cuenta, para frenar que se comparta: `POST /films/:id/playback` rechaza una nueva si ya hay 2 sesiones con un heartbeat reciente. El límite es configurable (2 provisional) y el cliente explica el motivo. Usa las sesiones de la fase 4.6.

### Fase 5.5 — Pagos en producción

- [ ] **5.5.1** Configuración del panel de Stripe (modo test), documentada en `docs/`: webhook de la demo, Customer Portal, reintentos de 7 días (periodo de gracia), Stripe Tax y periodo de prueba opcional.

## Etapa 6 — Cuenta y RGPD

**Resultado:** **demo pública completa**.

### Fase 6.1 — Eliminar cuenta

**Conceptos:** borrado diferido, anonimización frente a borrado, tareas programadas.

- [ ] **6.1.1** `DELETE /me`: marca `deleted_at`, programa la cancelación en Stripe al final del periodo pagado y cierra las sesiones.
- [ ] **6.1.2** `POST /me/reactivate` dentro de los 30 días (también ofrecido al iniciar sesión), deshaciendo la cancelación en Stripe.
- [ ] **6.1.3** (TDD, Opus) Anonimización en una transacción, con un test de integración que comprueba cada efecto del apartado 13.
- [ ] **6.1.4** (Decisión, Opus) Tarea programada diaria (pg-boss): anonimiza las cuentas que superan los 30 días, borra el cliente de Stripe y anota la anonimización fuera de la base de datos (dónde, se decide junto con el almacenamiento de originales), para reaplicarla si se restaura una copia.
- [ ] **6.1.5** Cliente: eliminar cuenta con confirmación, aviso de "pendiente de eliminar" y reactivar.

### Fase 6.2 — Exportar datos

- [ ] **6.2.1** `GET /me/export`: datos personales en JSON (perfil, suscripciones, mi lista, progreso y visionados).
- [ ] **6.2.2** Botón de descarga en la cuenta.

### Fase 6.3 — Textos legales

- [ ] **6.3.1** Páginas de aviso legal, privacidad y términos, con textos provisionales marcados como borrador hasta que los revise un profesional (apartado 13). Enlaces en el pie.
- [ ] **6.3.2** Aceptación de los términos en el registro y consentimiento expreso para el contenido digital en el checkout (derecho de desistimiento). Sin banner de cookies mientras solo haya cookies técnicas.

### Fase 6.4 — Operación

- [ ] **6.4.1** Sentry en la API y en el cliente, sin enviar datos personales.
- [ ] **6.4.2** Monitor de disponibilidad de `/health` fuera del VPS, para que avise también si el VPS cae.
- [ ] **6.4.3** (VPS, Decisión, Opus) Copias de seguridad: `pg_dump` diario y copia de los ficheros de vídeo fuera del VPS, con retención de 30 días.
- [ ] **6.4.4** (Opus) Probar la restauración en local: restaurar una copia y reaplicar las anonimizaciones. Procedimiento documentado.
- [ ] **6.4.5** (Añadida, Opus) Errores 500 con muchos logins a la vez: con 50 simultáneos desde IPs distintas, 1 CPU y 384 MB, responden 500 entre 1 y 3, porque Prisma agota los 3 segundos para conectar mientras se comprueban contraseñas. El límite por IP no lo evita.

### Fase 6.5 — Cierre de la demo

- [ ] **6.5.1** (Decisión) Slug definitivo de la categoría "Cortometrajes" (propuesta 6), con migración de datos si cambia.
- [ ] **6.5.2** Borradores de la interfaz en inglés, euskera, catalán y gallego, marcados como pendientes de revisión (propuesta 4). Cada idioma se activa en `locales` cuando está revisado.
- [ ] **6.5.3** Accesibilidad: revisión de las páginas principales con herramientas automáticas (axe, Lighthouse) y con teclado, y arreglos.
- [ ] **6.5.4** (Añadida, Opus) Política de seguridad de contenidos (CSP) completa en Caddy, con los orígenes que ya se conocen (Stripe, Sentry, los `blob:` de hls.js), y revisión de cookies y CORS. Las cabeceras básicas están desde la 1.3.2.
- [ ] **6.5.5** README de la demo para el portfolio: qué es, arquitectura, decisiones (ADRs) y capturas.

## Etapa 7 — Apps

**Resultado:** apps en las tiendas.

### Fase 7.1 — Base de las apps y Android

**Conceptos:** Capacitor, diferencias entre web y nativo, normas de las tiendas.

- [ ] **7.1.1** (Decisión) `npx cap add android` y la app en el emulador. El identificador de la app (`appId`) no se puede cambiar después de publicar: depende del nombre comercial.
- [ ] **7.1.2** En nativo, la API se llama con URL absoluta; CORS para el origen de Capacitor.
- [ ] **7.1.3** (Opus) API: refresh token en el cuerpo de la petición para las apps (`platform` android o ios), con tests.
- [ ] **7.1.4** (Opus) Cliente: refresh token en el almacenamiento seguro del sistema (Keystore y Keychain) mediante un plugin.
- [ ] **7.1.5** Ocultar registro, pago y admin en las apps, y revisar que no quede ningún texto que invite a pagar (apartado 9).
- [ ] **7.1.6** Preview móvil: reproducir el elemento centrado al parar el scroll, o con pulsación larga.
- [ ] **7.1.7** Comprobar la reproducción HLS y los subtítulos en el WebView de Android.
- [ ] **7.1.8** Publicación en Google Play (pago único de 25 USD): AAB firmado, ficha, seguridad de datos y cuenta de prueba para los revisores.

### Fase 7.2 — iOS (requiere macOS)

Compilar, firmar y subir cada versión exige macOS (Xcode). El resto se hace desde cualquier equipo: el código, la ficha en App Store Connect, el envío a revisión y las pruebas en un iPhone con TestFlight.

- [ ] **7.2.1** (Decisión) Dónde se compila: en un Mac de acceso puntual o en la nube con máquinas macOS (por ejemplo, GitHub Actions o Codemagic), comparando precios en ese momento. Cada versión nueva, incluida cualquier corrección que pida la revisión de Apple, es un build nuevo.
- [ ] **7.2.2** `npx cap add ios`, compilación, Keychain y reproducción HLS nativa.
- [ ] **7.2.3** Publicación en App Store Connect (99 USD al año), después de releer las normas vigentes (App Store Review Guidelines, apartado 3.1).

## Etapa 8 — Extras (esbozo)

El orden lo decide el promotor (apartado 16). El documento recomienda empezar por "Tengo X minutos", la ficha del director con extras y la preview elegida por el director. Cada fase se divide en tareas al llegar.

| Fase                            | Contenido                                                                                               | Depende de          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------- |
| 8.1 Tengo X minutos             | Filtro `maxDuration` en la API, selector en la portada, sesión encadenada                               | —                   |
| 8.2 Ficha del director completa | Filmografía, vídeo de presentación (_pitch_), botón "Seguir" (`director_follows`) y avisos              | Propuesta 5         |
| 8.3 Contenido extra             | `film_extras` en el admin y en la ficha, con acceso según `subscribers_only`                            | —                   |
| 8.4 Preview del director        | Selector del fragmento en el admin y regenerar la preview                                               | —                   |
| 8.5 Filtros diferentes          | Estado de ánimo, país, año, duración, sin diálogos                                                      | Datos rellenados    |
| 8.6 Festivales                  | Etiquetas `festival` y `award`, y colecciones por festival                                              | —                   |
| 8.7 Sesiones temáticas          | Colecciones ordenadas y reproducción encadenada                                                         | —                   |
| 8.8 Estrenos programados        | Interruptores de configuración, publicación programada (pg-boss), ficha de estreno, fila "Próximamente" | Propuesta 5         |
| 8.9 Votación del público        | Tabla `votes`, un voto por usuario y periodo                                                            | —                   |
| 8.10 Reparto transparente       | Titulares de derechos, cálculo mensual cerrado, panel de estadísticas                                   | Propuestas 1, 2 y 3 |

## Etapa 9 — Cineastas (esbozo)

| Fase                     | Contenido                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------- |
| 9.1 Invitaciones         | `creator_invitations`, email de invitación, aceptarla da el rol `creator`           |
| 9.2 Panel del realizador | Sus cortos, subida, envío a revisión y motivos de rechazo                           |
| 9.3 Moderación           | Cola de cortos `in_review` en el admin, aprobar o rechazar                          |
| 9.4 Límites y validación | Límites de espacio y validación reforzada (tipo real con ffprobe, tamaño, duración) |

## Decisiones que bloquean tareas

| Decisión                                                             | Quién decide      | Bloquea                                      | Mientras tanto                                                    |
| -------------------------------------------------------------------- | ----------------- | -------------------------------------------- | ----------------------------------------------------------------- |
| Nombre comercial y dominio                                           | Promotor          | 7.1.1 y la publicación de las apps (`appId`) | `sala15.antonvaldev.com` (1.2.5)                                  |
| Slug de la categoría "Cortometrajes" (propuesta 6)                   | Promotor          | 6.5.1, antes de la demo pública              | `cortometrajes`                                                   |
| Almacenamiento externo de los originales                             | Promotor y equipo | 3.6.1                                        | MinIO en local; alternativa temporal descrita en 3.6.1            |
| Destino de las copias de seguridad y del registro de anonimizaciones | Equipo            | 6.4.3 y 6.1.4                                | Se decide junto con el almacenamiento de los originales           |
| Proveedor de email                                                   | Equipo            | 4.7.1                                        | Mailpit. Se decide al llegar, porque los planes gratuitos cambian |
| Precios, periodo de prueba y cortos gratuitos                        | Promotor          | Nada (Stripe en modo test)                   | Precios ficticios                                                 |
| Pantallas simultáneas por cuenta                                     | Promotor          | Nada (valor configurable)                    | 2                                                                 |
| Revisores nativos (propuesta 4)                                      | Promotor          | Activar idiomas                              | Solo `es` activo                                                  |
| Detalles del reparto (propuestas 1, 2 y 3)                           | Promotor          | 8.10                                         | Los visionados ya se guardan con su `access_type`                 |
| Vídeos de presentación (propuesta 5)                                 | Promotor          | 8.2 y 8.8                                    | —                                                                 |
| Orden de los extras y del panel de cineastas                         | Promotor          | Etapas 8 y 9                                 | —                                                                 |
| Dónde compilar la app de iOS                                         | Tú                | 7.2.1                                        | Acceso puntual a un Mac; alternativa: compilar en la nube         |

## Decisiones tomadas

| Fecha      | Decisión                                                                                                                                                                                                                                                                                                      | Afecta a                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 23/12/2026 | Se mantienen las cinco tareas añadidas. El límite de intentos del login se adelanta a la fase 2.6 y las cabeceras básicas, a la 1.3.2; la CSP se queda en la 6.5.4. Motivo: el panel de administración es público desde la etapa 2 (desviación 1)                                                             | 1.3.2, 2.6.6, 4.3.4 y 6.5.4                              |
| 23/12/2026 | Transcodificación fallida: estado `failed` y campo `processing_error`. Solo se llega a él cuando pg-boss agota los reintentos                                                                                                                                                                                 | 2.2.3, 3.1.2 y 3.3.4                                     |
| 23/12/2026 | `duration_seconds`, `poster_url` y `backdrop_url` admiten `null`, porque un borrador no los tiene. Publicar exige póster y vídeo listo. El fondo es opcional: si falta, se usa la miniatura del vídeo                                                                                                         | 2.2.3, 2.5.3 y 3.1.2                                     |
| 23/12/2026 | "Destacados": etiqueta `collection` con slug `destacados`, `position` en `film_tags` (también para las sesiones temáticas) y casilla "Destacado" en el formulario del admin                                                                                                                                   | 2.2.5, 2.2.6, 2.3.6, 2.7.4 y 2.9.2                       |
| 23/12/2026 | Dominio de la demo: `sala15.antonvaldev.com`. Se descartan sslip.io y nip.io: no están en la Public Suffix List, así que comparten con todos sus usuarios el límite de certificados de Let's Encrypt                                                                                                          | 1.2.5 y 4.7.1                                            |
| 23/12/2026 | API con Oxlint y Vitest (los de serie del CLI de Nest 12) en lugar de ESLint y Jest. Sin `@nestjs/observe`: envía telemetría a un servicio externo, incompatible con el criterio de RGPD. El cliente Angular sigue con angular-eslint                                                                         | 0.2.1, 0.5.1 y 0.5.2                                     |
| 23/12/2026 | iOS: acceso puntual a un Mac, y compilar en la nube como alternativa. Se decide al llegar                                                                                                                                                                                                                     | 7.2.1                                                    |
| 25/12/2026 | Prisma 7 (7.10.1, versión fija) y no la 8: la 8 cambia el modelo de datos, las consultas y las migraciones, y el plan está escrito para la 7. Pasar a la 8 más adelante exige migrar las consultas                                                                                                            | 0.4.3 y siguientes                                       |
| 26/12/2026 | Sala 15 lleva su propio Caddy en un contenedor `web`, con el build del cliente y las reglas del proyecto; el Caddy compartido solo termina HTTPS y reenvía el subdominio (ADR-0003)                                                                                                                           | 1.1.3, 1.1.4, 1.3.2, 2.6.6, 2.10.3, 3.4.3, 3.6.2 y 6.5.4 |
| 27/12/2026 | Imágenes públicas en GHCR: el repositorio ya es público, así que contienen el mismo código, y el VPS no guarda ningún token de GitHub. Los secretos nunca van dentro de la imagen. Un paquete público no puede volver a ser privado                                                                           | 1.3.1 y 1.4.1                                            |
| 29/12/2026 | Listas por cursor (`cursor` y `limit`; respuesta `items` y `nextCursor`) en lugar de páginas numeradas: la portada son filas con desplazamiento lateral, y con páginas un corto recién publicado haría que se repitieran otros. No se devuelve el total                                                       | 2.3.1, 2.3.4, 2.3.6, 2.5.1, 2.5.2 y 2.5.4                |
| 31/12/2026 | Controles simples (botón, `select`, enlace) con HTML nativo y las variables CSS de Ionic. Los componentes de Ionic, cuando aportan un comportamiento (contenido con scroll, modales, scroll infinito), midiendo el bundle al añadirlos. Motivo: `ion-button` sumaba 29 kB (unos 4 kB comprimidos) al arranque | 2.4.5, 2.5.3 y siguientes                                |
| 01/01/2027 | Cuenta compartida: se limita el número de reproducciones simultáneas (2, provisional). Se descarta registrar dispositivos u hogares: exige más datos personales y bloquea a usuarios legítimos                                                                                                                | 5.4.8                                                    |

## Huecos del documento detectados al planificar

Hay que llevarlos a la siguiente versión del documento (0.4). Los marcados como resueltos ya tienen decisión (ver [Decisiones tomadas](#decisiones-tomadas)); solo falta escribirla en el documento.

1. **"Destacados" en la portada no tiene campo en el modelo.** Resuelto: etiqueta `collection` y `position` en `film_tags` (apartado 5).
2. **No hay estado para una transcodificación fallida.** Resuelto: estado `failed` y campo `processing_error` (apartados 5 y 7).
3. **Un borrador no tiene duración, póster ni fondo, pero el apartado 5 los define como obligatorios.** Resuelto: admiten `null`, y publicar exige póster y vídeo listo (apartados 5 y 7).
4. **El documento no menciona el límite de intentos ni las cabeceras de seguridad.** Resuelto en el plan (1.3.2, 2.6.6, 4.3.4 y 6.5.4); falta incluirlos en el documento.
5. **El apartado 10 mantiene el encabezado "Reglas por ser público"**, aunque el repositorio es privado.
6. **Titulares de derechos** (propuesta 3): si el promotor la aprueba, la tabla falta en el apartado 5. Si llega antes de la fase 2.2, entra en la tarea 2.2.5; si llega después, es una tabla nueva que no toca nada existente.
7. **Dónde se guarda el registro de anonimizaciones** fuera de la base de datos (6.1.4). Se decide junto con el almacenamiento de los originales.
8. **Dónde van las copias de seguridad** fuera del VPS (6.4.3). Puede ser el mismo proveedor que los originales.
9. **El documento presenta `infra/Caddyfile` como referencia del proxy compartido.** Resuelto: contiene las reglas propias de Sala 15, que ejecuta el contenedor `web` (ADR-0003); falta actualizar los diagramas y el apartado 11.
10. **La fila "Nos deja pronto" no tiene datos en el modelo.** Falta guardar hasta cuándo se puede emitir cada corto (duración de la licencia) y decidir con el promotor qué ocurre al vencer: si el corto se retira solo y con cuánta antelación se avisa.
11. **El apartado 6 define `page=` en `GET /films`.** Resuelto: se usa un cursor (ver [Decisiones tomadas](#decisiones-tomadas)); falta actualizar el documento.

## Tareas añadidas que no están en el documento

| Tarea                                                          | Por qué                                                                                                                           |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 0.2.3 Validar las variables de entorno al arrancar             | Un error de configuración se detecta al desplegar, no cuando un usuario llega a esa parte del código                              |
| 0.5.4 Proteger `main`                                          | Garantiza el flujo de pull requests y CI que el documento pide en el apartado 10                                                  |
| 1.3.2 Cabeceras de seguridad básicas                           | El panel de administración es público desde la etapa 2: sin `frame-ancestors`, otra web puede incrustar el login (_clickjacking_) |
| 2.4.4 Regla de lint para `window`, `document` y `localStorage` | El documento lo pide (apartado 4); la regla lo comprueba de forma automática                                                      |
| 2.6.6 Límite de intentos en el login                           | Sin él, el login del admin admite ataques de fuerza bruta desde la etapa 2                                                        |
| 3.3.6 Limpieza de `refresh_tokens`                             | Cada renovación de sesión añade una fila y, sin limpieza, la tabla crece sin límite                                               |
| 4.3.4 Límite de intentos en el registro y la recuperación      | Extiende el del login al resto de los endpoints públicos de autenticación                                                         |
| 5.4.8 Límite de reproducciones simultáneas                     | Sin él, una sola suscripción puede servir a muchas personas a la vez                                                              |
| 6.4.5 Errores 500 con muchos logins a la vez                   | Detectado al verificar la 2.6.6: la API no debe fallar si muchas personas entran a la vez                                         |
| 6.5.4 Política de seguridad de contenidos (CSP)                | Protección del navegador frente a XSS. Va al final porque hasta entonces no se conocen todos los orígenes que necesita            |
