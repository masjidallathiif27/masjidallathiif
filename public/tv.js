(()=>{
const J=window.JADWAL,$=s=>document.querySelector(s),SEMUA=['keuangan','adzan','bidh','hari','kegiatan','khatib','donasi','rekening','info'];
const gambarQ=(db,f)=>f.includes('/')?f:db.storage.from('qris').getPublicUrl(f).data.publicUrl;
const el=(tag,at={},...anak)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(at))if(v!=null)n.setAttribute(k,v);n.append(...anak.flat().filter(x=>x!=null&&x!==false));return n};
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(Number(n)).toLocaleString('id-ID'),jam=t=>String(t||'').slice(0,5);
const simpan=v=>{try{localStorage.setItem('tv_data',JSON.stringify(v))}catch{}},ambil=()=>{try{return JSON.parse(localStorage.getItem('tv_data'))}catch{return null}};
let D=ambil()||{set:{},hari:[],info:[],uang:null,jad:[],khatib:[],rek:[]},db=null;
try{db=window.supabase.createClient('https://bnxbfnsojlouzxsmckuy.supabase.co','sb_publishable_6SaXoZKFUV2yOPAt-l5erw_TIRt0YHr',{auth:{persistSession:false}})}catch(e){console.warn(e)}

async function muat(){if(!db)return;const q=async p=>{const{data,error}=await p;if(error)throw error;return data};
 const h=J.hariIni(),sumber={set:async()=>(await q(db.from('tv_setelan').select('data')))[0]?.data||{},
  hari:()=>q(db.from('hari_besar').select('*').eq('tampil',true)),info:()=>q(db.from('tv_info').select('*').eq('tampil',true).order('urutan').order('id')),
  uang:async()=>(await q(db.from('tv_keuangan').select('*').eq('tampil',true).order('dari',{ascending:false}).limit(1)))[0]||null,
  jad:()=>q(db.from('jadwal_pekanan').select('*').eq('terbit',true)),khatib:()=>q(db.from('khatib').select('*').gte('tanggal',h).order('tanggal').limit(6)),
  rek:()=>q(db.from('rekening_donasi').select('bank,nomor,atas_nama,peruntukan,kode,qris').eq('terbit',true).order('id'))};
 /* bila satu sumber gagal, data terakhirnya tetap dipakai */
 await Promise.all(Object.entries(sumber).map(async([k,f])=>{try{D[k]=await f()}catch(e){console.warn(k,e)}}));
 simpan(D);$('#jalan').textContent=D.set.teks_jalan||'';$('footer').hidden=!D.set.teks_jalan}

const judul=(t,s)=>el('h1',{},t,s&&el('small',{},s));
const potong=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n));
const BUAT={
 keuangan(){const u=D.uang;if(!u)return[];const k=(l,v,s)=>el('div',{class:'kotak'+(s?' sorot':'')},el('small',{},l),el('b',{},rp(v)));
  return[[judul('Laporan Keuangan Pekanan','Jumat '+J.tgl(u.dari)+' sampai Kamis '+J.tgl(u.sampai)),el('div',{class:'isi'},el('div',{class:'petak'},k('Saldo awal',u.saldo_awal),k('Penerimaan',u.masuk),k('Pengeluaran',u.keluar),k('Saldo akhir',u.saldo_akhir,1)),el('p',{class:'catatan'},u.catatan||'Jazakumullahu khairan atas kepercayaan dan dukungan jamaah.'))]]},
 adzan(){const h=J.hariIni(),j=J.sholat(h,D.set.koreksi),b=J.berikut(D.set.koreksi);
  return[[judul('Jadwal Adzan Hari Ini',J.tgl(h,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · Kota Bandung (WIB)'),el('div',{class:'isi'},el('div',{class:'petak adzan'},J.WAKTU.map(([k,n])=>el('div',{class:'kotak'+(k===b.kunci?' sorot':'')},el('small',{},n),el('b',{},j[k])))),el('p',{class:'catatan'},'Mari bersiap dan ramaikan shalat berjamaah.'))]]},
 bidh(){const a=J.ayyamulBidh(3);return a.length?[[judul('Puasa Ayyamul Bidh','Puasa sunah tiga hari di pertengahan bulan Hijriah'),el('div',{class:'isi'},el('div',{class:'petak bidh'},a.map(x=>el('div',{class:'kotak'},el('div',{class:'angka'},x.sisa>0?x.sisa+' hari':J.labelSisa(x)),el('h3',{},x.nama),el('p',{},J.rentangTgl(x)),el('p',{},x.hijriah)))),el('p',{class:'catatan'},'Mari hidupkan sunah puasa bersama keluarga.'))]]:[]},
 hari(){const a=J.menuju(D.hari).slice(0,5);if(!a.length)return[];
  return[[judul('Menuju Hari Besar Islam','Tanggal perkiraan, menunggu penetapan resmi'),el('div',{class:'petak hari'},a.map((x,i)=>el('div',{class:'kotak'},el('div',{class:'angka'},x.sisa>0?[String(x.sisa),el('em',{},'hari lagi')]:J.labelSisa(x)),el('h3',{},x.nama),el('p',{},J.rentangTgl(x)+(x.hijriah?' · '+x.hijriah:'')),!i&&x.ket&&el('p',{style:'margin-top:1em'},x.ket))))]]},
 kegiatan(){const baris=J.pekanIni(D.jad).flatMap(h=>h.acara.map(a=>({t:h.tanggal,a})));const hal=potong(baris,8);
  return hal.map((p,i)=>[judul('Kegiatan Masjid Pekan Ini','Tujuh hari ke depan'+(hal.length>1?' · halaman '+(i+1)+' dari '+hal.length:'')),el('div',{class:'daftar'},p.map(({t,a})=>el('div',{class:'acara'},el('time',{},jam(a.mulai)),el('div',{},el('b',{},a.nama),el('span',{},[J.tgl(t,{weekday:'long',day:'numeric',month:'short'}),a.pemateri?.split('\n')[0],a.ruang].filter(Boolean).join(' · '))))))])},
 khatib(){const[k,...lain]=D.khatib.filter(x=>x.tanggal>=J.hariIni());if(!k)return[];
  return[[judul("Jadwal Khatib Jum'at"),el('div',{class:'khatib'},el('div',{class:'kotak utama'},el('small',{},J.tgl(k.tanggal,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+window.HIJRI(k.tanggal)),el('div',{class:'n'},k.nama),k.tema&&el('div',{class:'t'},'“'+k.tema+'”'),el('small',{style:'margin-top:1em'},'Adzan '+(jam(k.adzan)||window.DZUHUR(k.tanggal))+' WIB')),el('div',{class:'kotak'},el('small',{},"Jum'at berikutnya"),lain.map(x=>el('div',{class:'baris'},el('span',{},J.tgl(x.tanggal,{day:'numeric',month:'short'})),el('b',{},x.nama)))))]]},
 donasi(){const s=D.set,r=D.rek.find(x=>x.kode==='operasional'),qr=el('div',{class:'qr'});
  if(r?.qris&&db)qr.append(el('img',{src:gambarQ(db,r.qris),alt:'QRIS Operasional Rutin'}),'Pindai QRIS · Operasional Rutin');
  else if(window.qrcode){const c=window.qrcode(0,'M');c.addData('https://masjid-al-lathiif.vercel.app/#donasi');c.make();const w=el('div');w.innerHTML=c.createSvgTag({cellSize:4,margin:0,scalable:true});qr.append(w.firstChild,'Pindai untuk halaman donasi')}
  return[[judul(s.donasi_judul||'Dukung Operasional Rutin Dakwah','Infaq dan sedekah untuk DKM Al Lathiif'),el('div',{class:'donasi'},el('div',{class:'ajak'},el('p',{},s.donasi_teks||''),r?el('div',{class:'rek'},el('span',{},'Transfer '+r.bank),el('b',{},r.nomor),el('span',{},'a.n. '+r.atas_nama)):el('div',{class:'rek'},el('span',{},'Hubungi bendahara DKM untuk rekening donasi.'))),qr)]]},
 rekening(){const a=D.rek.filter(x=>x.kode!=='operasional');return potong(a,4).map(p=>[judul('Salurkan Sesuai Peruntukan','Pastikan nama penerima sudah benar sebelum membayar'),el('div',{class:'isi'},el('div',{class:'semua'},p.map(r=>el('div',{class:'kotak'},el('small',{},r.peruntukan||''),r.qris&&db?el('div',{class:'qr'},el('img',{src:gambarQ(db,r.qris),alt:'QRIS '+r.atas_nama})):null,el('span',{},r.bank),el('strong',{},r.nomor),el('span',{},'a.n. '+r.atas_nama)))))])},
 info(){return D.info.map(x=>[judul(x.judul),el('div',{class:'isi info'},el('p',{},x.isi))])}};

let antre=[],ke=0,pewaktu;
function susun(){const pilih=D.set.slide||SEMUA;antre=SEMUA.filter(k=>pilih.includes(k)).flatMap(k=>{try{return BUAT[k]().map((_,i)=>[k,i])}catch(e){console.warn(k,e);return[]}})}
function tampil(){clearTimeout(pewaktu);if(ke>=antre.length){ke=0;susun()}
 const x=antre[ke];if(x){const isi=BUAT[x[0]]()[x[1]];if(isi){$('#panggung').replaceChildren(el('section',{class:'slide'},isi));$('#titik').replaceChildren(...antre.map((_,i)=>el('i',{class:i===ke?'on':''})))}}
 ke++;pewaktu=setTimeout(tampil,Math.min(Math.max(Number(D.set.durasi)||15,5),120)*1000)}

let terakhir='';
function detik(){const d=J.kini(),h=J.hariIni(),s=J.detikKini(),p=n=>String(n).padStart(2,'0');
 $('#jamkini').replaceChildren(p(d.getUTCHours())+':'+p(d.getUTCMinutes()),el('small',{},p(d.getUTCSeconds())));
 $('#mas').textContent=J.tgl(h,{weekday:'long',day:'numeric',month:'long',year:'numeric'});$('#hij').textContent=window.HIJRI(h);
 const j=J.sholat(h,D.set.koreksi),b=J.berikut(D.set.koreksi),kunci=h+b.kunci+JSON.stringify(j);
 if(kunci!==terakhir){terakhir=kunci;$('#strip').replaceChildren(...J.WAKTU.map(([k,n])=>el('div',{class:'w'+(k===b.kunci?' aktif':'')},el('small',{},n),el('b',{},j[k]))),el('div',{class:'w hitung'},el('small',{},'Menuju adzan '+b.nama),el('b',{id:'mundur'})))}
 $('#mundur').textContent=J.mundur(b.sisa);
 /* layar adzan 4 menit, lalu hitung mundur iqamah */
 const iq=Math.min(Math.max(Number(D.set.iqamah??10),0),30)*60,w=J.WAKTU.find(([k])=>J.ADZAN.includes(k)&&s>=J.detikDari(j[k])&&s<J.detikDari(j[k])+Math.max(iq,240)),o=$('#adzanlayar');
 o.hidden=!w;if(w){const lewat=s-J.detikDari(j[w[0]]),nama=w[0]==='dzuhur'&&d.getUTCDay()===5?"Jum'at":w[1];
  o.replaceChildren(...(lewat<240||nama==="Jum'at"?['Telah masuk waktu',el('b',{},'Adzan '+nama),el('span',{},j[w[0]]+' WIB · mohon hening dan nonaktifkan nada dering')]:['Menuju iqamah '+nama,el('b',{},J.mundur(iq-lewat).slice(3)),el('span',{},'Luruskan dan rapatkan shaf')]))}}

const penuh=$('#penuh');let diam;
const gerak=()=>{document.body.classList.remove('diam');clearTimeout(diam);diam=setTimeout(()=>document.body.classList.add('diam'),4000)};
addEventListener('mousemove',gerak);addEventListener('touchstart',gerak);gerak();
const jagaNyala=()=>navigator.wakeLock?.request('screen').catch(()=>{});
addEventListener('click',e=>{if(!document.fullscreenElement&&e.target!==penuh)penuh.click()});
penuh.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch?.(()=>{});jagaNyala()};
addEventListener('keydown',e=>{if(e.key==='Enter')penuh.click();if(e.key==='ArrowRight')tampil()});
addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&jagaNyala());jagaNyala();

detik();setInterval(detik,1000);susun();tampil();
muat().then(()=>{susun();ke=0;tampil();detik()});setInterval(muat,3e5);
})();
