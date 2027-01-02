import { createClient } from "npm:@supabase/supabase-js@2";

// Membuat akun masuk untuk pengurus. Hanya Super Admin: token pemanggil diperiksa di sini,
// dan perannya diberikan lewat tambah_pengurus() atas nama pemanggil supaya tercatat di Riwayat.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const jawab = (status: number, isi: unknown) => new Response(JSON.stringify(isi), { status, headers: { ...cors, "Content-Type": "application/json" } });
const PERAN = ["super", "ketua", "sekretariat", "bendahara", "imaroh", "riayah", "tatib", "humas", "akhwat", "majelis", "penasehat", "pengawas", "panitia", "konten", "operasional", "bankinfaq"];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return jawab(405, { galat: "Metode tidak didukung" });
  try {
    const url = Deno.env.get("SUPABASE_URL")!, opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const pemanggil = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { ...opsi, global: { headers: { Authorization: "Bearer " + token } } });
    const { data: siapa, error: tolak } = await pemanggil.auth.getUser(token);
    if (tolak || !siapa?.user) return jawab(401, { galat: "Sesi habis. Masuk lagi" });
    const { data: aku } = await pemanggil.from("admins").select("peran").eq("user_id", siapa.user.id).maybeSingle();
    if (aku?.peran !== "super") return jawab(403, { galat: "Hanya Super Admin yang bisa membuat akun" });

    const isi = await req.json().catch(() => ({}));
    const email = String(isi?.email ?? "").trim().toLowerCase(), nama = String(isi?.nama ?? "").trim(), sandi = String(isi?.sandi ?? ""), peran = String(isi?.peran ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return jawab(400, { galat: "Email tidak benar" });
    if (!nama || nama.length > 100) return jawab(400, { galat: "Isi nama pengurus" });
    if (!PERAN.includes(peran)) return jawab(400, { galat: "Pilih peran" });
    if (sandi.length < 10 || sandi.length > 72) return jawab(400, { galat: "Kata sandi minimal 10 karakter" });

    const server = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, opsi);
    const { data: akun, error } = await server.auth.admin.createUser({ email, password: sandi, email_confirm: true });
    // akun yang sudah ada hanya diberi peran; kata sandinya tidak disentuh
    if (error && error.code !== "email_exists") {
      console.error(error.code, error.message);
      return jawab(400, { galat: error.code === "weak_password" ? "Kata sandi terlalu lemah" : "Akun belum bisa dibuat" });
    }
    const { error: gagal } = await pemanggil.rpc("tambah_pengurus", { p_email: email, p_nama: nama, p_peran: peran });
    if (gagal) {
      if (akun?.user) await server.auth.admin.deleteUser(akun.user.id);
      return jawab(400, { galat: gagal.message });
    }
    return jawab(200, { baru: !!akun?.user, email });
  } catch (e) {
    console.error(e);
    return jawab(500, { galat: "Server sedang bermasalah, coba lagi" });
  }
});
