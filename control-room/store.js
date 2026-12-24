/* غرفة التحكم — طبقة البيانات (Supabase أو ديمو محلي) */
(function () {
  const CFG = window.CONTROL_ROOM_CONFIG;
  const LIVE = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const DB_KEY = "cr-demo-db", SESSION_KEY = "cr-session";
  let session = null;
  const nowISO = () => new Date().toISOString();
  const uid = (p) => p + "-" + Math.random().toString(36).slice(2, 10);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function demoEvents() {
    const out = [], paths = ["/", "/work", "/writing", "/about", "/contact"];
    for (let d = 6; d >= 0; d--) {
      const n = [3, 7, 5, 11, 9, 14, 6][6 - d];
      for (let i = 0; i < n; i++) out.push({ kind: "visit", path: paths[(d + i) % paths.length], actor: "visitor",
        created_at: new Date(Date.now() - d * 864e5 - i * 37 * 6e4).toISOString() });
    }
    [2, 3, 5].forEach((h) => out.push({ kind: "edit", path: "/", actor: "admin@local", detail: { key: "hero.title" },
      created_at: new Date(Date.now() - h * 36e5).toISOString() }));
    out.push({ kind: "login", path: "/room-4f7c1a9d", actor: "admin@local", created_at: new Date(Date.now() - 26 * 36e5).toISOString() });
    out.push({ kind: "create_page", path: "/room-4f7c1a9d", actor: "admin@local", detail: { title: "writing" },
      created_at: new Date(Date.now() - 4 * 864e5).toISOString() });
    return out.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  function demoDB() {
    if (!localStorage.getItem(DB_KEY)) {
      const seed = clone(window.CONTROL_ROOM_SEED);
      if (!seed.events || !seed.events.length) seed.events = demoEvents();
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
    }
    return JSON.parse(localStorage.getItem(DB_KEY));
  }
  const demoSave = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

  async function rest(path, opts = {}) {
    const headers = Object.assign({
      apikey: CFG.supabaseAnonKey,
      Authorization: "Bearer " + ((session && session.access_token) || CFG.supabaseAnonKey),
      "Content-Type": "application/json"
    }, opts.headers || {});
    const res = await fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + path, Object.assign({}, opts, { headers }));
    if (!res.ok) throw new Error("REST " + res.status + " " + (await res.text()).slice(0, 160));
    const txt = await res.text();
    return txt ? JSON.parse(txt) : null;
  }

  const S = {
    live: LIVE,
    async init() {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) { try { session = JSON.parse(raw); } catch (e) { session = null; } }
      return S;
    },
    user() { return session ? session.user : null; },
    isAdmin() { return !!(session && session.user); },

    async signIn(email, password) {
      if (LIVE) {
        const res = await fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/auth/v1/token?grant_type=password", {
          method: "POST", headers: { apikey: CFG.supabaseAnonKey, "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        if (!res.ok) throw new Error("بيانات الدخول غلط");
        const d = await res.json();
        session = { access_token: d.access_token, refresh_token: d.refresh_token, user: d.user };
      } else {
        if (!CFG.demo.enabled || email.trim().toLowerCase() !== CFG.demo.email || password !== CFG.demo.password)
          throw new Error("بيانات الدخول غلط");
        session = { user: { email: email.trim().toLowerCase(), demo: true } };
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      await S.log("login", { email: session.user.email });
      return session.user;
    },
    async signOut() { session = null; localStorage.removeItem(SESSION_KEY); },
    async changePassword(newPassword) {
      if (!LIVE) throw new Error("تغيير الباسورد بيشتغل بعد ربط Supabase");
      const res = await fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/auth/v1/user", {
        method: "PUT",
        headers: { apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword })
      });
      if (!res.ok) throw new Error("مقدرتش أغيّر الباسورد");
      await S.log("edit", { what: "password" });
    },

    async settings() {
      if (LIVE) { const r = await rest("settings?select=*&id=eq.1"); return (r && r[0]) || { site_name: CFG.brand.name, admin_name: "Admin", theme: CFG.theme }; }
      return demoDB().settings;
    },
    async saveSettings(patch) {
      if (LIVE) await rest("settings?id=eq.1", { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(patch) });
      else { const db = demoDB(); Object.assign(db.settings, patch); demoSave(db); }
      await S.log("edit", { what: "settings", fields: Object.keys(patch).join(",") });
    },

    async pages(includeDrafts) {
      let rows = LIVE ? await rest("pages?select=*&order=position.asc") : demoDB().pages.slice().sort((a, b) => a.position - b.position);
      return includeDrafts ? rows : rows.filter((p) => p.published);
    },
    async page(slug) {
      if (LIVE) {
        const p = await rest("pages?select=*&slug=eq." + encodeURIComponent(slug || "") + "&limit=1");
        if (!p || !p[0]) return null;
        return { page: p[0], blocks: await rest("blocks?select=*&page_id=eq." + p[0].id + "&order=position.asc") };
      }
      const db = demoDB();
      const page = db.pages.find((p) => (p.slug || "") === (slug || ""));
      if (!page) return null;
      return { page, blocks: db.blocks.filter((b) => b.page_id === page.id).sort((a, b) => a.position - b.position) };
    },
    async saveBlock(id, value) {
      if (LIVE) {
        await rest("blocks?id=eq." + id, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ value, updated_at: nowISO() }) });
        const b = await rest("blocks?select=page_id,key&id=eq." + id);
        if (b && b[0]) await rest("pages?id=eq." + b[0].page_id, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ updated_at: nowISO() }) });
        await S.log("edit", { block: id, key: b && b[0] ? b[0].key : "" });
      } else {
        const db = demoDB(), b = db.blocks.find((x) => x.id === id);
        if (!b) throw new Error("العنصر مش موجود");
        b.value = value; b.updated_at = nowISO();
        const p = db.pages.find((x) => x.id === b.page_id); if (p) p.updated_at = nowISO();
        demoSave(db);
        await S.log("edit", { block: id, key: b.key });
      }
    },
    async addPage(title, slug) {
      const clean = (slug || "").trim().replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9\-_\u0600-\u06FF]/g, "-");
      if (LIVE) {
        const rows = await rest("pages", { method: "POST", headers: { Prefer: "return=representation" },
          body: JSON.stringify({ title, slug: clean, nav_label: title, position: 99, published: true, updated_at: nowISO() }) });
        const page = rows[0];
        await rest("blocks", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify([
          { page_id: page.id, key: "hero.title", kind: "text", value: title, position: 1, required: true, updated_at: nowISO() },
          { page_id: page.id, key: "about.body", kind: "text", value: "", position: 2, required: true, updated_at: nowISO() }
        ]) });
        await S.log("create_page", { title, slug: clean });
        return page;
      }
      const db = demoDB();
      if (db.pages.some((p) => (p.slug || "") === clean)) throw new Error("الرابط مستخدم قبل كده");
      const page = { id: uid("p"), slug: clean, title, nav_label: title, position: 99, published: true, updated_at: nowISO() };
      db.pages.push(page);
      db.blocks.push(
        { id: uid("b"), page_id: page.id, key: "hero.title", kind: "text", value: title, position: 1, required: true, updated_at: nowISO() },
        { id: uid("b"), page_id: page.id, key: "about.body", kind: "text", value: "", position: 2, required: true, updated_at: nowISO() });
      demoSave(db);
      await S.log("create_page", { title, slug: clean });
      return page;
    },
    async deletePage(id) {
      if (LIVE) {
        await rest("blocks?page_id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
        await rest("pages?id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
        await S.log("delete_page", { page: id });
      } else {
        const db = demoDB(), p = db.pages.find((x) => x.id === id);
        db.pages = db.pages.filter((x) => x.id !== id);
        db.blocks = db.blocks.filter((x) => x.page_id !== id);
        demoSave(db);
        await S.log("delete_page", { title: p ? p.title : id });
      }
    },
    async log(kind, detail) {
      const row = { kind, path: location.pathname + location.search, detail: detail || {}, actor: session && session.user ? session.user.email : "visitor", created_at: nowISO() };
      if (LIVE) { try { await rest("events", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) }); } catch (e) {} }
      else { const db = demoDB(); db.events.unshift(row); db.events = db.events.slice(0, 500); demoSave(db); }
    },
    async stats() {
      const db = LIVE ? null : demoDB();
      const events = LIVE ? await rest("events?select=*&order=created_at.desc&limit=300") : db.events;
      const pages = await S.pages(true);
      const weekAgo = Date.now() - 7 * 864e5;
      const recent = events.filter((e) => new Date(e.created_at).getTime() > weekAgo);
      const visits = recent.filter((e) => e.kind === "visit");
      const edits = recent.filter((e) => ["edit", "create_page", "delete_page"].includes(e.kind));
      const blocks = LIVE ? await rest("blocks?select=page_id,key,value,required") : db.blocks;
      const broken = pages.map((p) => ({
        page: p,
        missing: blocks.filter((b) => b.page_id === p.id && b.required && !String(b.value || "").trim()).map((b) => b.key)
      })).filter((x) => x.missing.length);
      const idleDays = 30;
      const idle = pages.filter((p) => (Date.now() - new Date(p.updated_at).getTime()) / 864e5 > idleDays);
      const perDay = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() - (6 - i) * 864e5).toISOString().slice(0, 10);
        return { day: d, visits: visits.filter((e) => e.created_at.slice(0, 10) === d).length };
      });
      return { visits: visits.length, edits: edits.length, lastLogin: events.find((e) => e.kind === "login"),
        pages, broken, idle, perDay, recent: events.slice(0, 12), idleDays };
    }
  };
  window.CONTROL_ROOM = S;
})();
