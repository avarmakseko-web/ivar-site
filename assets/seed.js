/* المحتوى الافتراضي — يُستخدم في الديمو وقبل ربط قاعدة البيانات */
window.CONTROL_ROOM_SEED = {
  settings: {
    site_name: "گ/ايفار",
    admin_name: "گ/ايفار",
    theme: { bg: "#f4ecdc", ink: "#1c1710", accent: "#a2412a", muted: "#6b6152" }
  },
  pages: [
    { id: "p-home", slug: "", title: "الرئيسية", nav_label: "الرئيسية", position: 1, published: true, updated_at: "2026-12-24T10:00:00Z" },
    { id: "p-work", slug: "work", title: "الأعمال", nav_label: "الأعمال", position: 2, published: true, updated_at: "2026-11-02T10:00:00Z" },
    { id: "p-writing", slug: "writing", title: "الكتابة", nav_label: "الكتابة", position: 3, published: true, updated_at: "2026-12-20T10:00:00Z" },
    { id: "p-about", slug: "about", title: "عني", nav_label: "عني", position: 4, published: true, updated_at: "2026-08-11T10:00:00Z" },
    { id: "p-contact", slug: "contact", title: "تواصل", nav_label: "تواصل", position: 5, published: true, updated_at: "2026-12-01T10:00:00Z" }
  ],
  blocks: [
    { id: "b1", page_id: "p-home", key: "hero.kicker", kind: "text", value: "تصميم · تطوير · كتابة", position: 1, required: false, updated_at: "2026-12-24T10:00:00Z" },
    { id: "b2", page_id: "p-home", key: "hero.title", kind: "text", value: "گ/ايفار", position: 2, required: true, updated_at: "2026-12-24T10:00:00Z" },
    { id: "b3", page_id: "p-home", key: "hero.tagline", kind: "text", value: "أُصمّم مواقع تُشبه أصحابها، وأكتب ما يبقى بعد القراءة.", position: 3, required: true, updated_at: "2026-12-24T10:00:00Z" },
    { id: "b4", page_id: "p-home", key: "hero.cta", kind: "text", value: "شوف أعمالي", position: 4, required: false, updated_at: "2026-12-24T10:00:00Z" },
    { id: "b5", page_id: "p-home", key: "about.body", kind: "text", value: "أكتب وأصمّم، وأرى الاثنين شيئًا واحدًا: الجملة تُبنى مثل الصفحة، والصفحة تُقرأ مثل الجملة.", position: 5, required: true, updated_at: "2026-12-24T10:00:00Z" },
    { id: "b6", page_id: "p-home", key: "contact.email", kind: "text", value: "hello@ivar.studio", position: 6, required: true, updated_at: "2026-12-24T10:00:00Z" },
    { id: "b7", page_id: "p-work", key: "hero.title", kind: "text", value: "الأعمال", position: 1, required: true, updated_at: "2026-11-02T10:00:00Z" },
    { id: "b8", page_id: "p-writing", key: "hero.title", kind: "text", value: "الكتابة", position: 1, required: true, updated_at: "2026-12-20T10:00:00Z" },
    { id: "b9", page_id: "p-about", key: "hero.title", kind: "text", value: "عني", position: 1, required: true, updated_at: "2026-08-11T10:00:00Z" },
    { id: "b10", page_id: "p-about", key: "about.body", kind: "text", value: "", position: 2, required: true, updated_at: "2026-08-11T10:00:00Z" },
    { id: "b11", page_id: "p-contact", key: "hero.title", kind: "text", value: "تواصل", position: 1, required: true, updated_at: "2026-12-01T10:00:00Z" },
    { id: "b12", page_id: "p-contact", key: "contact.email", kind: "text", value: "hello@ivar.studio", position: 2, required: true, updated_at: "2026-12-01T10:00:00Z" }
  ],
  events: []
};
