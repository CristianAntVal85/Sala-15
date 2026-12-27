#!/bin/sh
# Deploys one published version of Sala 15. Lives in ~/sala15 on the server, installed
# by hand, so that whoever holds the deploy key cannot change what it does.
# Usage: deploy.sh <tag>, or through an SSH forced command, where the tag is the command.
set -eu

tag="${SSH_ORIGINAL_COMMAND:-${1:-}}"
case "$tag" in
  '' | *[!0-9a-f]*) valid=no ;;
  *) [ "${#tag}" -eq 12 ] && valid=yes || valid=no ;;
esac
if [ "$valid" = no ]; then
  echo 'deploy: the tag must be 12 hexadecimal characters' >&2
  exit 2
fi

cd "$HOME/sala15"

# The compose file of the protected branch, replaced only once fully downloaded.
curl -fsSL -o docker-compose.yml.new \
  https://raw.githubusercontent.com/CristianAntVal85/Sala-15/main/infra/docker-compose.prod.yml
mv docker-compose.yml.new docker-compose.yml

# Variables of the shell win over .env, which is updated only if everything works.
export API_IMAGE="ghcr.io/cristianantval85/sala15-api:$tag"
export WEB_IMAGE="ghcr.io/cristianantval85/sala15-web:$tag"

previous=$(sed -n 's|^API_IMAGE=.*:||p' .env)

docker compose pull --quiet web api migrate
docker compose up -d --wait postgres
# A failed migration stops here: the running version is left untouched.
docker compose run --rm -T migrate
if ! docker compose up -d --wait web api; then
  echo "deploy: $tag did not become healthy, restoring the previous version" >&2
  # Without the exports, compose reads the images of .env, which still names it.
  unset API_IMAGE WEB_IMAGE
  docker compose up -d --wait web api
  exit 1
fi

sed -i -e "s|^API_IMAGE=.*|API_IMAGE=$API_IMAGE|" -e "s|^WEB_IMAGE=.*|WEB_IMAGE=$WEB_IMAGE|" .env
# Keeps the disk from filling up: only this version and the previous one stay.
docker images --filter 'reference=ghcr.io/cristianantval85/sala15-*' --format '{{.Repository}}:{{.Tag}}' |
  grep -vE ":($tag|${previous:-$tag})(-migrate)?$" |
  xargs -r docker rmi >/dev/null || echo 'deploy: some old images could not be removed' >&2

echo "deploy: $tag is running"
