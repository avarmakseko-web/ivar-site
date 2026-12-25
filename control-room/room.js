/* غرفة التحكم — لوحة المعلومات */
(function () {
  const S = window.CONTROL_ROOM, CFG = window.CONTROL_ROOM_CONFIG;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso), diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return "دلوقتي";
    if (diff < 3600) return Math.floor(diff / 60) + " دقيقة";
    if (diff < 86400) return Math.floor(diff / 3600) + " ساعة";
    if (diff < 604800) return Math.floor(diff / 86400) + " يوم";
    return d.toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" });
  };
  const label = { visit: "زيارة", edit: "تعديل", login: "دخول", create_page: "صفحة جديدة", delete_page: "حذف صفحة" };

  async function render() {
    const st = await S.stats();
    const settings = await S.settings();
    $("#avatar").textContent = (settings.site_name || CFG.brand.name).slice(0, 1);
    $("#adminname").textContent = settings.admin_name || (S.user() && S.user().email) || "Admin";
    $("#lastlogin").textContent = st.lastLogin ? "آخر دخول: " + fmt(st.lastLogin.created_at) : "أول دخول";

    $("#m-visits").textContent = st.visits;
    $("#m-spark").innerHTML = st.perDay.map((d) => `<i style="height:${4 + Math.min(26, d.visits * 4)}px" title="${d.day}: ${d.visits}"></i>`).join("");
    $("#m-edits").textContent = st.edits;
    $("#m-edits-sub").textContent = st.recent.filter((e) => e.kind === "edit").length ? "آخر تعديل " + fmt(st.recent.find((e) => e.kind === "edit").created_at) : "مفيش تعديلات";
    $("#m-login").textContent = st.lastLogin ? fmt(st.lastLogin.created_at) : "—";
    $("#m-login-sub").textContent = st.lastLogin ? esc(st.lastLogin.actor) : "";
    $("#m-pages").textContent = st.pages.length;
    $("#m-pages-sub").textContent = st.pages.filter((p) => p.published).length + " منشورة · " + st.pages.filter((p) => !p.published).length + " مسودة";

    const brokenIds = new Set(st.broken.map((b) => b.page.id));
    const idleIds = new Set(st.idle.map((p) => p.id));
    const chips = (p) => {
      let out = p.published ? '<span class="chip">منشورة</span>' : '<span class="chip mute">مسودة</span>';
      if (brokenIds.has(p.id)) out += '<span class="chip bad">ناقصة</span>';
      if (idleIds.has(p.id)) out += '<span class="chip warn">مهملة</span>';
      return out;
    };
    const rowHTML = (p) => {
      const href = p.slug ? "/" + p.slug : "/";
      return `<tr><td><b>${esc(p.title)}</b><br><span style="color:#a39a8c;font-size:11px">${esc(p.slug || "/")}</span></td>
        <td>${chips(p)}</td><td>${fmt(p.updated_at)}</td>
        <td style="white-space:nowrap"><a class="linkbtn" href="${href}">فتح</a>
        <button class="linkbtn" data-edit="${p.id}">تعديل</button></td></tr>`;
    };
    $("#rows").innerHTML = st.pages.slice(0, 6).map(rowHTML).join("");
    const blocksPerPage = {};
    st.recent; // no-op
    $("#rows-all").innerHTML = st.pages.map((p) => rowHTML(p).replace("</td>\n        <td style", "</td><td style")).join("");
    $("#health-hint").textContent = st.broken.length ? st.broken.length + " صفحة ناقصة" : "كل الصفحات سليمة";

    $("#feed").innerHTML = st.recent.length ? st.recent.map((e) =>
      `<li><span class="dot"></span><div><b>${label[e.kind] || e.kind}</b> · ${esc(e.actor)}<br>
        <span class="t">${esc(e.path)} · ${fmt(e.created_at)}</span></div></li>`).join("") : '<li>مفيش نشاط لسه</li>';

    $("#s-sitename").value = settings.site_name || "";
    $("#s-adminname").value = settings.admin_name || "";
    const t = settings.theme || CFG.theme || {};
    $("#s-bg").value = t.bg || "#f4ecdc";
    $("#s-ink").value = t.ink || "#1c1710";
    $("#s-accent").value = t.accent || "#a2412a";
    $("#s-path").textContent = CFG.adminPath + ".html";

    document.querySelectorAll("[data-edit]").forEach((b) => {
      b.onclick = () => {
        const p = st.pages.find((x) => x.id === b.dataset.edit);
        location.href = p && p.slug ? "/" + p.slug : "/";
      };
    });
  }

  function bind() {
    $("#view-site").onclick = () => { location.href = "index.html"; };
    $("#new-page").onclick = async () => {
      const title = prompt("اسم الصفحة الجديدة؟");
      if (!title) return;
      await S.addPage(title.trim(), title.trim().replace(/\s+/g, "-"));
      render();
    };
    $("#logout").onclick = async () => { await S.signOut(); location.reload(); };
    $("#save-settings").onclick = async () => {
      await S.saveSettings({
        site_name: $("#s-sitename").value,
        admin_name: $("#s-adminname").value,
        theme: { bg: $("#s-bg").value, ink: $("#s-ink").value, accent: $("#s-accent").value }
      });
      render();
    };
    $("#save-pass").onclick = async () => {
      const v = $("#s-pass").value;
      if (v.length < 10) { alert("١٠ حروف على الأقل"); return; }
      try { await S.changePassword(v); alert("اتغيّر. سجّل دخول تاني."); await S.signOut(); location.reload(); }
      catch (e) { alert(e.message); }
    };
    document.querySelectorAll(".tabs button").forEach((b) => {
      b.onclick = () => {
        document.querySelectorAll(".tabs button").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        ["overview", "pages", "settings"].forEach((t) => $("#tab-" + t).classList.toggle("hidden", t !== b.dataset.tab));
      };
    });
  }

  async function boot() {
    await S.init();
    if (CFG.demo && CFG.demo.enabled && !S.isAdmin() && new URLSearchParams(location.search).has("cr-demo-login")) {
      try { await S.signIn(CFG.demo.email, CFG.demo.password); } catch (e) {}
    }
    if (S.isAdmin()) {
      $("#loginwrap").classList.add("hidden");
      $("#dash").classList.remove("hidden");
      bind();
      await render();
    } else {
      $("#loginform").onsubmit = async (e) => {
        e.preventDefault();
        const err = $("#err"); err.style.display = "none";
        $("#loginbtn").textContent = "بيدخل…";
        try {
          await S.signIn($("#email").value, $("#pass").value);
          location.reload();
        } catch (ex) {
          err.textContent = ex.message; err.style.display = "block";
          $("#loginbtn").textContent = "دخول";
        }
      };
    }
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
