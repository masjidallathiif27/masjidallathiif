/* Laporan Pengumuman Jum'at: khatib, pengumuman, dan keuangan Jumat sampai Kamis dalam satu PDF berbagi-tautan. */
const jumatDekat=()=>{const h=hariIni();return geser(h,(12-new Date(h+'T00:00Z').getUTCDay())%7)};
const TEKS_J=[['sebelum','Sebelum melanjutkan informasi'],['ajakan','Ucapan terima kasih dan ajakan'],['kegiatan','Kegiatan dakwah'],['doa','Mendoakan saudara muslim'],['himbauan','Himbauan']];
const rakJ=()=>db.storage.from('laporan-jumat'),jalurJ=r=>r.token+'/Laporan-Jumat-'+r.tanggal+'.pdf',tautanJ=r=>rakJ().getPublicUrl(jalurJ(r)).data.publicUrl;
const jumlahkan=(rows,kunci)=>Object.values(rows.reduce((a,x)=>{const k=kunci(x);(a[k]??={nama:k,total:0}).total+=Number(x.total);return a},{}));

async function uangJumat(dari,sampai){
 const pos=await semua('pos_keuangan','id',true),tutup=pos.map(p=>p.tutup_buku).filter(Boolean).sort().pop();
 if(tutup&&dari<=tutup){const a=await(await fetch('analitik-2026.json')).json(),w=a.pekan.filter(x=>x[0]===dari);
  if(!w.length)return null;
  const nama={JM:'Kotak Amal Jumat & Kajian',IS:'Infaq dan Shodaqoh',ZM:'Zakat Maal',MB:'Staf / Marbot',PJ:"Pengajian & Majelis Ta'lim",PL:'PLN dan PDAM',IN:'Inventaris barang',AT:'Pengadaan ATK',NI:'Perlengkapan non inventaris',BG:'Pemeliharaan bangunan',KR:'Konsumsi kajian',TK:'TKA-TPA / PAUD',LL:'Lainnya'};
  const sisi=s=>w.filter(x=>x[1]===s).map(x=>({nama:s==='out'&&x[2]==='IS'?'Penyaluran infaq / shodaqoh':s==='out'&&x[2]==='ZM'?'Penyaluran zakat maal':nama[x[2]]||x[2],total:x[3]})),m=sisi('in'),k=sisi('out'),jm=r=>r.reduce((t,x)=>t+x.total,0),akhir=sampai===tutup?a.tot.akhir:null;
  return{sumber:'Rekap LPJ Pos Rutin DKM.',saldo:akhir==null?[]:[{judul:'Operasional rutin',awal:akhir-jm(m)+jm(k),masuk:jm(m),keluar:jm(k),akhir}],masuk:m,keluar:k}}
 let d=(await q(db.from('laporan_mingguan').select('data').eq('dari',dari).eq('sampai',sampai).order('id',{ascending:false}).limit(1)))[0]?.data;
 if(!d&&boleh('bendahara','ketua','pengawas')&&sampai<=hariIni())d=await q(db.rpc('laporan_mingguan_data',{p_dari:dari,p_sampai:sampai}));
 if(!d)return null;
 const k=x=>x.pos+(x.nama?' - '+x.nama:'');
 return{sumber:'Hanya transaksi yang sudah disetujui ketua pengurus.',saldo:d.pos,masuk:jumlahkan(d.masuk,k),keluar:jumlahkan(d.keluar,k)}}

const muatGambar=async url=>{try{const r=await fetch(url);if(!r.ok)return null;const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>ok(null);f.readAsDataURL(b)})}catch{return null}};
const uangRp=n=>(n<0?'-':'')+rp(Math.abs(n));

function pdfJumat({tanggal,khatib:k,teks,info,uang,dari,sampai,catatan,logo,rek,qris,gambarQris}){
 const D=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),K=14,R=196,L=R-K,H=[33,79,65];let y=14;
 const aman=t=>String(t??'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7e\xa1-\xff\n]/g,'');
 const huruf=(n,b,c=30)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(n);D.setTextColor(...[].concat(c))},ruang=n=>{if(y+n>284){D.addPage();y=16}};
 const para=(t,n=9.5,x=K,w=L,c=30)=>{huruf(n,false,c);for(const b of D.splitTextToSize(aman(t),w)){ruang(5);huruf(n,false,c);D.text(b,x,y);y+=n*.44}};
 const judul=t=>{ruang(18);y+=2;D.setFillColor(232,241,236);D.rect(K,y-3.6,L,6,'F');huruf(10,true,H);D.text(aman(t).toUpperCase(),K+2,y+.6);y+=7};
 const baris=(a,b,tebal)=>{huruf(9.5,tebal);const s=D.splitTextToSize(aman(a),L-45);ruang(s.length*4.2+1);huruf(9.5,tebal);D.text(s,K+2,y);D.text(aman(b),R-2,y,{align:'right'});y+=s.length*4.2+.4};
 /* kepala */
 if(logo){const p=D.getImageProperties(logo),f=Math.min(26/p.width,18/p.height);D.addImage(logo,'PNG',K,y-4+(18-p.height*f)/2,p.width*f,p.height*f)}
 huruf(15,true,H);D.text("LAPORAN JUM'AT",105,y+1,{align:'center'});huruf(10.5,true);D.text('DKM Masjid Al Lathiif',105,y+7,{align:'center'});
 huruf(9.5);D.text(aman(window.HIJRI(tanggal)+'  /  '+tglP(tanggal)+'  /  Adzan '+(k?.adzan?.slice(0,5)||window.DZUHUR(tanggal))+' WIB'),105,y+12.5,{align:'center'});
 y+=17;D.setDrawColor(...H);D.setLineWidth(.6);D.line(K,y,R,y);D.setLineWidth(.2);y+=5;
 /* tabel khatib */
 D.setDrawColor(185);
 for(const[l,v]of[['IMAM DAN KHATIB',k?.nama||'Menyusul'],['PROFIL SINGKAT',k?.profil],['TEMA KHUTBAH',k?.tema]]){huruf(9.5);const s=D.splitTextToSize(aman(v||'-'),L-50),h=s.length*4.3+3;D.rect(K,y,44,h);D.rect(K+44,y,L-44,h);huruf(9,true);D.text(l,K+2,y+4.6);huruf(9.5,l.startsWith('IMAM'));D.text(s,K+47,y+4.6);y+=h}
 y+=4;
 if(teks.sebelum){judul('Sebelum melanjutkan informasi');para(teks.sebelum)}
 judul('Laporan Keuangan Bendahara DKM');huruf(9,false,90);D.text(aman('Periode Jumat '+tglP(dari)+' sampai Kamis '+tglP(sampai)),K+2,y-1);y+=3.5;
 if(!uang)para('Laporan keuangan pekan ini belum tersedia.');
 else{const jm=r=>r.reduce((a,x)=>a+x.total,0),saldo=f=>uang.saldo.reduce((a,p)=>a+Number(p[f]),0);
  const kotak=[...(uang.saldo.length?[['Saldo awal',saldo('awal')]]:[]),['Penerimaan',jm(uang.masuk)],['Pengeluaran',jm(uang.keluar)],...(uang.saldo.length?[['Saldo akhir',saldo('akhir')]]:[])],w=L/kotak.length;
  ruang(16);kotak.forEach(([l,n],i)=>{D.setDrawColor(185);D.rect(K+i*w,y-2,w,12);huruf(8,false,100);D.text(l,K+i*w+w/2,y+2,{align:'center'});huruf(10.5,true,n<0?[180,35,24]:30);D.text(uangRp(n),K+i*w+w/2,y+7.5,{align:'center'})});y+=15;
  for(const[t,r]of[['Rincian penerimaan',uang.masuk],['Rincian pengeluaran',uang.keluar]]){baris(t,'',true);if(!r.length)baris('Tidak ada transaksi tercatat','-');for(const x of r)baris(x.nama,rp(x.total));y+=1}
  if(uang.saldo.length>1){baris('Saldo akhir per pos','',true);for(const p of uang.saldo)baris(p.judul,uangRp(p.akhir))}
  huruf(7.5,false,120);ruang(5);D.text(aman(uang.sumber),K+2,y);y+=3.5}
 if(catatan){huruf(9);const s=D.splitTextToSize(aman('Catatan bendahara: '+catatan),L-6),h=s.length*4+4;ruang(h+2);D.setFillColor(255,246,214);D.rect(K,y-2,L,h,'F');huruf(9);D.text(s,K+3,y+2.6);y+=h+2}
 if(teks.ajakan){judul('Ajakan dukung dakwah');para(teks.ajakan);
  for(const r of rek){ruang(5);y+=.5;para(r.bank+' '+r.nomor+' a.n. '+r.atas_nama+(r.peruntukan?' ('+r.peruntukan+')':''),9.5)}
  if(gambarQris){ruang(40);D.addImage(gambarQris,gambarQris.startsWith('data:image/png')?'PNG':'JPEG',K+2,y,32,32);huruf(9,true);D.text(aman('QRIS a.n. '+qris.atas_nama),K+38,y+16);y+=35}}
 if(info.length){judul('Pengumuman DKM');for(const a of info){ruang(8);huruf(9.5,true);D.text(D.splitTextToSize(aman(a.judul),L)[0],K,y);y+=4.4;para(a.isi);y+=1.5}}
 for(const[f,l]of TEKS_J.slice(2))if(teks[f]){judul(l);para(teks[f])}
 const n=D.getNumberOfPages();if(n>1)for(let i=1;i<=n;i++){D.setPage(i);huruf(8,false,120);D.text('Halaman '+i+' dari '+n,R,291,{align:'right'})}
 return D.output('blob')}

async function susunJumat(tanggal,catatan){
 const dari=geser(tanggal,-7),sampai=geser(tanggal,-1);
 const[khatib,teks,info,uang,rek,qris]=await Promise.all([q(db.from('khatib').select('*').eq('tanggal',tanggal)),q(db.from('laporan_jumat_teks').select('*')),q(db.from('announcements').select('judul,isi,tanggal').eq('terbit',true).gte('tanggal',dari).lte('tanggal',tanggal).order('tanggal')),uangJumat(dari,sampai).catch(()=>null),q(db.from('rekening_donasi').select('*').eq('terbit',true).order('id')),q(db.from('rekening_donasi').select('atas_nama,qris').eq('terbit',true).eq('kode','operasional'))]);
 const kurang=[!khatib[0]&&'nama khatib belum diisi',khatib[0]&&!khatib[0].tema&&'tema khutbah masih kosong',!uang&&'laporan keuangan pekan ini belum tersedia',sampai>=hariIni()&&'pekan keuangan belum selesai (sampai Kamis '+tglP(sampai)+')'].filter(Boolean);
 if(!window.jspdf)await muatPdf();
 const[logo,gambarQris]=await Promise.all([muatGambar('logo.png'),qris[0]?.qris?muatGambar(urlQris({berkas:qris[0].qris})):null]);
 return{kurang,blob:pdfJumat({tanggal,khatib:khatib[0],teks:teks[0]||{},info,uang,dari,sampai,catatan,logo,rek,qris:qris[0],gambarQris})}}

async function pratinjauJumat(tanggal,catatan){
 const w=window.open('','_blank');
 try{const{blob,kurang}=await susunJumat(tanggal,catatan),u=URL.createObjectURL(blob);
  if(w)w.location=u;else el('a',{href:u,download:'Pratinjau-Laporan-Jumat-'+tanggal+'.pdf'}).click();
  say(kurang.length?'Perhatian: '+kurang.join('; '):'Pratinjau dibuka (belum dibagikan)')}
 catch(e){w?.close();say('Gagal: '+e.message)}}

async function terbitJumat(tanggal,catatan){
 const{blob,kurang}=await susunJumat(tanggal,catatan);
 if(kurang.length&&!confirm('Perhatian: '+kurang.join('; ')+'. Tetap buat PDF?'))throw new Error('PDF tidak jadi dibuat');
 let[r]=await q(db.from('laporan_jumat').select('*').eq('tanggal',tanggal));
 if(!r)[r]=await q(db.from('laporan_jumat').insert({tanggal}).select());
 const{error}=await rakJ().upload(jalurJ(r),blob,{contentType:'application/pdf',cacheControl:'60',upsert:true});
 if(error)throw new Error('PDF belum bisa diunggah ('+error.message+')');
 return q(db.from('laporan_jumat').update({pdf_siap:true,catatan:catatan||null,diperbarui:new Date().toISOString()}).eq('tanggal',tanggal).select())}

async function bagianJumat(){
 if(!boleh('ketua','sekretariat','konten','bendahara'))return[];
 const[l,teks]=await Promise.all([semua('laporan_jumat','tanggal'),q(db.from('laporan_jumat_teks').select('*'))]),t=teks[0]||{};muatPdf().catch(()=>{});
 const info=el('p',{class:'mute'}),isiCatatan=v=>l.find(r=>r.tanggal===v)?.catatan||'',tampil=v=>{info.textContent=v?window.HIJRI(v)+' · keuangan '+tglP(geser(v,-7))+' sampai '+tglP(geser(v,-1)):''};
 const f=form([field('Tanggal Jumat','tanggal',{type:'date',value:jumatDekat(),oninput:e=>{tampil(e.target.value);e.target.form.elements.catatan.value=isiCatatan(e.target.value)}}),field('Catatan bendahara pekan ini (opsional)','catatan',{area:true,maxlength:600,required:false,value:isiCatatan(jumatDekat()),placeholder:'Misalnya: penerimaan via BSI belum terlaporkan'})],'Buat / perbarui PDF',v=>{if(new Date(v.tanggal+'T00:00Z').getUTCDay()!==5)throw new Error('Tanggal yang dipilih bukan hari Jumat');return terbitJumat(v.tanggal,v.catatan.trim())});tampil(jumatDekat());
 f.append(btn('Pratinjau',()=>{const v=Object.fromEntries(new FormData(f));if(new Date(v.tanggal+'T00:00Z').getUTCDay()!==5)return say('Tanggal yang dipilih bukan hari Jumat');pratinjauJumat(v.tanggal,v.catatan.trim())}));
 const cabut=r=>confirm('Cabut link laporan ini? Link yang sudah dibagikan tidak bisa dibuka lagi.')&&act(async()=>{await q(rakJ().remove([jalurJ(r)]));return q(db.from('laporan_jumat').update({pdf_siap:false,token:crypto.randomUUID()}).eq('tanggal',r.tanggal).select())});
 return[el('h2',{},"Laporan Pengumuman Jum'at"),el('p',{class:'mute'},"Berisi khatib, pengumuman yang terbit pekan itu, dan laporan keuangan Jumat sampai Kamis. Siapa pun yang punya link bisa membuka PDF. Setelah mengubah data, tekan Buat / perbarui PDF lagi; link-nya tetap sama."),f,info,
  table(['Jumat','Link PDF','Aksi'],l.map(r=>[[tglP(r.tanggal),el('br'),el('span',{class:'mute'},window.HIJRI(r.tanggal))],r.pdf_siap?el('a',{href:tautanJ(r),target:'_blank',rel:'noopener'},'Klik untuk melihat PDF'):'Dicabut',r.pdf_siap?[btn('Salin link',async()=>{try{await navigator.clipboard.writeText(tautanJ(r));say('Link disalin')}catch{prompt('Salin link ini:',tautanJ(r))}}),btn('Kirim WA',()=>window.open('https://wa.me/?text='+encodeURIComponent("Laporan Jum'at "+tglP(r.tanggal)+' / '+window.HIJRI(r.tanggal)+' DKM Masjid Al Lathiif:\n'+tautanJ(r)),'_blank','noopener')),btn('Cabut link',()=>cabut(r))]:'-'])),
  el('h2',{},'Teks tetap laporan'),el('p',{class:'mute'},"Dipakai di setiap PDF. Ubah bila ada perubahan."),
  form(TEKS_J.map(([n,lb])=>field(lb,n,{area:true,rows:4,maxlength:n==='ajakan'?1500:3000,required:false,value:t[n]})),'Simpan teks',v=>q(db.from('laporan_jumat_teks').upsert({id:1,...v}).select()))]}
