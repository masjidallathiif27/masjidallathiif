/* Pengaturan layar TV masjid, jadwal adzan, dan hari besar. */
const TV_URL=()=>(location.hostname.includes('-admin')?'https://masjid-al-lathiif.vercel.app/':location.href.replace(/[^/]*$/,''))+'tv.html';
const SLIDE_TV=[['keuangan','Laporan keuangan pekanan'],['adzan','Jadwal adzan'],['bidh','Ayyamul Bidh'],['hari','Hitung mundur hari besar'],['kegiatan','Kegiatan pekan ini'],['khatib',"Khatib Jum'at"],['donasi','Ajakan donasi'],['rekening','Rekening dan QRIS lainnya'],['info','Pengumuman tambahan']];
const bisaTv=()=>boleh('ketua','sekretariat','konten'),bisaUangTv=()=>boleh('ketua','bendahara');
const pindahTab=k=>{tab=k;edit=null;render()};
const simpanTv=(t,lama,v)=>q(lama?db.from(t).update(v).eq('id',lama.id).select():db.from(t).insert(v).select());
const hapusTv=(t,x,apa)=>confirm('Hapus '+apa+'?')&&act(()=>q(db.from(t).delete().eq('id',x.id).select()));
const aksiTv=(t,x,ubah,apa,bisa)=>bisa?[btn('Edit',()=>ubah(x)),btn(x.tampil?'Sembunyikan':'Tampilkan',()=>act(()=>q(db.from(t).update({tampil:!x.tampil}).eq('id',x.id).select()))),btn('Hapus',()=>hapusTv(t,x,apa))]:['-'];
const cipTv=x=>el('span',{class:'cip '+(x.tampil?'ok':'')},x.tampil?'Tampil':'Disembunyikan');
const opsi={required:false};
function formHari(x){dialog(x?'Ubah hari besar':'Tambah hari besar',form([field('Nama hari besar','nama',{maxlength:80,value:x?.nama}),field('Tanggal Hijriah','hijriah',{value:x?.hijriah,maxlength:60,...opsi}),field('Tanggal Masehi','tanggal',{type:'date',value:x?.tanggal}),field('Sampai tanggal (bila beberapa hari)','sampai',{type:'date',value:x?.sampai,...opsi}),field('Keterangan singkat','ket',{area:true,value:x?.ket,maxlength:300,...opsi}),field('Libur nasional','libur',{options:[['false','Tidak'],['true','Ya']],value:String(!!x?.libur)})],'Simpan',v=>{v.sampai=v.sampai||null;v.libur=v.libur==='true';return simpanTv('hari_besar',x,v)}))}
function formInfo(x){dialog(x?'Ubah pengumuman layar':'Tambah pengumuman layar',form([field('Judul','judul',{maxlength:80,value:x?.judul}),field('Isi (singkat agar mudah dibaca)','isi',{area:true,rows:5,maxlength:500,value:x?.isi}),field('Urutan','urutan',{type:'number',value:x?.urutan||0})],'Simpan',v=>{v.urutan=Number(v.urutan);return simpanTv('tv_info',x,v)}))}
function formUang(x,awal){const v0=x||awal||{},j=geser(jumatDekat(),-7);
 dialog(x?'Ubah ringkasan keuangan':'Ringkasan keuangan pekanan',form([field("Dari (Jum'at)",'dari',{type:'date',value:v0.dari||j}),field('Sampai (Kamis)','sampai',{type:'date',value:v0.sampai||geser(j,6)}),field('Saldo awal (Rp)','saldo_awal',{type:'number',value:v0.saldo_awal??0}),field('Penerimaan (Rp)','masuk',{type:'number',min:0,value:v0.masuk??0}),field('Pengeluaran (Rp)','keluar',{type:'number',min:0,value:v0.keluar??0}),field('Saldo akhir (Rp)','saldo_akhir',{type:'number',value:v0.saldo_akhir??0}),field('Catatan untuk jamaah','catatan',{value:v0.catatan,maxlength:300,...opsi})],'Simpan dan tampilkan',v=>{for(const k of['saldo_awal','masuk','keluar','saldo_akhir'])v[k]=Math.round(Number(v[k]||0));v.catatan=v.catatan||null;return simpanTv('tv_keuangan',x,v)}))}
async function ambilUang(){const j=geser(jumatDekat(),-7),dari=prompt("Tanggal Jum'at awal pekan (tahun-bulan-tanggal):",j);if(!dari)return;
 try{if(new Date(dari+'T00:00Z').getUTCDay()!==5)throw new Error('tanggal itu bukan hari Jumat');
  const u=await uangJumat(dari,geser(dari,6));if(!u)throw new Error('data pekan itu belum tersedia');
  const jm=r=>Math.round(r.reduce((a,x)=>a+Number(x.total),0)),s=f=>Math.round(u.saldo.reduce((a,p)=>a+Number(p[f]),0));
  if(!u.saldo.length)say('Saldo awal dan akhir tidak tersedia untuk pekan ini, isi manual');
  formUang(null,{dari,sampai:geser(dari,6),saldo_awal:s('awal'),masuk:jm(u.masuk),keluar:jm(u.keluar),saldo_akhir:s('akhir')})}
 catch(e){say('Gagal: '+e.message)}}
async function lihatTv(){
 const[[st],hari,info,uang]=await Promise.all([q(db.from('tv_setelan').select('*')),semua('hari_besar','tanggal',true),semua('tv_info','urutan',true),semua('tv_keuangan','dari')]),s=st?.data||{},bisa=bisaTv();
 const pilih=el('fieldset',{class:'pics'},el('legend',{},'Bagian yang ditayangkan'),SLIDE_TV.map(([k,n])=>el('label',{},el('input',{type:'checkbox',name:'slide',value:k,checked:(s.slide||SLIDE_TV.map(x=>x[0])).includes(k)}),n)));
 const angka=(l,n,v,a)=>field(l,n,{type:'number',value:v,...a});
 const atur=bisa&&el('form',{class:'isian',onsubmit:e=>{e.preventDefault();const f=new FormData(e.target),d={...s,slide:f.getAll('slide'),koreksi:{}};for(const k of['teks_jalan','donasi_judul','donasi_teks'])d[k]=f.get(k).trim();d.durasi=Number(f.get('durasi'));d.iqamah=Number(f.get('iqamah'));for(const[k]of window.JADWAL.WAKTU){const n=Number(f.get('k_'+k));if(n)d.koreksi[k]=n}act(()=>q(db.from('tv_setelan').update({data:d}).eq('id',1).select()))}},
  pilih,angka('Lama tiap tayangan (detik)','durasi',s.durasi||15,{min:5,max:120}),angka('Jeda adzan ke iqamah (menit)','iqamah',s.iqamah??10,{min:0,max:30}),
  field('Teks berjalan di bawah layar','teks_jalan',{area:true,value:s.teks_jalan,maxlength:400,...opsi}),field('Judul ajakan donasi','donasi_judul',{value:s.donasi_judul,maxlength:80}),field('Kalimat ajakan donasi','donasi_teks',{area:true,value:s.donasi_teks,maxlength:300}),
  el('p',{class:'penuh mute'},'Koreksi jadwal adzan (menit, boleh minus). Isi bila berbeda dengan jadwal resmi. Berlaku di web publik dan TV.'),window.JADWAL.WAKTU.map(([k,n])=>angka(n,'k_'+k,s.koreksi?.[k]||0,{min:-15,max:15})),el('button',{class:'p'},'Simpan setelan'));
 const j=window.JADWAL.sholat(hariIni(),s.koreksi);
 return[el('div',{class:'lepas'},
  el('div',{class:'blok tvbuka'},el('a',{class:'tvbesar',href:TV_URL(),target:'_blank',rel:'noopener'},'📺 Tampilkan di TV Masjid'),el('p',{class:'mute'},'Buka di komputer atau TV yang tersambung internet, lalu klik "Layar penuh". Operator tanpa akun admin cukup menekan tombol "📺 Tampilkan di TV Masjid" di web publik. Layar memperbarui datanya sendiri tiap 5 menit.'),el('div',{},el('code',{},TV_URL()),' ',btn('Salin alamat',()=>salin(TV_URL())))),
  el('div',{class:'blok'},el('b',{},'Data lain yang tampil di TV diatur di menunya masing-masing'),el('div',{class:'pdfbaris'},[['konten',"Khatib Jum'at"],['jadwal','Kegiatan pekanan'],['uang','Rekening donasi & QRIS']].map(([k,n])=>TABS.find(t=>t[0]===k)?.[2]()&&btn(n,()=>pindahTab(k)))),el('p',{class:'mute'},'Rekening dan QRIS tampil di TV setelah disahkan ketua DKM.')),
  el('h3',{},'Ringkasan keuangan pekanan'),el('p',{class:'mute'},'TV menampilkan pekan terbaru yang berstatus Tampil. Angka ini terlihat oleh umum, periksa dulu bersama bendahara.'),bisaUangTv()&&el('div',{class:'pdfbaris'},btn('Ambil dari pembukuan',ambilUang),btn('+ Isi manual',()=>formUang())),
  table(['Pekan','Saldo awal','Penerimaan','Pengeluaran','Saldo akhir','Status','Aksi'],uang.map(x=>[tglP(x.dari)+' - '+tglP(x.sampai),uangRp(x.saldo_awal),uangRp(x.masuk),uangRp(x.keluar),uangRp(x.saldo_akhir),cipTv(x),aksiTv('tv_keuangan',x,formUang,'ringkasan ini',bisaUangTv())])),
  el('h3',{},'Hari besar Islam (hitung mundur)'),bisa&&el('div',{class:'pdfbaris'},btn('+ Hari besar',()=>formHari())),
  table(['Hari besar','Hijriah','Tanggal','Hitung mundur','Status','Aksi'],hari.map(x=>{const m=window.JADWAL.menuju([x])[0];return[x.nama+(x.libur?' (libur)':''),x.hijriah||'-',window.JADWAL.rentangTgl(x),m?window.JADWAL.labelSisa(m):'Sudah lewat',cipTv(x),aksiTv('hari_besar',x,formHari,x.nama,bisa)]})),
  el('h3',{},'Pengumuman tambahan di layar'),bisa&&el('div',{class:'pdfbaris'},btn('+ Pengumuman layar',()=>formInfo())),
  table(['Judul','Isi','Status','Aksi'],info.map(x=>[x.judul,x.isi,cipTv(x),aksiTv('tv_info',x,formInfo,x.judul,bisa)])),
  el('h3',{},'Jadwal adzan dan setelan layar'),el('p',{class:'mute'},'Hari ini: '+window.JADWAL.WAKTU.map(([k,n])=>n+' '+j[k]).join(' · ')),atur)]}
