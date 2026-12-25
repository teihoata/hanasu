# Deploying to hanasu.marcusball.nz

One container on the Synology NAS, reached through the existing Cloudflare Tunnel (`synology`).
Cloudflare handles TLS, which the microphone needs: browsers block it on a plain `http://` address.
There are no secrets, settings or data on the NAS. Progress is kept in each phone's browser.

`<you>@<nas>` below is your SSH login and the NAS address.

## 1. Copy the code to the NAS

In File Station, make `/volume1/docker/hanasu`. Then, from this repository on your computer:

```sh
git fetch origin
git archive origin/main | ssh <you>@<nas> 'tar -x -C /volume1/docker/hanasu'
```

## 2. Start it

On the NAS over SSH:

```sh
cd /volume1/docker/hanasu
sudo docker compose up -d --build
curl http://localhost:3220/health    # {"ok":true}
```

Or Container Manager → Project → Create → name `hanasu`, path `/volume1/docker/hanasu`, "use existing
docker-compose.yml" → Build.

If port 3220 is taken, put `HANASU_PORT=<another>` in a `.env` file there and use it in step 3.

## 3. Add the public hostname (this puts it live)

Cloudflare dashboard → Zero Trust → Networks → Tunnels → `synology` → Public Hostname → Add:

- Subdomain `hanasu`, domain `marcusball.nz`
- Service `HTTP` → `host.docker.internal:3220`

Nothing in `playgroundofmarcus`'s `nginx.conf` changes. Anyone with the address can then open the game.

## 4. Check it on the phones

- `https://hanasu.marcusball.nz/health` answers `{"ok":true}`.
- `curl -sI https://hanasu.marcusball.nz/sw.js | grep -i cache-control` says `private, no-cache`.
- On each phone, open the site, allow the microphone, and finish one scene by speaking. Check that the
  Japanese voice plays.
- Add it to the home screen, open it from there, and try the microphone again.

## 5. Afterwards

- **Uptime dot:** add `https://hanasu.marcusball.nz/health` through the CONFIG block in
  `playgroundofmarcus` (see its README). Do this once the site is live, or it shows as down.
- **Updating:** on the NAS, `sudo docker tag hanasu:latest hanasu:previous`. Then repeat steps 1 and 2.
- **Rolling back:** `sudo docker tag hanasu:previous hanasu:latest`, then
  `sudo docker compose up -d --no-build`.
