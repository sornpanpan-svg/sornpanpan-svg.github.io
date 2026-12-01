/* functions/index.js : แจ้งเตือนทั้งหมดของสมุดการบ้าน (แทน GitHub Actions + send-notify.js)
   1) chatPush    ข้อความแชทใหม่        -> ส่งทันที
   2) friendPush  คำขอเป็นเพื่อนใหม่     -> ส่งทันที
   3) duePush     การบ้าน + ตารางเรียน   -> เช็คทุก 1 นาที ผ่าน Cloud Scheduler
   ต้องใช้แพ็กเกจ Blaze  |  deploy: firebase deploy --only functions */
const {onDocumentCreated} = require("firebase-functions/v2/firestore");
const {onSchedule} = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");
admin.initializeApp();
const db = admin.firestore(), FV = admin.firestore.FieldValue;

/* !!! ต้องตรงกับที่ตั้งฐานข้อมูล Firestore (Firebase Console > Firestore > Data)
   เช่น "asia-southeast1" (สิงคโปร์), "asia-southeast2" (จาการ์ตา), "us-central1", "nam5"->ใช้ "us-central1" */
const REGION = "us-central1";

/* ไม่รวม invalid-argument เพราะอาจเกิดจากข้อมูลที่ส่ง ไม่ใช่ token เสีย */
const BAD = /registration-token-not-registered|invalid-registration-token|unregistered/i;
const str = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v == null ? "" : v)]));
const toks = d => [...new Set([...(d.tokens || []), d.token].filter(Boolean))];

/* ส่งให้ทุกเครื่องของผู้ใช้ เก็บกวาด token ที่เสีย คืนจำนวนเครื่องที่ส่งสำเร็จ */
async function deliver(ref, d, data, ttl) {
  const all = toks(d), bad = [];
  let ok = 0;
  for (const token of all) {
    try {
      await admin.messaging().send({
        token, data: str(data),
        webpush: {headers: {Urgency: "high", TTL: String(ttl || 7200)}}
      });
      ok++;
    } catch (e) {
      const c = String(e.code || e.message || "");
      console.error("send failed:", c);
      if (BAD.test(c)) bad.push(token);
    }
  }
  if (bad.length) {
    const u = {tokens: FV.arrayRemove(...bad)};
    if (bad.includes(d.token)) u.token = null;
    if (all.every(t => bad.includes(t))) u.on = false;
    await ref.update(u).catch(() => {});
  }
  return ok;
}

/* ---------- 1) ข้อความแชทใหม่ (ทันที) ---------- */
exports.chatPush = onDocumentCreated({document: "messages/{id}", region: REGION}, async ev => {
  const x = ev.data && ev.data.data();
  if (!x || /^(part|read|theme)$/.test(x.type || "")) return;
  const to = (x.uids || []).find(u => u !== x.fromUid);
  if (!to) return;
  const pd = await db.collection("push").doc(to).get(), pv = pd.exists ? pd.data() : null;
  if (!pv || !pv.on || !toks(pv).length) return;
  const ud = await db.collection("users").doc(String(x.from || "")).get();
  const name = String((ud.exists && ud.data().name) || "เพื่อน").slice(0, 30), t = x.type;
  const body = t === "img" ? "📷 ส่งรูปภาพ" : t === "vid" ? "🎬 ส่งวิดีโอ" : t === "aud" ? "🎤 ส่งข้อความเสียง" : String(x.text || "").slice(0, 80);
  await deliver(pd.ref, pv, {title: "💬 " + name, body, tag: "hwchat" + x.from, chat: String(x.from || "")}, 86400);
});

/* ---------- 2) คำขอเป็นเพื่อนใหม่ (ทันที) ---------- */
exports.friendPush = onDocumentCreated({document: "requests/{id}", region: REGION}, async ev => {
  const q = ev.data && ev.data.data();
  if (!q || q.status !== "pending" || !q.toUid) return;
  const pd = await db.collection("push").doc(q.toUid).get(), pv = pd.exists ? pd.data() : null;
  if (pv && pv.on && toks(pv).length) {
    const ok = await deliver(pd.ref, pv, {
      title: "คำขอเป็นเพื่อนใหม่",
      body: (q.name || "มีคนหนึ่ง") + " อยากเป็นเพื่อนกับคุณ เปิดแอปเพื่อกดยอมรับ",
      tag: "hwreq" + ev.params.id
    }, 7200);
    if (!ok) return;
  }
  await ev.data.ref.update({pushed: true}).catch(() => {});
});

/* ---------- 3) การบ้าน + ตารางเรียน (ทุก 1 นาที) ---------- */
async function duePush() {
  const snap = await db.collection("push").where("on", "==", true).get();
  const now = Date.now();
  let sent = 0;
  for (const doc of snap.docs) {
    const d = doc.data();
    if (!toks(d).length) continue;
    const off = (typeof d.tz === "number" ? d.tz : 420) * 60000;
    const nowLocal = now + off;
    const today = new Date(nowLocal).toISOString().slice(0, 10);
    const todayMs = Date.parse(today + "T00:00:00Z");
    const done = {};
    for (const k of Object.keys(d.sent || {})) if (k.split("|")[1] === today) done[k] = 1;
    let changed = Object.keys(d.sent || {}).length !== Object.keys(done).length;
    for (const t of d.tasks || []) {
      const dueMs = Date.parse(t.due + "T00:00:00Z");
      if (isNaN(dueMs)) continue;
      const days = Math.round((dueMs - todayMs) / 864e5);
      const trig = dueMs - (d.lead || 0) * 864e5 + (d.hour || 8) * 36e5;
      const key = t.id + "|" + today;
      if (nowLocal < trig || days < -3 || done[key]) continue;
      const body = (t.s ? t.s + " · " : "") + (days < 0 ? "เลยกำหนดมา " + (-days) + " วันแล้ว" : days === 0 ? "ถึงกำหนดส่งวันนี้ ส่งได้เลย" : "อีก " + days + " วันจะถึงกำหนด");
      const ok = await deliver(doc.ref, d, {title: "ถึงเวลาส่งการบ้าน: " + t.t, body, tag: "hw" + t.id}, 7200);
      if (!ok) break;
      done[key] = 1; changed = true; sent++;
    }
    if (changed) await doc.ref.update({sent: done});
  }
  return sent;
}

async function classPush() {
  const snap = await db.collection("push").where("tt.on", "==", true).get();
  const now = Date.now();
  let sent = 0;
  for (const doc of snap.docs) {
    const d = doc.data(), T = d.tt || {};
    if (!toks(d).length) continue;
    const off = (typeof d.tz === "number" ? d.tz : 420) * 60000, loc = new Date(now + off);
    const today = loc.toISOString().slice(0, 10), dow = loc.getUTCDay(), nowMin = loc.getUTCHours() * 60 + loc.getUTCMinutes();
    const lead = Math.min(180, Math.max(1, +T.lead || 10)), done = {};
    for (const k of Object.keys(d.ttsent || {})) if (k.split("|")[1] === today) done[k] = 1;
    let changed = false;
    for (const c of T.classes || []) {
      if (c.d !== dow) continue;
      const p = String(c.s || "").split(":"), st = (+p[0]) * 60 + (+p[1] || 0), key = c.id + "|" + today;
      if (isNaN(st) || done[key] || nowMin < st - lead || nowMin >= st) continue;
      const ok = await deliver(doc.ref, d, {
        title: "ใกล้ถึงเวลาเรียนแล้ว",
        body: String(c.n || "").slice(0, 40) + " เริ่ม " + c.s + (c.r ? " · ห้อง " + c.r : "") + " (อีก " + (st - nowMin) + " นาที)",
        tag: "tt" + c.id
      }, 1200);
      if (!ok) break;
      done[key] = 1; changed = true; sent++;
    }
    if (changed || Object.keys(d.ttsent || {}).length !== Object.keys(done).length) await doc.ref.update({ttsent: done});
  }
  return sent;
}

exports.duePush = onSchedule({
  schedule: "every 1 minutes", region: REGION, timeZone: "Asia/Bangkok",
  timeoutSeconds: 120, maxInstances: 1, retryCount: 0
}, async () => {
  const a = await duePush(), b = await classPush();
  console.log("sent due:", a, "classes:", b);
});
