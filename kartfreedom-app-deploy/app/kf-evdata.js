// Seed events, registrations, staff availability and staff jobs for the demo store.
window.kfSeedEvents = function (users) {
 const now = Date.now(), h = 36e5, uid = i => "s" + now.toString(36) + i, E = "member:000001";
 const K = (n, d) => Object.keys(users || {}).find(k => users[k].name === n) || d, AL = K("Alex Stanfield", "member:000004"), EM = K("Emmanuel Espinal", "member:000005"), JS = K("Jacob Spencer", "member:000006");
 const dow = s => new Date(s + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
 const JAX = { name: "Jacksonville", city: "Jacksonville, FL" }, ORL = { name: "Orlando", city: "Orlando, FL" }, TRK = { name: "Trackhouse Motorplex", turns: 11 };
 const CL = ["Micro", "LO206 Cadet", "LO206 Senior", "KA100 Junior", "X30 Senior", "X30 Masters"];
 const BRING = ["Helmet, suit, gloves, rib protector", "Wet tyres and spare sprockets", "Fuel can and oil mix", "Water, lunch and a chair"];
 const vids = n => [{ t: "Onboard laps · " + n, url: "https://www.youtube.com/results?search_query=" + encodeURIComponent(n + " kart track onboard") }];
 const raceS = (s, e) => { const f = new Date(s + "T12:00"); f.setDate(f.getDate() - 1); const fr = f.toLocaleDateString("en-CA"); return [{ d: dow(fr), t: "16:00", w: "Team tent up · tech check" }, { d: dow(s), t: "07:30", w: "Gates open" }, { d: dow(s), t: "08:30", w: "Drivers' meeting" }, { d: dow(s), t: "09:00", w: "Practice · qualifying" }, { d: dow(e), t: "09:00", w: "Heats" }, { d: dow(e), t: "13:30", w: "Finals" }]; };
 const pracS = s => [{ d: dow(s), t: "07:30", w: "Gates open" }, { d: dow(s), t: "09:00", w: "First session" }, { d: dow(s), t: "12:30", w: "Lunch · debrief with coach" }, { d: dow(s), t: "16:00", w: "Last session" }];
 const AJ = ["Start from 10 / 81 gearing. It was the best setup here on Nov 08.", "The kart pushed mid T7 last time. Brake a touch earlier and rotate on entry.", "Pick your start lane before the green. The first corner is won on exit."];
 const AO = ["Start from 10 / 82 gearing and +5 mm front ride height, as on Oct 25.", "Walk the track on Friday. Note which kerbs you can use.", "Tyres take two laps to come in. Don't judge the kart on lap one."];
 const race = (id, rd, s, e, T, close, adv) => ({ id, kind: "race", t: "Winter Series · " + rd, champ: "Winter Series", round: rd, start: s, end: e, track: { ...T }, classes: CL, fee: 180, close, need: { coach: 1, mechanic: 2 }, sched: raceS(s, e), advice: adv, bring: BRING, videos: vids(T.name), note: "Arrive Friday afternoon to set up the team tent." });
 const day = (id, s, T, adv, kind, t) => ({ id, kind: kind || "practice", t: t || "Practice day", champ: "", round: "", start: s, end: s, track: { ...T }, classes: [], fee: kind === "academy" ? 0 : 60, close: "", need: { coach: 1, mechanic: 1 }, sched: pracS(s), advice: adv, bring: BRING.slice(0, 3), videos: vids(T.name), note: "" });
 const events = [
  day("e-p0", "2026-11-21", JAX, ["Starts and T7 exit."]),
  race("e-w1", "Rd 1", "2026-12-05", "2026-12-06", JAX, "2026-11-28", AJ),
  day("e-p1", "2026-12-19", TRK, AJ.slice(0, 2)),
  race("e-w2", "Rd 2", "2027-01-09", "2027-01-10", ORL, "2027-01-02", AO),
  day("e-a1", "2027-01-23", JAX, ["First time on track? Seat and pedals get set in the pits before your first run.", "Flags are instructions. Revise Unit 1 the night before."], "academy", "Academy track day"),
  day("e-p2", "2027-01-30", ORL, AO.slice(1)),
  race("e-w3", "Rd 3", "2027-02-13", "2027-02-14", JAX, "2027-02-06", AJ),
  race("e-w4", "Rd 4 · Finale", "2027-03-06", "2027-03-07", ORL, "2027-02-27", AO),
  day("e-t1", "2027-03-27", JAX, ["New tyres for the spring season. Scrub them in over three laps."], "test", "Spring test day")
 ];
 const R = (i, ev, key, cls, status, seen, at) => ({ id: uid("r" + i), ev, key, cls, note: "", status, at, seen, seenD: true });
 const eventRegs = [R(1, "e-w1", "member:270001", "Micro", "confirmed", true, now - 200 * h), R(2, "e-w1", "member:270002", "X30 Masters", "confirmed", true, now - 190 * h), R(3, "e-w1", "member:270006", "Micro", "confirmed", true, now - 170 * h), R(4, "e-w1", "member:270003", "X30 Senior", "confirmed", true, now - 150 * h),
  R(5, "e-w1", "member:270008", "KA100 Junior", "pending", false, now - 2 * h), R(6, "e-w2", "member:270001", "Micro", "pending", true, now - 24 * h), R(7, "e-p1", "member:270001", "Micro", "confirmed", true, now - 60 * h)];
 const avail = { [AL]: ["2026-12-05", "2026-12-06", "2026-12-19", "2027-01-09", "2027-01-10", "2027-01-23"], [EM]: ["2026-12-05", "2026-12-06", "2027-01-09", "2027-01-10", "2027-01-30"], [JS]: ["2026-12-19", "2027-01-10", "2027-01-23", "2027-01-30", "2027-02-13", "2027-02-14"] };
 const J = (i, ev, key, title, days, status, upd, seenA, seenS, at) => ({ id: uid("j" + i), ev, key, title, days, note: "", status, upd, seenA, seenS, by: E, at });
 const jobs = [J(1, "e-w1", AL, "Winter Series · Rd 1", ["2026-12-05", "2026-12-06"], "booked", "staff", true, true, now - 120 * h), J(2, "e-w1", EM, "Winter Series · Rd 1", ["2026-12-05", "2026-12-06"], "booked", "staff", true, true, now - 110 * h),
  J(3, "e-w2", AL, "Winter Series · Rd 2", ["2027-01-09", "2027-01-10"], "asked", "admin", true, false, now - 20 * h), J(4, "e-w2", EM, "Winter Series · Rd 2", ["2027-01-09", "2027-01-10"], "booked", "staff", false, true, now - 3 * h),
  J(5, "e-p1", JS, "Practice day", ["2026-12-19"], "offered", "staff", false, true, now - 5 * h)];
 const photoOrders = [{ id: uid("p1"), ev: "e-w1", key: "member:270002", pkg: "reel", price: 150, note: "", status: "requested", at: now - 4 * h, seen: false, seenD: true }];
 return { events, eventRegs, avail, jobs, photoOrders };
};

window.kfSeedPosts = function (users) {
 const now = Date.now(), h = 36e5, K = (n, f) => Object.keys(users || {}).find(k => users[k].name === n) || f;
 const E = "member:000001", HQ = "member:000002", J = "member:270001", JD = "member:270002", AL = K("Alex Stanfield", "member:000004"), EM = K("Emmanuel Espinal", "member:000005"), DA = "member:000003";
 const C = (k, t, a) => ({ id: "c" + Math.random().toString(36).slice(2, 8), key: k, t, at: now - a * h });
 return [
  { id: "p-ann1", key: E, kind: "announce", cap: "Winter Series Rd 1 · this weekend\nTent goes up Friday 4 pm. Drivers' meeting Saturday 8:30. Register in Events if you haven't.", ig: "", media: [], likes: [J, JD, AL, EM], comments: [C(JD, "Bringing the good chairs this time.", 20)], pin: true, at: now - 26 * h },
  { id: "p-wr", key: HQ, kind: "moment", cap: "KartFreedom Wrapped 2026. Same time next year. Bring snacks.", ig: "https://www.instagram.com/kartfreedom/", media: [{ src: "export/wrapped/01-cover.png", kind: "image" }, { src: "export/wrapped/04-top-artist.png", kind: "image" }, { src: "export/wrapped/09-top-collaborators.png", kind: "image" }, { src: "export/wrapped/11-outro.png", kind: "image" }], likes: [E, J, JD, AL, EM, DA], comments: [C(J, "Top artist: tyres. Accurate.", 30), C(EM, "Never muted. Also accurate.", 29), C(DA, "Bring snacks is a team rule now.", 12)], pin: false, at: now - 48 * h }
 ];
};