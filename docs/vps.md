# VPS de la demo

Inventario del 27/12/2026 (tarea 1.2.1), hecho solo con comandos de lectura. El repositorio es público: aquí no van direcciones IP, nombres de máquina, usuarios ni secretos.

## Sistema

| Elemento                | Estado                        |
| ----------------------- | ----------------------------- |
| Sistema operativo       | Debian 13 (trixie)            |
| Docker / Docker Compose | 29.10.2 / v5.8.1              |
| RAM                     | 3,7 GiB (2,3 GiB disponibles) |
| Swap                    | No hay                        |
| Disco                   | 40 GB, 31 GB libres           |

## Puertos a la escucha

| Puerto | Proceso                          | Accesible desde fuera        |
| ------ | -------------------------------- | ---------------------------- |
| 22     | SSH                              | Sí (por donde se administra) |
| 80     | Contenedor web del otro proyecto | Sí                           |
| 443    | Nada                             | —                            |
| 5355   | LLMNR (`systemd-resolved`)       | Sí, y no hace falta          |
| 27017  | Contenedor `mongo`               | No (solo `127.0.0.1`)        |

El resto de puertos solo escuchan en local. No hay Caddy, Nginx ni Apache activos fuera de Docker.

## Cómo está desplegado el otro proyecto

- Un proyecto de Docker Compose con dos contenedores (web y MongoDB), en una red propia y con reinicio `unless-stopped`.
- El contenedor web publica el puerto 80 hacia su puerto 3000. **No tiene HTTPS.**
- Hay además un contenedor `mongo` suelto, fuera de Compose, publicado solo en local. No se sabe si algo lo usa: no se toca.
- Existen varios volúmenes, algunos anónimos. No se borra ninguno.

## Consecuencias para las siguientes tareas

- **1.2.2:** falta comprobar el acceso SSH solo con clave, el firewall y las actualizaciones automáticas. Los puertos que publica Docker se saltan las reglas de `ufw`, así que el firewall por sí solo no protege un contenedor con puertos publicados.
- **1.2.3:** hay que crear los 2 GB de swap.
- **1.2.4:** el otro proyecto debe dejar de publicar el puerto 80 para que lo ocupe el Caddy compartido, junto con el 443. Pasará a tener HTTPS, que hoy no tiene: hará falta un nombre de dominio para él y comprobar que funciona así. La vuelta atrás es restaurar su `docker-compose.yml` actual.
