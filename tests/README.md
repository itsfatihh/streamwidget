# Overlay smoke test

Run npm ci, then npm run build. Start the production server with npm start -- -H 127.0.0.1 -p 3112.
In a second terminal, install Playwright locally with npm install --no-save --package-lock=false playwright and npx playwright install chromium.
Run node tests/overlays.cjs. Use only a local test instance. The suite sends a simulated GPS fix to that instance, checks the map and stops the session.
It stubs the Kick and weather endpoints and blocks external assets. It does not validate live provider credentials, map tiles or OBS itself.

# Hosting

For multiple instances or serverless deployments, configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN on the server.
Without these variables GPS uses process memory, suitable only for a single persistent instance. Fixes expire after 20 seconds.
Pair a phone using the private QR code in Mini Map. Replace old channel-based links. Keep both URLs private.
KICK_PUSHER_KEY can override the default public Pusher app key. Counts depend on public channel data. Enter a manual count if unavailable.
