// Telegram Bot API calls (the owner's private bot). Without TG_TOKEN/TG_CHAT every call is a quiet no-op.
export async function tg(env, method, body) {
  if (!env.TG_TOKEN || !env.TG_CHAT) return null;
  const f = env.FETCH || fetch, url = `https://api.telegram.org/bot${env.TG_TOKEN}/${method}`;
  try {
    const r = body instanceof FormData ? await f(url, { method: 'POST', body })
      : await f(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
    return await r.json().catch(() => null);
  } catch (e) { return null; }
}
// TG_TOPIC (optional): the topic for automatic messages; without it they go to the main chat, as before.
const topic = env => (Number(env.TG_TOPIC) ? { message_thread_id: Number(env.TG_TOPIC) } : {});
export const say = (env, text, extra = {}) => tg(env, 'sendMessage', { chat_id: env.TG_CHAT, ...topic(env), text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });

/** A receipt (photo or PDF) with Lulus / Tolak buttons. The file is only forwarded, never stored by the API. */
export function sendReceipt(env, file, caption, code) {
  const fd = new FormData(), pdf = file.type === 'application/pdf';
  fd.set('chat_id', env.TG_CHAT); fd.set('caption', caption); fd.set('parse_mode', 'HTML');
  if (topic(env).message_thread_id) fd.set('message_thread_id', String(topic(env).message_thread_id));
  fd.set('reply_markup', JSON.stringify(buttons(code)));
  fd.set(pdf ? 'document' : 'photo', file, file.name || (pdf ? 'resit.pdf' : 'resit.jpg'));
  return tg(env, pdf ? 'sendDocument' : 'sendPhoto', fd);
}
export const buttons = code => ({ inline_keyboard: [[{ text: '✅ Lulus', callback_data: 'ok:' + code }, { text: '❌ Tolak', callback_data: 'no:' + code }]] });
