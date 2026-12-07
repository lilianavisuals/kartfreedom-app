// Team feed · posts with photos/videos, caption, likes, comments, Instagram link. Everyone can post.
const KF_PK = { announce: "Announcement", moment: "Team moment", race: "Race day", general: "Post" };
const KF_FI = { heart: "M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z", ig: "M4 4h16v16H4zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 7h.01", plus: "M12 5v14M5 12h14", more: "M5 12h.01M12 12h.01M19 12h.01", pin: "M9 4h6l-1 6 3 3H7l3-3zM12 13v7", send: "M4 12 20 4l-6 16-3-7z", left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6" };
function FIcon({ n, s = 22, fill }) { return <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={KF_FI[n]}></path></svg>; }
const kfFeedSeenK = k => "kf.feedseen." + k;
const kfFeedNew = (db, k) => { const t = +(localStorage.getItem(kfFeedSeenK(k)) || 0); return (db.posts || []).filter(p => p.key !== k && p.at > t).length; };
const kfIgOk = u => /^https?:\/\/(www\.)?instagram\.com\//i.test(u || "");

function FeedMedia({ media, onLike }) {
 const [i, setI] = useStateK(0), last = useRefK(0), n = media.length, m = media[Math.min(i, n - 1)];
 const tap = () => { const t = Date.now(); if (t - last.current < 320) onLike(); last.current = t; };
 return <div className="kf-fm" onClick={tap}>
  <KMedia key={i} m={m} className="kf-fm-el" controls={m.kind === "video"}></KMedia>
  {n > 1 && <>
   {i > 0 && <button className="kf-fm-ar l" aria-label="Previous" onClick={x => { x.stopPropagation(); setI(i - 1); }}><FIcon n="left" s={18}></FIcon></button>}
   {i < n - 1 && <button className="kf-fm-ar r" aria-label="Next" onClick={x => { x.stopPropagation(); setI(i + 1); }}><FIcon n="right" s={18}></FIcon></button>}
   <span className="kf-fm-n">{i + 1}/{n}</span>
   <div className="kf-fm-dots">{media.map((_, j) => <i key={j} className={j === i ? "on" : ""}></i>)}</div>
  </>}
 </div>;
}

function FeedPost({ ctx, p }) {
 const db = ctx.db, u = db.users[p.key], me = ctx.key, adm = kfCan(ctx.user, "admin"), liked = (p.likes || []).includes(me), cm = p.comments || [];
 const [all, setAll] = useStateK(false), [txt, setTxt] = useStateK(""), [menu, setMenu] = useStateK(false), [more, setMore] = useStateK(false), [pop, setPop] = useStateK(0);
 const upd = fn => KFDB.update(x => { const q = (x.posts || []).find(z => z.id === p.id); if (q) fn(q); });
 const like = force => { if (force && liked) { setPop(Date.now()); return; } upd(q => { q.likes = q.likes || []; q.likes = q.likes.includes(me) ? q.likes.filter(k => k !== me) : [...q.likes, me]; }); if (!liked) setPop(Date.now()); };
 const send = () => { const t = txt.trim(); if (!t) return; upd(q => { q.comments = [...(q.comments || []), { id: KFDB.uid(), key: me, t, at: Date.now() }]; }); setTxt(""); setAll(true); };
 const shown = all ? cm : cm.slice(-2), likers = (p.likes || []).map(k => db.users[k]).filter(Boolean), long = (p.cap || "").length > 180;
 if (!u) return null;
 return <article className={"kf-card kf-post" + (p.pin ? " pin" : "")}>
  <header className="kf-post-h">
   <KAvatar u={u} s={40}></KAvatar>
   <div><b>{u.name}</b><small>{KF.roles[u.role] ? KF.roles[u.role].label : ""} · {kfAgo(p.at)}</small></div>
   <span className={"kf-post-k " + p.kind}>{p.pin && <FIcon n="pin" s={12}></FIcon>}{KF_PK[p.kind] || "Post"}</span>
   {(adm || p.key === me) && <div className="kf-post-menu"><button className="kf-icbtn" aria-label="Post options" onClick={() => setMenu(!menu)}><FIcon n="more"></FIcon></button>
    {menu && <div className="kf-pop" onMouseLeave={() => setMenu(false)}>
     {adm && <button onClick={() => { upd(q => q.pin = !q.pin); setMenu(false); }}>{p.pin ? "Unpin" : "Pin to top"}</button>}
     <button onClick={() => { setMenu(false); ctx.push({ t: "post", id: p.id }); }}>Edit</button>
     <button className="bad" onClick={() => { setMenu(false); confirm("Delete this post?") && KFDB.update(x => { x.posts = x.posts.filter(z => z.id !== p.id); }); }}>Delete</button>
    </div>}</div>}
  </header>
  {(p.media || []).length > 0 ? <div className="kf-post-mw"><FeedMedia media={p.media} onLike={() => like(true)}></FeedMedia>{pop > 0 && <span key={pop} className="kf-post-pop"><FIcon n="heart" s={84} fill></FIcon></span>}</div>
   : p.kind === "announce" && <div className="kf-post-ann"><span className="kf-eyebrow">Team announcement</span><b>{(p.cap || "").split("\n")[0]}</b></div>}
  <div className="kf-post-act">
   <button className={"kf-post-btn" + (liked ? " on" : "")} aria-label={liked ? "Unlike" : "Like"} onClick={() => like()}><FIcon n="heart" fill={liked}></FIcon><span>{(p.likes || []).length}</span></button>
   <button className="kf-post-btn" aria-label="Comment" onClick={() => document.getElementById("c-" + p.id)?.focus()}><KIcon n="chat" s={22}></KIcon><span>{cm.length}</span></button>
   {kfIgOk(p.ig) && <a className="kf-post-ig" href={p.ig} target="_blank" rel="noopener"><FIcon n="ig" s={16}></FIcon>View on Instagram</a>}
  </div>
  {likers.length > 0 && <p className="kf-post-likes">Liked by <b>{likers[likers.length - 1].first || likers[likers.length - 1].name}</b>{likers.length > 1 ? <> and <b>{likers.length - 1} other{likers.length > 2 ? "s" : ""}</b></> : null}</p>}
  {p.cap && !(p.kind === "announce" && !(p.media || []).length && !p.cap.includes("\n")) && <p className={"kf-post-cap" + (long && !more ? " clip" : "")}><b>{u.first || u.name}</b> {p.kind === "announce" && !(p.media || []).length ? p.cap.split("\n").slice(1).join("\n").trim() : p.cap}</p>}
  {long && !more && <button className="kf-post-more" onClick={() => setMore(true)}>more</button>}
  <div className="kf-post-cm">
   {cm.length > 2 && !all && <button className="kf-post-more" onClick={() => setAll(true)}>View all {cm.length} comments</button>}
   {shown.map(c => { const cu = db.users[c.key]; return cu ? <div key={c.id} className="kf-post-c"><p><b>{cu.first || cu.name}</b> {c.t}</p><small>{kfAgo(c.at)}</small>{(c.key === me || adm) && <button aria-label="Delete comment" onClick={() => upd(q => { q.comments = q.comments.filter(z => z.id !== c.id); })}><KIcon n="x" s={13}></KIcon></button>}</div> : null; })}
  </div>
  <div className="kf-post-in"><KAvatar u={ctx.user} s={30}></KAvatar><input id={"c-" + p.id} value={txt} placeholder="Add a comment…" onChange={x => setTxt(x.target.value)} onKeyDown={x => x.key === "Enter" && send()}></input>{txt.trim() && <button className="kf-link" onClick={send}>Post</button>}</div>
 </article>;
}

function FeedTab({ ctx }) {
 const db = useDB(), [f, setF] = useStateK("all");
 useEffectK(() => { localStorage.setItem(kfFeedSeenK(ctx.key), String(Date.now())); }, [db.v]);
 const posts = (db.posts || []).filter(p => f === "all" || p.kind === f).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.at - a.at);
 return <div className="kf-pad kf-feed">
  <div className="kf-stack"><span className="kf-eyebrow">KartFreedom · team only</span><h1 className="kf-h1">Team <em>feed</em></h1></div>
  <button className="kf-card kf-feed-new" onClick={() => ctx.push({ t: "post" })}><KAvatar u={ctx.user} s={40}></KAvatar><span>Share a moment, {ctx.user.first || ctx.user.name}…</span><span className="kf-feed-plus"><FIcon n="plus" s={20}></FIcon></span></button>
  <div className="kf-chips kf-feed-f">{[["all", "All"], ...Object.entries(KF_PK).filter(([k]) => k !== "general")].map(([k, l]) => <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}>{l === "Announcement" ? "Announcements" : l === "Team moment" ? "Team moments" : l}</button>)}</div>
  {posts.length ? posts.map(p => <FeedPost key={p.id} ctx={ctx} p={p}></FeedPost>) : <div className="kf-card kf-empty"><p className="kf-body sm">Nothing here yet. Be the first to post.</p></div>}
 </div>;
}

function PostEditView({ ctx, id }) {
 const db = useDB(), old = id && (db.posts || []).find(p => p.id === id), adm = kfCan(ctx.user, "admin");
 const [kind, setKind] = useStateK(old ? old.kind : "moment"), [cap, setCap] = useStateK(old ? old.cap || "" : ""), [ig, setIg] = useStateK(old ? old.ig || "" : ""), [media, setMedia] = useStateK(old ? old.media || [] : []), [busy, setBusy] = useStateK(false);
 const kinds = Object.entries(KF_PK).filter(([k]) => k !== "general" && (k !== "announce" || adm || kind === "announce"));
 const add = async () => { const fs = await kfPick("image/*,video/*", true); if (!fs.length) return; setBusy(true); try { const out = []; for (const f of fs.slice(0, 10 - media.length)) out.push({ blob: await KFDB.putBlob(f), kind: f.type.startsWith("video") ? "video" : "image", name: f.name }); setMedia(m => [...m, ...out]); } finally { setBusy(false); } };
 const igBad = ig.trim() && !kfIgOk(ig.trim()), ok = (cap.trim() || media.length) && !igBad && !busy;
 const save = () => { if (!ok) return; KFDB.update(x => { x.posts = x.posts || []; const v = { kind, cap: cap.trim(), ig: ig.trim(), media }; const q = old && x.posts.find(z => z.id === old.id); if (q) Object.assign(q, v, { edited: Date.now() }); else x.posts.push({ id: KFDB.uid(), key: ctx.key, ...v, likes: [], comments: [], pin: false, at: Date.now() }); }); ctx.pop(); };
 return <div className="kf-screen"><KHeader onBack={ctx.pop} label={old ? "Edit post" : "New post"}></KHeader>
  <div className="kf-scroll"><div className="kf-pad narrow">
   <div className="kf-stack"><span className="kf-eyebrow">Team feed</span><h1 className="kf-h1">{old ? <>Edit <em>post</em></> : <>New <em>post</em></>}</h1></div>
   <div className="kf-seg wide">{kinds.map(([k, l]) => <button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{l}</button>)}</div>
   <div className="kf-field"><span className="kf-lbl">Photos & videos · {media.length}/10</span>
    <div className="kf-feed-up">{media.map((m, i) => <div key={i} className="kf-feed-th"><KMedia m={m} className="kf-fm-el"></KMedia><button aria-label="Remove" onClick={() => setMedia(media.filter((_, j) => j !== i))}><KIcon n="x" s={14}></KIcon></button>{i > 0 && <button className="mv" aria-label="Move left" onClick={() => { const n = [...media]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setMedia(n); }}><FIcon n="left" s={14}></FIcon></button>}</div>)}
     {media.length < 10 && <button className="kf-feed-add" disabled={busy} onClick={add}><FIcon n="plus" s={24}></FIcon><span>{busy ? "Uploading…" : "Add"}</span></button>}</div>
   </div>
   <label className="kf-field"><span className="kf-lbl">Caption</span><textarea rows="5" value={cap} onChange={x => setCap(x.target.value)} placeholder={kind === "announce" ? "First line is the headline.\nDetails below." : "What happened?"}></textarea></label>
   <label className="kf-field"><span className="kf-lbl">Instagram post link · optional</span><input value={ig} onChange={x => setIg(x.target.value)} placeholder="https://www.instagram.com/p/…"></input>{igBad && <small className="kf-err">Paste a link that starts with instagram.com</small>}</label>
   <button className="kf-btn solid" disabled={!ok} onClick={save}>{old ? "Save changes" : "Share to feed"}</button>
  </div></div>
 </div>;
}

Object.assign(window, { KF_PK, FIcon, kfFeedNew, FeedTab, FeedPost, PostEditView });
