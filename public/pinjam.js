/* Peminjaman tempat: reservasi kolaborasi dan pendaftaran halaqah */
{
const db=window.supabase&&window.supabase.createClient('https://bnxbfnsojlouzxsmckuy.supabase.co','sb_publishable_6SaXoZKFUV2yOPAt-l5erw_TIRt0YHr',{auth:{persistSession:false,storageKey:'publik-pinjam'}});
const $=s=>document.querySelector(s);
const el=(tag,a={},...k)=>{const n=document.createElement(tag);for(const[x,v]of Object.entries(a)){if(x.startsWith('on'))n[x]=v;else if(v!==false&&v!=null)n.setAttribute(x,v===true?'':v)}n.append(...k.flat().filter(v=>v!=null&&v!==false));return n};
const SESI={1:'08.00–11.00',2:'13.00–15.00',3:'15.30–17.30',4:'18.30–21.00'};
const HARI=['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const BOOTH='Parkir Atas & Teras Depan (booth)';
const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const tgl=t=>new Date(t+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const rpc=async(f,a)=>{if(!db)throw new Error('Server tidak terjangkau');const{data,error}=await db.rpc(f,a);if(error)throw new Error(error.message);return data};
let ruang=[],sop={},rek=null;
const v=i=>$(i).value.trim();
const paket=()=>$('#rsPaket').value;
const centang=(nama,val,teks,extra={})=>el('label',{class:'chk'},el('input',{type:'checkbox',name:nama,value:val,...extra}),teks);
const terpilih=n=>[...document.querySelectorAll('#fRsv [name='+n+']:checked')].map(x=>x.value);
const ruangDipilih=()=>{const j=$('#rsJenis').value;if(j==='akad')return{A:['Ruang Utama L1 Ikhwan'],B:['Madrasah'],C:['Ruang Utama L1 Ikhwan','Madrasah']}[paket()];
 if(j==='booth'&&$('#rsTransaksi').value==='ya')return[BOOTH];return terpilih('ruang')};
const BERKAS={surat_permohonan:'Surat permohonan resmi',surat_pengantar:'Surat pengantar peminjaman',profil_organisasi:'Profil komunitas / organisasi',rundown:'Rundown acara',profil_pemateri:'Profil pemateri / coach / ustadz',ktp_pria:'KTP calon mempelai pria',ktp_wanita:'KTP calon mempelai wanita',foto_pria:'Foto tampak muka calon mempelai pria',foto_wanita:'Foto tampak muka calon mempelai wanita',surat_kua:'Surat rekomendasi / keterangan KUA'};
const wajib=()=>{const j=$('#rsJenis').value;return j==='akad'?['surat_permohonan','ktp_pria','ktp_wanita','foto_pria','foto_wanita','surat_kua']:['surat_pengantar','profil_organisasi','rundown',...(j==='kajian'?['profil_pemateri']:[])]};
const diAwal=()=>{const j=$('#rsJenis').value;return j==='akad'||(j==='kajian'&&$('#rsBayar').value==='ya')};
const minimal=()=>{const j=$('#rsJenis').value;return j==='akad'?{A:2e6,B:3e6,C:45e5}[paket()]:j==='kajian'&&$('#rsBayar').value==='ya'?1e6:0};

function atur(){const j=$('#rsJenis').value;
 document.querySelectorAll('#fRsv [data-j]').forEach(x=>{const on=x.dataset.j.split(' ').includes(j);x.hidden=!on;x.querySelectorAll('input,select').forEach(i=>i.disabled=!on)});
 $('#rsRuangBox').hidden=j==='akad'||(j==='booth'&&$('#rsTransaksi').value==='ya');
 $('#rsBerkas').replaceChildren(...wajib().map(k=>el('label',{},BERKAS[k]+' (PDF/JPG/PNG, maks. 5 MB)',el('input',{type:'file','data-b':k,accept:'.pdf,.jpg,.jpeg,.png',required:true}))));
 const m=minimal();$('#rsInfo').textContent=m?'Minimal '+rp(m)+' sesuai SOP.':j==='booth'?'Nominal tidak ditentukan; berikan secara patut dan layak.':'Untuk kegiatan gratis dengan kotak amal, SOP menyarankan Rp 500.000–1.000.000, menyesuaikan kemampuan.';
 $('#rsKomitmen').placeholder=m?String(m):'500000';
 const awal=diAwal(),[tf,tn]=$('#rsMetode').options;
 tf.textContent=awal?'Transfer saat mendaftar':'Transfer';
 tn.textContent=awal?'Tunai (cash) saat mendaftar, di sekretariat':'Tunai (cash) setelah kegiatan selesai';
 $('#rsKapan').textContent=awal?'Sesuai SOP, infaq diserahkan sejak awal pendaftaran. Reservasi disetujui setelah infaq diterima.':'';
 $('#rsSop').textContent=sop[j]?.isi||'SOP belum bisa dimuat. Muat ulang halaman.';cekSesi()}
let urut=0;
async function cekSesi(){const n=++urut,t=v('#rsTgl'),r=ruangDipilih(),kotak=[...document.querySelectorAll('#fRsv [name=sesi]')];
 let isi=[];if(t&&r.length)try{isi=await rpc('sesi_terisi',{p_tanggal:t,p_ruang:r})}catch(e){console.warn(e)}
 if(n!==urut)return;
 kotak.forEach(k=>{const penuh=isi.includes(+k.value);k.disabled=penuh;if(penuh)k.checked=false;k.parentElement.lastChild.textContent=' '+SESI[k.value]+(penuh?' (terisi)':'')})}

async function unggah(){const folder=crypto.randomUUID(),hasil={};
 for(const i of document.querySelectorAll('#rsBerkas input')){const f=i.files[0];if(!f)throw new Error(BERKAS[i.dataset.b]+' belum dipilih');
  const ext=f.name.split('.').pop().toLowerCase();if(!['pdf','jpg','jpeg','png'].includes(ext)||f.size>5242880)throw new Error(BERKAS[i.dataset.b]+': harus PDF/JPG/PNG maksimal 5 MB');
  const path=folder+'/'+i.dataset.b+'.'+ext,{error}=await db.storage.from('surat-reservasi').upload(path,f);if(error)throw new Error('Unggah gagal: '+error.message);hasil[i.dataset.b]=path}
 return hasil}

async function kirim(form,out,fn){const b=form.querySelector('button.btn:not([type=button])');b.disabled=true;out.textContent='Mengirim...';
 try{await fn()}catch(e){out.textContent='Belum terkirim: '+e.message}finally{b.disabled=false}}

$('#fRsv').addEventListener('change',e=>{if(['rsJenis','rsPaket','rsBayar','rsTransaksi'].includes(e.target.id))atur();else if(e.target.id==='rsTgl'||e.target.name==='ruang')cekSesi()});
$('#fRsv').addEventListener('submit',e=>{e.preventDefault();const out=$('#rsOut'),j=$('#rsJenis').value,sesi=terpilih('sesi').map(Number),r=ruangDipilih(),kom=+v('#rsKomitmen').replace(/\D/g,'');
 if(!sesi.length)return out.textContent='Pilih minimal satu jam.';
 if(!r.length)return out.textContent='Pilih minimal satu ruangan.';
 if(kom<minimal())return out.textContent='Komitmen infaq minimal '+rp(minimal())+'.';
 kirim(e.target,out,async()=>{const berkas=await unggah();
  const detail=j==='akad'?{paket:paket(),wo:v('#rsWo')}:j==='kajian'?{berbayar:$('#rsBayar').value==='ya'}:{transaksi:$('#rsTransaksi').value==='ya',usaha:v('#rsUsaha'),produk:v('#rsProduk'),jumlah_booth:v('#rsJmlBooth')};
  const nomor=await rpc('ajukan_reservasi',{p:{jenis:j,organisasi:v('#rsOrg'),pic:v('#rsPic'),wa:v('#rsWa'),judul:v('#rsJudul'),pemateri:j==='kajian'?v('#rsPemateri'):'',peserta:v('#rsPeserta')||null,tanggal:v('#rsTgl'),sesi,ruang:r,detail,komitmen:kom,metode:$('#rsMetode').value,berkas}});
  e.target.reset();atur();out.replaceChildren(el('div',{class:'result'},el('div',{class:'small'},'Nomor reservasi'),el('div',{class:'big'},nomor),el('p',{class:'small'},'Menunggu verifikasi berkas dan persetujuan pengurus. Simpan nomor ini untuk cek status.')))})});

$('#fHlq').addEventListener('submit',e=>{e.preventDefault();const out=$('#hqOut');kirim(e.target,out,async()=>{
 const nomor=await rpc('daftar_halaqah',{p:{kelompok:v('#hqNama'),koordinator:v('#hqKoor'),wa:v('#hqWa'),hari:v('#hqHari'),sesi:v('#hqSesi'),ruang:v('#hqRuang'),jumlah:v('#hqJumlah')||null}});
 e.target.reset();out.textContent='Terdaftar. Nomor '+nomor+'. Menunggu persetujuan. Perbarui setiap satu bulan sejak hari ini.'})});
$('#fPerbarui').addEventListener('submit',e=>{e.preventDefault();const out=$('#pbOut');kirim(e.target,out,async()=>{
 out.textContent=await rpc('perbarui_halaqah',{p_ref:v('#pbRef'),p_wa:v('#pbWa'),p_hari:+v('#pbHari'),p_sesi:+v('#pbSesi'),p_ruang:v('#pbRuang')})})});
$('#fCekRsv').addEventListener('submit',async e=>{e.preventDefault();const out=$('#ckOut');try{const[x]=await rpc('cek_reservasi',{p_ref:v('#ckRef')});
 out.textContent=x?x.judul+': '+({pending:'menunggu verifikasi',verified:'berkas terverifikasi, menunggu persetujuan',approved:'disetujui',rejected:'ditolak, hubungi pengurus'}[x.status])+(v('#ckRef').toUpperCase().startsWith('HLQ')?' · berlaku sampai '+tgl(x.tanggal):' · '+tgl(x.tanggal)):'Nomor tidak ditemukan.'}catch(x){out.textContent='Belum bisa memeriksa. Coba lagi.'}});
$('#rekSalin').addEventListener('click',async e=>{try{await navigator.clipboard.writeText(rek.nomor);e.target.textContent='Tersalin'}catch(x){e.target.textContent='Salin manual nomor di atas'}setTimeout(()=>e.target.textContent='Salin nomor',2500)});

for(const s of['#hqHari','#pbHari'])$(s).replaceChildren(...HARI.map((h,i)=>el('option',{value:i},h)));
for(const s of['#hqSesi','#pbSesi'])$(s).replaceChildren(...Object.entries(SESI).map(([k,t])=>el('option',{value:k},t)));
$('#rsSesi').replaceChildren(...Object.entries(SESI).map(([k,t])=>centang('sesi',k,' '+t)));
const besok=new Date(Date.now()+864e5);$('#rsTgl').min=besok.toLocaleDateString('sv-SE');

async function daftarKegiatan(){const box=$('#rsKegiatan');try{const d=await rpc('kegiatan_reservasi');
 $('#rsKegiatanBox').hidden=!d.length;
 box.replaceChildren(...d.map(x=>el('div',{class:'card'},el('span',{class:'small mute'},tgl(x.tanggal)+' · '+x.sesi.map(s=>SESI[s]).join(', ')),el('h3',{},x.judul),el('p',{class:'small',style:'margin:0'},[x.organisasi,x.pemateri,x.ruang.join(', ')].filter(Boolean).join(' · ')))))}catch(e){console.warn(e)}}

(async()=>{
 try{sop=await(await fetch('sop.json')).json()}catch(e){console.warn(e)}
 atur();daftarKegiatan();
 try{ruang=await rpc('ruang_reservasi');
  $('#rsRuang').replaceChildren(...ruang.filter(r=>r.utama&&r.nama!==BOOTH).map(r=>centang('ruang',r.nama,' '+r.nama)));
  for(const s of['#hqRuang','#pbRuang'])$(s).replaceChildren(...ruang.filter(r=>r.halaqah).map(r=>el('option',{value:r.nama},r.nama)))}catch(e){console.warn(e);$('#rsRuang').textContent='Daftar ruangan belum bisa dimuat.'}
 try{const{data,error}=await db.from('reservasi_pengaturan').select('*').single();if(error)throw error;rek=data;$('#rekBank').textContent=rek.bank+' a.n. '+rek.atas_nama;$('#rekNo').textContent=rek.nomor;$('#rekSalin').hidden=false}catch(e){console.warn(e);$('#rekBank').textContent='Rekening belum bisa dimuat. Jangan transfer dulu.'}
})();
}
