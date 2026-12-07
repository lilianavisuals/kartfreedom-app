// Events: calendar, next event, event detail, registration
const KF_EVK = { race: ["Race", "var(--kf-fluo)"], practice: ["Practice", "var(--lilac)"], academy: ["Academy", "var(--orchid)"], test: ["Test day", "#fff"] };
const kfISO = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const kfPD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const kfSpan = (a, b) => { const o = [], e = kfPD(b && b >= a ? b : a); for (let d = kfPD(a); d <= e && o.length < 62; d.setDate(d.getDate() + 1)) o.push(kfISO(d)); return o; };
const kfToday = () => kfISO(new Date());
const kfEvDays = e => kfSpan(e.start, e.end);
const kfEvList = db => (db.events || []).filter(e => e.start && e.status !== "cancelled").sort((a, b) => a.start.localeCompare(b.start));
const kfNextEv = db => { const t = kfToday(); return kfEvList(db).find(e => (e.end || e.start) >= t); };
const kfDayL = (s, o) => kfPD(s).toLocaleDateString("en-US", o || { weekday: "short", month: "short", day: "numeric" });
const kfEvWhen = e => e.end && e.end !== e.start ? kfDayL(e.start) + " – " + kfDayL(e.end, e.start.slice(0, 7) === e.end.slice(0, 7) ? { weekday: "short", day: "numeric" } : undefined) : kfDayL(e.start);
const kfEvIn = e => { const t = kfPD(kfToday()), a = Math.round((kfPD(e.start) - t) / 864e5), b = Math.round((kfPD(e.end || e.start) - t) / 864e5); return b < 0 ? "Finished" : a <= 0 ? "On now" : a === 1 ? "Tomorrow" : "In " + a + " days"; };
const kfEvPast = e => (e.end || e.start) < kfToday();
const kfEvClosed = e => !!e.close && kfToday() > e.close;
const kfRegsOf = (db, id) => (db.eventRegs || []).filter(r => r.ev === id && r.status !== "cancelled" && db.users[r.key]);
const kfMyReg = (db, id, k) => (db.eventRegs || []).find(r => r.ev === id && r.key === k && r.status !== "cancelled");
const kfJobsOf = (db, id) => (db.jobs || []).filter(j => j.ev === id && db.users[j.key]);
const kfIsCrew = u => !!u && ["coach", "mechanic", "coachmech", "staff"].includes(u.role);
const kfIsDrv = u => !!u && (u.role === "member" || u.role === "academy");
const kfCrewList = db => Object.entries(db.users).filter(([, u]) => u.status !== "suspended" && kfIsCrew(u)).sort((a, b) => a[1].name.localeCompare(b[1].name));
const kfAvOf = (db, k) => (db.avail || {})[k] || [];
const kfDaysL = ds => ds.length ? ds.map(d => kfDayL(d, { month: "short", day: "numeric" })).join(", ") : "No days";
const kfYT = u => { const m = /(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/.exec(u || ""); return m ? m[1] : null; };
const kfCanAdv = u => !!u && ["owner", "coach", "mechanic", "coachmech", "staff"].includes(u.role);
const KF_PHOTO = [{ k: "photos", l: "Photo package", price: 75, d: "Edited race-day photos of your driver, sent after the event." }, { k: "reel", l: "Reel + photos", price: 150, d: "An edited reel plus 10–15 edited photos." }];
const kfPkg = k => KF_PHOTO.find(p => p.k === k) || KF_PHOTO[0];
const kfJobSet = (id, p) => KFDB.update(x => { const j = (x.jobs || []).find(z => z.id === id); if (j) Object.assign(j, p, { at: Date.now() }); });

function kfEvAlerts(db, key, u) {
 if (!u) return { n: 0 };
 if (kfCan(u, "admin")) { const r = (db.eventRegs || []).filter(x => !x.seen && db.users[x.key]), j = (db.jobs || []).filter(x => x.upd === "staff" && !x.seenA && db.users[x.key]), p = u.role === "manager" ? (db.photoOrders || []).filter(x => !x.seen && db.users[x.key]) : []; return { n: r.length + j.length + p.length, r, j, p }; }
 if (kfIsCrew(u)) { const j = (db.jobs || []).filter(x => x.key === key && (x.status === "asked" || (x.upd === "admin" && !x.seenS))); return { n: j.length, j }; }
 const r = (db.eventRegs || []).filter(x => x.key === key && x.status === "confirmed" && !x.seenD), p = (db.photoOrders || []).filter(x => x.key === key && x.status !== "requested" && !x.seenD); return { n: r.length + p.length, r, p };
}
function kfEvToast(db, key, u, a) {
 const ev = id => ((db.events || []).find(e => e.id === id) || {}).t || "", all = [...(a.r || []).map(x => ["r", x]), ...(a.j || []).map(x => ["j", x]), ...(a.p || []).map(x => ["p", x])].sort((p, q) => q[1].at - p[1].at), [k, x] = all[0] || [];
 if (!x) return null; const nm = (db.users[x.key] || {}).name || "";
 if (k === "p") return kfCan(u, "admin") ? { t: x.status === "cancelled" ? "Photo order cancelled" : "New photo order", b: nm + " · " + kfPkg(x.pkg).l + " $" + x.price + " · " + ev(x.ev), tab: "events" } : { t: x.status === "delivered" ? "Your photos are ready" : "Photo order confirmed", b: kfPkg(x.pkg).l + " · " + ev(x.ev), tab: "events" };
 if (kfCan(u, "admin")) return k === "r" ? { t: x.status === "cancelled" ? "Registration cancelled" : "New event registration", b: nm + " · " + (x.cls || "") + " · " + ev(x.ev), tab: "events" }
  : { t: x.status === "booked" ? "Staff confirmed" : x.status === "offered" ? "Staff offered to work" : "Staff can't make it", b: nm + " · " + (x.title || ev(x.ev)) + " · " + x.days.length + (x.days.length === 1 ? " day" : " days"), tab: "events" };
 if (kfIsCrew(u)) return { t: x.status === "asked" ? "Are you available?" : x.status === "booked" ? "You're booked" : "Offer declined", b: (x.title || ev(x.ev)) + " · " + kfDaysL(x.days), tab: "events" };
 return { t: "Registration confirmed", b: ev(x.ev) + " · " + x.cls, tab: "events" };
}

function KEvK({ e, label }) { return <span className="kf-evk" style={{ color: KF_EVK[e.kind][1] }}><i></i>{label || KF_EVK[e.kind][0]}</span>; }

function KYearCal({ db, year, month, setYM, sel, onDay, extra }) {
 const first = new Date(year, month, 1), lead = (first.getDay() + 6) % 7, dim = new Date(year, month + 1, 0).getDate(), today = kfToday(), evs = kfEvList(db), by = {};
 evs.forEach(e => kfEvDays(e).forEach(d => (by[d] = by[d] || []).push(e)));
 const has = m => { const p = year + "-" + String(m + 1).padStart(2, "0"); return Object.keys(by).some(d => d.startsWith(p)); };
 const cells = []; for (let i = 0; i < lead; i++) cells.push(null); for (let d = 1; d <= dim; d++) cells.push(kfISO(new Date(year, month, d)));
 return <div className="kf-card kf-cal">
  <div className="kf-cal-h">
   <button className="kf-cal-ar" disabled={month === 0} onClick={() => setYM(year, month - 1)} aria-label="Previous month"><KIcon n="back" s={18}></KIcon></button>
   <div><b>{first.toLocaleDateString("en-US", { month: "long" })}</b><span>{year}</span></div>
   <button className="kf-cal-ar" disabled={month === 11} onClick={() => setYM(year, month + 1)} aria-label="Next month"><KIcon n="right" s={18}></KIcon></button>
  </div>
  <div className="kf-cal-ms">{"JFMAMJJASOND".split("").map((l, m) => <button key={m} className={(m === month ? "on" : "") + (has(m) ? " has" : "")} onClick={() => setYM(year, m)} aria-label={new Date(year, m, 1).toLocaleDateString("en-US", { month: "long" })}>{l}</button>)}</div>
  <div className="kf-cal-g">
   {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="kf-cal-wd">{d}</span>)}
   {cells.map((d, i) => { if (!d) return <span key={"x" + i}></span>; const x = (extra && extra(d)) || {};
    return <button key={d} className={"kf-cal-d" + (d === today ? " today" : "") + (d === sel ? " sel" : "") + (d < today ? " past" : "") + (x.cls || "")} onClick={() => onDay(d)}>
     <b>{+d.slice(8)}</b>{x.tag}
     <span className="kf-cal-ev">{(by[d] || []).slice(0, 3).map(e => <i key={e.id} style={{ background: KF_EVK[e.kind][1] }}>{e.round || KF_EVK[e.kind][0]}</i>)}</span>
    </button>; })}
  </div>
 </div>;
}

function KEvRow({ ctx, e }) {
 const db = ctx.db, r = kfMyReg(db, e.id, ctx.key), d = kfPD(e.start), j = (db.jobs || []).find(x => x.ev === e.id && x.key === ctx.key && x.status !== "declined");
 return <button className={"kf-li kf-evrow" + (kfEvPast(e) ? " past" : "")} onClick={() => ctx.push({ t: "event", id: e.id })}>
  <span className="kf-date">{d.toLocaleDateString("en-US", { month: "short" })}<b>{d.getDate()}</b></span>
  <div><KEvK e={e} label={KF_EVK[e.kind][0] + (e.round ? " · " + e.round : "")}></KEvK><b>{e.t}</b><small>{kfEvWhen(e)} · {e.track.name}{kfCan(ctx.user, "admin") ? " · " + kfRegsOf(db, e.id).length + " registered" : ""}</small></div>
  {r ? <span className="kf-pill on">{r.status === "confirmed" ? "Registered" : "Sent"}</span> : j ? <span className="kf-pill on">{j.status === "booked" ? "Working" : j.status === "asked" ? "Asked" : "Offered"}</span> : null}
  <KIcon n="right" s={18}></KIcon>
 </button>;
}

function NextEventCard({ ctx }) {
 const db = ctx.db, e = kfNextEv(db); if (!e) return null;
 const u = ctx.user, r = kfMyReg(db, e.id, ctx.key), drv = kfIsDrv(u), crew = kfIsCrew(u), j = (db.jobs || []).find(x => x.ev === e.id && x.key === ctx.key && x.status !== "declined");
 const booked = kfJobsOf(db, e.id).filter(x => x.status === "booked").length, regs = kfRegsOf(db, e.id).length, ok = drv ? !!r : crew ? !!j && j.status === "booked" : true;
 const st = drv ? (r ? (r.status === "confirmed" ? "You're registered · " + r.cls : "Registration sent · waiting for the team") : kfEvClosed(e) ? "Entries closed" : e.close ? "Entries close " + kfDayL(e.close, { month: "short", day: "numeric" }) : "Registration open")
  : crew ? (j ? (j.status === "booked" ? "You're working · " + j.days.length + (j.days.length === 1 ? " day" : " days") : j.status === "asked" ? "The team asked if you're free" : "Offer sent · waiting for the team") : "Not booked")
  : regs + " registered · " + booked + " staff booked";
 return <button className="kf-card hi kf-nextev" onClick={() => ctx.push({ t: "event", id: e.id })}>
  <div className="kf-rowb" style={{ width: "100%" }}><span className="kf-eyebrow">Next event · {kfEvIn(e)}</span><KEvK e={e}></KEvK></div>
  <h2 className="kf-h2">{e.t}</h2>
  <div className="kf-hero-meta"><span>{kfEvWhen(e)}</span><span>{e.track.name}{e.track.city ? " · " + e.track.city : ""}</span></div>
  <div className="kf-nextev-f"><span className={"kf-ok" + (ok ? "" : " lilac")}><i></i>{st}</span><span className="kf-link">{drv && !r && !kfEvClosed(e) ? "Details · register" : "Details"}<KIcon n="right" s={14}></KIcon></span></div>
 </button>;
}

function EventsTab({ ctx }) {
 const db = useDB(), u = ctx.user, adm = kfCan(u, "admin"), crew = kfIsCrew(u), drv = kfIsDrv(u), evs = kfEvList(db), today = kfToday();
 const years = [...new Set([new Date().getFullYear(), ...evs.map(e => +e.start.slice(0, 4))])].sort();
 const [ym, setYm] = useStateK(() => { const n = kfNextEv(db), d = n ? kfPD(n.start) : new Date(); return [d.getFullYear(), d.getMonth()]; });
 const [sel, setSel] = useStateK(null), [mode, setMode] = useStateK("events"), [ask, setAsk] = useStateK(null), [reply, setReply] = useStateK(null);
 const [y, m] = ym, mk = y + "-" + String(m + 1).padStart(2, "0"), mine = kfAvOf(db, ctx.key), crewL = kfCrewList(db);
 const booked = new Set((db.jobs || []).filter(j => j.key === ctx.key && j.status === "booked").flatMap(j => j.days));
 const freeOn = d => crewL.filter(([k]) => kfAvOf(db, k).includes(d));
 useEffectK(() => {
  if (crew) { const ids = (db.jobs || []).filter(j => j.key === ctx.key && j.upd === "admin" && !j.seenS && j.status !== "asked").map(j => j.id); if (ids.length) KFDB.update(x => x.jobs.forEach(j => { if (ids.includes(j.id)) j.seenS = true; })); }
  if (drv) { const ids = (db.eventRegs || []).filter(r => r.key === ctx.key && r.status === "confirmed" && !r.seenD).map(r => r.id); if (ids.length) KFDB.update(x => x.eventRegs.forEach(r => { if (ids.includes(r.id)) r.seenD = true; })); }
 }, [db.v]);
 const extra = d => crew ? { cls: booked.has(d) ? " work" : mine.includes(d) ? " av" : "" } : adm && mode === "staff" ? { tag: freeOn(d).length ? <em className="kf-cal-n">{freeOn(d).length}</em> : null } : null;
 const onDay = d => { if (crew && mode === "avail") { if (d < today) return; KFDB.update(x => { x.avail = x.avail || {}; const s = new Set(x.avail[ctx.key] || []); s.has(d) ? s.delete(d) : s.add(d); x.avail[ctx.key] = [...s].sort(); }); return; } setSel(sel === d ? null : d); };
 const list = sel ? evs.filter(e => kfEvDays(e).includes(sel)) : evs.filter(e => kfEvDays(e).some(d => d.startsWith(mk)));
 const myRegs = drv ? evs.filter(e => !kfEvPast(e) && kfMyReg(db, e.id, ctx.key)) : [];
 return <div className="kf-pad">
  <div className="kf-stack"><span className="kf-eyebrow">{adm ? "Team operations" : crew ? "Crew · " + KF.roles[u.role].label : "Season " + y}</span><h1 className="kf-h1">{adm ? <>Events <em>& staff</em></> : crew ? <>Events <em>& work days</em></> : <>Event <em>calendar</em></>}</h1></div>
  {adm && <div className="kf-toolbar"><button className="kf-btn solid auto" onClick={() => ctx.push({ t: "evedit" })}><KIcon n="plus" s={16}></KIcon>New event</button><button className="kf-btn auto" onClick={() => setAsk({})}><KIcon n="send" s={16}></KIcon>Ask staff</button><button className="kf-btn ghost auto" onClick={() => { sessionStorage.setItem("kf.addstaff", "1"); ctx.go("team"); }}><KIcon n="users" s={16}></KIcon>Register staff</button></div>}
  {adm && <EvInbox ctx={ctx}></EvInbox>}
  {crew && <CrewJobs ctx={ctx} onReply={setReply}></CrewJobs>}
  <NextEventCard ctx={ctx}></NextEventCard>
  {myRegs.length > 0 && <section className="kf-sec"><KSecH label="Your registrations"></KSecH><div className="kf-card kf-list">{myRegs.map(e => <KEvRow key={e.id} ctx={ctx} e={e}></KEvRow>)}</div></section>}
  <div className="kf-evcal">
   <section className="kf-sec">
    <KSecH label="Calendar">{years.length > 1 && <div className="kf-seg">{years.map(Y => <button key={Y} className={Y === y ? "on" : ""} onClick={() => { setYm([Y, Y === y ? m : 0]); setSel(null); }}>{Y}</button>)}</div>}</KSecH>
    {crew && <div className="kf-seg wide">{[["events", "Events"], ["avail", "My availability"]].map(([k, l]) => <button key={k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{l}</button>)}</div>}
    {adm && <div className="kf-seg wide">{[["events", "Events"], ["staff", "Staff availability"]].map(([k, l]) => <button key={k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{l}</button>)}</div>}
    {crew && mode === "avail" && <p className="kf-body sm">Tap the days you can work. The owners see them when they book staff for events and practices.</p>}
    <KYearCal db={db} year={y} month={m} setYM={(Y, M) => { setYm([Y, M]); setSel(null); }} sel={sel} onDay={onDay} extra={extra}></KYearCal>
    <div className="kf-cal-key">{Object.entries(KF_EVK).map(([k, [l, c]]) => <span key={k}><i style={{ background: c }}></i>{l}</span>)}{crew && <><span><i className="av"></i>Available</span><span><i style={{ background: "var(--kf-fluo)" }}></i>Working</span></>}{adm && mode === "staff" && <span><em className="kf-cal-n st">2</em>Staff free</span>}</div>
   </section>
   <section className="kf-sec">
    <KSecH label={sel ? kfDayL(sel, { weekday: "long", month: "long", day: "numeric" }) : new Date(y, m, 1).toLocaleDateString("en-US", { month: "long" }) + " · " + list.length + (list.length === 1 ? " event" : " events")}>{sel && <button className="kf-link" onClick={() => setSel(null)}>Whole month</button>}</KSecH>
    {list.length ? <div className="kf-card kf-list">{list.map(e => <KEvRow key={e.id} ctx={ctx} e={e}></KEvRow>)}</div> : <div className="kf-card kf-empty"><p className="kf-body sm">{sel ? "No events this day." : "No events this month."}</p>{adm && <button className="kf-btn sm auto" onClick={() => ctx.push({ t: "evedit", day: sel || mk + "-01" })}><KIcon n="plus" s={15}></KIcon>Add event</button>}</div>}
    {adm && sel && <StaffDay ctx={ctx} day={sel} onAsk={setAsk}></StaffDay>}
   </section>
  </div>
  {adm && <StaffPanel ctx={ctx} onAsk={setAsk}></StaffPanel>}
  <AskSheet ctx={ctx} v={ask} onClose={() => setAsk(null)}></AskSheet>
  <ReplySheet ctx={ctx} job={reply} onClose={() => setReply(null)}></ReplySheet>
 </div>;
}

function EventView({ ctx, id }) {
 const db = useDB(), e = (db.events || []).find(x => x.id === id), u = ctx.user, adm = kfCan(u, "admin"), crew = kfIsCrew(u), drv = kfIsDrv(u);
 const [reg, setReg] = useStateK(false), [cls, setCls] = useStateK(""), [note, setNote] = useStateK(""), [offer, setOffer] = useStateK(false), [ask, setAsk] = useStateK(null), [reply, setReply] = useStateK(null), [adv, setAdv] = useStateK(null), [pk, setPk] = useStateK(null), [pkNote, setPkNote] = useStateK(""), canAdv = kfCanAdv(u);
 useEffectK(() => { if (adm && (db.eventRegs || []).some(r => r.ev === id && !r.seen)) KFDB.update(x => x.eventRegs.forEach(r => { if (r.ev === id) r.seen = true; })); if (drv && (db.photoOrders || []).some(o => o.ev === id && o.key === ctx.key && o.status !== "requested" && !o.seenD)) KFDB.update(x => x.photoOrders.forEach(o => { if (o.ev === id && o.key === ctx.key) o.seenD = true; })); }, [db.v]);
 if (!e) return <div className="kf-screen"><KHeader onBack={ctx.pop} label="Event"></KHeader><p className="kf-hint" style={{ marginTop: 40 }}>This event was removed.</p></div>;
 const T = e.track || {}, r = kfMyReg(db, id, ctx.key), regs = kfRegsOf(db, id), jobs = kfJobsOf(db, id), myJob = jobs.find(j => j.key === ctx.key && j.status !== "declined"), past = kfEvPast(e), closed = kfEvClosed(e);
 const best = Object.entries(db.sessions || {}).flatMap(([k, l]) => (l || []).filter(s => s.track === T.name && s.best).map(s => ({ ...s, k }))).sort((a, b) => +a.best - +b.best)[0];
 const facts = [["Length", T.len], ["Turns", T.turns], ["Direction", T.dir], ["Team best", best ? best.best + " s · " + ((db.users[best.k] || {}).first || "") : ""]].filter(f => f[1]);
 const q = encodeURIComponent([T.name, "kart track", T.city].filter(Boolean).join(" ")), booked = jobs.filter(j => j.status === "booked");
 const myPh = (db.photoOrders || []).find(o => o.ev === id && o.key === ctx.key && o.status !== "cancelled");
 const saveAdv = () => { KFDB.update(x => { const v = x.events.find(z => z.id === id); if (v) { v.advice = kfLines(adv); v.advBy = ctx.key; v.advAt = Date.now(); } }); setAdv(null); };
 const order = () => { KFDB.update(x => { x.photoOrders = (x.photoOrders || []).filter(o => !(o.ev === id && o.key === ctx.key && o.status === "cancelled")); x.photoOrders.push({ id: KFDB.uid(), ev: id, key: ctx.key, pkg: pk.k, price: pk.price, note: pkNote.trim(), status: "requested", at: Date.now(), seen: false, seenD: true }); }); setPk(null); setPkNote(""); };
 const openReg = () => { setCls(r ? r.cls : (e.classes || []).includes(u.cls) ? u.cls : (e.classes || [])[0] || u.cls || ""); setNote(r ? r.note || "" : ""); setReg(true); };
 const sendReg = () => { KFDB.update(x => { x.eventRegs = x.eventRegs || []; const v = { ev: id, key: ctx.key, cls, note: note.trim(), status: "pending", at: Date.now(), seen: false, seenD: false }, o = x.eventRegs.find(z => z.ev === id && z.key === ctx.key); if (o) Object.assign(o, v); else x.eventRegs.push({ id: KFDB.uid(), ...v }); }); setReg(false); };
 const cancelReg = () => confirm("Cancel your registration for " + e.t + "?") && KFDB.update(x => { const o = x.eventRegs.find(z => z.id === r.id); Object.assign(o, { status: "cancelled", seen: false, at: Date.now() }); });
 const cta = drv ? (r ? <div className="kf-card hi"><span className={"kf-ok" + (r.status === "confirmed" ? "" : " lilac")}><i></i>{r.status === "confirmed" ? "Registered · confirmed" : "Registration sent"}</span><b className="kf-evcls">{r.cls}</b><small className="kf-body sm">{r.status === "confirmed" ? "The team has your entry. See you at the track." : "Eugene and the team have been notified. They'll confirm your entry."}</small>{!past && <div className="kf-row"><button className="kf-link" onClick={openReg}>Change class</button><button className="kf-link bad" onClick={cancelReg}>Cancel registration</button></div>}</div>
   : past ? <div className="kf-card"><span className="kf-lbl">Event finished</span></div> : closed ? <div className="kf-card"><span className="kf-ok bad"><i></i>Entries closed</span><small className="kf-body sm">Message the team in Chat if you still want to race.</small></div>
   : <><button className="kf-btn solid" onClick={openReg}><KIcon n="flag" s={18}></KIcon>Register for this event</button><span className="kf-lbl">{[e.fee ? "Entry $" + e.fee : "No entry fee", e.close ? "Entries close " + kfDayL(e.close, { month: "short", day: "numeric" }) : ""].filter(Boolean).join(" · ")}</span></>)
  : crew ? (myJob ? <div className="kf-card hi"><span className={"kf-ok" + (myJob.status === "booked" ? "" : " lilac")}><i></i>{myJob.status === "booked" ? "You're working" : myJob.status === "asked" ? "Are you available?" : "Offer sent"}</span><b className="kf-evcls">{kfDaysL(myJob.days)}</b>{myJob.note && <small className="kf-body sm">{myJob.note}</small>}{myJob.status === "asked" && <button className="kf-btn solid" onClick={() => setReply(myJob)}>Reply</button>}</div>
   : !past && <button className="kf-btn solid" onClick={() => setOffer(true)}><KIcon n="wrench" s={18}></KIcon>I can work this event</button>)
  : adm && <div className="kf-card kf-evstat"><div><b className="kf-mono">{regs.length}</b><span className="kf-lbl">Registered</span></div><div><b className="kf-mono">{booked.length}<small>/{((e.need || {}).coach || 0) + ((e.need || {}).mechanic || 0)}</small></b><span className="kf-lbl">Staff booked</span></div><button className="kf-btn sm" onClick={() => setAsk({ ev: id })}><KIcon n="send" s={15}></KIcon>Ask staff</button></div>;
 return <div className="kf-screen"><KHeader onBack={ctx.pop} label={KF_EVK[e.kind][0]} right={adm ? <button className="kf-link" onClick={() => ctx.push({ t: "evedit", id })}><KIcon n="edit" s={14}></KIcon>Edit</button> : null}></KHeader>
  <div className="kf-scroll"><div className="kf-pad">
   <div className="kf-evhead">
    <div className="kf-stack g12"><KEvK e={e} label={[e.champ, e.round].filter(Boolean).join(" · ") || KF_EVK[e.kind][0]}></KEvK><h1 className="kf-h1">{e.t}</h1>
     <div className="kf-hero-meta"><span>{kfEvWhen(e)}</span><span>{T.name}{T.city ? " · " + T.city : ""}</span><span>{kfEvIn(e)}</span></div></div>
    <div className="kf-evcta">{cta}</div>
   </div>
   <div className="kf-cols">
    <section className="kf-sec"><KSecH label="Track"></KSecH>
     <div className="kf-card kf-track">
      {T.layout ? <KMedia m={T.layout} className="kf-track-img"></KMedia> : <div className="kf-track-ph"><b style={{ fontSize: "min(40px, calc((100cqw - 48px) / " + (Math.max(...(T.name || "").split(/\s+/).map(w => w.length), 4) * 1.4).toFixed(1) + "))" }}>{T.name}</b><span className="kf-lbl">{adm ? "Add the layout map in Edit" : "Layout map coming soon"}</span></div>}
      {facts.length > 0 && <div className="kf-g3">{facts.map(([l, v]) => <div key={l}><small>{l}</small><b>{v}</b></div>)}</div>}
      <div className="kf-row">{kfIsTrackhouse(e) && <button className="kf-btn kf-btn-trk sm auto" onClick={() => ctx.push({ t: "track", id })}><KIcon n="route" s={16}></KIcon>View Track</button>}<a className="kf-btn ghost sm auto" href={"https://www.google.com/maps/search/?api=1&query=" + q} target="_blank" rel="noopener">Directions</a><a className="kf-btn ghost sm auto" href={"https://www.google.com/search?q=" + encodeURIComponent("weather " + (T.city || T.name) + " " + kfDayL(e.start, { month: "long", day: "numeric" }))} target="_blank" rel="noopener">Weather</a></div>
     </div>
    </section>
    <section className="kf-sec"><KSecH label="Schedule"></KSecH>
     {(e.sched || []).length ? <div className="kf-card kf-list">{e.sched.map((s, i) => <div key={i} className="kf-li"><span className="kf-mono kf-evt">{s.t || "—"}</span><div><b>{s.w}</b>{s.d && <small>{s.d}</small>}</div></div>)}</div> : <div className="kf-card kf-empty"><p className="kf-body sm">Schedule to follow.</p></div>}
    </section>
    <section className="kf-sec"><KSecH label="Coach advice">{canAdv && adv === null && <button className="kf-link" onClick={() => setAdv((e.advice || []).join("\n"))}><KIcon n="edit" s={14}></KIcon>Edit</button>}</KSecH>
     <div className="kf-card">{adv !== null ? <div className="kf-stack g10 kf-advedit"><label className="kf-field"><span className="kf-lbl">One tip per line</span><textarea rows="6" value={adv} onChange={x => setAdv(x.target.value)} placeholder="Start from 10 / 81 gearing."></textarea></label><div className="kf-row"><button className="kf-btn solid sm auto" onClick={saveAdv}>Save advice</button><button className="kf-link" onClick={() => setAdv(null)}>Cancel</button></div></div> : (e.advice || []).length ? <ul className="kf-focus">{e.advice.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="kf-body sm">Your coach adds advice before the event.</p>}</div>
    </section>
    <section className="kf-sec"><KSecH label="Onboard footage"></KSecH>
     {(e.videos || []).length ? <div className="kf-vids">{e.videos.map((v, i) => { const y = kfYT(v.url); return <a key={i} className="kf-vid" href={v.url} target="_blank" rel="noopener"><span>{y && <img src={"https://img.youtube.com/vi/" + y + "/hqdefault.jpg"} alt=""></img>}<em><KIcon n="play" s={18} fill></KIcon></em></span><b>{v.t || "Onboard lap"}</b></a>; })}</div> : <div className="kf-card kf-empty"><p className="kf-body sm">No onboard videos yet.</p></div>}
    </section>
    <section className="kf-sec"><KSecH label="Entry"></KSecH>
     <div className="kf-card kf-list">
      <div className="kf-li"><div><small>Championship</small><b>{[e.champ, e.round].filter(Boolean).join(" · ") || KF_EVK[e.kind][0]}</b></div></div>
      <div className="kf-li"><div><small>Entry fee</small><b>{e.fee ? "$" + e.fee : "None"}</b></div>{e.close && <div><small>Entries close</small><b>{kfDayL(e.close)}</b></div>}</div>
      {(e.classes || []).length > 0 && <div className="kf-li"><div><small>Classes</small><div className="kf-clschips">{e.classes.map(c => <span key={c}>{c}</span>)}</div></div></div>}
      {e.note && <div className="kf-li"><div><small>Notes</small><b className="kf-evnote">{e.note}</b></div></div>}
     </div>
    </section>
    <section className="kf-sec"><KSecH label="Bring"></KSecH>
     <div className="kf-card">{(e.bring || []).length ? <ul className="kf-focus">{e.bring.map((a, i) => <li key={i}>{a}</li>)}</ul> : <p className="kf-body sm">Standard race kit.</p>}</div>
    </section>
    {drv && <section className="kf-sec full"><KSecH label="Photos"></KSecH>
     <div className="kf-photopk">{KF_PHOTO.map(p => { const on = myPh && myPh.pkg === p.k; return <div key={p.k} className={"kf-card" + (on ? " hi" : "")}>
      <span className="kf-lbl">{p.l}</span><b className="kf-pkprice">${p.price}</b><p className="kf-body sm">{p.d}</p>
      {on ? <><span className={"kf-ok" + (myPh.status === "requested" ? " lilac" : "")}><i></i>{myPh.status === "delivered" ? "Delivered" : myPh.status === "confirmed" ? "Order confirmed" : "Requested · waiting"}</span>{myPh.status === "requested" && <button className="kf-link bad" style={{ alignSelf: "flex-start" }} onClick={() => confirm("Cancel this photo order?") && KFDB.update(x => { Object.assign(x.photoOrders.find(o => o.id === myPh.id), { status: "cancelled", seen: false, at: Date.now() }); })}>Cancel order</button>}</>
       : !myPh && !past && <button className="kf-btn auto" onClick={() => { setPk(p); setPkNote(""); }}>Order · ${p.price}</button>}
     </div>; })}</div>
    </section>}
    {u.role === "manager" && <PhotoOrdersAdmin ctx={ctx} e={e}></PhotoOrdersAdmin>}
    <section className="kf-sec full"><KSecH label={"Who's going · " + regs.length}></KSecH>
     <div className="kf-card">{regs.length || booked.length ? <div className="kf-going">{regs.map(x => <div key={x.id}><KAvatar u={db.users[x.key]} s={36}></KAvatar><span><b>{db.users[x.key].name}</b><small>{x.cls}{x.status !== "confirmed" ? " · pending" : ""}</small></span></div>)}{booked.map(j => <div key={j.id}><KAvatar u={db.users[j.key]} s={36}></KAvatar><span><b>{db.users[j.key].name}</b><small>{KF.roles[db.users[j.key].role].label} · crew</small></span></div>)}</div> : <p className="kf-body sm">No one registered yet.</p>}</div>
    </section>
    {adm && <EvRegsAdmin ctx={ctx} e={e}></EvRegsAdmin>}
    {adm && <EvStaffing ctx={ctx} e={e} onAsk={setAsk}></EvStaffing>}
   </div>
  </div></div>
  <KSheet open={reg} onClose={() => setReg(false)}>
   <div className="kf-rowb"><span className="kf-lbl">Register · {e.t}</span><button className="kf-icbtn" onClick={() => setReg(false)}><KIcon n="x"></KIcon></button></div>
   <h2 className="kf-h2">{kfEvWhen(e)}</h2>
   {(e.classes || []).length > 0 ? <label className="kf-field"><span className="kf-lbl">Class</span><label className="kf-select"><select value={cls} onChange={x => setCls(x.target.value)}>{e.classes.map(c => <option key={c} value={c}>{c}</option>)}</select></label></label>
    : <label className="kf-field"><span className="kf-lbl">Class</span><input value={cls} onChange={x => setCls(x.target.value)}></input></label>}
   <label className="kf-field"><span className="kf-lbl">Note for the team · optional</span><textarea rows="3" value={note} onChange={x => setNote(x.target.value)} placeholder="Arriving Saturday morning, need a mechanic for tyres…"></textarea></label>
   <p className="kf-body sm">{e.fee ? "Entry $" + e.fee + ". " : ""}Eugene and the manager get a notification and confirm your entry.</p>
   <button className="kf-btn solid" disabled={!cls} onClick={sendReg}>{r ? "Update registration" : "Send registration"}</button>
  </KSheet>
  <KSheet open={!!pk} onClose={() => setPk(null)}>{pk && <>
   <div className="kf-rowb"><span className="kf-lbl">Order · {e.t}</span><button className="kf-icbtn" onClick={() => setPk(null)}><KIcon n="x"></KIcon></button></div>
   <h2 className="kf-h2">{pk.l} · ${pk.price}</h2>
   <p className="kf-body sm">{pk.d}</p>
   <label className="kf-field"><span className="kf-lbl">Note · optional</span><textarea rows="3" value={pkNote} onChange={x => setPkNote(x.target.value)} placeholder="Kart #27, red helmet. Grid and podium shots please."></textarea></label>
   <p className="kf-body sm">Your request goes to the media team. They confirm and arrange payment.</p>
   <button className="kf-btn solid" onClick={order}>Send request · ${pk.price}</button>
  </>}</KSheet>
  <OfferSheet ctx={ctx} e={e} open={offer} onClose={() => setOffer(false)}></OfferSheet>
  <AskSheet ctx={ctx} v={ask} onClose={() => setAsk(null)}></AskSheet>
  <ReplySheet ctx={ctx} job={reply} onClose={() => setReply(null)}></ReplySheet>
 </div>;
}

Object.assign(window, { kfCanAdv, KF_PHOTO, kfPkg, KF_EVK, kfISO, kfPD, kfSpan, kfToday, kfEvDays, kfEvList, kfNextEv, kfDayL, kfEvWhen, kfEvIn, kfEvPast, kfRegsOf, kfMyReg, kfJobsOf, kfIsCrew, kfIsDrv, kfCrewList, kfAvOf, kfDaysL, kfJobSet, kfEvAlerts, kfEvToast, KEvK, KYearCal, KEvRow, NextEventCard, EventsTab, EventView });
