/* Inventaris aset dan Ruang Literasi. Foto disimpan di Google Drive lewat Apps Script (drive-foto.txt).
   Penomoran mengikuti pola penggolongan barang Permendagri 108/2016 (golongan.bidang) ditambah nomor urut dan tahun. */
const JENIS_ASET=[['2.05','Alat kantor & rumah tangga (karpet, lemari, meja, AC, kipas)'],['2.06','Alat studio & komunikasi (sound system, mikrofon, TV, kamera)'],['2.10','Komputer & printer'],['2.01','Alat besar (genset, mesin pembangkit)'],['2.02','Alat angkutan (motor, gerobak)'],['2.03','Alat bengkel & alat ukur (perkakas)'],['2.07','Alat kesehatan (P3K, tandu)'],['2.15','Alat keselamatan kerja (APAR)'],['2.19','Peralatan olahraga'],['1.01','Tanah'],['3.01','Bangunan gedung'],['4.03','Instalasi (listrik, air)'],['4.04','Jaringan (internet, kabel)'],['5.02','Barang seni & budaya (kaligrafi, mimbar ukir)']];
const KLAS_BUKU=[['2X0','Islam umum'],['2X1',"Al-Qur'an dan tafsir"],['2X2','Hadis'],['2X3','Akidah dan ilmu kalam'],['2X4','Fikih'],['2X5','Akhlak dan tasawuf'],['2X6','Sosial dan budaya Islam'],['2X7','Filsafat dan perkembangan'],['2X8','Aliran dan sekte'],['2X9','Sejarah Islam dan biografi'],['000','Umum dan komputer'],['100','Filsafat dan psikologi'],['200','Agama lain'],['300','Ilmu sosial dan pendidikan'],['400','Bahasa'],['500','Sains dan matematika'],['600','Terapan, kesehatan, keterampilan'],['700','Seni dan olahraga'],['800','Sastra dan cerita'],['900','Sejarah dan geografi']];
const SUMBER=[['sedekah','Sedekah'],['wakaf','Wakaf'],['pembelian','Pembelian Langsung']];
const KONDISI_ASET=['baik','rusak ringan','rusak berat','diperbaiki'],KONDISI_BUKU=['baik','rusak ringan','rusak berat','hilang'];
const LOKASI_LAIN=['Tempat wudhu ikhwan','Tempat wudhu akhwat','Toilet','Gudang','Kantor DKM','Dapur','Halaman parkir','Ruang Literasi'];
const namaDari=(daftar,k)=>daftar.find(x=>x[0]===k)?.[1]||k;
const tulisAset=()=>boleh('ketua','sekretariat','operasional'),hapusAsetBoleh=()=>boleh('ketua','sekretariat');
const pilihan=a=>[['','Pilih...'],...a];
const kosongkan=v=>{for(const k in v){if(typeof v[k]==='string'){v[k]=v[k].trim();if(v[k]==='')v[k]=null}}return v};
const saring={aset:{cari:'',kode:'',sumber:'',lokasi:'',kondisi:''},buku:{cari:'',klas:'',sumber:'',kondisi:''}};
async function seluruh(t){const out=[];for(let i=0;;i+=1000){const d=await q(db.from(t).select('*').order('id',{ascending:false}).range(i,i+999));out.push(...d);if(d.length<1000)return out}}
const driveUrl=async()=>(await q(db.from('aset_pengaturan').select('drive_url').eq('id',1)))[0]?.drive_url||null;

/* ---------- foto ---------- */
async function kecilFoto(f,maks,mutu){const img=await createImageBitmap(f),s=Math.min(1,maks/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',mutu)}
async function kirimDrive(url,isi){const{data:{session}}=await db.auth.getSession();if(!session)throw new Error('Sesi habis, masuk lagi');
 let r;try{r=await(await fetch(url,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({...isi,token:session.access_token})})).json()}catch{throw new Error('Google Drive tidak menjawab. Periksa alamat dan pengaturan aksesnya')}
 if(!r.ok)throw new Error('Google Drive: '+r.pesan);return r}
const b64Blob=b=>new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'image/jpeg'});
/* simpan satu foto untuk satu atau beberapa baris */
async function simpanFoto(tabel,baris,file){
 if(!file||!file.size)return;
 if(!/^image\//.test(file.type))throw new Error('Foto harus berupa gambar');
 const penuh=(await kecilFoto(file,1600,.85)).split(',')[1],thumb=await kecilFoto(file,180,.7),url=await driveUrl();let foto;
 if(url)foto={foto_drive:(await kirimDrive(url,{aksi:'unggah',nama:baris[0].nomor,data:penuh})).id,foto_berkas:null};
 else{const jalur=tabel+'/'+crypto.randomUUID()+'.jpg',{error}=await db.storage.from('aset-foto').upload(jalur,b64Blob(penuh),{contentType:'image/jpeg'});if(error)throw new Error('Foto belum terunggah: '+error.message);foto={foto_berkas:jalur,foto_drive:null}}
 await q(db.from(tabel).update({...foto,thumb}).in('id',baris.map(x=>x.id)).select('id'))}
async function lihatFoto(x){const wadah=el('div',{},el('img',{src:x.thumb,alt:x.nomor,style:'max-width:100%;border-radius:8px'}),el('p',{class:'mute'},'Memuat foto ukuran penuh...'));dialog('Foto '+x.nomor,wadah);
 try{let src;if(x.foto_berkas){const{data,error}=await db.storage.from('aset-foto').createSignedUrl(x.foto_berkas,600);if(error)throw error;src=data.signedUrl}
  else{const url=await driveUrl();if(!url)throw new Error('Sambungan Drive belum diatur');src='data:image/jpeg;base64,'+(await kirimDrive(url,{aksi:'ambil',id:x.foto_drive})).data}
  wadah.querySelector('img').src=src;wadah.querySelector('p').textContent=''}catch(e){wadah.querySelector('p').textContent='Foto penuh belum bisa dimuat: '+e.message}
 if(x.foto_drive)wadah.append(el('a',{class:'s',href:'https://drive.google.com/file/d/'+encodeURIComponent(x.foto_drive)+'/view',target:'_blank',rel:'noopener'},'Buka di Google Drive'))}
const selFoto=x=>x.thumb?el('img',{src:x.thumb,alt:'Foto '+x.nomor,title:'Lihat foto',onclick:()=>lihatFoto(x),style:'width:64px;height:64px;object-fit:cover;border-radius:8px;cursor:pointer;display:block'}):el('span',{class:'mute'},'belum ada');
const isianFoto=x=>field(x?.thumb?'Ganti foto':'Foto','foto',{type:'file',accept:'image/*',required:false});
const datalist=(id,nilai)=>el('datalist',{id},[...new Set(nilai.filter(Boolean))].sort().map(v=>el('option',{value:v})));

/* ---------- panel Google Drive ---------- */
function panelDrive(url,aset,buku){const tertunda=[['aset',aset],['buku',buku]].flatMap(([t,d])=>d.filter(x=>x.foto_berkas).map(x=>[t,x]));
 const pindah=()=>act(async()=>{const sudah=new Map();let n=0;for(const[t,x]of tertunda){let id=sudah.get(x.foto_berkas);
   if(!id){const{data,error}=await db.storage.from('aset-foto').download(x.foto_berkas);if(error)throw error;const b=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(data)});id=(await kirimDrive(url,{aksi:'unggah',nama:x.nomor,data:b})).id;sudah.set(x.foto_berkas,id);say('Memindahkan foto... '+(++n))}
   await q(db.from(t).update({foto_drive:id,foto_berkas:null}).eq('id',x.id).select('id'))}
  await db.storage.from('aset-foto').remove([...sudah.keys()])});
 const atur=boleh('ketua')&&el('details',{open:!url},el('summary',{},el('b',{},url?'Pengaturan sambungan Google Drive':'Sambungkan ke Google Drive (sekali saja, sekitar 5 menit)')),
  el('ol',{},el('li',{},'Masuk ke akun Google milik masjid, lalu buka ',el('a',{href:'https://script.google.com',target:'_blank',rel:'noopener'},'script.google.com'),' dan pilih Proyek baru.'),el('li',{},'Hapus isi editor, lalu tempel skrip (tombol di bawah). Simpan.'),el('li',{},'Pilih Terapkan, Deployment baru, jenis Aplikasi web. Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja. Setujui izin Drive.'),el('li',{},'Salin alamat yang berakhiran /exec, tempel di kolom bawah, lalu Simpan.')),
  btn('Salin skrip',async()=>salin(await(await fetch('drive-foto.txt')).text(),'Skrip disalin')),
  form([field('Alamat aplikasi web (/exec)','drive_url',{type:'url',value:url,required:false,placeholder:'https://script.google.com/macros/s/.../exec'})],'Periksa dan simpan',async v=>{const u=v.drive_url.trim()||null;
   if(u){if(!/^https:\/\/script\.google\.com\/(a\/[^/]+\/)?macros\/s\/[\w-]+\/exec$/.test(u))throw new Error('Alamat harus dari script.google.com dan berakhiran /exec');await kirimDrive(u,{aksi:'cek'})}
   return q(db.from('aset_pengaturan').update({drive_url:u}).eq('id',1).select())}));
 return el('div',{class:'blok'},el('b',{},url?'Foto disimpan di Google Drive (folder "Foto Aset Masjid Al Lathiif")':'Google Drive belum tersambung'),
  !url&&el('p',{class:'mute'},'Sementara itu foto disimpan tertutup di server web, dan bisa dipindahkan ke Drive setelah tersambung.'),
  url&&tertunda.length>0&&tulisAset()&&btn('Pindahkan '+tertunda.length+' foto ke Google Drive',pindah),atur||(!url&&el('p',{class:'mute'},'Minta ketua pengurus atau Super Admin menyambungkannya.')))}

/* ---------- label ---------- */
async function cetakLabel(rows,teks){if(!rows.length)return say('Tidak ada data untuk dicetak');
 if(!window.jspdf)await muatPdf();
 if(!window.qrcode)await new Promise((ok,no)=>{document.head.append(el('script',{src:'qrcode-generator-1.4.4.js',onload:ok,onerror:no}))});
 const D=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),bersihT=s=>String(s||'').replace(/[^\x20-\xff]/g,'');
 rows.forEach((x,i)=>{const n=i%24;if(i&&!n)D.addPage();const X=8+(n%3)*65,Y=8+Math.floor(n/3)*35.2;D.setDrawColor(150);D.rect(X,Y,63,33);
  const Q=window.qrcode(0,'M');Q.addData(x.nomor);Q.make();const m=Q.getModuleCount(),u=19/m;D.setFillColor(0);for(let r=0;r<m;r++)for(let c=0;c<m;c++)if(Q.isDark(r,c))D.rect(X+2+c*u,Y+3+r*u,u,u,'F');
  const[atas,tengah,bawah]=teks(x);D.setFont('helvetica','bold');D.setFontSize(6.5);D.text('MASJID AL LATHIIF',X+23,Y+6);D.setFontSize(9);D.text(D.splitTextToSize(bersihT(atas),38).slice(0,2),X+23,Y+11);D.setFont('helvetica','normal');D.setFontSize(7.5);D.text(D.splitTextToSize(bersihT(tengah),38).slice(0,2),X+23,Y+19);D.text(D.splitTextToSize(bersihT(bawah),59).slice(0,2),X+2,Y+27)});
 window.open(D.output('bloburl'),'_blank')||D.save('label.pdf')}

/* ---------- aset ---------- */
function formAset(x,semuaAset,ruang){const isi=[field('Nama aset','nama',{maxlength:120,value:x?.nama,placeholder:'Misalnya: Karpet shaf 6 meter'}),
  x?el('p',{class:'penuh'},el('b',{},x.nomor),' · '+namaDari(JENIS_ASET,x.kode)):field('Jenis aset (menentukan nomor)','kode',{options:pilihan(JENIS_ASET)}),
  field('Status aset','sumber',{options:pilihan(SUMBER),value:x?.sumber}),field('Nama pewakaf / penyedekah / toko','pemberi',{maxlength:120,value:x?.pemberi,required:false}),
  field('Tanggal awal ada / dibeli / diwakafkan','tanggal',{type:'date',max:hariIni(),value:x?.tanggal}),field('Tanggalnya','tanggal_perkiraan',{options:[['false','Pasti'],['true','Perkiraan']],value:String(!!x?.tanggal_perkiraan)}),
  field('Harga / nilai (Rp)','harga',{type:'number',min:0,value:x?.harga,required:false}),field('Merek / tipe / ukuran','merek',{maxlength:120,value:x?.merek,required:false}),
  field('Bagian masjid','lokasi',{maxlength:80,value:x?.lokasi,list:'dlLokasi'}),field('Posisi (rak, loker, dinding sebelah mana)','posisi',{maxlength:160,value:x?.posisi,required:false,placeholder:'Rak B, tingkat 2, sisi kanan'}),
  field('Kondisi','kondisi',x?.kondisi==='ditiadakan'?{options:['ditiadakan'],value:'ditiadakan'}:{options:KONDISI_ASET,value:x?.kondisi||'baik'}),
  !x&&field('Jumlah unit (tiap unit mendapat nomor sendiri)','jumlah',{type:'number',min:1,max:100,value:1}),
  isianFoto(x),field('Keterangan','keterangan',{area:true,maxlength:500,value:x?.keterangan,required:false}),
  datalist('dlLokasi',[...ruang,...LOKASI_LAIN,...semuaAset.map(a=>a.lokasi)])];
 dialog(x?'Ubah aset':'Tambah aset',form(isi,'Simpan',async v=>{const foto=v.foto,n=Number(v.jumlah||1);delete v.foto;delete v.jumlah;kosongkan(v);v.tanggal_perkiraan=v.tanggal_perkiraan==='true';v.harga=v.harga==null?null:Math.round(Number(v.harga));
  const rows=x?await q(db.from('aset').update(v).eq('id',x.id).select('id,nomor')):await q(db.from('aset').insert(Array.from({length:n},()=>({...v}))).select('id,nomor'));
  try{await simpanFoto('aset',rows,foto)}catch(e){alert('Data tersimpan, tetapi fotonya gagal: '+e.message)}return rows}))}
function formPerbaikan(a,semuaP,ubah){const riwayat=semuaP.filter(p=>p.aset_id===a.id).sort((x,y)=>y.tanggal.localeCompare(x.tanggal)||y.id-x.id),total=riwayat.reduce((s,p)=>s+Number(p.biaya),0),p=ubah;
 const d=dialog('Perbaikan '+a.nomor,el('div',{},el('p',{},el('b',{},a.nama),' · total biaya perbaikan ',el('b',{},rp(total))),
  table(['Tanggal rusak','Kerusakan dan tindakan','Pelaksana','Biaya','Selesai','Hasil',''],riwayat.map(r=>[tglP(r.tanggal),[r.kerusakan,r.tindakan&&el('div',{class:'mute'},r.tindakan)].filter(Boolean),r.pelaksana||'-',rp(r.biaya),r.selesai?tglP(r.selesai):'-',r.hasil,tulisAset()?btn('Ubah',()=>{d.close();formPerbaikan(a,semuaP,r)}):''])),
  !riwayat.length&&el('p',{class:'mute'},'Belum ada riwayat perbaikan.'),
  tulisAset()&&a.kondisi!=='ditiadakan'&&el('div',{},el('h3',{},p?'Ubah catatan perbaikan':'Catat perbaikan'),form([field('Tanggal rusak / mulai diperbaiki','tanggal',{type:'date',max:hariIni(),value:p?.tanggal||hariIni()}),field('Kerusakan','kerusakan',{maxlength:300,value:p?.kerusakan}),field('Tindakan perbaikan','tindakan',{maxlength:300,value:p?.tindakan,required:false}),field('Pelaksana / bengkel','pelaksana',{maxlength:120,value:p?.pelaksana,required:false}),field('Biaya (Rp)','biaya',{type:'number',min:0,value:p?.biaya??0}),field('Tanggal selesai','selesai',{type:'date',max:hariIni(),value:p?.selesai,required:false}),field('Hasil','hasil',{options:[['proses','Sedang diperbaiki'],['berhasil','Berhasil, bisa dipakai'],['gagal','Tidak bisa diperbaiki']],value:p?.hasil||'proses'})],'Simpan perbaikan',async v=>{kosongkan(v);v.biaya=Math.round(Number(v.biaya||0));
   const r=await q(p?db.from('aset_perbaikan').update(v).eq('id',p.id).select():db.from('aset_perbaikan').insert({...v,aset_id:a.id}).select());
   const terbaru=!riwayat.some(o=>o.id!==p?.id&&o.tanggal>v.tanggal);if(terbaru)await q(db.from('aset').update({kondisi:{proses:'diperbaiki',berhasil:'baik',gagal:'rusak berat'}[v.hasil]}).eq('id',a.id).select('id'));return r}))))}
function formTiada(a){const wakaf=a.sumber==='wakaf';
 dialog('Tiadakan '+a.nomor,el('div',{},el('p',{},el('b',{},a.nama)),wakaf&&el('p',{class:'nota peringatan'},'Aset wakaf: UU 41/2004 Pasal 40 melarang harta wakaf dihibahkan, dijual, atau ditukar. Bicarakan dulu dengan nazhir atau Badan Wakaf Indonesia sebelum mencatat peniadaan.'),
  form([field('Tanggal ditiadakan','tanggal_ditiadakan',{type:'date',min:a.tanggal,max:hariIni(),value:hariIni()}),field('Cara','cara_ditiadakan',{options:wakaf?['Dimusnahkan karena rusak total','Hilang','Lainnya']:['Dimusnahkan karena rusak total','Dijual sebagai barang bekas','Dihibahkan','Hilang','Lainnya']}),field('Alasan','alasan_ditiadakan',{area:true,maxlength:300})],'Tiadakan aset',v=>q(db.from('aset').update({...kosongkan(v),kondisi:'ditiadakan'}).eq('id',a.id).select()))))}
const hapusBaris=(t,x)=>confirm('Hapus '+x.nomor+' dari daftar? Pakai hanya untuk salah input. Nomornya tidak dipakai lagi.')&&act(()=>q(db.from(t).delete().eq('id',x.id).select('id')));
const saringPilih=(label,o,k,opsi,gambar)=>el('label',{},label,el('select',{onchange:e=>{o[k]=e.target.value;gambar()}},[['','Semua'],...opsi].map(([v,t])=>el('option',{value:v,selected:o[k]===v},t))));
const saringCari=(o,gambar)=>el('label',{},'Cari',el('input',{type:'search',value:o.cari,placeholder:'Nama atau nomor',oninput:e=>{o.cari=e.target.value;gambar()}}));
const cocok=(x,o,kunci)=>{const c=o.cari.trim().toLowerCase();return(!c||kunci.some(k=>String(x[k]||'').toLowerCase().includes(c)))&&Object.entries(o).every(([k,v])=>k==='cari'||!v||x[k]===v)};
const kpi=a=>el('div',{class:'kpi'},a.map(([n,v])=>el('div',{},el('b',{},String(v)),n)));
const csvRapi=rows=>rows.map(({thumb,foto_berkas,created_at,id,...r})=>r);

async function lihatAset(){const[d,p,url,rg,buku]=await Promise.all([seluruh('aset'),seluruh('aset_perbaikan'),driveUrl(),q(db.from('ruangan').select('nama').order('id')),seluruh('buku')]),ruang=rg.map(r=>r.nama),o=saring.aset,aktif=d.filter(x=>x.kondisi!=='ditiadakan'),biaya=id=>p.filter(x=>x.aset_id===id).reduce((s,x)=>s+Number(x.biaya),0);
 const wadah=el('div'),tersaring=()=>d.filter(x=>cocok(x,o,['nama','nomor','merek','pemberi','posisi']));
 const gambar=()=>{const r=tersaring();wadah.replaceChildren(el('p',{class:'mute'},r.length+' aset'),table(['Foto','Nomor / nama','Status aset','Tanggal','Disimpan di','Kondisi','Aksi'],r.map(x=>[selFoto(x),
   [el('b',{},x.nomor),el('br'),x.nama+(x.merek?' · '+x.merek:''),el('div',{class:'mute'},namaDari(JENIS_ASET,x.kode))],
   [namaDari(SUMBER,x.sumber),x.pemberi&&el('div',{class:'mute'},x.pemberi),x.harga!=null&&el('div',{class:'mute'},rp(x.harga))].filter(Boolean),
   [tglP(x.tanggal),x.tanggal_perkiraan&&el('div',{class:'mute'},'perkiraan')].filter(Boolean),
   [x.lokasi,x.posisi&&el('div',{class:'mute'},x.posisi)].filter(Boolean),
   [x.kondisi,x.tanggal_ditiadakan&&el('div',{},'Ditiadakan '+tglP(x.tanggal_ditiadakan)),x.alasan_ditiadakan&&el('div',{class:'mute'},x.cara_ditiadakan+': '+x.alasan_ditiadakan),biaya(x.id)>0&&el('div',{class:'mute'},'Perbaikan '+rp(biaya(x.id)))].filter(Boolean),
   [btn('Perbaikan ('+p.filter(h=>h.aset_id===x.id).length+')',()=>formPerbaikan(x,p)),tulisAset()&&btn('Ubah',()=>formAset(x,d,ruang)),
    tulisAset()&&x.kondisi!=='ditiadakan'&&btn('Tiadakan',()=>formTiada(x)),tulisAset()&&x.kondisi==='ditiadakan'&&btn('Batalkan peniadaan',()=>confirm('Kembalikan '+x.nomor+' sebagai aset yang masih ada?')&&act(()=>q(db.from('aset').update({kondisi:'rusak berat',tanggal_ditiadakan:null,alasan_ditiadakan:null,cara_ditiadakan:null}).eq('id',x.id).select()))),
    hapusAsetBoleh()&&btn('Hapus',()=>hapusBaris('aset',x))].filter(Boolean)])))};
 gambar();
 return[el('div',{class:'lepas'},kpi([['Aset masih ada',aktif.length],['Rusak / diperbaiki',aktif.filter(x=>x.kondisi!=='baik').length],['Sudah ditiadakan',d.length-aktif.length],['Total biaya perbaikan',rp(p.reduce((s,x)=>s+Number(x.biaya),0))]]),el('div',{style:'height:12px'}),panelDrive(url,d,buku)),
  el('h2',{},'Daftar aset'),el('div',{class:'pdfbaris'},tulisAset()&&btn('+ Tambah aset',()=>formAset(null,d,ruang)),btn('Cetak label',()=>cetakLabel(tersaring().filter(x=>x.kondisi!=='ditiadakan'),x=>[x.nomor,x.nama,x.lokasi+(x.posisi?' · '+x.posisi:'')])),btn('Unduh CSV',()=>csv('inventaris-aset',csvRapi(tersaring()))),btn('Unduh CSV perbaikan',()=>csv('perbaikan-aset',p.map(h=>({nomor:d.find(a=>a.id===h.aset_id)?.nomor,nama:d.find(a=>a.id===h.aset_id)?.nama,tanggal:h.tanggal,kerusakan:h.kerusakan,tindakan:h.tindakan,pelaksana:h.pelaksana,biaya:h.biaya,selesai:h.selesai,hasil:h.hasil}))))),
  el('div',{class:'isian saring'},saringCari(o,gambar),saringPilih('Jenis',o,'kode',JENIS_ASET,gambar),saringPilih('Status aset',o,'sumber',SUMBER,gambar),saringPilih('Bagian masjid',o,'lokasi',[...new Set(d.map(x=>x.lokasi))].sort().map(v=>[v,v]),gambar),saringPilih('Kondisi',o,'kondisi',[...KONDISI_ASET,'ditiadakan'].map(v=>[v,v]),gambar)),wadah,
  el('h2',{},'Aturan penomoran'),el('p',{},'Bentuk nomor: ',el('b',{},'MAL.golongan.bidang.urut.tahun'),'. Contoh MAL.2.05.0001.2027 adalah alat kantor dan rumah tangga pertama, diperoleh tahun 2027.'),el('p',{class:'mute'},'Golongan dan bidang mengikuti pola penggolongan barang Permendagri 108/2016 (disederhanakan untuk masjid). Nomor dibuat otomatis, tidak berubah walau aset dipindah, dan tidak dipakai ulang.'),table(['Kode','Jenis aset'],[...JENIS_ASET].sort((a,b)=>a[0].localeCompare(b[0])))]}

/* ---------- Ruang Literasi ---------- */
function formBuku(x,semuaB){const isi=[field('Judul buku','judul',{maxlength:200,value:x?.judul}),
  x?el('p',{class:'penuh'},el('b',{},x.nomor),' · nomor panggil '+x.panggil+' · '+namaDari(KLAS_BUKU,x.klas)):field('Klasifikasi (menentukan nomor)','klas',{options:pilihan(KLAS_BUKU.map(([k,n])=>[k,k+' · '+n]))}),
  field('Penulis','penulis',{maxlength:160,value:x?.penulis,placeholder:'Tanda - bila tidak ada'}),field('Penerbit','penerbit',{maxlength:120,value:x?.penerbit,required:false}),field('Tahun terbit','tahun_terbit',{type:'number',min:1000,max:2100,value:x?.tahun_terbit,required:false}),field('ISBN','isbn',{maxlength:20,value:x?.isbn,required:false}),
  field('Status buku','sumber',{options:pilihan(SUMBER),value:x?.sumber}),field('Nama pewakaf / penyedekah / toko','pemberi',{maxlength:120,value:x?.pemberi,required:false}),field('Tanggal diterima / dibeli','tanggal',{type:'date',max:hariIni(),value:x?.tanggal}),field('Harga / nilai (Rp)','harga',{type:'number',min:0,value:x?.harga,required:false}),
  field('Rak / loker / posisi','rak',{maxlength:120,value:x?.rak,list:'dlRak',placeholder:'Ruang Literasi, rak A tingkat 1'}),
  field('Kondisi','kondisi',x?.kondisi==='ditiadakan'?{options:['ditiadakan'],value:'ditiadakan'}:{options:KONDISI_BUKU,value:x?.kondisi||'baik'}),
  !x&&field('Jumlah eksemplar','jumlah',{type:'number',min:1,max:100,value:1}),isianFoto(x),field('Keterangan','keterangan',{area:true,maxlength:500,value:x?.keterangan,required:false}),datalist('dlRak',semuaB.map(b=>b.rak))];
 dialog(x?'Ubah buku':'Tambah buku',form(isi,'Simpan',async v=>{const foto=v.foto,n=Number(v.jumlah||1);delete v.foto;delete v.jumlah;kosongkan(v);v.penulis=v.penulis||'-';for(const k of['harga','tahun_terbit'])v[k]=v[k]==null?null:Math.round(Number(v[k]));
  const rows=x?await q(db.from('buku').update(v).eq('id',x.id).select('id,nomor')):await q(db.from('buku').insert(Array.from({length:n},()=>({...v}))).select('id,nomor'));
  try{await simpanFoto('buku',rows,foto)}catch(e){alert('Data tersimpan, tetapi fotonya gagal: '+e.message)}return rows}))}
async function lihatBuku(){const[d,url,aset]=await Promise.all([seluruh('buku'),driveUrl(),seluruh('aset')]),o=saring.buku,aktif=d.filter(x=>x.kondisi!=='ditiadakan'),wadah=el('div'),tersaring=()=>d.filter(x=>cocok(x,o,['judul','nomor','penulis','panggil','rak','isbn']));
 const gambar=()=>{const r=tersaring();wadah.replaceChildren(el('p',{class:'mute'},r.length+' buku'),table(['Sampul','Nomor / judul','Nomor panggil','Status buku','Rak','Kondisi','Aksi'],r.map(x=>[selFoto(x),[el('b',{},x.nomor),el('br'),x.judul,el('div',{class:'mute'},[x.penulis!=='-'&&x.penulis,x.penerbit,x.tahun_terbit].filter(Boolean).join(' · '))],[x.panggil,el('div',{class:'mute'},namaDari(KLAS_BUKU,x.klas))],
   [namaDari(SUMBER,x.sumber),el('div',{class:'mute'},[x.pemberi,tglP(x.tanggal)].filter(Boolean).join(' · '))],x.rak,[x.kondisi,x.tanggal_ditiadakan&&el('div',{class:'mute'},tglP(x.tanggal_ditiadakan))].filter(Boolean),
   [tulisAset()&&btn('Ubah',()=>formBuku(x,d)),tulisAset()&&x.kondisi!=='ditiadakan'&&btn('Tiadakan',()=>confirm((x.sumber==='wakaf'?'Ini buku wakaf; wakaf tidak boleh dijual atau dihibahkan. ':'')+'Catat '+x.nomor+' ditiadakan hari ini?')&&act(()=>q(db.from('buku').update({kondisi:'ditiadakan',tanggal_ditiadakan:hariIni()}).eq('id',x.id).select('id')))),
    tulisAset()&&x.kondisi==='ditiadakan'&&btn('Batalkan peniadaan',()=>act(()=>q(db.from('buku').update({kondisi:'rusak berat',tanggal_ditiadakan:null}).eq('id',x.id).select('id')))),hapusAsetBoleh()&&btn('Hapus',()=>hapusBaris('buku',x))].filter(Boolean)])))};
 gambar();
 return[el('div',{class:'lepas'},kpi([['Buku tersedia',aktif.filter(x=>x.kondisi!=='hilang').length],['Judul berbeda',new Set(aktif.map(x=>x.judul.toLowerCase()+'|'+x.penulis.toLowerCase())).size],['Wakaf',aktif.filter(x=>x.sumber==='wakaf').length],['Sedekah',aktif.filter(x=>x.sumber==='sedekah').length],['Pembelian',aktif.filter(x=>x.sumber==='pembelian').length]]),el('div',{style:'height:12px'}),panelDrive(url,aset,d)),
  el('h2',{},'Ruang Literasi'),el('div',{class:'pdfbaris'},tulisAset()&&btn('+ Tambah buku',()=>formBuku(null,d)),btn('Cetak label buku',()=>cetakLabel(tersaring().filter(x=>x.kondisi!=='ditiadakan'),x=>[x.panggil,x.judul,x.nomor+' · '+x.rak])),btn('Unduh CSV',()=>csv('ruang-literasi',csvRapi(tersaring())))),
  el('div',{class:'isian saring'},saringCari(o,gambar),saringPilih('Klasifikasi',o,'klas',KLAS_BUKU.map(([k,n])=>[k,k+' · '+n]),gambar),saringPilih('Status buku',o,'sumber',SUMBER,gambar),saringPilih('Kondisi',o,'kondisi',[...KONDISI_BUKU,'ditiadakan'].map(v=>[v,v]),gambar)),wadah,
  el('h2',{},'Aturan penomoran buku'),el('p',{},el('b',{},'Nomor induk RL.klasifikasi.urut'),' (contoh RL.2X4.00001) dan ',el('b',{},'nomor panggil'),' berisi klasifikasi, tiga huruf penulis, dan huruf pertama judul (contoh 2X4 SAY f).'),el('p',{class:'mute'},'Buku Islam memakai notasi 2X0 sampai 2X9 (adaptasi Perpustakaan Nasional atas DDC 297); buku lain memakai kelas Dewey 000 sampai 900.'),table(['Kode','Kelompok'],KLAS_BUKU)]}
