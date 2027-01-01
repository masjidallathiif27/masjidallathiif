/* Beranda: jadwal adzan dengan hitung mundur, dan hitung mundur hari besar Islam. */
(()=>{
const J=window.JADWAL,wadah=document.getElementById('waktu');if(!J||!wadah)return;
const el=(tag,at={},...anak)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(at))if(v!=null)n.setAttribute(k,v);n.append(...anak.flat().filter(x=>x!=null&&x!==false));return n};
let koreksi={},hari=[],kunci='';
const kepala=el('p',{class:'wk-tgl'}),mundur=el('b'),menuju=el('span'),kotak=el('div',{class:'wk-grid'}),besar=el('div',{class:'wk-besar'}),judulBesar=el('h2',{},'Menuju Hari Besar Islam'),catatan=el('p',{class:'small mute'},'Tanggal perkiraan, menunggu penetapan resmi pemerintah.'),semua=el('button',{type:'button',class:'btn ghost'},'Lihat semua');
let lengkap=false;
wadah.append(el('div',{class:'wrap'},el('h2',{},'Jadwal Adzan Hari Ini'),kepala,el('div',{class:'wk-mundur',role:'timer'},menuju,mundur),kotak,judulBesar,besar,catatan,semua));
semua.onclick=()=>{lengkap=!lengkap;gambarHari()};
function gambarHari(){const a=J.menuju(hari),tampil=lengkap?a:a.slice(0,4);judulBesar.hidden=catatan.hidden=!a.length;semua.hidden=a.length<=4;semua.textContent=lengkap?'Ringkas':'Lihat semua ('+a.length+')';
 besar.replaceChildren(...tampil.map(x=>el('article',{},el('b',{},x.sisa>0?String(x.sisa):J.labelSisa(x),x.sisa>0&&el('em',{},'hari lagi')),el('h3',{},x.nama),el('p',{},J.rentangTgl(x)),x.hijriah&&el('p',{},x.hijriah),x.ket&&el('p',{class:'wk-ket'},x.ket))))}
function detik(){const h=J.hariIni(),j=J.sholat(h,koreksi),b=J.berikut(koreksi),k=h+b.kunci+JSON.stringify(j);
 if(k!==kunci){kunci=k;kepala.textContent=J.tgl(h,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+window.HIJRI(h)+' · Kota Bandung (WIB)';
  kotak.replaceChildren(...J.WAKTU.map(([w,n])=>el('div',{class:w===b.kunci?'aktif':''},el('small',{},n),el('strong',{},j[w]))));menuju.textContent='Menuju adzan '+b.nama;gambarHari()}
 mundur.textContent=J.mundur(b.sisa)}
detik();setInterval(detik,1000);
(async()=>{if(!window.supabase)return;const db=window.supabase.createClient('https://bnxbfnsojlouzxsmckuy.supabase.co','sb_publishable_6SaXoZKFUV2yOPAt-l5erw_TIRt0YHr',{auth:{persistSession:false,storageKey:'publik-waktu'}});
 const[s,h]=await Promise.all([db.from('tv_setelan').select('data'),db.from('hari_besar').select('*').eq('tampil',true)]);
 if(s.data?.[0])koreksi=s.data[0].data.koreksi||{};if(h.data)hari=h.data;kunci='';detik()})().catch(e=>console.warn(e));
})();
