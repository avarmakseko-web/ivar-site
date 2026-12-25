/* غرفة التحكم — التعديل المباشر جوه الصفحة (يظهر للأدمن بس) */
(function () {
  const S = window.CONTROL_ROOM;
  const CFG = window.CONTROL_ROOM_CONFIG;

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2000);
  }

  function bind(el, block) {
    if (!S.isAdmin()) return;
    el.dataset.block = block.id;
    if (!String(block.value || "").trim()) el.classList.add("empty");
    const pen = document.createElement("button");
    pen.type = "button"; pen.className = "pen"; pen.textContent = "✎"; pen.title = "تعديل";
    pen.setAttribute("aria-label", "تعديل");
    el.appendChild(pen);
    pen.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); open(el, block); });
  }

  function open(el, block) {
    if (el.querySelector(".editbox")) return;
    const box = document.createElement("div");
    box.className = "editbox";
    box.innerHTML = '<textarea></textarea><div class="row"><button class="save" type="button">حفظ</button>' +
      '<button class="cancel" type="button">إلغاء</button>' +
      '<span style="font-size:11px;color:#999;align-self:center">Enter يحفظ · Shift+Enter سطر جديد</span></div>';
    el.appendChild(box);
    const ta = box.querySelector("textarea");
    ta.value = block.value || "";
    ta.focus(); ta.select();
    const close = () => box.remove();
    let busy = false;
    const save = async () => {
      if (busy) return; busy = true;
      const val = ta.value;
      box.querySelector(".save").textContent = "بيحفظ…";
      try {
        await S.saveBlock(block.id, val);
        block.value = val;
        el.textContent = val;
        el.classList.toggle("empty", !val.trim());
        bind(el, block);
        toast("اتحفظ");
      } catch (err) {
        toast("مقدرتش أحفظ: " + err.message);
        box.querySelector(".save").textContent = "حفظ";
        busy = false;
      }
    };
    box.querySelector(".save").onclick = save;
    box.querySelector(".cancel").onclick = close;
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); save(); }
      if (e.key === "Escape") close();
    });
  }

  function adminBar() {
    const bar = document.createElement("div");
    bar.className = "adminbar";
    bar.innerHTML = '<span class="tag">ADMIN</span><span>' + (S.user() ? S.user().email : "") + '</span><span class="sp"></span>' +
      '<button id="cr-edit" class="on" type="button">وضع التعديل</button>' +
      '<button id="cr-add" type="button">+ صفحة</button>' +
      '<button id="cr-dash" type="button">لوحة التحكم</button>' +
      '<button id="cr-out" type="button">خروج</button>';
    document.body.appendChild(bar);
    document.body.classList.add("editing");
    document.body.classList.add("admin");
    document.getElementById("cr-edit").onclick = (e) => {
      const on = document.body.classList.toggle("editing");
      e.currentTarget.classList.toggle("on", on);
    };
    document.getElementById("cr-add").onclick = addPageModal;
    document.getElementById("cr-dash").onclick = () => { location.href = CFG.adminPath + ".html"; };
    document.getElementById("cr-out").onclick = async () => { await S.signOut(); location.reload(); };
  }

  function addPageModal() {
    const m = document.createElement("div");
    m.className = "modal show";
    m.innerHTML = '<div class="card"><h3>صفحة جديدة</h3><p>بتظهر في القائمة على طول، وبعدها تعدّل كلامها من مكانها.</p>' +
      '<label>اسم الصفحة</label><input id="cr-title" placeholder="مثال: الخدمات">' +
      '<label>الرابط (اختياري)</label><input id="cr-slug" placeholder="services" style="direction:ltr">' +
      '<div class="row"><button class="primary" id="cr-ok" type="button">إضافة</button>' +
      '<button class="ghost" id="cr-no" type="button">إلغاء</button></div></div>';
    document.body.appendChild(m);
    const close = () => m.remove();
    m.querySelector("#cr-no").onclick = close;
    m.querySelector("#cr-ok").onclick = async () => {
      const title = m.querySelector("#cr-title").value.trim();
      const slug = m.querySelector("#cr-slug").value.trim() || title.replace(/\s+/g, "-");
      if (!title) return;
      try {
        await S.addPage(title, slug);
        close(); toast("اتضافت الصفحة");
        setTimeout(() => location.reload(), 600);
      } catch (e) { toast(e.message); }
    };
  }

  window.CRInline = { bind, adminBar, toast };
})();
