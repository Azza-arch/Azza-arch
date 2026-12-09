// Local DENAI API for development and the game's e2e tests: the real worker over node:sqlite, Telegram recorded.
// Usage: node tests/lib/local.mjs [port]   (pay details are fake; ALLOW_LOCAL lets localhost pages call it)
import http from 'node:http';
import worker from '../../src/worker.js';
import { fakeD1, fakeTelegram } from './d1.mjs';

export function startApi(port = 0, extra = {}) {
  const tgf = fakeTelegram();
  const env = { DB: fakeD1(), ALLOW_LOCAL: '1', ALLOWED_ORIGINS: '', TG_TOKEN: 'test', TG_CHAT: '42', TG_SECRET: 'local-secret',
    PAY_BANK: 'Bank Contoh', PAY_NAME: 'PEMILIK DENAI', PAY_ACCOUNT: '1234 5678 9012', FETCH: tgf.FETCH, ...extra };
  const srv = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(chunks);
    const r = await worker.fetch(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body, duplex: 'half' }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
  });
  return new Promise(resolve => srv.listen(port, '127.0.0.1', () => resolve({ srv, env, tg: tgf.calls, url: `http://127.0.0.1:${srv.address().port}` })));
}
if (process.argv[1] && process.argv[1].endsWith('local.mjs')) startApi(+process.argv[2] || 8788).then(({ url }) => console.log('DENAI API (local) on', url));
