// View Track: full-screen 3D Trackhouse Motorplex scene (published Spline page in an iframe).
const TRACKHOUSE_SCENE_URL = "https://my.spline.design/trackhousemotorplexscalemodel-Cukv243x6nEY7qZvTsQdTaPW/";
const TRACKHOUSE_INFO = "Trackhouse Motorplex · Main layout · 11 turns";
const KF_TRK_INTRO = 2500, KF_TRK_TIMEOUT = 25000;
const kfIsTrackhouse = e => /trackhouse/i.test(((e || {}).track || {}).name || "");
const kfTrackHash = (id, c) => "#/events/" + id + "/track" + (c ? "?corner=" + c : "");
const kfTrackRoute = () => { const m = /^#\/events\/([^/?]+)\/track(?:\?corner=(\d+))?/.exec(location.hash); return m ? { id: decodeURIComponent(m[1]), corner: Math.min(11, Math.max(1, +m[2])) || null } : null; };
let kfSplineOrigin = null;
const kfSplineOK = o => { try { if (!/(^|\.)spline\.design$/.test(new URL(o).hostname)) return false; } catch (x) { return false; } if (!kfSplineOrigin) { kfSplineOrigin = o; console.info("[trackhouse] scene origin:", o); } return o === kfSplineOrigin; };

function TrackView({ ctx, id, corner, deep }) {
 const db = useDB(), e = (db.events || []).find(x => x.id === id);
 const fr = useRefK(null), timers = useRefK([]), [st, setSt] = useStateK("loading"), [nonce, setNonce] = useStateK(0);
 const send = msg => { const w = fr.current && fr.current.contentWindow; if (w) w.postMessage(msg, "*"); };
 const later = (f, ms) => timers.current.push(setTimeout(f, ms));
 useEffectK(() => {
  const h = kfTrackHash(id, corner), base = location.href.split("#")[0];
  if (deep || location.hash.startsWith("#/events/" + id + "/track")) history.replaceState(null, "", base + "#/events/" + id);
  history.pushState({ kfTrack: id }, "", base + h);
  const onPop = () => { if (!location.hash.startsWith("#/events/" + id + "/track")) ctx.pop(); };
  const onMsg = ev => { const d = ev.data; if (!d || typeof d !== "object" || typeof d.type !== "string" || !d.type.startsWith("trackhouse:")) return; if (!kfSplineOK(ev.origin)) return;
   if (d.type === "trackhouse:corner" && d.corner >= 1 && d.corner <= 11) history.replaceState(history.state, "", base + kfTrackHash(id, d.corner)); };
  addEventListener("popstate", onPop); addEventListener("message", onMsg);
  const html = document.documentElement; html.classList.add("kf-trk-lock");
  window.kfTrack = { send, corner: n => send({ type: "trackhouse:corner", corner: n }), view: v => send({ type: "trackhouse:view", view: v }), layer: (l, on) => send({ type: "trackhouse:layer", layer: l, on }) };
  return () => { removeEventListener("popstate", onPop); removeEventListener("message", onMsg); html.classList.remove("kf-trk-lock"); timers.current.forEach(clearTimeout); delete window.kfTrack; };
 }, []);
 useEffectK(() => {
  if (!navigator.onLine) { setSt("error"); return; }
  setSt("loading"); const t = setTimeout(() => setSt(s => s === "loading" ? "error" : s), KF_TRK_TIMEOUT); return () => clearTimeout(t);
 }, [nonce]);
 const onLoad = () => {
  later(() => setSt(s => s === "loading" ? "ready" : s), 900);
  const c = (kfTrackRoute() || {}).corner || corner;
  if (c) later(() => send({ type: "trackhouse:corner", corner: c }), KF_TRK_INTRO);
 };
 const back = () => history.state && history.state.kfTrack === id ? history.back() : ctx.pop();
 return <div className="kf-screen kf-trk">
  <div className="kf-trk-bar"><KHeader onBack={back} label={e ? e.t : "Track"} right={<span className="kf-trk-note" title="Braking points, racing line and speeds are illustrative and pending coach validation.">Illustrative</span>}></KHeader><span className="kf-trk-meta">Trackhouse Motorplex · Main layout · 11 turns</span></div>
   <div className="kf-trk-stage">
    {st !== "error" && <iframe key={nonce} ref={fr} src={TRACKHOUSE_SCENE_URL} onLoad={onLoad} allow="fullscreen" title="Trackhouse Motorplex 3D circuit" style={{ width: "100%", height: "100%", border: 0, display: "block", background: "#08080C" }}></iframe>}
    {st === "loading" && <div className="kf-trk-load" aria-live="polite"><i></i><span>Loading circuit…</span></div>}
    {st === "error" && <div className="kf-trk-err"><b>The circuit didn't load</b><p>Check your connection and try again.</p><button className="kf-btn solid sm auto" onClick={() => { setNonce(n => n + 1); }}>Retry</button></div>}
   </div>
 </div>;
}

Object.assign(window, { TRACKHOUSE_SCENE_URL, kfIsTrackhouse, kfTrackHash, kfTrackRoute, TrackView });
