# Plataforma de streaming de cortometrajes — Documentación

> Versión 0.3 (borrador) · 22/12/2026 · Documento de trabajo para el desarrollo
>
> Nombre provisional del proyecto: **"Sala 15"** (cambiar cuando haya nombre comercial)

> **Instrucciones para la IA que revise este documento**

> La persona que te entrega este documento impulsa el proyecto, pero no es técnica. Tu tarea:

> 1. Explícale el documento en lenguaje sencillo, empezando por el apartado 17 (cambios respecto a la versión anterior), el apartado 19 (propuestas que necesitan su decisión) y el apartado 16 (decisiones pendientes).

> 2. Responde a sus preguntas mientras lo revisáis.

> 3. Al terminar, escribe sus decisiones **únicamente** en el apartado 18, siguiendo la plantilla que hay allí. Para cada cambio indica: apartado afectado, qué quiere añadir, quitar o cambiar, el motivo de negocio y la prioridad (imprescindible / deseable / idea para el futuro). Incluye también sus respuestas a las decisiones pendientes del apartado 16 y a las propuestas del apartado 19 que haya podido tomar.

> **No modifiques ninguna otra parte del documento** ni propongas cambios técnicos por tu cuenta. Los cambios del apartado 18 los revisará e integrará el equipo de desarrollo.

## Índice

1. [Visión del producto](#1-visión-del-producto)

2. [Alcance del MVP](#2-alcance-del-mvp)

3. [Stack tecnológico](#3-stack-tecnológico)

4. [Arquitectura](#4-arquitectura)

5. [Modelo de datos](#5-modelo-de-datos)

6. [API (endpoints del MVP)](#6-api-endpoints-del-mvp)

7. [Vídeo: subida, procesado y reproducción](#7-vídeo-subida-procesado-y-reproducción)

8. [Suscripciones y pagos](#8-suscripciones-y-pagos)

9. [Apps móviles y normas de las tiendas](#9-apps-móviles-y-normas-de-las-tiendas)

10. [Repositorio, entornos y tests](#10-repositorio-entornos-y-tests)

11. [Despliegue](#11-despliegue)

12. [Costes orientativos](#12-costes-orientativos)

13. [Aspectos legales](#13-aspectos-legales)

14. [Hoja de ruta por fases](#14-hoja-de-ruta-por-fases)

15. [Extras propuestos (fuera del MVP)](#15-extras-propuestos-fuera-del-mvp)

16. [Decisiones pendientes](#16-decisiones-pendientes)

17. [Cambios respecto a la versión 0.2](#17-cambios-respecto-a-la-versión-02)

18. [Revisión del promotor](#18-revisión-del-promotor)

19. [Propuestas del equipo de desarrollo](#19-propuestas-del-equipo-de-desarrollo)

## 1. Visión del producto

Plataforma de vídeo bajo suscripción dedicada exclusivamente a **cortometrajes**, con una experiencia similar a Netflix: catálogo visual, filtros por género, previsualización al pasar el ratón y reproducción en streaming.

- **Web** primero, después **apps de Android e iOS** con el mismo código.

- Un único **backend** (API) que da servicio a la web y a las apps.

- El registro y el pago se hacen **solo en la web**. Las apps solo permiten iniciar sesión y ver.

- Interfaz y contenido en **español, inglés, euskera, catalán y gallego**.

- Cuatro **categorías editoriales** dan identidad al catálogo, junto a los géneros: Cortometrajes, Opera Prima, Escuelas de cine y Experimental IA.

- Al principio **solo el promotor sube cortos** (catálogo curado). La plataforma queda preparada para que **cineastas invitados** suban los suyos más adelante.

**Contexto del desarrollo:** no hay fecha de lanzamiento. El proyecto se desarrolla también como proyecto de aprendizaje y de portfolio, por lo que se priorizan las buenas prácticas, el coste mínimo (modos de prueba y adaptadores propios en lugar de servicios de pago) y una demo pública desplegada.

## 2. Alcance del MVP

### Incluido

| Módulo                      | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Catálogo**                | Portada con filas (novedades, por categoría, por género, destacados). Ficha de cada corto: título, sinopsis, duración, año, director, categoría, géneros, póster, subtítulos disponibles.                                                                                                                                                                                                                                                                                                                |
| **Categorías editoriales**  | Cada corto pertenece a una sola categoría, obligatoria: Cortometrajes (realizadores con al menos un cortometraje anterior), Opera Prima (nuevos realizadores y primeros trabajos), Escuelas de cine (trabajos producidos en el ámbito académico) o Experimental IA (trabajos realizados con inteligencia artificial). En los casos mixtos manda esta prioridad: Experimental IA > Escuelas de cine > Opera Prima / Cortometrajes. El promotor puede revisar y cambiar la categoría en cualquier momento. |
| **Filtros**                 | Por categoría editorial y por género (acción, drama, comedia, terror, animación, documental, social...). Cada corto tiene de 1 a 3 géneros. Búsqueda por título.                                                                                                                                                                                                                                                                                                                                         |
| **Idiomas**                 | Interfaz y metadatos en español, inglés, euskera, catalán y gallego. El idioma va en la URL (`/es/...`, `/eu/...`). Si falta una traducción, se muestra el español. Cada idioma se ofrece al público cuando una persona nativa ha revisado su interfaz.                                                                                                                                                                                                                                                  |
| **Autenticación**           | Registro (solo web), login, logout, recuperar contraseña, verificación de email.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Suscripción**             | Planes vía Stripe (mensual / anual). Portal de cliente de Stripe para cambiar plan, método de pago o cancelar. Periodo de gracia de 7 días si falla un cobro.                                                                                                                                                                                                                                                                                                                                            |
| **Reproductor**             | Streaming HLS con calidad adaptativa. Guardar posición ("continuar viendo"). Subtítulos.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Preview**                 | Clip corto independiente. Web: al hacer hover/focus se reproduce sin sonido. Móvil: autoplay del elemento centrado al hacer scroll o pulsación larga.                                                                                                                                                                                                                                                                                                                                                    |
| **Mi lista**                | Guardar cortos para ver más tarde.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Cuenta**                  | Eliminar cuenta (con 30 días para arrepentirse) y exportar los datos personales.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **SEO**                     | URLs por idioma enlazadas con `hreflang`, metaetiquetas Open Graph en las fichas de corto y director, y `sitemap.xml` con las versiones de cada página.                                                                                                                                                                                                                                                                                                                                                  |
| **Panel de administración** | Subir cortos, editar metadatos y traducciones, asignar categoría y géneros, gestionar directores, ver usuarios y suscripciones.                                                                                                                                                                                                                                                                                                                                                                          |
| **Base para cineastas**     | Sin pantallas para cineastas todavía, pero con lo que después costaría rehacer: cada corto tiene un propietario (quien lo sube), estados de revisión (en revisión, rechazado) que los cortos del promotor se saltan, y una única regla de permisos: el admin puede hacer todo y el propietario, solo lo suyo.                                                                                                                                                                                            |

### Fuera del MVP

Los extras del apartado [15. Extras propuestos](#15-extras-propuestos-fuera-del-mvp): se construirán en fases posteriores a la demo completa, pero el modelo de datos los contempla desde la primera migración. También quedan fuera el panel para cineastas (la base de permisos sí entra en el MVP), perfiles múltiples por cuenta, descargas offline, doblaje, Chromecast/Smart TV, recomendaciones personalizadas y compras dentro de la app. Las apps móviles están en la hoja de ruta (fase 7), después de la demo web completa.

### Reglas de acceso

- **Visitante sin cuenta:** ve el catálogo y las fichas (con preview), no puede reproducir.

- **Usuario registrado sin suscripción:** igual que el visitante, con aviso para suscribirse (solo en la web).

- **Suscriptor activo** (`active`, `trialing` o `past_due` durante el periodo de gracia): acceso completo.

- (Opcional) Algún corto marcado como **gratuito** para atraer usuarios.

La regla se implementa en **una única función de dominio**, `hasAccess(subscription)`. Ningún guard ni servicio repite la lógica.

## 3. Stack tecnológico

| Capa                 | Tecnología                                                                                                                                                                         | Motivo                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend web + apps  | **Angular + Ionic + Capacitor** (sin SSR)                                                                                                                                          | Un solo código para web, Android e iOS. Ionic desde el primer día. Ionic no es compatible de forma fiable con `@angular/ssr`.                     |
| Internacionalización | **Transloco**                                                                                                                                                                      | Cambio de idioma en tiempo de ejecución; el i18n nativo de Angular exige una compilación por idioma. Cinco idiomas: `es`, `en`, `eu`, `ca`, `gl`. |
| Lenguaje             | **TypeScript** en front y back                                                                                                                                                     | Full stack TypeScript; tipos compartidos.                                                                                                         |
| Backend / API        | **NestJS** (Node.js)                                                                                                                                                               | Arquitectura muy parecida a Angular (módulos, decoradores, inyección de dependencias).                                                            |
| ORM                  | **Prisma**                                                                                                                                                                         | Migraciones versionadas y sencillez.                                                                                                              |
| Base de datos        | **PostgreSQL**                                                                                                                                                                     | Datos muy relacionales (usuarios, planes, pagos, cortos, géneros, traducciones).                                                                  |
| Colas de trabajos    | **pg-boss** (sobre PostgreSQL)                                                                                                                                                     | Transcodificación y tareas programadas sin añadir Redis.                                                                                          |
| Vídeo                | **Adaptador propio con ffmpeg** detrás del puerto `VideoProvider`                                                                                                                  | Coste 0 € para la demo. Cuando haya financiación, adaptador para Bunny Stream o Mux.                                                              |
| Reproductor          | **hls.js**                                                                                                                                                                         | Compatible con navegadores y WebView de Capacitor.                                                                                                |
| Pagos                | **Stripe** (Billing + Checkout + Customer Portal), modo test                                                                                                                       | Suscripciones, facturas, impuestos y cobros recurrentes resueltos.                                                                                |
| Emails               | Resend, Brevo o Amazon SES; **Mailpit** en local                                                                                                                                   | Verificación, recuperación de contraseña, avisos de cobro.                                                                                        |
| Almacenamiento       | Disco o **MinIO** (compatible con S3) en el VPS para los vídeos procesados, pósters e imágenes. Los **ficheros originales**, en un almacenamiento de objetos externo (por decidir) | Todo fuera del contenedor de la API. Los originales no caben en el disco del VPS y hacen falta para volver a procesar un corto (apartado 7).      |
| Infraestructura      | **Docker + Docker Compose** en un **VPS**                                                                                                                                          | Barato y suficiente al principio.                                                                                                                 |
| Proxy / HTTPS        | **Caddy** + Let's Encrypt                                                                                                                                                          | Certificados automáticos; proxy compartido entre los proyectos del VPS. También valida las URLs firmadas del vídeo (`forward_auth`).              |
| CI/CD                | GitHub Actions                                                                                                                                                                     | Tests, build de imágenes y despliegue automático.                                                                                                 |
| Tests                | Runner por defecto de cada framework, **Supertest**, **Testcontainers**, **Playwright**                                                                                            | Ver [10. Tests](#estrategia-de-tests).                                                                                                            |
| Monorepo             | **npm workspaces** (sin Nx)                                                                                                                                                        | Suficiente para una persona.                                                                                                                      |
| Monitorización       | Sentry (errores) + Uptime Kuma o similar (disponibilidad)                                                                                                                          |                                                                                                                                                   |

## 4. Arquitectura

```
                    ┌──────────────────────────────┐
                    │  Angular + Ionic (un código) │
                    │  Web │ Android │ iOS         │
                    └──────┬───────────────┬───────┘
                           │ HTTPS (JSON)  │ HLS (vídeo, URLs firmadas)
                           ▼               ▼
                    ┌──────────────────────────────┐
                    │ Caddy (proxy compartido)     │
                    └──────┬───────────────┬───────┘
                           ▼               ▼
┌───────────────┐   ┌──────────────┐   ┌───────────────────────┐
│ Stripe        │◄─►│  API NestJS  │   │ Ficheros de vídeo     │
│ (pagos)       │   │  + worker    │──►│ HLS, previews,        │
│  webhooks ───►│   │  ffmpeg      │   │ miniaturas (disco o   │
└───────────────┘   └──────┬───────┘   │ MinIO)                │
                           │           └───────────────────────┘
                           ▼
                    ┌──────────────┐
                    │ PostgreSQL   │
                    │ (+ pg-boss)  │
                    └──────────────┘
```

**Principios:**

- El vídeo **nunca** pasa por la API: lo entrega el servidor web (o la CDN del proveedor en el futuro).

- La API **firma** las URLs de reproducción (con caducidad) solo para quien tiene acceso.

- El estado de la suscripción se actualiza por **webhooks de Stripe**, nunca confiando en lo que diga el frontend.

- El servidor **calcula** los minutos vistos; el cliente solo informa de que sigue reproduciendo.

- Cada regla de negocio vive en **un solo sitio** (por ejemplo `hasAccess()`).

- Los **permisos** sobre los cortos viven en una única política: el admin puede hacer todo y el propietario del corto, solo lo suyo.

- Las funcionalidades construidas pero aún no abiertas al público (por ejemplo, los estrenos) se controlan con **interruptores de configuración** (_feature flags_): se encienden sin tocar código.

- Los servicios externos (vídeo, pagos, email) se usan a través de **puertos** (interfaces) con adaptadores intercambiables: arquitectura hexagonal.

### Autenticación y sesión

- **Access token** (JWT, unos 15 minutos), guardado **en memoria** en el cliente.

- **Refresh token**:
  - Web: cookie `httpOnly` + `Secure` + `SameSite=Strict`, limitada a la ruta `/api/v1/auth/refresh`.

  - Apps: almacenamiento seguro del sistema (Keychain en iOS, Keystore en Android), enviado en el cuerpo de la petición.

- **Rotación**: cada uso del refresh token emite uno nuevo e invalida el anterior. Si se reutiliza un token ya usado, se invalida toda su familia (posible robo).

- Los refresh tokens se guardan **hasheados** en la tabla `refresh_tokens`; el logout los revoca de verdad.

- Web y API en el **mismo dominio** (`/api` a través de Caddy) para que la cookie sea de primera parte.

- Nota: con refresh tokens en base de datos el sistema no es totalmente _stateless_. No es un problema: escalar a varias instancias no es una necesidad actual.

### SEO sin SSR

La web es una SPA (renderizado en el cliente). Para que las vistas previas al compartir (WhatsApp, redes sociales) muestren título y póster, y para ayudar al posicionamiento:

- Las URLs públicas llevan el idioma: `/es/film/:slug`, `/eu/director/:slug`, etc., con un único slug para todos los idiomas. La raíz `/` redirige al idioma preferido del navegador entre los activos (por defecto, `es`). Es lo que recomienda Google: su robot rastrea sin indicar idioma, así que con una URL única solo indexaría el español.

- Para `/:locale/film/:slug` y `/:locale/director/:slug`, el servidor devuelve el `index.html` con las metaetiquetas (`<title>`, `og:title`, `og:description`, `og:image`) ya rellenas en ese idioma y con enlaces `hreflang` a las demás versiones.

- `sitemap.xml` generado desde la base de datos, con las versiones de cada página en todos los idiomas activos.

- En el frontend no se accede directamente a `window`, `document` ni `localStorage`: siempre a través de servicios. El código queda preparado por si algún día se añade SSR, y es más fácil de testear.

### Módulos de NestJS

```
src/
├── auth/            # registro, login, JWT, refresh tokens rotativos, verificación email
├── users/
├── account/         # eliminación con periodo de gracia, anonimización, exportación de datos
├── films/           # cortos y traducciones: CRUD, catálogo, búsqueda, filtros, revisión, permisos por propietario
├── directors/
├── taxonomy/        # categorías editoriales, géneros y etiquetas (con traducciones)
├── playback/        # URLs firmadas, sesiones de reproducción, heartbeats, progreso
├── watchlist/       # mi lista
├── billing/         # Stripe: checkout, portal, webhooks, hasAccess()
├── video/           # puerto VideoProvider + adaptadores (local con ffmpeg, fake para tests)
├── jobs/            # pg-boss: transcodificación y tareas programadas
├── seo/             # metaetiquetas inyectadas y sitemap
├── admin/
└── common/          # guards, interceptores, DTOs compartidos
```

### Estructura del frontend (Angular + Ionic)

```
src/app/
├── core/           # servicios (api, auth, storage), interceptores, guards
├── shared/         # componentes reutilizables (film-card, film-row, player)
├── pages/
│   ├── home/
│   ├── browse/     # catálogo con filtros
│   ├── film/       # ficha del corto
│   ├── watch/      # reproductor
│   ├── my-list/
│   ├── account/    # incluye eliminar cuenta y exportar datos
│   ├── auth/       # login (todas las plataformas), registro (solo web)
│   └── admin/      # solo web
├── i18n/           # ficheros de traducción de Transloco (es, en, eu, ca, gl)
└── environments/
```

Usar `Capacitor.isNativePlatform()` (o `Platform` de Ionic) para ocultar registro, pago y admin en las apps.

## 5. Modelo de datos

El modelo del MVP está preparado para que los **extras** del apartado 15 se puedan añadir después **sin migraciones costosas**. Los campos marcados con ★ no se usan en la interfaz del MVP pero conviene tenerlos desde el principio.

### Traducciones

- Los textos traducibles van en **tablas de traducción** (`<entidad>_translations`) con clave primaria compuesta (`<entidad>_id`, `locale`).

- Idiomas: `es`, `en`, `eu`, `ca` y `gl`, en la tabla `locales`. El **español es obligatorio**; los demás son opcionales.

- Las consultas piden el idioma del usuario y, si no existe, usan el español.

- Añadir un idioma nuevo es añadir filas, sin migraciones.

- Solo se ofrecen al público los idiomas activos (`locales.active`): cada uno se activa cuando una persona nativa ha revisado su interfaz.

**locales**

| Campo  | Tipo           | Notas                                                                           |
| ------ | -------------- | ------------------------------------------------------------------------------- |
| code   | varchar(10) PK | `es`, `en`, `eu`, `ca`, `gl`                                                    |
| name   | varchar        | Nombre en su propia lengua: "Español", "English", "Euskara", "Català", "Galego" |
| active | boolean        | Solo los activos se ofrecen al público                                          |

### Usuarios y acceso

**users**

| Campo                  | Tipo                              | Notas                                                                       |
| ---------------------- | --------------------------------- | --------------------------------------------------------------------------- |
| id                     | uuid PK                           |                                                                             |
| email                  | varchar único                     |                                                                             |
| password_hash          | varchar null                      | argon2 o bcrypt; `null` tras anonimizar                                     |
| name                   | varchar null                      | `null` tras anonimizar                                                      |
| role                   | enum(`user`, `admin`, `creator`★) | `creator`: cineasta invitado; podrá subir sus cortos cuando llegue su panel |
| locale                 | FK locales                        | Idioma de la interfaz y de los emails                                       |
| email_verified_at      | timestamptz null                  |                                                                             |
| stripe_customer_id     | varchar null                      |                                                                             |
| marketing_consent      | boolean                           | RGPD                                                                        |
| deleted_at             | timestamptz null                  | Eliminación solicitada (inicio del periodo de 30 días)                      |
| anonymized_at          | timestamptz null                  | Datos personales eliminados                                                 |
| created_at, updated_at | timestamptz                       |                                                                             |

**refresh_tokens**

| Campo          | Tipo                          | Notas                                                     |
| -------------- | ----------------------------- | --------------------------------------------------------- |
| id             | uuid PK                       |                                                           |
| user_id        | FK users                      |                                                           |
| family_id      | uuid                          | Cadena de rotación; se revoca entera si hay reutilización |
| token_hash     | varchar único                 | Nunca el token en claro                                   |
| platform       | enum(`web`, `android`, `ios`) |                                                           |
| expires_at     | timestamptz                   |                                                           |
| revoked_at     | timestamptz null              |                                                           |
| replaced_by_id | FK refresh_tokens null        |                                                           |
| created_at     | timestamptz                   |                                                           |

**email_verification_tokens** y **password_reset_tokens**

| Campo      | Tipo             | Notas       |
| ---------- | ---------------- | ----------- |
| id         | uuid PK          |             |
| user_id    | FK users         |             |
| token_hash | varchar único    |             |
| expires_at | timestamptz      |             |
| used_at    | timestamptz null | Un solo uso |

**creator_invitations** ★ (invitaciones a cineastas; sin pantalla en el MVP)

| Campo       | Tipo              | Notas                                           |
| ----------- | ----------------- | ----------------------------------------------- |
| id          | uuid PK           |                                                 |
| email       | varchar           | Persona invitada                                |
| director_id | FK directors null | Perfil de director que gestionará, si ya existe |
| token_hash  | varchar único     | Nunca el token en claro                         |
| invited_by  | FK users          | Admin que invita                                |
| expires_at  | timestamptz       |                                                 |
| accepted_at | timestamptz null  |                                                 |
| created_at  | timestamptz       |                                                 |

### Pagos

**plans** (sincronizada desde Stripe; no se edita en el admin)

| Campo           | Tipo                  | Notas                                           |
| --------------- | --------------------- | ----------------------------------------------- |
| id              | uuid PK               |                                                 |
| stripe_price_id | varchar único         |                                                 |
| name            | varchar               | "Mensual", "Anual"                              |
| interval        | enum(`month`, `year`) |                                                 |
| price_cents     | int                   | Solo informativo; el precio real está en Stripe |
| currency        | char(3)               | `EUR`                                           |
| active          | boolean               |                                                 |

**subscriptions**

| Campo                  | Tipo                                                                                                       | Notas                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| id                     | uuid PK                                                                                                    |                                         |
| user_id                | FK users                                                                                                   |                                         |
| plan_id                | FK plans                                                                                                   |                                         |
| stripe_subscription_id | varchar único                                                                                              |                                         |
| status                 | enum(`incomplete`, `incomplete_expired`, `trialing`, `active`, `past_due`, `canceled`, `unpaid`, `paused`) | Copia completa de los estados de Stripe |
| current_period_end     | timestamptz                                                                                                |                                         |
| cancel_at_period_end   | boolean                                                                                                    |                                         |
| created_at, updated_at |                                                                                                            |                                         |

**stripe_events** (idempotencia de webhooks)

| Campo        | Tipo        | Notas                |
| ------------ | ----------- | -------------------- |
| event_id     | varchar PK  | `event.id` de Stripe |
| type         | varchar     |                      |
| processed_at | timestamptz |                      |

### Catálogo

**directors** ★ (entidad propia desde el MVP)

| Campo                  | Tipo            | Notas                                          |
| ---------------------- | --------------- | ---------------------------------------------- |
| id                     | uuid PK         |                                                |
| user_id                | FK users null ★ | Si el director tiene cuenta en la plataforma   |
| name                   | varchar         |                                                |
| slug                   | varchar único   | Para URLs `/director/nombre-apellido`          |
| photo_url              | varchar null    |                                                |
| country                | char(2) null    |                                                |
| website / social_links | jsonb null      |                                                |
| pitch_video_asset_id   | varchar null ★  | Vídeo de presentación del realizador (_pitch_) |

**director_translations**: `director_id`, `locale`, `bio`.

**films**

| Campo                    | Tipo                                                                                   | Notas                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| id                       | uuid PK                                                                                |                                                                              |
| slug                     | varchar único                                                                          | Un único slug para todos los idiomas                                         |
| category_id              | FK categories                                                                          | Obligatoria: una sola categoría editorial por corto                          |
| uploaded_by              | FK users                                                                               | Propietario: quien lo sube (al principio, siempre el promotor)               |
| year                     | smallint                                                                               |                                                                              |
| duration_seconds         | int                                                                                    | **En segundos**, no minutos (necesario para "Tengo X minutos")               |
| country                  | char(2) null                                                                           |                                                                              |
| original_language        | varchar(10) null                                                                       |                                                                              |
| has_dialogue             | boolean ★                                                                              | Para el filtro "sin diálogos"                                                |
| age_rating               | varchar null                                                                           | "TP", "+7", "+12", "+16", "+18"                                              |
| poster_url, backdrop_url | varchar                                                                                |                                                                              |
| status                   | enum(`draft`, `processing`, `ready`, `in_review`, `rejected`, `published`, `archived`) | Ver [flujo de estados](#flujo-de-subida)                                     |
| review_notes             | text null                                                                              | Motivo del rechazo, para el propietario                                      |
| is_free                  | boolean                                                                                | Corto visible sin suscripción                                                |
| published_at             | timestamptz null                                                                       | Si es futura, el corto se publica solo en esa fecha (estrenos programados ★) |
| video_asset_id           | varchar null                                                                           | ID del vídeo en el adaptador de vídeo                                        |
| preview_start_seconds    | int null                                                                               | Inicio del fragmento de preview                                              |
| preview_end_seconds      | int null                                                                               | Fin del fragmento (máx. ~15 s)                                               |
| created_at, updated_at   |                                                                                        |                                                                              |

**film_translations**

| Campo           | Tipo         | Notas |
| --------------- | ------------ | ----- |
| film_id, locale | PK compuesta |       |
| title           | varchar      |       |
| synopsis        | text         |       |

**film_subtitles**

| Campo           | Tipo         | Notas          |
| --------------- | ------------ | -------------- |
| film_id, locale | PK compuesta |                |
| file_url        | varchar      | Fichero WebVTT |

**film_directors** (N:M; un corto puede tener varios directores): `film_id`, `director_id`, `role` (`director`, `codirector`).

**credits** ★ (reparto y equipo, opcional en MVP): `film_id`, `person_name`, `role` (`actor`, `guion`, `fotografía`...), `order`.

**categories** (categorías editoriales; filas fijas, el admin solo edita sus textos) · **category_translations**

| Campo      | Tipo          | Notas                                                                 |
| ---------- | ------------- | --------------------------------------------------------------------- |
| id         | uuid PK       |                                                                       |
| slug       | varchar único | `cortometrajes`, `opera-prima`, `escuelas-de-cine`, `experimental-ia` |
| sort_order | smallint      | Orden de las secciones en la portada                                  |

`category_translations`: `category_id`, `locale`, `name`, `description` (criterio de la categoría). La prioridad para los casos mixtos es un criterio editorial (apartado 2), no un dato de la tabla.

**genres**: `id`, `slug` · **genre_translations**: `genre_id`, `locale`, `name`.

**film_genres** (N:M; de 1 a 3 géneros por corto, regla validada en el dominio): `film_id`, `genre_id`.

**tags** ★ (etiquetas flexibles para todo lo que no es género) · **tag_translations**

| Campo    | Tipo                                                     | Notas                                           |
| -------- | -------------------------------------------------------- | ----------------------------------------------- |
| id       | uuid PK                                                  |                                                 |
| type     | enum(`mood`, `festival`, `award`, `theme`, `collection`) | Ampliable                                       |
| slug     | varchar                                                  |                                                 |
| metadata | jsonb null                                               | p. ej. `{ "year": 2025, "section": "Oficial" }` |

`tag_translations`: `tag_id`, `locale`, `name` ("Inquietante", "Festival de Málaga 2025", "Premio del público").

**film_tags** (N:M): `film_id`, `tag_id`.

**film_extras** ★ (making-of, comentario, guion) · **film_extra_translations** (`extra_id`, `locale`, `title`)

| Campo            | Tipo                                                          | Notas                             |
| ---------------- | ------------------------------------------------------------- | --------------------------------- |
| id               | uuid PK                                                       |                                   |
| film_id          | FK films                                                      |                                   |
| type             | enum(`making_of`, `commentary`, `script`, `trailer`, `other`) |                                   |
| video_asset_id   | varchar null                                                  | Si es vídeo                       |
| file_url         | varchar null                                                  | Si es descargable (PDF del guion) |
| subscribers_only | boolean                                                       |                                   |

**premieres** ★ (ficha de estreno; se muestra solo con el interruptor de estrenos encendido) · **premiere_translations**

| Campo                       | Tipo         | Notas                                                              |
| --------------------------- | ------------ | ------------------------------------------------------------------ |
| film_id                     | PK, FK films | Un estreno por corto; la fecha es `films.published_at`             |
| presentation_video_asset_id | varchar null | Vídeo en el que el realizador presenta el proyecto                 |
| live_event_url              | varchar null | Reservado para futuras charlas en directo con un proveedor externo |

`premiere_translations`: `film_id`, `locale`, `presentation` (texto del realizador). Los materiales adicionales se guardan en `film_extras`.

### Visionado

**playback_sessions** (minutos vistos, calculados por el servidor)

| Campo                 | Tipo                                   | Notas                                                                                                                                                                           |
| --------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| id                    | uuid PK                                | Se crea al pedir la URL de reproducción                                                                                                                                         |
| user_id               | FK users null                          | `null` tras anonimizar al usuario                                                                                                                                               |
| film_id               | FK films                               |                                                                                                                                                                                 |
| platform              | enum(`web`, `android`, `ios`)          |                                                                                                                                                                                 |
| started_at            | timestamptz                            |                                                                                                                                                                                 |
| last_heartbeat_at     | timestamptz                            |                                                                                                                                                                                 |
| last_seq              | int                                    | Último heartbeat procesado (idempotencia)                                                                                                                                       |
| last_position_seconds | int                                    |                                                                                                                                                                                 |
| watched_seconds       | int                                    | Acumulado; nunca crece más que el tiempo real transcurrido                                                                                                                      |
| access_type           | enum(`paid`, `trial`, `free`, `staff`) | Acceso del espectador en ese momento: suscripción de pago, periodo de prueba, corto gratuito sin suscripción o administrador. Base del reparto; no se puede reconstruir después |
| subscription_id       | FK subscriptions null                  | Suscripción que pagaba ese visionado                                                                                                                                            |

> `playback_sessions` se registra desde el MVP aunque no se muestre. Es la base para el **reparto transparente**, las estadísticas para directores y las recomendaciones. Los datos de visionado no se pueden reconstruir hacia atrás: si no se guardan desde el día 1, se pierden.

**watch_progress** (continuar viendo)

| Campo            | Tipo         | Notas |
| ---------------- | ------------ | ----- |
| user_id, film_id | PK compuesta |       |
| position_seconds | int          |       |
| completed        | boolean      |       |
| updated_at       | timestamptz  |       |

**watchlist** (mi lista): `user_id`, `film_id`, `created_at`.

### Índices recomendados

- `films(status, published_at)`, `films(duration_seconds)`, `films(year)`, `films(category_id)`, `films(uploaded_by)`

- `film_genres(genre_id)`, `film_tags(tag_id)`

- `playback_sessions(film_id, started_at)`, `playback_sessions(user_id)`

- `refresh_tokens(user_id)`, `refresh_tokens(family_id)`

- Búsqueda: índice `GIN` con `pg_trgm` sobre `film_translations.title`

## 6. API (endpoints del MVP)

Prefijo `/api/v1`. Documentación automática con **Swagger** (`@nestjs/swagger`) en `/api/docs`.

**Convenciones:**

- Las rutas públicas de catálogo usan el **slug** (URLs legibles y SEO). Las acciones internas y el admin usan el **id**, porque el slug puede cambiar.

- El idioma se indica con la cabecera `Accept-Language` (uno de los idiomas activos: `es`, `en`, `eu`, `ca`, `gl`). En la web, el frontend la rellena con el idioma de la URL. Si falta una traducción, se devuelve el español.

### Auth

| Método | Ruta                        | Descripción                                                                |
| ------ | --------------------------- | -------------------------------------------------------------------------- |
| POST   | `/auth/register`            | Registro (solo se expone en la web)                                        |
| POST   | `/auth/login`               | Devuelve access token; refresh token en cookie (web) o en el cuerpo (apps) |
| POST   | `/auth/refresh`             | Rota el refresh token y devuelve un access token nuevo                     |
| POST   | `/auth/logout`              | Revoca el refresh token                                                    |
| POST   | `/auth/forgot-password`     |                                                                            |
| POST   | `/auth/reset-password`      |                                                                            |
| GET    | `/auth/verify-email?token=` |                                                                            |

### Cuenta

| Método | Ruta             | Descripción                                                            |
| ------ | ---------------- | ---------------------------------------------------------------------- |
| GET    | `/me`            | Usuario actual + estado de suscripción + si está pendiente de eliminar |
| DELETE | `/me`            | Solicita la eliminación (inicia el periodo de 30 días)                 |
| POST   | `/me/reactivate` | Cancela la eliminación dentro del plazo                                |
| GET    | `/me/export`     | Datos personales en JSON (derecho de acceso)                           |

### Catálogo

| Método | Ruta                                     | Descripción                                                             |
| ------ | ---------------------------------------- | ----------------------------------------------------------------------- |
| GET    | `/home`                                  | Filas de la portada                                                     |
| GET    | `/films?category=&genre=&q=&page=&sort=` | Listado con filtros (preparado para `tag=`, `maxDuration=`, `country=`) |
| GET    | `/films/:slug`                           | Ficha del corto                                                         |
| GET    | `/categories`                            | Categorías editoriales                                                  |
| GET    | `/genres`                                |                                                                         |
| GET    | `/locales`                               | Idiomas activos                                                         |
| GET    | `/directors/:slug`                       | Ficha del director (básica en MVP)                                      |

### Reproducción

| Método | Ruta                               | Descripción                                                                                                   |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| POST   | `/films/:id/playback`              | Comprueba `hasAccess()`, crea una sesión de reproducción y devuelve la URL HLS firmada (403 si no hay acceso) |
| GET    | `/films/:id/preview`               | URL del clip de preview (pública)                                                                             |
| POST   | `/playback-sessions/:id/heartbeat` | `{ seq, position }` cada 30 s y al salir; el servidor calcula los segundos vistos                             |
| GET    | `/me/continue-watching`            |                                                                                                               |

### Mi lista

| GET `/me/watchlist` · POST `/me/watchlist/:filmId` · DELETE `/me/watchlist/:filmId` |

### Pagos

| Método | Ruta                | Descripción                                                                      |
| ------ | ------------------- | -------------------------------------------------------------------------------- |
| GET    | `/plans`            |                                                                                  |
| POST   | `/billing/checkout` | Crea (si no existe) el cliente de Stripe y una Checkout Session; devuelve la URL |
| POST   | `/billing/portal`   | Crea una sesión del Customer Portal                                              |
| POST   | `/webhooks/stripe`  | Webhook (verificar firma)                                                        |

### SEO

| Método | Ruta                                             | Descripción                                                                                                        |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| GET    | `/sitemap.xml`                                   | Generado desde la base de datos                                                                                    |
| GET    | `/:locale/film/:slug`, `/:locale/director/:slug` | `index.html` con metaetiquetas Open Graph en ese idioma y enlaces `hreflang` (Caddy redirige estas rutas a la API) |

### Admin (rol `admin`)

CRUD de `films` (con traducciones, subtítulos, categoría y géneros), `directors`, `genres` y `tags`; `POST /admin/films/:id/upload` para subir el vídeo de un corto. Las categorías editoriales son fijas: solo se editan sus textos. Los planes no se editan: se sincronizan desde Stripe.

**Permisos:** todos los endpoints de gestión de cortos pasan por una única política: el admin puede hacer todo; el propietario del corto (`uploaded_by`), solo lo suyo. Al principio solo hay admins, pero cada endpoint nace con su test de permisos.

## 7. Vídeo: subida, procesado y reproducción

### Puerto y adaptadores

El resto de la aplicación solo conoce la interfaz `VideoProvider` (el **puerto**). Cada implementación es un **adaptador**:

```
interface VideoProvider {
  createUpload(filmId): UploadTarget; // where the admin uploads the file
  getPlaybackUrl(assetId, ttl): string; // signed, expiring URL
  getPreviewUrl(assetId): string; // short MP4 clip
  deleteAsset(assetId): void;
}
```

| Adaptador                                 | Uso                                               |
| ----------------------------------------- | ------------------------------------------------- |
| `LocalVideoProvider`                      | Desarrollo y demo: ffmpeg + almacenamiento propio |
| `FakeVideoProvider`                       | Tests                                             |
| `BunnyVideoProvider` o `MuxVideoProvider` | Cuando haya financiación                          |

Cuando un vídeo termina de procesarse, cada adaptador emite el mismo evento de dominio ("vídeo listo"), venga de ffmpeg o del webhook de un proveedor. El resto del código no nota la diferencia.

### Conceptos

- **ffmpeg**: programa de línea de comandos, libre, que convierte y procesa vídeo y audio. Se instala en la imagen de Docker y la API lo ejecuta como proceso aparte. Solo **transforma** los vídeos (una vez por corto); no los sirve.

- **HLS**: el vídeo se divide en trozos de unos 6 segundos en varias calidades, con listas de reproducción (`.m3u8`) y una lista maestra. El reproductor (hls.js) elige la calidad según la conexión (**calidad adaptativa**) y puede saltar a cualquier punto sin descargar lo anterior.

### Flujo de subida

1. El admin crea el corto en el panel (estado `draft`) y queda como su propietario.

2. El admin sube el fichero original; se guarda en el almacenamiento externo de originales, fuera del VPS (estado `processing`).

3. Un trabajo de pg-boss ejecuta ffmpeg y genera:
   - HLS en 2–3 calidades (360p, 720p, 1080p como máximo),

   - el clip de preview (MP4 corto, sin audio),

   - la miniatura.

4. Al terminar, se emite el evento "vídeo listo": se guardan `video_asset_id` y `duration_seconds`, y el corto pasa a `ready`.

5. El admin revisa y publica (`published`). Más adelante puede archivarlo (`archived`).

Flujo de estados: `draft → processing → ready → published → archived`.

Preparado para los cineastas: cuando el propietario no es admin, el corto pasa de `ready` a `in_review` y el admin lo publica o lo rechaza (`rejected`, con el motivo en `review_notes`). El cineasta puede corregirlo y volver a enviarlo. Los cortos que sube un admin se saltan la revisión.

El contenedor que ejecuta ffmpeg tiene la CPU limitada para no ralentizar el resto del VPS.

### Ficheros originales

- **No se borran después de procesarlos.** Hacen falta para volver a procesar un corto: subirlo al proveedor de vídeo gestionado cuando haya financiación, añadir calidades o corregir un error de conversión. Sin el original, habría que pedírselo otra vez al cineasta. Solo se eliminan cuando el corto deja la plataforma definitivamente, por ejemplo al terminar su licencia.

- **Se guardan fuera del VPS**, en un almacenamiento de objetos externo compatible con S3. El proveedor está por decidir; el candidato es el Object Storage de OVHcloud, con los datos en Francia. Un original de festival (ProRes) de 15 minutos puede pasar de 20 GB, frente a ~1 GB del HLS en tres calidades: no caben en el disco del VPS.

- **En el VPS solo quedan** el HLS, la preview y la miniatura. El trabajo de ffmpeg lee el original del almacenamiento externo; si necesita una copia temporal para procesarlo, la borra al terminar.

- **Con Bunny Stream**, la opción equivalente es _Keep Original Files_. Hay que activarla antes de subir el primer vídeo: Bunny no conserva el original de los vídeos subidos sin ella.

### Reproducción protegida

- `POST /films/:id/playback` comprueba `hasAccess()` y devuelve una **URL firmada** (HMAC con caducidad, por ejemplo 2–6 h).

- El servidor web solo entrega los ficheros HLS si la firma es válida. Caddy lo comprueba con `forward_auth`, consultando a la API, y así se aprovecha el proxy ya montado en el VPS. Como la consulta se hace en cada fragmento de vídeo, solo verifica la firma HMAC, sin tocar la base de datos.

- DRM completo (Widevine/FairPlay) **no** es necesario en el MVP; se puede añadir si algún distribuidor lo exige.

### Preview al pasar el ratón

- Es un **clip aparte** y público. Nunca se usa el HLS del corto empezando en un segundo concreto: con esa URL se podría ver el corto entero sin pagar.

- Usa el fragmento definido por `preview_start_seconds` / `preview_end_seconds`. Si está vacío, un valor por defecto (p. ej. del segundo 10 al 20).

- Comportamiento web: empezar tras ~600 ms de hover (evita cargas al mover el ratón por encima), sin sonido, en bucle.

- Móvil: reproducir el elemento visible en el centro al parar el scroll, o con pulsación larga.

- Cargar previews **bajo demanda**, nunca todas a la vez (ancho de banda = coste).

### Proveedores gestionados (para cuando haya financiación)

|                | Mux                               | Bunny Stream           | Cloudflare Stream                    |
| -------------- | --------------------------------- | ---------------------- | ------------------------------------ |
| Facilidad      | Muy alta, excelente documentación | Alta                   | Alta                                 |
| Precio         | El más caro                       | El más barato          | Intermedio, precio simple por minuto |
| Previews/clips | Sí (clips, GIFs, storyboards)     | Sí (previews animadas) | Sí (clips, GIFs)                     |
| Analíticas     | Muy completas (Mux Data)          | Básicas                | Básicas                              |

> Verificar precios actuales antes de decidir. Recomendación: **Bunny Stream** si el presupuesto es ajustado; **Mux** si se prioriza facilidad y analíticas.

## 8. Suscripciones y pagos

- **Stripe Checkout** para dar de alta la suscripción (página alojada por Stripe: menos responsabilidad en seguridad de tarjetas, PCI).

- **Stripe Customer Portal** para que el usuario cambie de plan, actualice la tarjeta o cancele.

- **Stripe Tax** para calcular el IVA según el país del cliente (necesario si se vende en toda la UE).

- Planes **mensual** y **anual**; el anual cuesta lo mismo que **10 mensualidades**. Los precios están pendientes.

- Periodo de prueba opcional (p. ej. 7 días) configurado en Stripe.

- Mientras no haya financiación, Stripe funciona **siempre en modo test**.

### Flujo

1. Antes del checkout, la API crea el **cliente de Stripe** (si no existe) y guarda su id en `users.stripe_customer_id`.

2. La Checkout Session se crea para ese cliente.

3. La suscripción se crea y actualiza **solo** a partir de los eventos `customer.subscription.*`.

### Webhooks

| Evento                                                  | Acción                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `customer.subscription.created` / `updated` / `deleted` | Pedir la suscripción actual a la API de Stripe y guardarla (upsert por `stripe_subscription_id`) |
| `invoice.payment_failed`                                | Avisar al usuario por email                                                                      |
| `invoice.paid`                                          | Confirmar renovación                                                                             |

- **No se confía en el contenido del evento**: Stripe no garantiza el orden de entrega, así que siempre se consulta el estado actual y se guarda esa versión.

- **Idempotencia**: los `event.id` procesados se guardan en `stripe_events`; un evento repetido se ignora.

### Periodo de gracia

- Si falla un cobro, la suscripción pasa a `past_due` y **el usuario mantiene el acceso** mientras Stripe reintenta.

- La duración de los reintentos (**7 días**) se configura en el panel de Stripe, no en el código. Al terminar sin éxito, Stripe cancela la suscripción y se pierde el acceso.

- Durante `past_due`, la web muestra un aviso para actualizar la tarjeta. En las apps, el aviso es neutro y sin enlace de pago.

- Cambiar la duración no requiere tocar código; quitar el periodo de gracia es quitar `past_due` de `hasAccess()`.

## 9. Apps móviles y normas de las tiendas

### Generación

- `npx cap add android` → abrir en **Android Studio** → generar AAB → **Google Play Console** (pago único de 25 USD).

- `npx cap add ios` → abrir en **Xcode** (requiere **Mac**) → **App Store Connect** (Apple Developer Program, 99 USD/año).

### Sesión en las apps

- El refresh token se guarda en el almacenamiento seguro del sistema (Keychain / Keystore), no en cookies: en Capacitor la app corre en otro origen y las cookies de la API serían de terceros.

### Política de pagos en las apps (decisión tomada)

- En las apps **solo hay inicio de sesión**. No hay registro ni pago.

- Si el usuario no tiene suscripción, la app muestra un texto **neutro**, por ejemplo: _"Accede con tu cuenta para ver este corto"_.

- **Prohibido**: pantallas de precios, botones de "Suscribirse", enlaces a la página de pago o mensajes que inviten a pagar fuera, salvo que se tenga el permiso correspondiente.

- Es el modelo que usan Netflix, Spotify o Kindle.

### Opciones para más adelante (verificar antes de publicar)

- **Apple – Reader apps:** las apps de vídeo, música o lectura pueden solicitar el _External Link Account Entitlement_ para enlazar a la web para crear la cuenta.

- **Unión Europea – DMA:** Apple y Google deben permitir enlaces a pagos externos, con condiciones y comisiones propias.

> ⚠️ Estas normas cambian con frecuencia. Antes de cada envío a revisión, leer las versiones vigentes de las **App Store Review Guidelines** (apartado 3.1) y la **Política de pagos de Google Play**.

### Otros requisitos de las tiendas

- **Eliminar cuenta desde la app** (obligatorio en Apple y Google): cubierto por `DELETE /me`.

- Política de privacidad pública y ficha de "seguridad de datos" en Google Play / "etiquetas de privacidad" en App Store.

- Cuenta de prueba con suscripción activa para los revisores.

## 10. Repositorio, entornos y tests

### Repositorio

**Monorepo** con **npm workspaces**. Es **privado desde el primer commit**. Si más adelante se quiere hacer público, antes hay que revisar todo el historial, porque quedará visible.

```
sala-15/
├── apps/
│   ├── api/          # NestJS
│   └── client/       # Angular + Ionic + Capacitor
├── libs/
│   └── shared-types/ # DTOs/interfaces compartidas entre front y back
├── infra/
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   └── Caddyfile     # referencia del proxy compartido del VPS
├── docs/             # este documento y decisiones (ADRs)
└── .github/workflows/
```

**Reglas por ser público:**

- Ningún secreto en Git: `.env` en `.gitignore` desde el primer commit, y un `.env.example` sin valores reales.

- Ningún dato personal ni información de negocio privada en `docs/`.

### Entornos

| Entorno        | Dónde                   | Datos                                                                       |
| -------------- | ----------------------- | --------------------------------------------------------------------------- |
| **local**      | Docker Compose en el PC | Base de datos local, Stripe en modo test, adaptador de vídeo local, Mailpit |
| **producción** | VPS                     | Demo pública; Stripe en modo test hasta que haya financiación               |

Un entorno de staging se añadirá si hace falta.

Variables de entorno en `.env` (nunca en Git): `DATABASE_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `VIDEO_SIGNING_KEY`, `MAIL_API_KEY`, `SENTRY_DSN`...

### Estrategia de tests

**Backend (NestJS)**

| Nivel              | Qué se testea                                                                                                                                   | Herramientas                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Unitarios          | Lógica de negocio pura: `hasAccess()`, cálculo de heartbeats, rotación de refresh tokens, anonimización                                         | Runner por defecto de NestJS     |
| Integración        | Endpoints completos contra un PostgreSQL real (sin simular Prisma)                                                                              | Supertest + Testcontainers       |
| Servicios externos | Stripe con eventos de ejemplo firmados con el secreto de test; vídeo con `FakeVideoProvider`; el adaptador de ffmpeg con un vídeo de 2 segundos | Stripe CLI para pruebas manuales |

**Frontend (Angular)**

- Componentes de presentación: con estas entradas muestran esto y emiten aquello.

- Servicios: con `HttpTestingController`.

- E2E con **Playwright**, solo flujos críticos: login, un suscriptor reproduce un corto, un usuario sin suscripción ve el bloqueo, pago con Stripe en modo test.

**Reglas**

- **TDD en la lógica de negocio**: primero el test que falla, después el código que lo hace pasar.

- Testear **comportamiento**, no implementación.

- Sin objetivo de cobertura: la pregunta es si algún test fallaría al romper ese código.

- CI: unitarios e integración en cada pull request; E2E al fusionar en `main`.

### Buenas prácticas

- Git con ramas (`main` = producción, ramas `feature/...`) y pull requests aunque se trabaje solo.

- Commits descriptivos (Conventional Commits: `feat:`, `fix:`...).

- Linter + Prettier configurados en ambos proyectos.

- Registrar decisiones importantes en `docs/adr/` (Architecture Decision Records).

## 11. Despliegue

### VPS compartido

La demo se despliega en un VPS económico de OVHcloud ya contratado (2 vCPU, 3,7 GB de RAM, ~31 GB libres) que también aloja otro proyecto. Cada proyecto va en su propio Docker Compose, con su propia red y sin exponer sus bases de datos a Internet.

En el disco del VPS solo se guardan los vídeos ya procesados; los originales van a un almacenamiento externo (apartado 7). Si el disco se queda corto, OVHcloud permite añadir un disco adicional o pasar a un modelo superior sin migrar de servidor.

```
VPS (Debian)
├── ~/infra/            # Caddy: único proceso en los puertos 80/443; crea la red "proxy"
├── ~/otro-proyecto/    # se une a la red "proxy", sin puertos públicos
└── ~/sala15/           # se une a la red "proxy", sin puertos públicos
    ├── api             # NestJS + worker ffmpeg (CPU limitada)
    ├── postgres        # con volumen persistente
    └── media           # ficheros de vídeo (volumen o MinIO)
```

- **Caddy** es infraestructura compartida: no pertenece a ningún proyecto. Reparte el tráfico por subdominio y gestiona HTTPS automáticamente.

- **Swap**: añadir un fichero de swap de 2 GB para que un pico de memoria (ffmpeg + Node + bases de datos) no haga que Linux mate procesos.

- El **frontend web** es estático (build de Angular): lo sirve Caddy.

- **CI/CD** (GitHub Actions): en cada push a `main` → tests → build de imagen Docker → push a GitHub Container Registry → SSH al VPS → `docker compose pull && docker compose up -d` → migraciones. Como el repositorio es privado, las imágenes también lo son: el VPS se autentica en el registro una sola vez, con un token de solo lectura (`read:packages`).

- **Copias de seguridad**: `pg_dump` diario y copia de los ficheros de vídeo fuera del VPS, con retención de 30 días. **Probar la restauración** al menos una vez.

- **Seguridad del VPS**: acceso SSH solo con clave, firewall (puertos 22, 80, 443), actualizaciones automáticas, bases de datos sin exponer a Internet.

- Dominio + DNS (puede ser en OVH o Cloudflare).

## 12. Costes orientativos

> Cifras aproximadas para hacerse una idea. **Verificar precios actuales** de cada proveedor.

### Mientras no haya financiación (demo)

| Concepto                                                     | Coste                                                           |
| ------------------------------------------------------------ | --------------------------------------------------------------- |
| VPS                                                          | 0 € adicionales (ya contratado)                                 |
| Dominio                                                      | 10–15 €/año                                                     |
| Vídeo                                                        | 0 € (adaptador local con ffmpeg)                                |
| Almacenamiento de los originales                             | Se paga por GB al mes; precio por confirmar al elegir proveedor |
| GitHub (repositorio privado, Actions y registro de imágenes) | 0 € con el plan gratuito, dentro de su cuota mensual de Actions |
| Stripe                                                       | 0 € (modo test)                                                 |
| Emails, Sentry                                               | 0 € (planes gratuitos)                                          |

Para controlar el gasto y los recursos de la demo: pocos cortos, calidad máxima 720p–1080p y previews cargadas solo bajo demanda.

### Con financiación (producción)

| Concepto                       | Coste                                   | De qué depende                                                |
| ------------------------------ | --------------------------------------- | ------------------------------------------------------------- |
| VPS (API + BD)                 | 10–20 €/mes                             | Casi fijo al principio                                        |
| **Vídeo: entrega (streaming)** | **El coste principal**                  | **Minutos vistos** × calidad. Crece con el uso.               |
| Vídeo: almacenamiento          | Bajo                                    | Minutos de vídeo almacenados (los cortos son cortos: ventaja) |
| Vídeo: codificación            | Bajo o gratis                           | Según proveedor; se paga una vez por corto                    |
| Stripe                         | ~1,5 % + 0,25 € por cobro (tarjetas UE) | Número de cobros                                              |
| Emails transaccionales         | 0 € al principio (planes gratuitos)     | Volumen de emails                                             |
| Apple Developer                | 99 USD/año                              |                                                               |
| Google Play                    | 25 USD (pago único)                     |                                                               |

**Conclusión:** lo que más influye en el presupuesto es **cuántos minutos se ven** (ancho de banda de vídeo), después el almacenamiento, y en mucha menor medida el número de usuarios. Configurar **alertas de gasto** en el proveedor de vídeo.

## 13. Aspectos legales

> No es asesoramiento legal. Antes del lanzamiento conviene revisarlo con un profesional (gestoría o abogado).

- **Derechos de los cortometrajes:** contrato o licencia firmada con cada autor/productor que autorice la explotación en la plataforma (territorio, duración, exclusividad, remuneración). Incluye música y otros derechos de terceros que aparezcan en el corto. **Para la demo**, usar solo cortos con licencia Creative Commons (por ejemplo, las películas abiertas de Blender) respetando sus condiciones de atribución.

- **Reparto de ingresos con los realizadores** (decidido por el promotor; rige los contratos de licencia): el 15 % de los ingresos brutos cubre los costes de la plataforma (hosting, CDN, transcodificación, pasarela de pago, mantenimiento y soporte); del resto, el 70 % es para los realizadores y el 30 % para la plataforma, en proporción a los minutos vistos de cada corto (`playback_sessions`). En total, los realizadores reciben el 59,5 % de los ingresos. Quedan por decidir los detalles de las propuestas 1 a 3 del apartado 19: reparto por suscriptor, definición de ingreso bruto y titulares de derechos.

- **RGPD / LOPDGDD:** política de privacidad, base legal de cada tratamiento, derechos de acceso/supresión, registro de actividades de tratamiento, contratos de encargado de tratamiento con proveedores (Stripe, vídeo, email, hosting). Preferir proveedores con servidores en la UE o con garantías adecuadas. **Minimización de datos:** no guardar lo que no se necesita (por eso no se guarda el país del usuario: Stripe ya tiene la dirección de facturación).

- **Eliminación de cuenta (derecho de supresión):**
  1. `DELETE /me` marca `deleted_at` y la suscripción pasa a `cancel_at_period_end` (se respeta el periodo pagado).

  2. Durante **30 días** el usuario puede reactivar la cuenta al iniciar sesión; se deshace la cancelación en Stripe.

  3. Pasado el plazo, una tarea programada (pg-boss) **anonimiza**: borra el cliente de Stripe; en `users` deja `email = deleted-<uuid>@invalid` y `name` y `password_hash` a `null` (el `id` se conserva para no romper claves foráneas); borra tokens, mi lista y progreso; deja `playback_sessions.user_id` a `null` (los minutos siguen contando para el reparto, sin poder asociarse a nadie). El email queda libre para un nuevo registro.

  4. **Copias de seguridad:** los datos permanecen hasta 30 días en los backups; se indica en la política de privacidad. Se guarda un registro de las anonimizaciones **fuera de la base de datos** para volver a aplicarlas si se restaura una copia anterior.

- **Derecho de acceso:** `GET /me/export` devuelve los datos personales en JSON.

- **Facturas:** se conservan por obligación fiscal; las gestiona Stripe.

- **Cookies:** banner de consentimiento si se usan cookies no esenciales (analíticas, marketing). La cookie del refresh token es técnica.

- **Términos y condiciones** de uso y de suscripción: precio, renovación automática, cancelación, **derecho de desistimiento** de 14 días en contratos online (y su excepción para contenido digital con consentimiento expreso).

- **Aviso legal** (LSSI): datos del titular de la web.

- **Facturación e IVA:** quién factura (autónomo, empresa), IVA de servicios digitales según el país del cliente (régimen OSS/ventanilla única). Stripe Tax ayuda con el cálculo.

- **Clasificación por edades** de los cortos y aviso de contenido.

- **Accesibilidad:** subtítulos (también ayudan en móvil) y cumplimiento razonable de WCAG; la normativa europea de accesibilidad aplica a ciertos servicios audiovisuales.

## 14. Hoja de ruta por fases

| Fase                        | Contenido                                                                                                                                                                                                                                           | Resultado                                 |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **0. Cimientos**            | Monorepo con npm workspaces, Docker Compose con PostgreSQL, NestJS y Angular + Ionic con un "hola mundo", linter, CI básico, ADRs                                                                                                                   | El proyecto arranca y el CI pasa          |
| **1. Esqueleto desplegado** | VPS: Caddy compartido, swap, HTTPS y despliegue automático desde GitHub Actions del "hola mundo"                                                                                                                                                    | Un enlace público que funciona            |
| **2. Catálogo**             | Modelo con traducciones y tabla de idiomas, categorías editoriales, admin de cortos, directores y géneros, propietario de cada corto y política de permisos, portada, ficha, filtros, búsqueda, Transloco, URLs por idioma, metaetiquetas y sitemap | Catálogo navegable en los idiomas activos |
| **3. Vídeo**                | Puerto `VideoProvider`, adaptador ffmpeg con pg-boss, subida en el admin, estados de revisión, reproductor HLS, preview, URLs firmadas validadas por Caddy, subtítulos                                                                              | Se ven cortos (todos gratis por ahora)    |
| **4. Usuarios**             | Registro, login, JWT con refresh rotativo, emails (Mailpit en local), mi lista, progreso, sesiones de reproducción y heartbeats                                                                                                                     | Cuentas y "continuar viendo"              |
| **5. Pagos**                | Stripe en modo test, `hasAccess()`, webhooks, Customer Portal, periodo de gracia, bloqueo de reproducción                                                                                                                                           | Suscripción funcional                     |
| **6. Cuenta y RGPD**        | Eliminación con 30 días, anonimización, exportación de datos, textos legales, Sentry, backups probados                                                                                                                                              | **Demo pública completa**                 |
| **7. Apps**                 | Capacitor Android + iOS, almacenamiento seguro del token, adaptación de UI (preview móvil, ocultar registro/pago), publicación                                                                                                                      | Apps en las tiendas                       |
| **8. Extras**               | Los del apartado 15, uno a uno                                                                                                                                                                                                                      | Diferenciación                            |
| **9. Cineastas**            | Panel del realizador, invitaciones, límites de espacio, validación reforzada de los ficheros subidos                                                                                                                                                | Cineastas invitados suben sus cortos      |

- El despliegue va en la fase 1: configurar el servidor con un "hola mundo" es sencillo; hacerlo al final, con todo a la vez, no.

- El vídeo va antes que los usuarios: los cortos se ven pronto, y el bloqueo llega con los pagos.

- El panel de administración crece en cada fase, no es un bloque aparte.

- La base para cineastas (propietario, estados de revisión y permisos) se construye en las fases 2 y 3, aunque al principio solo suba cortos el promotor.

- El orden de las fases 8 y 9, y el de los extras dentro de la fase 8, se decidirá al planificar.

## 15. Extras propuestos (fuera del MVP)

> **Aprobados todos** en la versión 0.3. Se construirán en fases posteriores a la demo completa (fase 8), pero el modelo de datos del apartado 5 los contempla desde la primera migración.

### Pensadas para el formato corto

**1. "Tengo X minutos"**

El usuario elige cuánto tiempo tiene (5, 15, 30 min) y la plataforma le propone un corto, o una sesión encadenada, que cabe en ese hueco.

- _Base técnica:_ `films.duration_seconds` + filtro `maxDuration` en la API.

- _Esfuerzo:_ bajo.

**2. Sesiones temáticas**

Listas de 3–4 cortos que forman un "programa" de unos 45 minutos, como un pase de festival, con reproducción encadenada.

- _Base técnica:_ tags de tipo `collection` (o una tabla `sessions` con orden). Reproducción automática del siguiente.

- _Esfuerzo:_ bajo-medio.

### El cineasta en el centro

**3. Ficha del director**

Biografía, foto, filmografía en la plataforma y botón **"Seguir"** para recibir aviso cuando publique algo nuevo. Incluye un **vídeo de presentación** (_pitch_) en el que el realizador da a conocer su trabajo y su trayectoria.

- _Base técnica:_ entidad `directors` (ya existe), con `pitch_video_asset_id` para el vídeo. Añadir tabla `director_follows` y notificaciones por email/push.

- _Esfuerzo:_ bajo (ficha) / medio (seguir + avisos).

**4. Contenido extra**

Making-of, comentario del director, guion descargable. Valor exclusivo gracias al acceso directo a los cineastas.

- _Base técnica:_ tabla `film_extras` (ya prevista).

- _Esfuerzo:_ bajo.

**5. Reparto transparente**

Mostrar qué parte de la suscripción va a los creadores según los minutos vistos. Atrae a cineastas y genera confianza en el público.

- _Base técnica:_ `playback_sessions` (se registra desde el MVP, con los minutos calculados por el servidor). Panel de estadísticas para directores.

- _Modelo de reparto:_ decidido por el promotor (apartado 13); los detalles están pendientes en las propuestas 1 a 3 del apartado 19.

- _Esfuerzo:_ medio.

### Comunidad y festival

**6. Estrenos programados**

Un corto nuevo cada semana a hora fija, con una **ficha de estreno** en la que el realizador presenta el proyecto (texto, vídeo y materiales) y una fila **"Próximamente"** en la portada. Se construye completo, pero detrás de un interruptor de configuración (_feature flag_) que queda apagado hasta que haya volumen de cortos y de público.

- _Base técnica:_ `films.published_at` (publicación programada con un trabajo de pg-boss) y tabla `premieres` para la ficha. **No se construyen** el chat ni las charlas en directo: quedan previstos en el modelo (`premieres.live_event_url`) y con un puerto para conectar un proveedor externo de vídeo en directo. Un VPS de 2 vCPU no puede emitir en directo, y un chat necesita público y moderación en cada estreno.

- _Esfuerzo:_ bajo-medio (programación, ficha y "Próximamente"). Chat y directo: alto, para el futuro.

**7. Votación del público**

Premio mensual votado por los suscriptores.

- _Base técnica:_ tabla `votes` (user, film, periodo) con restricción de un voto por usuario y periodo.

- _Esfuerzo:_ bajo-medio.

**8. Selección oficial de festivales**

Etiquetas como "Seleccionado en el Festival de Málaga 2025" y colecciones por festival.

- _Base técnica:_ tags de tipo `festival` / `award` con `metadata` (año, sección).

- _Esfuerzo:_ bajo.

### Detalles de experiencia

**9. Preview con "momento clave"**

El director elige el fragmento que se reproduce al pasar el ratón, en lugar de uno automático.

- _Base técnica:_ `preview_start_seconds` / `preview_end_seconds` (ya en el modelo). Añadir un selector en el admin.

- _Esfuerzo:_ bajo.

**10. Filtros diferentes**

Además del género: estado de ánimo, país, año, duración, "sin diálogos" (ideal para público internacional).

- _Base técnica:_ tags `mood`, `films.country`, `films.year`, `films.has_dialogue`.

- _Esfuerzo:_ bajo.

### Recomendación para la primera ampliación

**"Tengo X minutos"**, **ficha del director con extras** y **preview elegida por el director**: son baratas de hacer y diferencian la plataforma desde el primer momento.

### ¿Hay que decidirlas ya o se pueden añadir después sin deuda técnica?

La mayoría se pueden añadir después **sin deuda técnica**, siempre que el MVP respete tres cosas que ya están en este documento:

1. **Modelo de datos preparado:** director como entidad propia, duración en segundos, campos de preview, etiquetas flexibles con tipo, `published_at`, traducciones en tablas propias.

2. **Registrar los minutos vistos desde el día 1** (`playback_sessions`). Es lo único que **no se puede recuperar** después: si no se guarda desde el principio, se pierden esos datos para siempre.

3. **Proveedor de vídeo detrás de una interfaz**, para poder generar clips/previews o cambiar de proveedor sin tocar el resto.

| Extra                    | ¿Decidir pronto?                     | Motivo                                                                                                                                                                  |
| ------------------------ | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tengo X minutos          | No                                   | Solo necesita `duration_seconds`                                                                                                                                        |
| Sesiones temáticas       | No                                   | Tags o tabla nueva, sin tocar lo existente                                                                                                                              |
| Ficha del director       | No (pero la entidad sí desde el MVP) | Ya está la entidad `directors`                                                                                                                                          |
| Contenido extra          | No                                   | Tabla nueva independiente                                                                                                                                               |
| **Reparto transparente** | **Ya decidido** (apartado 13)        | Afecta a los **contratos con los cineastas**; quedan detalles en las propuestas 1 a 3 del apartado 19. Técnicamente basta con guardar `playback_sessions` desde el MVP. |
| Estrenos programados     | Ya decidido                          | Programación, ficha y "Próximamente" detrás de un interruptor; chat y directo solo previstos                                                                            |
| Votación del público     | No                                   | Tabla nueva                                                                                                                                                             |
| Festivales               | No                                   | Tags con tipo                                                                                                                                                           |
| Preview del director     | No                                   | Campos ya previstos                                                                                                                                                     |
| Filtros diferentes       | No                                   | Campos/tags ya previstos; solo hay que rellenar los datos                                                                                                               |

> **Decidido en la versión 0.3:** **cineastas invitados** subirán sus cortos en una fase avanzada (rol `creator`, panel propio, moderación), y habrá **reparto de ingresos** (apartado 13). La base de permisos para cineastas entra ya en el MVP.

## 16. Decisiones pendientes

- [ ] Nombre comercial y dominio. Se decidirá antes del crowdfunding; "Sala 15" se mantiene como nombre interno.

- [ ] Precios de los planes, periodo de prueba y cortos gratuitos, antes del crowdfunding. Ya decidido: el plan anual cuesta lo mismo que 10 mensualidades.

- [ ] Quién factura y en qué países se vende (IVA). Se consultará con el gestor; en principio factura la productora y se vende en toda la UE.

- [ ] Proveedor de vídeo gestionado (Mux / Bunny / Cloudflare), según el presupuesto tras el crowdfunding o las ayudas del ICAA.

- [ ] Almacenamiento externo de los ficheros originales: proveedor y precio. Candidato: Object Storage de OVHcloud.

- [x] ORM: Prisma.

- [x] Validación de las URLs firmadas de vídeo: Caddy con `forward_auth`.

- [x] Cineastas externos: sí, invitados, en una fase avanzada. La base de permisos entra en el MVP.

- [x] Modelo de reparto: 15 % para costes y, del neto, 70 % para los realizadores y 30 % para la plataforma, según los minutos vistos.

- [ ] Detalles del reparto: propuestas 1 a 3 del apartado 19.

- [ ] Revisores nativos de los idiomas: propuesta 4 del apartado 19.

- [x] Extras: todos, en fases posteriores a la demo.

- [ ] Orden de construcción de los extras y del panel de cineastas.

- [ ] Vídeos de presentación (_pitch_ del realizador y ficha de estreno): propuesta 5 del apartado 19.

- [ ] Nombre de la categoría "Cortometrajes": propuesta 6 del apartado 19.

## 17. Cambios respecto a la versión 0.2

| Tema                   | Decisión                                                                                                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Categorías editoriales | Nueva dimensión del catálogo en el MVP: Cortometrajes, Opera Prima, Escuelas de cine y Experimental IA. Una sola por corto, obligatoria, con prioridad en los casos mixtos; el promotor puede cambiarla |
| Géneros                | De 1 a 3 por corto                                                                                                                                                                                      |
| Idiomas                | Cinco: español, inglés, euskera, catalán y gallego. Tabla `locales`; cada idioma se activa cuando su interfaz está revisada                                                                             |
| URLs                   | El idioma va en la URL (`/es/...`, `/eu/...`) con `hreflang`, para que Google indexe todas las versiones                                                                                                |
| Cineastas              | Al principio solo sube cortos el promotor. El MVP incluye la base para cineastas invitados: propietario de cada corto, estados de revisión, una única política de permisos y tabla de invitaciones      |
| Reparto                | Modelo del promotor: 15 % para costes y, del neto, 70 % para los realizadores y 30 % para la plataforma, por minutos vistos. Cada visionado guarda con qué acceso se vio                                |
| Planes                 | El anual cuesta lo mismo que 10 mensualidades                                                                                                                                                           |
| Extras                 | Aprobados todos; se construyen después de la demo, con el modelo de datos preparado desde el principio                                                                                                  |
| Estrenos               | Programación, ficha de estreno y "Próximamente" detrás de un interruptor; chat y directo solo previstos                                                                                                 |
| Ficha del director     | Vídeo de presentación del realizador                                                                                                                                                                    |
| ORM                    | Prisma                                                                                                                                                                                                  |
| Repositorio            | Privado desde el primer commit                                                                                                                                                                          |
| URLs firmadas          | Validadas por Caddy con `forward_auth`                                                                                                                                                                  |
| Ficheros originales    | Se conservan después de procesarlos, fuera del VPS, en un almacenamiento de objetos externo (proveedor por decidir)                                                                                     |
| Propuestas             | Nuevo apartado 19 con propuestas que necesitan una decisión del promotor                                                                                                                                |

## 18. Revisión del promotor

> Plantilla para anotar la revisión de esta versión. El bloque "Cambio 1" se copia tantas veces como cambios haya.

### Cambios solicitados

#### Cambio 1

| Campo             | Detalle                                         |
| ----------------- | ----------------------------------------------- |
| Apartado afectado |                                                 |
| Prioridad         | Imprescindible / deseable / idea para el futuro |

**Qué añadir, quitar o cambiar:**

**Motivo:**

### Respuestas a las decisiones pendientes (apartado 16)

Las decisiones que dependen de una propuesta del apartado 19 se responden en la tabla siguiente.

| Decisión                                                     | Respuesta |
| ------------------------------------------------------------ | --------- |
| Nombre comercial y dominio                                   |           |
| Precios de los planes, periodo de prueba y cortos gratuitos  |           |
| Quién factura y en qué países se vende (IVA)                 |           |
| Proveedor de vídeo gestionado (Mux / Bunny / Cloudflare)     |           |
| Almacenamiento externo de los ficheros originales            |           |
| Orden de construcción de los extras y del panel de cineastas |           |

### Respuestas a las propuestas (apartado 19)

| Propuesta                                                     | Respuesta |
| ------------------------------------------------------------- | --------- |
| 1. Repartir cada cuota entre los cortos que ve ese suscriptor |           |
| 2. Qué cuenta como ingreso bruto para el reparto              |           |
| 3. Separar al director de quien cobra: titulares de derechos  |           |
| 4. Revisores nativos para los idiomas de la plataforma        |           |
| 5. Vídeos de presentación públicos y de 3 minutos como máximo |           |
| 6. Cambiar el nombre de la categoría "Cortometrajes"          |           |

## 19. Propuestas del equipo de desarrollo

> Al integrar la revisión anterior del promotor han surgido propuestas que necesitan su decisión. Cada una explica el problema, la propuesta, un ejemplo y qué hay que decidir. Las respuestas se anotan en el apartado 18.

### Propuesta 1. Repartir cada cuota entre los cortos que ve ese suscriptor

**Relacionada con:** modelo de reparto (apartado 13).

**Lo que no cambia.** Se mantiene el modelo acordado: el 15 % de los ingresos brutos cubre los costes de la plataforma y, del resto, el 70 % es para los realizadores y el 30 % para la plataforma. Es decir, el **59,5 %** de lo que se ingresa va a los realizadores. La propuesta solo afecta a **cómo se reparte ese 59,5 % entre los cortos**.

**Cómo está planteado ahora: bolsa común.** Se junta el dinero de todos los suscriptores y se reparte según los minutos vistos de cada corto en toda la plataforma.

**Propuesta: reparto por suscriptor.** La parte para realizadores de la cuota de cada suscriptor se reparte solo entre los cortos que ha visto esa persona, en proporción a sus minutos. SoundCloud introdujo este modelo en 2021 con el nombre de _fan-powered royalties_.

**Ejemplo 1: a quién va el dinero de cada suscriptor.** Cifras inventadas: dos suscriptores pagan 10 € cada uno (sin IVA). Ingresos: 20 €; costes (15 %): 3 €; para realizadores: 11,90 €. Ana ve 100 minutos del corto A y Beto ve 10 minutos del corto B.

| Modelo         | Corto A | Corto B |
| -------------- | ------- | ------- |
| Bolsa común    | 10,82 € | 1,08 €  |
| Por suscriptor | 5,95 €  | 5,95 €  |

Con la bolsa común, casi todo el dinero de Beto acaba en un corto que él no ha visto. Con el reparto por suscriptor, cada cuota va a los cineastas que esa persona ha elegido ver.

**Ejemplo 2: reproducciones en bucle.** 1.000 suscriptores a 5 € generan 2.975 € para realizadores, y entre todos ven 300.000 minutos en el mes. Un realizador se suscribe y deja su propio corto en bucle 8 horas al día durante 30 días (14.400 minutos más).

| Modelo         | Lo que paga | Lo que cobra por esas reproducciones                       |
| -------------- | ----------- | ---------------------------------------------------------- |
| Bolsa común    | 5 €         | Unos 136 €, que salen del dinero de los demás suscriptores |
| Por suscriptor | 5 €         | Como máximo 2,98 €, que salen de su propia cuota           |

**Por qué lo proponemos.**

- Es el mensaje de transparencia más claro posible: _"tu cuota va a los cineastas que ves"_. Se puede mostrar a cada suscriptor a quién ha ido su dinero cada mes.

- Elimina el incentivo de inflar minutos con reproducciones en bucle. Con la bolsa común habría que añadir límites y controles antifraude.

- Los minutos de quien está en el periodo de prueba, y por tanto no paga, no restan dinero a nadie, sin necesidad de reglas especiales.

- Favorece a los cortos con un público fiel aunque sea pequeño (nuevos talentos, escuelas), en línea con las categorías Opera Prima y Escuelas de cine.

**Inconvenientes.**

- El cálculo es algo más complejo. Lo hace la plataforma y no afecta ni al suscriptor ni al realizador.

- Los cortos más vistos reciben algo menos que con la bolsa común.

- Hay que decidir qué pasa con la cuota de un suscriptor que en un mes no ve ningún corto.

**Una cuestión relacionada: minutos o visionados.** Los dos modelos reparten según los minutos vistos. Por eso, con el mismo público, un corto largo cobra más que uno corto. Cifras inventadas: la parte para realizadores de la cuota de un suscriptor es de 2,98 € en el mes, y esa persona ve completos un corto de 5 minutos y otro de 25.

| Medida                                   | Corto de 5 min | Corto de 25 min |
| ---------------------------------------- | -------------- | --------------- |
| Minutos vistos                           | 0,50 €         | 2,48 €          |
| Visionados                               | 1,49 €         | 1,49 €          |
| Mitad por minutos y mitad por visionados | 0,99 €         | 1,99 €          |

- **Por minutos.** Se paga el tiempo que el público dedica a cada corto, pero el formato muy corto, habitual en los cortometrajes, sale perdiendo.

- **Por visionados.** Cada corto visto cuenta lo mismo, pero un corto de 2 minutos cobra lo mismo que uno de 30.

- **Mitad y mitad.** El corto largo sigue cobrando más, pero la diferencia se reduce.

**Qué hay que decidir.**

1. Bolsa común o reparto por suscriptor.

2. Si se elige el reparto por suscriptor, qué se hace con la parte para realizadores de quien no ve nada en el mes:

   a. Se reparte entre todos los cortos de la plataforma, como en la bolsa común.

   b. Se queda en la plataforma.

   **Recomendación: la opción a.** Con la opción b, los realizadores recibirían menos del 70 % acordado.

3. Con qué se mide el reparto entre los cortos, en cualquiera de los dos modelos:

   a. Minutos vistos, como está planteado ahora.

   b. Visionados.

   c. Mitad por minutos y mitad por visionados.

   En las opciones b y c, un visionado cuenta cuando se ve al menos la mitad del corto, y como máximo uno por suscriptor y corto al mes, para que las reproducciones repetidas no sumen.

   **Recomendación: la opción c.** Reconoce el tiempo que el público dedica a cada corto sin castigar el formato muy corto.

**Impacto en el desarrollo.** Ninguno por ahora. Desde el primer día la plataforma guarda, para cada visionado, quién lo ve, con qué acceso (suscripción de pago, periodo de prueba o corto gratuito) y cuántos minutos ve. Con esos datos y la duración de cada corto se puede calcular cualquiera de los dos modelos con cualquiera de las tres medidas, e incluso comparar las opciones con datos reales antes de decidir.

### Propuesta 2. Qué cuenta como ingreso bruto para el reparto

**Relacionada con:** modelo de reparto (apartado 13).

**El problema.** El reparto se calcula sobre los ingresos brutos, pero no está definido qué entra en ellos. Según cómo se defina, cambia lo que reciben los realizadores cada mes.

**Propuesta.** El ingreso bruto de cada mes es lo que pagan los suscriptores, con estas reglas:

1. **Sin IVA.** El IVA no es un ingreso de la plataforma: se cobra al suscriptor y se paga a Hacienda.

2. **Descontando las devoluciones**, en el mes en que se producen. Los repartos de meses ya cerrados no se modifican.

3. **El plan anual se reparte en 12 meses.** Cuesta lo mismo que 10 mensualidades y da acceso durante 12 meses; cada mes cuenta una doceava parte.

4. **La comisión de la pasarela de pago no se descuenta**, porque ya está incluida en el 15 % para costes.

**Ejemplo.** Cifras inventadas, con el IVA del 21 % de España:

|                                     | Plan mensual  | Plan anual                     |
| ----------------------------------- | ------------- | ------------------------------ |
| Precio sin IVA                      | 6 € al mes    | 60 € al año (10 mensualidades) |
| Lo que paga el suscriptor, con IVA  | 7,26 € al mes | 72,60 € al año                 |
| Ingreso bruto que cuenta cada mes   | 6 €           | 5 €                            |
| Para realizadores cada mes (59,5 %) | 3,57 €        | 2,98 €                         |

**Por qué sin IVA.** Si el IVA contara como ingreso, se repartiría dinero que hay que pagar a Hacienda: de cada 7,26 € se repartirían también 1,26 € que no son de la plataforma.

**Por qué repartir el plan anual en 12 meses.** Un suscriptor anual paga en enero y ve cortos todo el año. Si los 60 € contaran entero en enero, los cortos que vio en enero se llevarían 35,70 € y los que vio de febrero a diciembre no recibirían nada de ese suscriptor. Repartido en 12 meses, cada mes de acceso aporta lo mismo: 2,98 € para los cortos que vea ese mes.

**Nota sobre el 15 % para costes.** Con la tarifa orientativa de Stripe del apartado 12 (unos 1,5 % + 0,25 € por cobro), la comisión del plan mensual del ejemplo es de unos 0,36 € al mes: el 6 % del ingreso, es decir, 6 de los 15 puntos reservados para costes. En el plan anual son unos 1,34 € al año, el 2,2 % del ingreso. Además de fidelizar, el plan anual deja más margen dentro de ese 15 %. Conviene tenerlo en cuenta al fijar los precios.

**Qué hay que decidir.**

1. Confirmar la definición de ingreso bruto: sin IVA, descontando devoluciones, plan anual repartido en 12 meses y comisión de pago incluida en el 15 %.

2. Validarla con el gestor y recogerla con estas mismas palabras en los contratos con los realizadores.

**Impacto en el desarrollo.** Stripe registra por separado, en cada cobro, el importe sin IVA, el IVA y las devoluciones, así que la plataforma calcula el ingreso de cada mes sin introducir datos a mano. El cálculo de cada mes se guarda cerrado y no se recalcula después, porque es la base de lo que se paga a cada realizador.

### Propuesta 3. Separar al director de quien cobra: titulares de derechos

**Relacionada con:** apartado 13 (modelo de reparto y derechos de los cortometrajes).

**El problema.** El modelo acordado dice "70 % para el realizador", pero el contrato de licencia se firma con quien tiene los derechos de explotación del corto, y no siempre es el director:

- En los cortos de escuelas de cine, los derechos a menudo son de la escuela o se comparten con los alumnos, según el acuerdo de cada escuela.

- Muchos cortos tienen una productora que posee los derechos.

- Cuando hay varios directores, hay que decidir cómo se divide su parte.

**Propuesta.** Distinguir dos papeles en cada corto:

- **Dirección:** quién aparece en la ficha como director o codirector. Es información para el público.

- **Titulares de derechos:** quién cobra. Una o varias personas o entidades por corto, cada una con su porcentaje de la parte para realizadores. Entre todos suman el 100 %. Se rellenan a partir del contrato de licencia.

**Ejemplo.** Cifras inventadas: en un mes, a cada uno de estos cortos le corresponden 100 € de la parte para realizadores.

| Caso                       | Quién aparece como director | Quién cobra                                                   |
| -------------------------- | --------------------------- | ------------------------------------------------------------- |
| Corto independiente        | Laura                       | Laura (100 %): 100 €                                          |
| Corto de escuela           | Pablo, alumno               | La escuela (100 %): 100 €                                     |
| Codirección con productora | Marta y Jon                 | Productora (60 %): 60 €; Marta (20 %): 20 €; Jon (20 %): 20 € |

**Por qué lo proponemos.**

- Refleja lo que dirá cada contrato: la plataforma paga a quien firma, en la proporción firmada.

- Permite las alianzas con escuelas de cine (categoría Escuelas de cine) sin casos especiales.

- Un mismo titular puede tener varios cortos (una productora o una escuela con muchos trabajos) y recibe un único informe mensual con lo que ha generado cada uno.

**Inconvenientes.**

- Al dar de alta cada corto hay que registrar sus titulares y porcentajes, a partir del contrato.

- Para pagar hacen falta los datos fiscales y bancarios de cada titular. Cuando el titular es una persona, son datos personales protegidos: se pedirán solo cuando haya pagos reales y se guardarán con medidas de seguridad.

- Pagar a personas y entidades tiene obligaciones fiscales (facturas, retenciones) que hay que consultar con el gestor.

**Qué hay que decidir.**

1. Confirmar que cada contrato de licencia indicará los titulares de derechos y su porcentaje.

2. Qué pasa con los cortos cuyos derechos son de la propia plataforma o de la productora del promotor. **Recomendación:** la plataforma figura como titular y se queda esa parte, sin reglas especiales.

3. Consultar con el gestor las obligaciones fiscales de los pagos a titulares.

**Impacto en el desarrollo.** El modelo de datos incluye desde el principio los titulares de derechos (persona o entidad) y su porcentaje en cada corto, con la regla de que sumen el 100 %. El reparto es una funcionalidad posterior, pero así no hará falta rehacer nada. Cuando llegue el panel de realizadores, cada titular podrá tener cuenta en la plataforma para ver sus estadísticas. Si un contrato cambia, el cambio se aplica desde el mes siguiente: los meses ya cerrados no se modifican.

### Propuesta 4. Revisores nativos para los idiomas de la plataforma

**Relacionada con:** idiomas de la plataforma. Se amplían a cinco: español, inglés, euskera, catalán y gallego.

**El contexto.** Hay dos tipos de texto que traducir:

- **La interfaz:** botones, menús, mensajes, emails y textos legales. Son unos cientos de frases que se traducen una sola vez y solo cambian cuando se añade algo nuevo.

- **El contenido:** la sinopsis de cada corto y la biografía de cada director. Solo el español es obligatorio; si falta una traducción, se muestra en español.

**Propuesta.**

1. El equipo de desarrollo prepara borradores de la interfaz en los cinco idiomas, marcados como pendientes de revisión.

2. Una persona nativa revisa cada idioma.

3. Un idioma solo se ofrece al público cuando su revisión está terminada. Hasta entonces, la plataforma funciona en los idiomas ya revisados.

**Ejemplo.** Si la revisión del gallego termina antes que la del euskera, la plataforma se abre en español, inglés y gallego, y el euskera se activa el día que esté revisado, sin cambios técnicos.

**Qué se pide al promotor.** Encontrar una persona revisora por idioma: euskera, catalán, gallego y, si es posible, inglés. Posibles candidatos: su red de contactos, la Muestra de Cine Social y las escuelas de cine de Euskadi, Cataluña y Galicia, que además pueden convertirse en aliadas de la categoría Escuelas de cine.

**Por qué lo proponemos.**

- Una traducción automática sin revisar se nota, y da mala imagen a una plataforma que presume de cuidado editorial.

- Para el público de cada comunidad, una interfaz bien escrita en su lengua es la mejor carta de presentación.

- El coste es casi nulo y abre la puerta a alianzas.

- Puede sumar en solicitudes de ayudas públicas. Conviene comprobarlo en cada convocatoria.

**A tener en cuenta.** Los textos legales (privacidad, condiciones de uso y de suscripción) son largos y delicados. Conviene que, antes del lanzamiento, los traduzca o revise un profesional.

**Qué hay que decidir.**

1. Confirmar que se buscarán revisores nativos para euskera, catalán, gallego e inglés.

2. El orden de prioridad de los idiomas, por si no todos están listos a la vez.

3. Si los textos legales se encargarán a un traductor profesional antes del lanzamiento.

**Impacto en el desarrollo.** Ninguno en el calendario. La plataforma se construye preparada para los cinco idiomas desde el principio, y activar uno es cambiar un dato, sin programar nada. Las sinopsis y biografías se pueden añadir en cualquier idioma más adelante, corto a corto.

### Propuesta 5. Vídeos de presentación públicos y de 3 minutos como máximo

**Relacionada con:** extras 3 (ficha del director) y 6 (estrenos programados) del apartado 15.

**El problema.** En la revisión anterior se añadieron dos vídeos de presentación: el del realizador en su ficha (_pitch_) y el del proyecto en su ficha de estreno. Falta decidir quién puede verlos y cuánto pueden durar.

**Propuesta.** Para los dos vídeos:

1. **Públicos.** Los puede ver cualquier visitante, aunque no tenga cuenta, igual que las fichas y las previews de los cortos.

2. **Duración máxima de 3 minutos.** La plataforma no acepta vídeos de presentación más largos.

3. **No cuentan para el reparto.** Son promoción, no cortos con licencia: sus minutos vistos no suman en el reparto.

**Ejemplo.** Una persona sin cuenta llega a la ficha de una directora desde un enlace en redes sociales. Ve su vídeo de presentación de 2 minutos, le interesa su trabajo y se suscribe para ver sus cortos. Si el vídeo fuera solo para suscriptores, vería el aviso "Suscríbete para ver este vídeo" y sería más fácil que se fuera sin conocer su trabajo.

**Por qué lo proponemos.**

- Funcionan como un tráiler: su valor está en atraer público nuevo. Si solo los ven los suscriptores, los ve quien ya paga.

- Cada realizador puede compartir el enlace de su ficha en sus redes y cualquiera puede ver su presentación. Es visibilidad para la plataforma sin coste.

- Tres minutos bastan para presentar un trabajo sin perder la atención. Además, un vídeo corto ocupa poco espacio en el servidor y se procesa rápido.

- Si contaran para el reparto, un realizador podría sumar minutos con su propio vídeo de presentación.

**Inconvenientes.**

- Los visitantes sin cuenta consumen ancho de banda sin pagar. Se limita cargando el vídeo solo cuando se pulsa reproducir, como ya se hace con las previews.

- Algunos realizadores querrán una presentación más larga. El límite es un valor de configuración y se puede ampliar sin programar.

**Qué hay que decidir.**

1. Si los vídeos de presentación son públicos o solo para suscriptores.

2. La duración máxima: 3 minutos u otra cifra.

3. Confirmar que sus minutos vistos no cuentan para el reparto.

**Impacto en el desarrollo.** Ninguno en el calendario. Estos vídeos se construyen en la fase 8 y el modelo de datos los contempla desde la primera migración. Que sean públicos o no es una regla de acceso a la reproducción, y la duración máxima se comprueba al subir el vídeo: las dos se pueden cambiar después sin rehacer nada.

### Propuesta 6. Cambiar el nombre de la categoría "Cortometrajes"

**Relacionada con:** categorías editoriales (apartado 2).

**El problema.** Todo lo que hay en la plataforma es un cortometraje, pero una de las cuatro categorías se llama "Cortometrajes". Quien vea en la portada las secciones Cortometrajes, Opera Prima, Escuelas de cine y Experimental IA no puede saber qué distingue a la primera, porque los cortos de las otras tres también son cortometrajes. El criterio de la categoría (realizadores con al menos un cortometraje anterior) no se deduce del nombre.

**Propuesta.** Darle un nombre propio que la distinga de las otras tres y que funcione en los cinco idiomas de la plataforma. Algunas opciones:

| Nombre          | A favor                                                                                                                                      | En contra                                                                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Panorama        | Es un nombre de festival para una sección amplia y variada (la Berlinale tiene una sección Panorama). Se escribe igual en los cinco idiomas. | No dice por sí solo que son realizadores con experiencia.                                                                                               |
| Trayectoria     | Describe el criterio: realizadores con obra anterior.                                                                                        | Con un solo corto anterior, "trayectoria" puede sonar excesivo. Hay que traducirlo a cada idioma.                                                       |
| Sección oficial | Da prestigio de festival.                                                                                                                    | En los festivales es la sección a competición, y deja a las demás como secundarias: lo contrario de lo que se busca con Opera Prima y Escuelas de cine. |

**Ejemplo.** Las secciones de la portada:

|                  | Secciones                                                        |
| ---------------- | ---------------------------------------------------------------- |
| Ahora            | Cortometrajes · Opera Prima · Escuelas de cine · Experimental IA |
| Con la propuesta | Panorama · Opera Prima · Escuelas de cine · Experimental IA      |

**Por qué lo proponemos.**

- Cada categoría tiene que decir algo por sí sola: es lo que da identidad editorial al catálogo, el motivo por el que se crearon las categorías.

- Evita frases confusas en la interfaz y en la comunicación, como "los cortometrajes de la categoría Cortometrajes".

- El nombre aparecerá en la portada, en los filtros, en las direcciones web y en las campañas, así que conviene fijarlo antes del lanzamiento.

**Qué hay que decidir.**

1. Si se cambia el nombre de la categoría.

2. El nuevo nombre. **Recomendación: Panorama.** Es breve, suena a festival, en línea con la Muestra de Cine Social, y se escribe igual en los cinco idiomas.

**Impacto en el desarrollo.** Ninguno en el calendario. El nombre de cada categoría es un texto que el administrador puede cambiar en cualquier momento. Lo único que conviene fijar antes de la demo pública (fase 6) es el identificador de la categoría en las direcciones web, ahora `cortometrajes`. Cambiarlo después obliga a redirigir las direcciones antiguas para no perder enlaces ni posicionamiento en buscadores.
