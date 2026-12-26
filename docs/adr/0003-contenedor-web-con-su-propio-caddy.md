# ADR-0003: Contenedor web con su propio Caddy

- **Estado:** aceptada
- **Fecha:** 2026-12-26

## Contexto

El cliente compilado son ficheros estáticos y lo sirve Caddy. El VPS lo comparten varios proyectos: un Caddy compartido, que no pertenece a ninguno, es el único proceso en los puertos 80 y 443, gestiona HTTPS y reparte el tráfico por subdominio. Uno de los otros proyectos no puede verse afectado por los cambios de Sala 15.

Sala 15 necesita reglas propias, que crecerán con el proyecto: enviar `/api` a la API, devolver `index.html` en las rutas del cliente, cabeceras de seguridad, enviar a la API las páginas con metaetiquetas Open Graph y validar las URLs firmadas del vídeo con `forward_auth`. Falta decidir dónde viven esas reglas y los ficheros del cliente.

## Decisión

Sala 15 incluye un contenedor `web`: una imagen de Caddy con el build del cliente y las reglas del proyecto, versionadas en `infra/Caddyfile`. El Caddy compartido solo termina HTTPS y reenvía el subdominio completo a ese contenedor por la red `proxy`.

## Alternativas consideradas

- **Reglas y ficheros en el Caddy compartido** (importa un fichero del repositorio y lee el build de una carpeta del VPS): evita un proceso, pero un error en las reglas de Sala 15 puede afectar a los demás proyectos. Desplegar exige copiar ficheros y recargar un servicio ajeno, y para volver atrás hay que restaurar dos piezas por separado.
- **La API sirve los ficheros estáticos:** evita un contenedor, pero une el despliegue y la disponibilidad del cliente a los de la API y ocupa Node con un trabajo que Caddy hace mejor.

## Consecuencias

- El cliente y sus reglas se publican juntos en una imagen: se despliegan como la API, y volver atrás es usar la etiqueta anterior.
- Un error en las reglas solo afecta a Sala 15. El Caddy compartido se configura una vez y casi no cambia.
- El mismo enrutado se puede probar en local y en el CI, sin el VPS.
- Hay un proceso más y un salto más en cada petición. Se asume: Caddy consume poco y el salto es dentro del mismo servidor.
- La petición atraviesa dos proxies. El Caddy de `web` debe confiar en el compartido (`trusted_proxies`) y la API, en `web`; si no, la API vería la IP de un proxy en lugar de la del visitante y el límite de intentos del login no funcionaría bien.
- El contenedor `web` escucha en HTTP sin cifrar, así que nunca publica puertos en el VPS: solo es accesible desde la red `proxy`.
- El volumen de vídeo se monta en `web`, que es quien lo entrega.
