/* عرض الموقع — يقرأ المحتوى من غرفة التحكم */
(function () {
  const S = window.CONTROL_ROOM, CFG = window.CONTROL_ROOM_CONFIG, CR = window.CRInline;
  const $ = (s) => document.querySelector(s);

  const TARGETS = {
    "hero.kicker": ".kicker",
    "hero.title": ".hero h1",
    "hero.tagline": ".hero p.tag",
    "hero.cta": ".hero .btn",
    "about.body": ".section p.body",
    "contact.email": ".contact .mail"
  };

  function theme(t) {
    const map = { bg: "--bg", ink: "--ink", accent: "--accent", muted: "--muted" };
    Object.keys(map).forEach((k) => { if (t && t[k]) document.documentElement.style.setProperty(map[k], t[k]); });
  }

  async function boot() {
    await S.init();
    // دخول ديمو للمعاينة فقط (مقفول لما Supabase يشتغل)
    if (CFG.demo && CFG.demo.enabled && !S.isAdmin() && new URLSearchParams(location.search).has("cr-demo-login")) {
      try { await S.signIn(CFG.demo.email, CFG.demo.password); } catch (e) {}
    }
    const slug = document.body.dataset.slug !== undefined ? document.body.dataset.slug : (new URLSearchParams(location.search).get("slug") || "");
    const settings = await S.settings();
    theme(settings.theme);
    const data = await S.page(slug);
    if (!data) { document.querySelector("main").innerHTML = '<div class="wrap" style="padding:80px 0"><h1>الصفحة مش موجودة</h1></div>'; return; }
    const pages = await S.pages(S.isAdmin());
    $("nav.site").innerHTML = pages.filter((p) => p.published).map((p) =>
      `<a href="${p.slug ? "page.html?slug=" + p.slug : "index.html"}" class="${(p.slug || "") === slug ? "on" : ""}">${p.nav_label || p.title}</a>`).join("");
    $("#brand-name").textContent = settings.site_name || CFG.brand.name;
    document.title = (data.page.title || settings.site_name) + " — " + (settings.site_name || CFG.brand.name);

    data.blocks.forEach((b) => {
      const el = TARGETS[b.key] ? $(TARGETS[b.key]) : null;
      if (!el) return;
      el.textContent = b.value || "";
      CR.bind(el, b);
    });

    if (S.isAdmin()) { CR.adminBar(); }
    else { document.querySelectorAll(".pen,.editbox,.adminbar").forEach((n) => n.remove()); await S.log("visit", { page: slug || "home" }); }
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
