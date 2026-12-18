// Trailer capture only (never deployed): the real co-op server (workers/denai-coop), on the same slowed clock as the
// filmed pages (lib.cjs), so its timing rules (lever windows, seesaw landings, crate pushes) hold in game time.
// Run from workers/denai-coop:  npx wrangler dev ../../denai/game/trailer/worker-warp.mjs --define TRAILER_K:0.12 …
import worker, { Room as Base } from '../../../workers/denai-coop/src/worker.js';

// eslint-disable-next-line no-undef
const K = typeof TRAILER_K !== 'undefined' ? TRAILER_K : 0.12;
const realNow = Date.now.bind(Date), d0 = realNow();
const warp = (real) => d0 + (real - d0) * K, unwarp = (t) => d0 + (t - d0) / K;
Date.now = () => Math.round(warp(realNow()));

export class Room extends Base {
  constructor(ctx, env) {
    Room.patch(ctx);
    super(ctx, env);
  }
  static patch(ctx) {
    const st = ctx.storage, sa = st.setAlarm.bind(st), ga = st.getAlarm.bind(st), ar = ctx.getWebSocketAutoResponseTimestamp.bind(ctx);
    st.setAlarm = (when, o) => sa(Math.round(unwarp(+when)), o);
    st.getAlarm = async (o) => { const a = await ga(o); return a == null ? a : Math.round(warp(a)); };
    ctx.getWebSocketAutoResponseTimestamp = (ws) => { const d = ar(ws); return d ? new Date(warp(d.getTime())) : d; };
  }
}
export { Stats } from '../../../workers/denai-coop/src/stats.js';   // the player counter binding (not slowed: it only counts)
export default worker;
