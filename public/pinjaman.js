/* Al Lathiif Saling Bantu: pengajuan pinjaman qordul hasan */
{
const db=window.supabase&&window.supabase.createClient('https://bnxbfnsojlouzxsmckuy.supabase.co','sb_publishable_6SaXoZKFUV2yOPAt-l5erw_TIRt0YHr',{auth:{persistSession:false,storageKey:'publik-pinjaman'}});
const $=s=>document.querySelector(s),v=i=>$(i).value.trim();
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
const tgl=t=>new Date(t+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
const rpc=async(f,a)=>{if(!db)throw new Error('Server tidak terjangkau');const{data,error}=await db.rpc(f,a);if(error)throw new Error(error.message);return data};
async function unggah(){const folder=crypto.randomUUID(),hasil={},isian=[...document.querySelectorAll('#fPj input[data-b]')];
 for(const i of isian){const f=i.files[0],nama=i.parentElement.textContent.trim();if(!f)throw new Error(nama+' belum dipilih');
  if(!/\.(pdf|jpe?g|png)$/i.test(f.name)||f.size>5242880)throw new Error(nama+': harus PDF/JPG/PNG maksimal 5 MB')}
 for(const i of isian){const f=i.files[0],path=folder+'/'+i.dataset.b+'.'+f.name.split('.').pop().toLowerCase(),{error}=await db.storage.from('berkas-pinjaman').upload(path,f);
  if(error)throw new Error('Unggah gagal: '+error.message);hasil[i.dataset.b]=path}
 return hasil}
$('#fPj').addEventListener('submit',async e=>{e.preventDefault();const out=$('#pjOut'),b=e.target.querySelector('button.btn');b.disabled=true;out.textContent='Mengirim...';
 try{const berkas=await unggah(),nomor=await rpc('ajukan_pinjaman',{p:{nama:v('#pjNama'),wa:v('#pjWa'),alamat:v('#pjAlamat'),usaha:v('#pjUsaha'),tujuan:v('#pjTujuan'),kelompok:v('#pjKelompok'),jumlah:+v('#pjJumlah'),berkas}});
  e.target.reset();out.textContent='Pengajuan terkirim. Nomor '+nomor+'. Simpan nomor ini. Koordinator Bank Infaq akan menghubungi lewat WhatsApp.'}
 catch(x){out.textContent='Belum terkirim: '+x.message}finally{b.disabled=false}});
$('#fCekPj').addEventListener('submit',async e=>{e.preventDefault();const out=$('#cpOut');try{const[x]=await rpc('cek_pinjaman',{p_ref:v('#cpRef'),p_wa:v('#cpWa')});
 out.textContent=!x?'Tidak ditemukan. Periksa nomor pengajuan dan WhatsApp.':x.status==='pending'?'Menunggu pemeriksaan koordinator.':x.status==='rejected'?'Belum disetujui. Hubungi pengurus.':x.status==='lunas'?'Lunas. Jazakumullahu khairan.':'Disetujui '+rp(x.jumlah)+'. Terbayar '+x.dibayar+' dari 10 cicilan. Jatuh tempo berikutnya '+tgl(x.jatuh_tempo)+'.'}catch(x){out.textContent='Belum bisa memeriksa. Coba lagi.'}});
for(const b of document.querySelectorAll('#p-salingbantu [data-salin]'))b.addEventListener('click',async()=>{const u=new URL(b.dataset.salin,location.origin+'/').href;try{await navigator.clipboard.writeText(u);b.textContent='Tersalin'}catch(x){prompt('Salin link ini',u)}setTimeout(()=>b.textContent='Salin link',2500)});
}
