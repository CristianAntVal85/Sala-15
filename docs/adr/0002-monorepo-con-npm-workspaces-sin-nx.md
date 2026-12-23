# ADR-0002: Monorepo con npm workspaces, sin Nx

- **Estado:** aceptada
- **Fecha:** 2026-12-23

## Contexto

El proyecto tiene varias piezas que evolucionan juntas: la API (NestJS), el cliente (Angular + Ionic), las apps móviles (Capacitor) y código compartido, como los tipos de las respuestas de la API. Lo desarrolla una sola persona. Se necesita que un cambio en un tipo compartido se vea de inmediato en la API y en el cliente, y que todo se pruebe y se despliegue de forma coordinada.

## Decisión

Un único repositorio (monorepo) organizado con **npm workspaces**: `apps/*` para las aplicaciones y `libs/*` para el código compartido. No se usa Nx ni otra herramienta de orquestación. Los scripts de la raíz recorren los workspaces.

## Alternativas consideradas

- **Un repositorio por pieza:** obliga a publicar y versionar los tipos compartidos para usarlos, y un cambio que afecta a API y cliente exige varios pull requests coordinados. Es un coste alto para una sola persona.
- **Nx (u otra herramienta como Turborepo):** aporta caché de tareas y ejecutar solo lo afectado por un cambio. Con este tamaño de proyecto el beneficio es pequeño, y añade una capa más que aprender y mantener, encima de los CLI de Nest y Angular.

## Consecuencias

- Una sola instalación de dependencias en la raíz, y un único pull request puede tocar API, cliente y tipos a la vez.
- Los CLI de Nest y Angular se usan tal cual, sin adaptadores.
- No hay caché de compilación ni ejecución selectiva: el CI recorre todos los workspaces. Si los tiempos de CI llegan a ser un problema, se puede añadir Nx más adelante sobre los mismos workspaces, con un nuevo ADR que sustituya a este.
- Todo vive en el mismo repositorio, así que las reglas de visibilidad y de secretos se aplican a todo por igual (el repositorio es privado desde el primer commit).
