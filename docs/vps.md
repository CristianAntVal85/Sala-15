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

## Seguridad básica (tarea 1.2.2)

Estado a 27/12/2026. Los puertos de la tabla anterior son los del inventario, antes del firewall.

| Medida                      | Estado                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------- |
| SSH sin contraseñas         | Ya estaba: `passwordauthentication no` y `kbdinteractiveauthentication no`         |
| `root` por SSH              | Solo con clave (`permitrootlogin without-password`)                                |
| Claves autorizadas          | Una. Si se pierde, se recupera desde la consola de rescate de OVHcloud             |
| Actualizaciones automáticas | Ya estaban activas (`unattended-upgrades`)                                         |
| Firewall                    | `ufw` instalado y activo: entra solo 22, 80 y 443 (TCP); la salida queda permitida |

Comprobado: una conexión SSH nueva entra y el otro proyecto carga en el navegador.

- **Cuidado:** los puertos que publica Docker se saltan las reglas de `ufw`. En los compose solo publica puertos el Caddy compartido (o se publican en `127.0.0.1`).
- **Para deshacer el firewall:** `sudo ufw disable`.

## Swap (tarea 1.2.3)

Fichero `/swapfile` de 2 GB con permisos 600, activo y añadido a `/etc/fstab` para que siga tras un reinicio (copia anterior en `/etc/fstab.bak`). `findmnt --verify` no da errores.

## Caddy compartido (tarea 1.2.4)

Desde el 27/12/2026, el Caddy de `~/infra` es el único que publica puertos (80 y 443). No pertenece a ningún proyecto. Reparte por nombre de dominio, obtiene y renueva los certificados, y crea la red `proxy`.

- `https://libros.antonvaldev.com` llega al otro proyecto (`libros-web:3000`), que ya no publica el puerto 80.
- `https://sala15.antonvaldev.com` llega al contenedor `web` de Sala 15 (`sala15-web:8080`), desde la tarea 1.3.2.
- `http://` con la IP del servidor, la dirección antigua del otro proyecto, redirige a la nueva.

| Fichero en el VPS                                 | Contenido                                                                                            |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `~/infra/docker-compose.yml`                      | Servicio `caddy`, red `proxy` y volúmenes. Los certificados están en `infra_caddy-data`: no se borra |
| `~/infra/caddy/Caddyfile`                         | Un bloque por sitio                                                                                  |
| `~/infra/.env`                                    | `SERVER_IP`, la IP pública del servidor                                                              |
| `~/libros-despliegue/docker-compose.override.yml` | Quita el puerto publicado y une la web a `proxy`, sin modificar el `docker-compose.yml` del proyecto |

El `Caddyfile`:

```caddyfile
libros.antonvaldev.com {
    reverse_proxy libros-web:3000
}

sala15.antonvaldev.com {
    reverse_proxy sala15-web:8080
}

# The old address of the project, by IP, keeps working.
http://{$SERVER_IP} {
    redir https://libros.antonvaldev.com{uri} 302
}
```

**El override fija la red `libros-red`** porque la red real de los contenedores se llama así, y con el `docker-compose.yml` solo se crearía otra (`libros-despliegue_libros-red`) en la que la web no encontraría a MongoDB.

**Añadir un sitio:** registro `A` en el DNS, contenedor unido a `proxy` con un alias propio, bloque en el `Caddyfile` y, en `~/infra`, `docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile`.

**Vuelta atrás** (ensayada en local), para que el otro proyecto vuelva a publicar el puerto 80:

```bash
cd ~/infra && docker compose down
cd ~/libros-despliegue && sed -i '/!reset/d' docker-compose.override.yml
docker compose up -d --no-deps --no-build web
```

## DNS (tarea 1.2.5)

La zona de `antonvaldev.com` se gestiona en OVHcloud. Los registros `A` de `sala15` y `libros` apuntan al VPS.

## Sala 15 (tarea 1.3.2)

Desplegada a mano el 27/12/2026 en `~/sala15`. Ningún contenedor publica puertos.

| Fichero en el VPS              | Contenido                                                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `~/sala15/docker-compose.yml`  | Copia de `infra/docker-compose.prod.yml` de la rama `main`                                                                 |
| `~/sala15/.env` (permisos 600) | `POSTGRES_PASSWORD` y `JWT_SECRET` (desde la fase 2.6), generados en el servidor, y las imágenes `API_IMAGE` y `WEB_IMAGE` |

- **La contraseña solo está en ese `.env`.** PostgreSQL la fija al crear el volumen: cambiarla después en el fichero deja a la API sin acceso a la base.
- **Los datos están en el volumen `sala15-prod_postgres-data`.** `docker compose down` lo conserva; `docker compose down -v` lo borra.

## Despliegue automático (fase 1.4)

Cada push a `main` despliega solo. Los pasos y la vuelta atrás están en el README, en _Deployment_.

| Elemento del VPS         | Contenido                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `~/sala15/deploy.sh`     | Copia a mano de `infra/deploy.sh` (permisos 700). Los despliegues no la actualizan                 |
| `~/.ssh/authorized_keys` | Una segunda clave, solo para GitHub Actions, que únicamente puede ejecutar ese script (`restrict`) |

- **Para retirar el acceso de GitHub:** borrar de `authorized_keys` la línea que termina en `sala15-deploy`. Hay una copia anterior en `authorized_keys.bak`.
- La clave privada solo está en el secreto `DEPLOY_SSH_KEY` del repositorio. Si se pierde, se crea otra.

Comprobado desde fuera del servidor: el cliente carga, `/api/v1/health` responde `{"status":"ok"}`, llegan las tres cabeceras de seguridad, `http://` redirige a `https://` y el otro proyecto sigue funcionando.
