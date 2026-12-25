# Hanasu

Speak Japanese out loud, one real-life scene at a time. A conversation game for people who have
learned words and still freeze when someone talks to them.

The idea and the stages are in [PLAN.md](PLAN.md); commands and conventions are in
[AGENTS.md](AGENTS.md).

```sh
npm ci
npm run dev
```

On the NAS: `docker compose up -d --build`, then `http://<nas address>:3220/health` answers
`{"ok":true}`.
