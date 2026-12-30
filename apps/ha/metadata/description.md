# HA HTTPS Gateway

Reverse proxy that puts an existing **Home Assistant** instance behind a Runtipi-managed HTTPS URL.

- Runtipi's Traefik terminates TLS with the local `*.tipi.lan` certificate (or your exposed domain if you enable one) and forwards to this container.
- The container runs `caddy:2-alpine` and forwards everything (including WebSockets, used by the Home Assistant UI) to the address given in the **Home Assistant address** field.
- `X-Forwarded-For`, `X-Forwarded-Proto` and `X-Forwarded-Host` are stripped before forwarding. Home Assistant rejects requests carrying `X-Forwarded-For` with HTTP 400 unless `http.use_x_forwarded_for` and `http.trusted_proxies` are configured in its `configuration.yaml`; stripping the headers makes the proxy work without touching Home Assistant's configuration.

## Notes

- Home Assistant itself is **not** installed or managed by this app; point it at an existing instance reachable from the Runtipi host over plain HTTP.
- Home Assistant will treat proxied requests as coming from the local network (the request arrives without forwarded headers).
- If you later configure `http.use_x_forwarded_for: true` and `trusted_proxies` in Home Assistant, remove the three `header_up -X-Forwarded-*` lines so real client IPs are passed through.
