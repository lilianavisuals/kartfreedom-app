// Events · owner/manager tools and crew (staff) tools
function KDayChips({ days, on, av, work, onTap }) {
 return <div className="kf-daychips">{days.map(d => { const c = "kf-dc" + (work && work.includes(d) ? " work" : on && on.includes(d) ? " on" : av && av.includes(d) ? " av" : ""), inner = <>{kfDayL(d, { weekday: "short" })}<b>{kfDayL(d, { month: "numeric", day: "numeric" })}</b></>;
  return onTap ? <button type="button" key={d} className={c} onClick={() => onTap(d)}>{inner}</button> : <span key={d} className={c}>{inner}</span>; })}</div>;
}

function KJobAct({ ctx, j, onAsk }) {
 const del = () => confirm("Remove this request?") && KFDB.update(x => { x.jobs = x.jobs.filter(z => z.id !== j.id); });
 if (j.status === "offered") return <div className="kf-jobact"><span className="kf-pill on">Offered · {j.days.length}d</span><button className="kf-btn solid sm auto" onClick={() => kfJobSet(j.id, { status: "booked", upd: "admin", seenA: true, seenS: false })}>Book</button><button className="kf-btn ghost sm auto" onClick={() => kfJobSet(j.id, { status: "declined", upd: "admin", seenA: true, seenS: false })}>Decline</button></div>;
 if (j.status === "booked") return <div className="kf-jobact"><span className="kf-pill on">Booked · {j.days.length}d</span><button className="kf-icbtn" aria-label="Remove" onClick={del}><KIcon n="x" s={16}></KIcon></button></div>;
 if (j.status === "asked") return <div className="kf-jobact"><span className="kf-pill">Asked · waiting</span><button className="kf-icbtn" aria-label="Remove" onClick={del}><KIcon n="x" s={16}></KIcon></button></div>;
 return <div className="kf-jobact"><span className="kf-pill bad">Can't make it</span>{onAsk && <button className="kf-btn ghost sm auto" onClick={onAsk}>Ask again</button>}</div>;
}

function EvInbox({ ctx }) {
 const db = ctx.db, a = kfEvAlerts(db, ctx.key, ctx.user), offers = (db.jobs || []).filter(j => j.status === "offered" && db.users[j.key] && !(a.j || []).includes(j));
 const ev = id => (db.events || []).find(e => e.id === id);
 const photos = ctx.user.role === "manager" ? (db.photoOrders || []).filter(o => db.users[o.key] && (!o.seen || o.status === "requested" || o.status === "confirmed")) : [];
 const items = [...(a.r || []).map(x => ["r", x]), ...(a.j || []).map(x => ["j", x]), ...offers.map(x => ["j", x]), ...photos.map(x => ["p", x])].sort((p, q) => q[1].at - p[1].at);
 if (!items.length) return null;
 const clear = () => KFDB.update(x => { (x.eventRegs || []).forEach(r => r.seen = true); (x.jobs || []).forEach(j => { if (j.upd === "staff") j.seenA = true; }); if (ctx.user.role === "manager") (x.photoOrders || []).forEach(o => o.seen = true); });
 return <section className="kf-sec"><KSecH label={"Inbox · " + items.length}>{a.n > 0 && <button className="kf-link" onClick={clear}>Mark all read</button>}</KSecH>
  <div className="kf-card kf-list kf-inbox">{items.map(([k, x]) => { const u = db.users[x.key], e = ev(x.ev), t = e ? e.t : x.title;
   if (k === "p") return <div key={x.id} className={"kf-li" + (!x.seen ? " new" : "")}><KAvatar u={u} s={38}></KAvatar><div><b>{u.name} · {x.status === "cancelled" ? "cancelled photo order" : "ordered " + kfPkg(x.pkg).l.toLowerCase()}</b><small>${x.price} · {t}{x.note ? " · " + x.note : ""} · {kfAgo(x.at)}</small></div><KPhotoAct j={x}></KPhotoAct>{e && <button className="kf-icbtn" aria-label="Open event" onClick={() => ctx.push({ t: "event", id: e.id })}><KIcon n="right" s={18}></KIcon></button>}</div>;
   return <div key={x.id} className={"kf-li" + ((k === "r" ? !x.seen : !x.seenA) ? " new" : "")}>
    <KAvatar u={u} s={38}></KAvatar>
    <div><b>{u.name} · {k === "r" ? (x.status === "cancelled" ? "cancelled" : x.status === "confirmed" ? "registered" : "wants to register") : x.status === "booked" ? "confirmed " + x.days.length + (x.days.length === 1 ? " day" : " days") : x.status === "offered" ? "offered to work" : "can't make it"}</b><small>{t}{k === "r" ? " · " + x.cls : " · " + kfDaysL(x.days)} · {kfAgo(x.at)}</small></div>
    <div className="kf-jobact">{k === "r" && x.status === "pending" && <button className="kf-btn solid sm auto" onClick={() => KFDB.update(d => { const r = d.eventRegs.find(z => z.id === x.id); Object.assign(r, { status: "confirmed", seen: true, seenD: false }); })}>Confirm</button>}
     {k === "j" && x.status === "offered" && <KJobAct ctx={ctx} j={x}></KJobAct>}
     {e && <button className="kf-icbtn" aria-label="Open event" onClick={() => ctx.push({ t: "event", id: e.id })}><KIcon n="right" s={18}></KIcon></button>}</div>
   </div>; })}</div>
 </section>;
}

function KPhotoAct({ j }) {
 const set = p => KFDB.update(x => { Object.assign(x.photoOrders.find(o => o.id === j.id), { seen: true, seenD: false, at: Date.now() }, p); });
 return <div className="kf-jobact">{j.status === "requested" ? <><button className="kf-btn solid sm auto" onClick={() => set({ status: "confirmed" })}>Confirm</button><button className="kf-btn ghost sm auto" onClick={() => set({ status: "cancelled" })}>Decline</button></>
  : j.status === "confirmed" ? <><span className="kf-pill on">Confirmed</span><button className="kf-btn sm auto" onClick={() => set({ status: "delivered" })}>Mark delivered</button></>
  : j.status === "delivered" ? <span className="kf-pill on">Delivered</span> : <span className="kf-pill bad">Cancelled</span>}</div>;
}

function PhotoOrdersAdmin({ ctx, e }) {
 const db = ctx.db, all = (db.photoOrders || []).filter(o => o.ev === e.id && db.users[o.key]).sort((p, q) => p.at - q.at), live = all.filter(o => o.status !== "cancelled");
 useEffectK(() => { if (all.some(o => !o.seen)) KFDB.update(x => x.photoOrders.forEach(o => { if (o.ev === e.id) o.seen = true; })); }, [db.v]);
 return <section className="kf-sec full"><KSecH label={"Photo orders · " + live.length}><span className="kf-mono">${live.reduce((s, o) => s + (+o.price || 0), 0)}</span></KSecH>
  <div className="kf-card kf-list">{all.map(o => { const u = db.users[o.key]; return <div key={o.id} className={"kf-li" + (o.status === "cancelled" ? " off" : "")}><KAvatar u={u} s={38}></KAvatar><div><b>{u.name} · {kfPkg(o.pkg).l}</b><small>${o.price} · {kfAgo(o.at)}{o.note ? " · " + o.note : ""}</small></div><KPhotoAct j={o}></KPhotoAct></div>; })}
   {!all.length && <p className="kf-hint" style={{ padding: "18px 0" }}>No photo orders yet.</p>}</div>
 </section>;
}

function CrewJobs({ ctx, onReply }) {
 const db = ctx.db, t = kfToday(), mine = (db.jobs || []).filter(j => j.key === ctx.key && j.days.some(d => d >= t)).sort((a, b) => (a.days[0] || "").localeCompare(b.days[0] || ""));
 const asks = mine.filter(j => j.status === "asked"), work = mine.filter(j => j.status === "booked"), offers = mine.filter(j => j.status === "offered"), free = kfAvOf(db, ctx.key).filter(d => d >= t).length;
 const row = (j, act) => <div key={j.id} className="kf-li"><span className="kf-date">{kfPD(j.days[0]).toLocaleDateString("en-US", { month: "short" })}<b>{kfPD(j.days[0]).getDate()}</b></span><div><b>{j.title || "Work day"}</b><small>{kfDaysL(j.days)}{j.note ? " · " + j.note : ""}</small></div>{act}</div>;
 return <>
  {asks.length > 0 && <section className="kf-sec"><KSecH label={"Requests · " + asks.length}></KSecH><div className="kf-card hi kf-list">{asks.map(j => row(j, <button className="kf-btn solid sm auto" onClick={() => onReply(j)}>Reply</button>))}</div></section>}
  <section className="kf-sec"><KSecH label="My work days"><span className="kf-mono">{free} days free</span></KSecH>
   {work.length || offers.length ? <div className="kf-card kf-list">{work.map(j => row(j, <span className="kf-pill on">Booked</span>))}{offers.map(j => row(j, <span className="kf-pill">Offer sent</span>))}</div>
    : <div className="kf-card kf-empty"><p className="kf-body sm">No work booked yet. Mark the days you're free under My availability, or offer to work an event.</p></div>}
  </section>
 </>;
}

function StaffDay({ ctx, day, onAsk }) {
 const db = ctx.db, crew = kfCrewList(db), booked = (db.jobs || []).filter(j => j.status === "booked" && j.days.includes(day)).map(j => j.key), free = crew.filter(([k]) => kfAvOf(db, k).includes(day) && !booked.includes(k));
 return <div className="kf-card kf-list">
  {booked.map(k => db.users[k] && <div key={k} className="kf-li"><KAvatar u={db.users[k]} s={36}></KAvatar><div><b>{db.users[k].name}</b><small>{KF.roles[db.users[k].role].label}</small></div><span className="kf-pill on">Working</span></div>)}
  {free.map(([k, u]) => <div key={k} className="kf-li"><KAvatar u={u} s={36}></KAvatar><div><b>{u.name}</b><small>{KF.roles[u.role].label} · free</small></div><button className="kf-btn sm auto" onClick={() => onAsk({ day, who: [k] })}>Ask</button></div>)}
  {!booked.length && !free.length && <p className="kf-hint" style={{ padding: "18px 0" }}>No staff marked free this day.</p>}
 </div>;
}

function StaffPanel({ ctx, onAsk }) {
 const db = ctx.db, t = kfToday(), crew = kfCrewList(db), [open, setOpen] = useStateK(null);
 return <section className="kf-sec"><KSecH label={"Staff · " + crew.length}><button className="kf-link" onClick={() => { sessionStorage.setItem("kf.addstaff", "1"); ctx.go("team"); }}><KIcon n="plus" s={14}></KIcon>Register staff</button></KSecH>
  <div className="kf-card kf-list">{crew.map(([k, u]) => { const free = kfAvOf(db, k).filter(d => d >= t), work = (db.jobs || []).filter(j => j.key === k && j.status === "booked").flatMap(j => j.days).filter(d => d >= t), pend = (db.jobs || []).filter(j => j.key === k && j.status === "asked").length;
   return <div key={k} className="kf-li kf-staffrow">
    <KAvatar u={u} s={40}></KAvatar>
    <div><b>{u.name}</b><small>{KF.roles[u.role].label} · {free.length} days free · {work.length} booked{pend ? " · " + pend + " waiting" : ""}</small></div>
    <div className="kf-jobact"><button className="kf-btn ghost sm auto" onClick={() => setOpen(open === k ? null : k)}>{open === k ? "Hide" : "Availability"}</button><button className="kf-btn sm auto" onClick={() => onAsk({ who: [k] })}>Ask</button></div>
    {open === k && <div className="kf-staffav">{free.length || work.length ? <KDayChips days={[...new Set([...free, ...work])].sort().slice(0, 24)} av={free} work={work}></KDayChips> : <p className="kf-body sm">{u.first || u.name} hasn't marked any free days yet.</p>}</div>}
   </div>; })}
   {!crew.length && <p className="kf-hint" style={{ padding: "18px 0" }}>No coaches or mechanics yet. Register a staff member to start booking.</p>}
  </div>
 </section>;
}

function AskSheet({ ctx, v, onClose }) {
 const db = ctx.db, crew = kfCrewList(db), evs = kfEvList(db).filter(e => !kfEvPast(e)), [f, setF] = useStateK(null);
 useEffectK(() => { if (!v) return; const e = v.ev && evs.find(x => x.id === v.ev), d0 = v.day || kfToday(); setF({ ev: e ? e.id : "", who: v.who || [], days: e ? kfEvDays(e) : [d0], from: d0, to: d0, title: "", note: "" }); }, [v]);
 const e = f && f.ev && evs.find(x => x.id === f.ev), pool = !f ? [] : e ? kfEvDays(e) : kfSpan(f.from, f.to), days = f ? f.days.filter(d => pool.includes(d)) : [];
 const tog = (k, x) => setF(p => ({ ...p, [k]: p[k].includes(x) ? p[k].filter(y => y !== x) : [...p[k], x] }));
 const send = () => { KFDB.update(x => { x.jobs = x.jobs || []; f.who.forEach(k => { if (e) x.jobs = x.jobs.filter(j => !(j.key === k && j.ev === e.id)); x.jobs.push({ id: KFDB.uid(), ev: e ? e.id : null, key: k, title: e ? e.t : f.title.trim() || "Practice", days, note: f.note.trim(), status: "asked", upd: "admin", seenA: true, seenS: false, by: ctx.key, at: Date.now() }); }); }); onClose(); };
 return <KSheet open={!!v} onClose={onClose}>{f && <>
  <div className="kf-rowb"><span className="kf-lbl">Ask staff · availability</span><button className="kf-icbtn" onClick={onClose}><KIcon n="x"></KIcon></button></div>
  <label className="kf-field"><span className="kf-lbl">For</span><label className="kf-select"><select value={f.ev} onChange={x => { const n = evs.find(y => y.id === x.target.value); setF({ ...f, ev: x.target.value, days: n ? kfEvDays(n) : kfSpan(f.from, f.to) }); }}><option value="">Other dates · practice or private job</option>{evs.map(n => <option key={n.id} value={n.id}>{kfDayL(n.start, { month: "short", day: "numeric" })} · {n.t}</option>)}</select></label></label>
  {!e && <><label className="kf-field"><span className="kf-lbl">What</span><input value={f.title} onChange={x => setF({ ...f, title: x.target.value })} placeholder="Private practice · Jude"></input></label>
   <div className="kf-g2"><label className="kf-field"><span className="kf-lbl">From</span><input type="date" value={f.from} onChange={x => { const a = x.target.value; if (!a) return; const b = f.to < a ? a : f.to; setF({ ...f, from: a, to: b, days: kfSpan(a, b) }); }}></input></label><label className="kf-field"><span className="kf-lbl">To</span><input type="date" value={f.to} min={f.from} onChange={x => { const b = x.target.value; if (!b) return; setF({ ...f, to: b, days: kfSpan(f.from, b) }); }}></input></label></div></>}
  <div className="kf-field"><span className="kf-lbl">Days · {days.length} of {pool.length}</span><KDayChips days={pool} on={days} onTap={d => tog("days", d)}></KDayChips></div>
  <div className="kf-field"><span className="kf-lbl">Who · {f.who.length} selected</span><div className="kf-whopick">{crew.map(([k, u]) => { const on = f.who.includes(k), fr = kfAvOf(db, k).filter(d => pool.includes(d)).length;
   return <button type="button" key={k} className={"kf-who" + (on ? " on" : "")} onClick={() => tog("who", k)}><KAvatar u={u} s={34}></KAvatar><span><b>{u.name}</b><small>{KF.roles[u.role].label} · <em className={fr ? "ok" : ""}>{fr}/{pool.length} days free</em></small></span>{on && <span className="kf-tick"><KIcon n="check" s={12}></KIcon></span>}</button>; })}</div></div>
  <label className="kf-field"><span className="kf-lbl">Note · optional</span><textarea rows="2" value={f.note} onChange={x => setF({ ...f, note: x.target.value })} placeholder="Tyres and fuel for Micro + X30. Paid day rate."></textarea></label>
  <button className="kf-btn solid" disabled={!f.who.length || !days.length} onClick={send}>Send request{f.who.length > 1 ? " · " + f.who.length + " staff" : ""}</button>
 </>}</KSheet>;
}

function ReplySheet({ ctx, job, onClose }) {
 const [d, setD] = useStateK([]), av = kfAvOf(ctx.db, ctx.key);
 useEffectK(() => { if (job) setD(job.days); }, [job && job.id]);
 const yes = () => { KFDB.update(x => { const j = x.jobs.find(z => z.id === job.id); Object.assign(j, { status: "booked", days: job.days.filter(y => d.includes(y)), upd: "staff", seenA: false, seenS: true, at: Date.now() }); x.avail = x.avail || {}; x.avail[ctx.key] = [...new Set([...(x.avail[ctx.key] || []), ...d])].sort(); }); onClose(); };
 return <KSheet open={!!job} onClose={onClose}>{job && <>
  <div className="kf-rowb"><span className="kf-lbl">Availability request</span><button className="kf-icbtn" onClick={onClose}><KIcon n="x"></KIcon></button></div>
  <h2 className="kf-h2">{job.title}</h2>
  {job.note && <p className="kf-body sm">{job.note}</p>}
  <div className="kf-field"><span className="kf-lbl">Tap the days you can work · {d.length} of {job.days.length}</span><KDayChips days={job.days} on={d} av={av} onTap={x => setD(p => p.includes(x) ? p.filter(y => y !== x) : [...p, x])}></KDayChips></div>
  <button className="kf-btn solid" disabled={!d.length} onClick={yes}>I'm in · {d.length} {d.length === 1 ? "day" : "days"}</button>
  <button className="kf-btn ghost" onClick={() => { kfJobSet(job.id, { status: "declined", upd: "staff", seenA: false, seenS: true }); onClose(); }}>I can't make it</button>
 </>}</KSheet>;
}

function OfferSheet({ ctx, e, open, onClose }) {
 const days = kfEvDays(e), av = kfAvOf(ctx.db, ctx.key), [d, setD] = useStateK([]), [note, setNote] = useStateK("");
 useEffectK(() => { if (open) { const a = days.filter(x => av.includes(x)); setD(a.length ? a : days); setNote(""); } }, [open]);
 const send = () => { KFDB.update(x => { x.jobs = (x.jobs || []).filter(j => !(j.key === ctx.key && j.ev === e.id)); x.jobs.push({ id: KFDB.uid(), ev: e.id, key: ctx.key, title: e.t, days: days.filter(y => d.includes(y)), note: note.trim(), status: "offered", upd: "staff", seenA: false, seenS: true, by: ctx.key, at: Date.now() }); }); onClose(); };
 return <KSheet open={open} onClose={onClose}>
  <div className="kf-rowb"><span className="kf-lbl">Offer to work</span><button className="kf-icbtn" onClick={onClose}><KIcon n="x"></KIcon></button></div>
  <h2 className="kf-h2">{e.t}</h2>
  <div className="kf-field"><span className="kf-lbl">Days you can work · {d.length}</span><KDayChips days={days} on={d} onTap={x => setD(p => p.includes(x) ? p.filter(y => y !== x) : [...p, x])}></KDayChips></div>
  <label className="kf-field"><span className="kf-lbl">Note · optional</span><textarea rows="2" value={note} onChange={x => setNote(x.target.value)} placeholder="Can bring the tyre machine."></textarea></label>
  <button className="kf-btn solid" disabled={!d.length} onClick={send}>Send to the team</button>
 </KSheet>;
}

function EvRegsAdmin({ ctx, e }) {
 const db = ctx.db, all = (db.eventRegs || []).filter(r => r.ev === e.id && db.users[r.key]).sort((a, b) => a.at - b.at), live = all.filter(r => r.status !== "cancelled"), [add, setAdd] = useStateK("");
 const set = (id, p) => KFDB.update(x => { Object.assign(x.eventRegs.find(r => r.id === id), p); });
 const others = Object.entries(db.users).filter(([k, u]) => kfIsDrv(u) && u.status !== "suspended" && !live.some(r => r.key === k)).sort((a, b) => a[1].name.localeCompare(b[1].name));
 const addDrv = k => { if (!k) return; const u = db.users[k]; KFDB.update(x => { x.eventRegs = (x.eventRegs || []).filter(r => !(r.ev === e.id && r.key === k)); x.eventRegs.push({ id: KFDB.uid(), ev: e.id, key: k, cls: (e.classes || []).includes(u.cls) ? u.cls : u.cls || "", note: "Added by the team", status: "confirmed", at: Date.now(), seen: true, seenD: false }); }); setAdd(""); };
 return <section className="kf-sec full"><KSecH label={"Registrations · " + live.length}>{others.length > 0 && <label className="kf-select"><select value={add} onChange={x => addDrv(x.target.value)}><option value="">Add driver…</option>{others.map(([k, u]) => <option key={k} value={k}>{u.name}</option>)}</select></label>}</KSecH>
  <div className="kf-card kf-list">{all.map(r => { const u = db.users[r.key]; return <div key={r.id} className={"kf-li" + (r.status === "cancelled" ? " off" : "")}>
   <KAvatar u={u} s={38}></KAvatar><div><b>{u.name}</b><small>{r.cls} · {kfAgo(r.at)}{r.note ? " · " + r.note : ""}</small></div>
   <div className="kf-jobact">{r.status === "pending" ? <><button className="kf-btn solid sm auto" onClick={() => set(r.id, { status: "confirmed", seen: true, seenD: false })}>Confirm</button><button className="kf-btn ghost sm auto" onClick={() => set(r.id, { status: "cancelled", seen: true })}>Decline</button></>
    : r.status === "confirmed" ? <><span className="kf-pill on">Confirmed</span><button className="kf-icbtn" aria-label="Remove" onClick={() => confirm("Remove " + u.name + " from this event?") && set(r.id, { status: "cancelled", seen: true })}><KIcon n="x" s={16}></KIcon></button></> : <span className="kf-pill bad">Cancelled</span>}</div>
  </div>; })}{!all.length && <p className="kf-hint" style={{ padding: "18px 0" }}>No registrations yet.</p>}</div>
 </section>;
}

function EvStaffing({ ctx, e, onAsk }) {
 const db = ctx.db, days = kfEvDays(e), crew = kfCrewList(db), jobs = kfJobsOf(db, e.id), need = e.need || {}, nb = jobs.filter(j => j.status === "booked").length;
 return <section className="kf-sec full"><KSecH label="Staffing"><span className="kf-mono">{nb}/{(need.coach || 0) + (need.mechanic || 0)} booked</span></KSecH>
  <p className="kf-body sm">Needs {need.coach || 0} coach{need.coach === 1 ? "" : "es"} · {need.mechanic || 0} mechanic{need.mechanic === 1 ? "" : "s"}. Outlined days = marked free. Solid = booked.</p>
  <div className="kf-card kf-list">{crew.map(([k, u]) => { const j = jobs.find(x => x.key === k);
   return <div key={k} className="kf-li kf-staffrow"><KAvatar u={u} s={38}></KAvatar><div><b>{u.name}</b><small>{KF.roles[u.role].label}</small></div>
    <KDayChips days={days} av={kfAvOf(db, k)} work={j && j.status === "booked" ? j.days : []}></KDayChips>
    {j ? <KJobAct ctx={ctx} j={j} onAsk={() => onAsk({ ev: e.id, who: [k] })}></KJobAct> : <button className="kf-btn sm auto" onClick={() => onAsk({ ev: e.id, who: [k] })}>Ask</button>}
   </div>; })}</div>
 </section>;
}

const kfLines = s => s.split("\n").map(x => x.trim()).filter(Boolean);
function EventEditView({ ctx, id, day }) {
 const db = useDB(), old = id && (db.events || []).find(e => e.id === id), tracks = {};
 (db.events || []).forEach(e => { if (e.track && e.track.name) tracks[e.track.name] = e.track; });
 const [f, setF] = useStateK(() => { const e = old || { kind: "race", t: "", champ: "", round: "", start: day || kfToday(), end: day || kfToday(), track: { name: "", city: "" }, classes: [], fee: "", close: "", need: { coach: 1, mechanic: 1 }, sched: [], advice: [], bring: [], videos: [], note: "" }, T = e.track || {};
  return { kind: e.kind, t: e.t, champ: e.champ || "", round: e.round || "", start: e.start, end: e.end || e.start, tn: T.name || "", city: T.city || "", len: T.len || "", turns: T.turns || "", dir: T.dir || "", layout: T.layout || null, classes: (e.classes || []).join(", "), fee: e.fee ? String(e.fee) : "", close: e.close || "", coach: String((e.need || {}).coach || 0), mech: String((e.need || {}).mechanic || 0),
   sched: (e.sched || []).map(s => [s.d, s.t, s.w].filter(Boolean).join(" · ")).join("\n"), advice: (e.advice || []).join("\n"), bring: (e.bring || []).join("\n"), videos: (e.videos || []).map(v => (v.t ? v.t + " | " : "") + v.url).join("\n"), note: e.note || "" }; });
 const s = (k, v) => setF(p => ({ ...p, [k]: v })), [busy, setBusy] = useStateK(false);
 const pickTrack = n => { const T = tracks[n]; setF(p => ({ ...p, tn: n, ...(T && n !== p.tn ? { city: T.city || p.city, len: T.len || p.len, turns: T.turns || p.turns, dir: T.dir || p.dir, layout: T.layout || p.layout } : {}) })); };
 const upload = async () => { const [file] = await kfPick("image/*"); if (!file) return; setBusy(true); try { const b = await KFDB.putBlob(file); s("layout", { blob: b, kind: "image", name: file.name }); } finally { setBusy(false); } };
 const ok = f.t.trim() && f.start && f.tn.trim();
 const save = () => { if (!ok) return; const nid = old ? old.id : "e" + KFDB.uid(), end = f.end && f.end >= f.start ? f.end : f.start;
  const ev = { id: nid, kind: f.kind, t: f.t.trim(), champ: f.champ.trim(), round: f.round.trim(), start: f.start, end, track: { name: f.tn.trim(), city: f.city.trim(), len: f.len.trim(), turns: f.turns.trim(), dir: f.dir.trim(), layout: f.layout || null },
   classes: f.classes.split(",").map(x => x.trim()).filter(Boolean), fee: +f.fee || 0, close: f.close, need: { coach: +f.coach || 0, mechanic: +f.mech || 0 },
   sched: kfLines(f.sched).map(l => { const p = l.split("·").map(x => x.trim()); return p.length >= 3 ? { d: p[0], t: p[1], w: p.slice(2).join(" · ") } : p.length === 2 ? { d: "", t: p[0], w: p[1] } : { d: "", t: "", w: p[0] }; }),
   advice: kfCanAdv(ctx.user) ? kfLines(f.advice) : old ? old.advice || [] : [], bring: kfLines(f.bring), videos: kfLines(f.videos).map(l => { const i = l.lastIndexOf("|"); return i > 0 ? { t: l.slice(0, i).trim(), url: l.slice(i + 1).trim() } : { t: "", url: l }; }).filter(v => /^https?:\/\//.test(v.url)), note: f.note.trim() };
  KFDB.update(x => { x.events = x.events || []; const i = x.events.findIndex(e => e.id === nid); if (i >= 0) x.events[i] = ev; else x.events.push(ev); (x.jobs || []).forEach(j => { if (j.ev === nid) j.title = ev.t; }); });
  old ? ctx.pop() : ctx.replace({ t: "event", id: nid }); };
 const del = () => { if (!confirm("Delete " + old.t + "? Registrations and staff bookings for it are removed too.")) return; KFDB.update(x => { x.events = x.events.filter(e => e.id !== old.id); x.eventRegs = (x.eventRegs || []).filter(r => r.ev !== old.id); x.jobs = (x.jobs || []).filter(j => j.ev !== old.id); }); ctx.pop(); ctx.pop(); };
 const F = (k, l, p, t) => <label className="kf-field"><span className="kf-lbl">{l}</span><input type={t || "text"} value={f[k]} placeholder={p} onChange={x => s(k, x.target.value)}></input></label>;
 const A = (k, l, p, r) => <label className="kf-field"><span className="kf-lbl">{l}</span><textarea rows={r || 4} value={f[k]} placeholder={p} onChange={x => s(k, x.target.value)}></textarea></label>;
 return <div className="kf-screen"><KHeader onBack={ctx.pop} label={old ? "Edit event" : "New event"}></KHeader>
  <div className="kf-scroll"><div className="kf-pad narrow">
   <div className="kf-stack"><span className="kf-eyebrow">Events</span><h1 className="kf-h1">{old ? <>Edit <em>event</em></> : <>New <em>event</em></>}</h1></div>
   <div className="kf-seg wide">{Object.entries(KF_EVK).map(([k, [l]]) => <button key={k} className={f.kind === k ? "on" : ""} onClick={() => s("kind", k)}>{l}</button>)}</div>
   {F("t", "Title", "Winter Series · Rd 1")}
   <div className="kf-g2">{F("champ", "Championship", "Winter Series")}{F("round", "Round", "Rd 1")}</div>
   <div className="kf-g2">{F("start", "First day", "", "date")}{F("end", "Last day", "", "date")}</div>
   <div className="kf-sech"><span className="kf-lbl lilac">Track</span><i></i></div>
   <div className="kf-g2"><label className="kf-field"><span className="kf-lbl">Track</span><input list="kf-tracks" value={f.tn} onChange={x => pickTrack(x.target.value)} placeholder="Jacksonville"></input><datalist id="kf-tracks">{Object.keys(tracks).map(n => <option key={n} value={n}></option>)}</datalist></label>{F("city", "City", "Jacksonville, FL")}</div>
   <div className="kf-g3">{F("len", "Length", "1,050 m")}{F("turns", "Turns", "11")}{F("dir", "Direction", "Clockwise")}</div>
   <div className="kf-field"><span className="kf-lbl">Layout map</span>{f.layout ? <div className="kf-stack g10"><KMedia m={f.layout} className="kf-track-img"></KMedia><div className="kf-row"><button className="kf-btn ghost sm auto" onClick={upload}>Replace</button><button className="kf-link bad" onClick={() => s("layout", null)}>Remove</button></div></div> : <button className="kf-btn ghost" disabled={busy} onClick={upload}><KIcon n="up" s={18}></KIcon>{busy ? "Uploading…" : "Upload layout image"}</button>}</div>
   <div className="kf-sech"><span className="kf-lbl lilac">Entry & staff</span><i></i></div>
   {F("classes", "Classes · comma separated", "Micro, LO206 Cadet, KA100 Junior")}
   <div className="kf-g2">{F("fee", "Entry fee · USD", "180")}{F("close", "Entries close", "", "date")}</div>
   <div className="kf-g2">{F("coach", "Coaches needed", "1")}{F("mech", "Mechanics needed", "2")}</div>
   <div className="kf-sech"><span className="kf-lbl lilac">Driver info</span><i></i></div>
   {A("sched", "Schedule · one per line · Day · Time · What", "Sat Dec 5 · 07:30 · Gates open", 5)}
   {kfCanAdv(ctx.user) && A("advice", "Coach advice · one per line", "Start from 10 / 81 gearing.")}
   {A("videos", "Onboard videos · Title | link · one per line", "Pole lap 2025 | https://youtu.be/…", 3)}
   {A("bring", "Bring · one per line", "Wet tyres", 3)}
   {A("note", "Notes", "Arrive Friday afternoon.", 2)}
   <button className="kf-btn solid" disabled={!ok} onClick={save}>{old ? "Save changes" : "Create event"}</button>
   {old && <button className="kf-link bad" style={{ alignSelf: "flex-start" }} onClick={del}>Delete event</button>}
  </div></div>
 </div>;
}

Object.assign(window, { KPhotoAct, PhotoOrdersAdmin, KDayChips, KJobAct, EvInbox, CrewJobs, StaffDay, StaffPanel, AskSheet, ReplySheet, OfferSheet, EvRegsAdmin, EvStaffing, EventEditView });
