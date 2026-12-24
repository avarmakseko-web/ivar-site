/* ===========================================================
   إعدادات الموقع — الملف الوحيد اللي يتغيّر من موقع لموقع.
   غرفة التحكم نفسها في مجلد control-room ومش بتتعدل.
   =========================================================== */
window.CONTROL_ROOM_CONFIG = {
  brand: { name: "گ/ايفار", logo: "گ" },
  theme: { bg: "#f4ecdc", ink: "#1c1710", accent: "#a2412a", muted: "#6b6152" },
  adminPath: "room-4f7c1a9d",          // المسار المخفي للوحة التحكم
  supabaseUrl: "https://ocghomuwyssxaxqebtbl.supabase.co",   // مشروع Supabase (Ivar)
  supabaseAnonKey: "sb_publishable_hUVljcOGctBY8ESI_dvzew_ur6_pyIn",
  demo: { enabled: false, email: "admin@local", password: "demo-1234" } // تتقفل لما Supabase يشتغل
};
