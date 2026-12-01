// Where the co-op multiplayer server (Cloudflare Worker "denai-coop") is.
// Local development (localhost / 127.0.0.1): `npx wrangler dev` on port 8787. Production: the deployed workers.dev URL.
export const PRODUCTION_SERVER = 'https://denai-coop.syhaziqdev.workers.dev';
const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
export const HTTP_BASE = local ? `http://${location.hostname}:8787` : PRODUCTION_SERVER;
export const WS_BASE = HTTP_BASE.replace(/^http/, 'ws');
