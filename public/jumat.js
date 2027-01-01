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
 return{sumber:'Hanya transaksi yang sudah disetujui ketua DKM.',saldo:d.pos,masuk:jumlahkan(d.masuk,k),keluar:jumlahkan(d.keluar,k)}}

function pdfJumat({tanggal,khatib:k,teks,info,uang,dari,sampai}){
 const D=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),K=16,R=194,L=R-K;let y=17;
 const aman=t=>String(t??'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7e\xa1-\xff\n]/g,'');
 const huruf=(n,b,c=30)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(n);D.setTextColor(c)},ruang=n=>{if(y+n>283){D.addPage();y=17}};
 const para=(t,n=10,x=K,w=L)=>{huruf(n);for(const b of D.splitTextToSize(aman(t),w)){ruang(5);huruf(n);D.text(b,x,y);y+=n*.46}};
 const judul=t=>{ruang(16);y+=3;huruf(11,true);D.setTextColor(33,79,65);D.text(aman(t).toUpperCase(),K,y);y+=2;D.setDrawColor(33,79,65);D.line(K,y,R,y);y+=5};
 const baris=(a,b,tebal)=>{huruf(9.5,tebal);const s=D.splitTextToSize(aman(a),L-45);ruang(s.length*4.4+1);huruf(9.5,tebal);D.text(s,K,y);D.text(aman(b),R,y,{align:'right'});y+=s.length*4.4+.8};
 huruf(15,true);D.text("LAPORAN JUM'AT",105,y,{align:'center'});y+=6;huruf(11,true);D.text('DKM Masjid Al Lathiif',105,y,{align:'center'});y+=5.5;
 huruf(10);D.text(aman([window.HIJRI(tanggal),tglP(tanggal),'Adzan '+(k?.adzan?.slice(0,5)||window.DZUHUR(tanggal))].filter(Boolean).join('  /  ')),105,y,{align:'center'});y+=5;
 judul('Imam dan Khatib');
 for(const[l,v]of[['Imam dan Khatib',k?.nama||'Menyusul'],['Profil singkat',k?.profil],['Tema khutbah',k?.tema]]){huruf(10);const s=D.splitTextToSize(aman(v||'-'),L-46);ruang(s.length*4.6+1);huruf(10,true);D.text(l,K,y);D.text(':',K+40,y);huruf(10);D.text(s,K+45,y);y+=s.length*4.6+1}
 if(teks.sebelum){judul('Sebelum melanjutkan informasi');para(teks.sebelum)}
 judul('Laporan Keuangan Bendahara DKM');huruf(9,false,90);D.text(aman('Jumat '+tglP(dari)+' sampai Kamis '+tglP(sampai)),K,y);y+=6;
 if(!uang)para('Laporan keuangan pekan ini belum tersedia.');
 else{for(const[t,r]of[['Penerimaan',uang.masuk],['Pengeluaran',uang.keluar]]){baris(t,rp(r.reduce((a,x)=>a+x.total,0)),true);if(!r.length)baris('  Tidak ada transaksi tercatat','');for(const x of r)baris('  '+x.nama,rp(x.total));y+=1.5}
  if(uang.saldo.length){baris('Saldo per pos (awal pekan -> akhir pekan)','',true);for(const p of uang.saldo)baris('  '+p.judul+': '+rp(p.awal)+' ->',rp(p.akhir))}
  huruf(8,false,110);ruang(5);D.text(aman(uang.sumber),K,y);y+=3}
 if(teks.ajakan){y+=3;para(teks.ajakan)}
 if(info.length){judul('Pengumuman DKM');for(const a of info){ruang(8);huruf(10,true);D.text(D.splitTextToSize(aman(a.judul),L)[0],K,y);y+=4.8;para(a.isi);y+=2}}
 for(const[f,l]of TEKS_J.slice(2))if(teks[f]){judul(l);para(teks[f])}
 return D.output('blob')}

async function terbitJumat(tanggal){
 const dari=geser(tanggal,-7),sampai=geser(tanggal,-1);
 const[khatib,teks,info,uang]=await Promise.all([q(db.from('khatib').select('*').eq('tanggal',tanggal)),q(db.from('laporan_jumat_teks').select('*')),q(db.from('announcements').select('judul,isi,tanggal').eq('terbit',true).gte('tanggal',dari).lte('tanggal',tanggal).order('tanggal')),uangJumat(dari,sampai).catch(()=>null)]);
 const kurang=[!khatib[0]&&'nama khatib belum diisi',!uang&&'laporan keuangan pekan ini belum tersedia',sampai>hariIni()&&'pekan keuangan belum selesai (sampai Kamis '+tglP(sampai)+')'].filter(Boolean);
 if(kurang.length&&!confirm('Perhatian: '+kurang.join('; ')+'. Tetap buat PDF?'))throw new Error('PDF tidak jadi dibuat');
 if(!window.jspdf)await muatPdf();
 const blob=pdfJumat({tanggal,khatib:khatib[0],teks:teks[0]||{},info,uang,dari,sampai});
 let[r]=await q(db.from('laporan_jumat').select('*').eq('tanggal',tanggal));
 if(!r)[r]=await q(db.from('laporan_jumat').insert({tanggal}).select());
 const{error}=await rakJ().upload(jalurJ(r),blob,{contentType:'application/pdf',cacheControl:'60',upsert:true});
 if(error)throw new Error('PDF belum bisa diunggah ('+error.message+')');
 return q(db.from('laporan_jumat').update({pdf_siap:true,diperbarui:new Date().toISOString()}).eq('tanggal',tanggal).select())}

async function bagianJumat(){
 if(!boleh('ketua','sekretariat','konten','bendahara'))return[];
 const[l,teks]=await Promise.all([semua('laporan_jumat','tanggal'),q(db.from('laporan_jumat_teks').select('*'))]),t=teks[0]||{};muatPdf().catch(()=>{});
 const info=el('p',{class:'mute'}),tampil=v=>{info.textContent=v?window.HIJRI(v)+' · keuangan '+tglP(geser(v,-7))+' sampai '+tglP(geser(v,-1)):''};
 const f=form([field('Tanggal Jumat','tanggal',{type:'date',value:jumatDekat(),oninput:e=>tampil(e.target.value)})],'Buat / perbarui PDF',v=>{if(new Date(v.tanggal+'T00:00Z').getUTCDay()!==5)throw new Error('Tanggal yang dipilih bukan hari Jumat');return terbitJumat(v.tanggal)});tampil(jumatDekat());
 const cabut=r=>confirm('Cabut link laporan ini? Link yang sudah dibagikan tidak bisa dibuka lagi.')&&act(async()=>{await q(rakJ().remove([jalurJ(r)]));return q(db.from('laporan_jumat').update({pdf_siap:false,token:crypto.randomUUID()}).eq('tanggal',r.tanggal).select())});
 return[el('h2',{},"Laporan Pengumuman Jum'at"),el('p',{class:'mute'},"Berisi khatib, pengumuman yang terbit pekan itu, dan laporan keuangan Jumat sampai Kamis. Siapa pun yang punya link bisa membuka PDF. Setelah mengubah data, tekan Buat / perbarui PDF lagi; link-nya tetap sama."),f,info,
  table(['Jumat','Link PDF','Aksi'],l.map(r=>[[tglP(r.tanggal),el('br'),el('span',{class:'mute'},window.HIJRI(r.tanggal))],r.pdf_siap?el('a',{href:tautanJ(r),target:'_blank',rel:'noopener'},'Klik untuk melihat PDF'):'Dicabut',r.pdf_siap?[btn('Salin link',async()=>{try{await navigator.clipboard.writeText(tautanJ(r));say('Link disalin')}catch{prompt('Salin link ini:',tautanJ(r))}}),btn('Kirim WA',()=>window.open('https://wa.me/?text='+encodeURIComponent("Laporan Jum'at "+tglP(r.tanggal)+' / '+window.HIJRI(r.tanggal)+' DKM Masjid Al Lathiif:\n'+tautanJ(r)),'_blank','noopener')),btn('Cabut link',()=>cabut(r))]:'-'])),
  el('h2',{},'Teks tetap laporan'),el('p',{class:'mute'},"Dipakai di setiap PDF. Ubah bila ada perubahan."),
  form(TEKS_J.map(([n,lb])=>field(lb,n,{area:true,rows:4,maxlength:n==='ajakan'?1500:3000,required:false,value:t[n]})),'Simpan teks',v=>q(db.from('laporan_jumat_teks').upsert({id:1,...v}).select()))]}
