/* Laporan bulanan/pekanan, analitik, neraca saldo, dan RAP Pos Rutin DKM. Sumber: analitik-2026.json (rekap per kategori, tanpa nama orang). Dipakai keuangan.html dan admin.html */
(()=>{
const NM={in:{JM:'Kotak Amal Jumat & Kajian',IS:'Infaq dan Shodaqoh',ZM:'Zakat Maal'},out:{MB:'Staf / Marbot',PJ:"Pengajian & Majelis Ta'lim",PL:'PLN dan PDAM',IN:'Inventaris barang',AT:'Pengadaan ATK',NI:'Perlengkapan non inventaris',BG:'Pemeliharaan bangunan',KR:'Konsumsi kajian',TK:'TKA-TPA / PAUD',LL:'Lainnya',IS:'Penyaluran infaq / shodaqoh',ZM:'Penyaluran zakat maal'}};
NM.pd={JM:'Pemindahan dari pos lain',IS:'Pemindahan dari pos lain',ZM:'Pemindahan dari pos lain'};
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(Math.round(n)).toLocaleString('id-ID'),jt=n=>(n/1e6).toLocaleString('id-ID',{maximumFractionDigits:1})+' jt',pct=(a,b)=>b?Math.round(a/b*100):0;
const h=(t,a={},...k)=>{const n=document.createElement(t);for(const[x,v]of Object.entries(a)){if(x.startsWith('on'))n[x]=v;else if(v!=null&&v!==false)n.setAttribute(x,v)}n.append(...k.flat(Infinity).filter(x=>x!=null&&x!==false));return n};
document.head.append(h('style',{},`.k-kpi{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin:0 0 16px}.k-kpi div,.k-box{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px}.k-kpi b{display:block;font-size:20px;color:#0f172a;font-variant-numeric:tabular-nums}.k-kpi span{font-size:12px;color:#64748b}.k-box{margin:0 0 16px}.k-box h3{margin:0 0 8px;font-size:15px;color:#0f172a}.k-scroll{overflow-x:auto}.k-t{width:100%;border-collapse:collapse;font-size:13px}.k-t td,.k-t th{padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:left;white-space:nowrap}.k-t .n{text-align:right;font-variant-numeric:tabular-nums}.k-t tr.tot{font-weight:600}.k-bar{display:grid;grid-template-columns:minmax(120px,1.2fr) 2fr auto;gap:8px;align-items:center;font-size:13px;margin:5px 0}.k-bar i{display:block;height:10px;border-radius:0 4px 4px 0;min-width:2px}.k-leg{font-size:12px;color:#475569;display:flex;gap:14px;margin:0 0 6px}.k-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px}.k-isi{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin:0 0 14px}.k-isi label{font-size:12px;display:grid;gap:4px}.k-isi input,.k-isi select{width:100%}`));
const BIRU='#2a78d6',JINGGA='#eb6834';
let D=null;
async function muat(){if(!D){const r=await fetch('analitik-2026.json');if(!r.ok)throw new Error('Data keuangan belum bisa dimuat');D=await r.json()}return D}
const tgl=(t,o={day:'numeric',month:'short',year:'numeric'})=>new Date(t+'T00:00Z').toLocaleDateString('id-ID',{...o,timeZone:'UTC'}),geser=(t,n)=>{const d=new Date(t+'T00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const daftar=j=>[...new Set(D[j].map(x=>x[0]))].sort((a,b)=>a>b?1:-1);
const nama=(j,k)=>j==='bulan'?BLN[k-1]+' 2026':tgl(k,{day:'numeric',month:'short'})+' – '+tgl(geser(k,6));
/* ringkasan satu periode; saldo dihitung berantai dari saldo awal 2026 */
function periode(j,k){let awal=D.tot.awal;const r={in:{},out:{},pd:0,masuk:0,keluar:0};
 for(const[p,a,c,n]of D[j]){if(p<k)awal+=a==='out'?-n:n;else if(p===k){if(a==='out'){r.out[c]=(r.out[c]||0)+n;r.keluar+=n}else if(a==='pd'){r.pd+=n;r.masuk+=n}else{r.in[c]=(r.in[c]||0)+n;r.masuk+=n}}}
 return{...r,awal,akhir:awal+r.masuk-r.keluar,luar:r.masuk-r.pd}}
const urut=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
function kesimpulan(j,k){const l=daftar(j),i=l.indexOf(k),x=periode(j,k),y=i>0?periode(j,l[i-1]):null,sb=j==='bulan'?'bulan':'pekan',s=[],sel=x.luar-x.keluar;
 s.push(sel>=0?`Penerimaan dari luar (${rp(x.luar)}) menutup pengeluaran, dengan sisa ${rp(sel)}.`:`Penerimaan dari luar (${rp(x.luar)}) belum menutup pengeluaran (${rp(x.keluar)}); kurang ${rp(-sel)}.`);
 if(x.pd)s.push(`Ada pemindahan dari pos lain ${rp(x.pd)} yang bukan pemasukan baru.`);
 if(y){const b=(n,m)=>m?(n>=m?'naik ':'turun ')+Math.abs(Math.round((n-m)/m*100))+'%':'belum bisa dibandingkan';s.push(`Dibanding ${sb} sebelumnya, penerimaan dari luar ${b(x.luar,y.luar)} dan pengeluaran ${b(x.keluar,y.keluar)}.`)}
 const t=urut(x.out)[0];if(t)s.push(`Pengeluaran terbesar: ${NM.out[t[0]]} ${rp(t[1])} (${pct(t[1],x.keluar)}%).`);
 s.push(x.akhir<0?`Saldo akhir minus ${rp(-x.akhir)}. Kas tidak mungkin minus, jadi perlu dicocokkan dengan rekening koran.`:x.akhir<x.keluar?`Saldo akhir ${rp(x.akhir)}, lebih kecil daripada pengeluaran ${sb} ini. Perlu hati-hati.`:`Saldo akhir ${rp(x.akhir)}.`);
 return s}
const kpi=l=>h('div',{class:'k-kpi'},l.map(([a,b])=>h('div',{},h('b',{},b),h('span',{},a))));
const kotak=(j,...k)=>h('div',{class:'k-box'},h('h3',{},j),k);
const tabel=(kol,baris,tebal=[])=>h('div',{class:'k-scroll'},h('table',{class:'k-t'},h('thead',{},h('tr',{},kol.map((c,i)=>h('th',{class:i?'n':null},c)))),h('tbody',{},baris.map((b,i)=>h('tr',{class:tebal.includes(i)?'tot':null},b.map((c,x)=>h('td',{class:x?'n':null},String(c))))))));
const batang=(o,nm,total,w)=>urut(o).map(([c,n])=>h('div',{class:'k-bar'},h('span',{},nm[c]),h('span',{},h('i',{style:`width:${pct(n,urut(o)[0][1])}%;background:${w}`})),h('span',{},jt(n)+' · '+pct(n,total)+'%')));
/* grafik kolom berpasangan: penerimaan dan pengeluaran */
function grafik(label,seri){const S='http://www.w3.org/2000/svg',W=720,H=220,max=Math.max(...seri.flatMap(s=>s.nilai),1),lb=(W-40)/label.length,v=document.createElementNS(S,'svg');v.setAttribute('viewBox',`0 0 ${W} ${H}`);v.setAttribute('width','100%');v.setAttribute('role','img');v.setAttribute('aria-label',seri.map(s=>s.nama).join(' dan ')+' per periode, angka dalam juta rupiah');
 const el=(t,a,x)=>{const n=document.createElementNS(S,t);for(const k in a)n.setAttribute(k,a[k]);if(x!=null)n.textContent=x;v.append(n);return n};
 for(let g=0;g<=4;g++){const y=190-g*42;el('line',{x1:36,x2:W,y1:y,y2:y,stroke:'#e2e8f0'});el('text',{x:32,y:y+3,'text-anchor':'end','font-size':10,fill:'#64748b'},Math.round(max*g/4/1e6))}
 label.forEach((l,i)=>{const w=Math.min(18,(lb-6)/seri.length);seri.forEach((s,k)=>{const t=s.nilai[i]/max*168,r=el('rect',{x:40+i*lb+k*(w+2),y:190-t,width:w,height:t,rx:2,fill:s.warna});const tt=document.createElementNS(S,'title');tt.textContent=l+' '+s.nama+' '+rp(s.nilai[i]);r.append(tt)});if(label.length<=13||i%4===0)el('text',{x:40+i*lb+w,y:206,'text-anchor':'middle','font-size':10,fill:'#64748b'},l)});
 return h('div',{},h('div',{class:'k-leg'},seri.map(s=>h('span',{},h('i',{style:'background:'+s.warna}),s.nama)),h('span',{},'(juta rupiah)')),v)}
const tren=j=>{const l=daftar(j),p=l.map(k=>periode(j,k));return grafik(l.map(k=>j==='bulan'?BLN[k-1].slice(0,3):tgl(k,{day:'numeric',month:'short'})),[{nama:'Penerimaan dari luar',warna:BIRU,nilai:p.map(x=>x.luar)},{nama:'Pengeluaran',warna:JINGGA,nilai:p.map(x=>x.keluar)}])};

/* PDF sederhana: bagian = [{judul, kol:[[nama,lebar,kanan]], baris}] atau {judul, teks:[]} */
let pdfSiap=null;const muatPdf=()=>window.jspdf?Promise.resolve():pdfSiap??=new Promise((ok,no)=>document.head.append(h('script',{src:'jspdf-4.2.1.umd.min.js',onload:ok,onerror:()=>{pdfSiap=null;no(new Error('Pembuat PDF belum bisa dimuat'))}})));
async function pdf(file,judul,sub,bagian,lebar){await muatPdf();const P=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:lebar?'landscape':'portrait'}),W=P.internal.pageSize.getWidth(),T=P.internal.pageSize.getHeight(),K=14;let y=18;
 const aman=t=>String(t).replace(/[–—]/g,'-').replace(/[^\x20-\x7e\xa1-\xff]/g,'?'),huruf=(n,b,c=30)=>{P.setFont('helvetica',b?'bold':'normal');P.setFontSize(n);P.setTextColor(c)},ruang=n=>{if(y+n>T-14){P.addPage();y=18}};
 huruf(15,true);P.text(aman(judul),K,y);y+=6;huruf(10);P.text(aman(sub),K,y);y+=4;
 for(const b of bagian){ruang(24);y+=5;huruf(11,true);P.text(aman(b.judul),K,y);y+=3;
  if(b.teks){huruf(9.5);for(const t of b.teks){const z=P.splitTextToSize(aman('- '+t),W-K*2);ruang(z.length*4.4);P.text(z,K,y+4);y+=z.length*4.4}continue}
  const kepala=()=>{P.setFillColor(43,74,60);P.rect(K,y,W-K*2,7,'F');huruf(8.5,true,255);let x=K;for(const[n,w,r]of b.kol){P.text(aman(n),r?x+w-2:x+2,y+4.8,{align:r?'right':'left'});x+=w}y+=7};kepala();
  for(const r of b.baris){huruf(8.5,/^(Jumlah|Total|Saldo|Selisih)/.test(r[0]));const isi=r.map((c,i)=>P.splitTextToSize(aman(c),b.kol[i][1]-3)),t=Math.max(...isi.map(z=>z.length))*3.9+2.6;if(y+t>T-14){P.addPage();y=18;kepala();huruf(8.5)}let x=K;isi.forEach((z,i)=>{const[,w,n]=b.kol[i];P.text(z,n?x+w-2:x+2,y+4.2,{align:n?'right':'left'});x+=w});y+=t;P.setDrawColor(210);P.line(K,y,W-K,y)}}
 const n=P.getNumberOfPages();for(let i=1;i<=n;i++){P.setPage(i);huruf(8,false,120);P.text('Halaman '+i+' dari '+n,W-K,T-6,{align:'right'})}P.save(file)}
const unduhCsv=(file,rows)=>{const a=h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'})),download:file});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)};
const tombol=(t,fn)=>h('button',{type:'button',class:'s p-btn',onclick:async e=>{try{await fn()}catch(x){alert('Gagal: '+x.message)}}},t);

/* ---------- laporan per bulan / pekan ---------- */
const barisLap=x=>[['Saldo awal',rp(x.awal)],['Jumlah penerimaan',rp(x.masuk)],...urut(x.in).map(([c,n])=>['   '+NM.in[c],rp(n)]),...(x.pd?[['   Pemindahan dari pos lain',rp(x.pd)]]:[]),['Jumlah pengeluaran',rp(x.keluar)],...urut(x.out).map(([c,n])=>['   '+NM.out[c],rp(n)]),['Saldo akhir',rp(x.akhir)]];
async function laporan(box,opsi={}){await muat();let j=opsi.jenis==='pekan'?'pekan':'bulan',k=opsi.kunci;
 const isi=h('div'),sj=h('select',{'aria-label':'Jenis laporan'},h('option',{value:'bulan'},'Bulanan'),h('option',{value:'pekan'},'Pekanan (Jumat–Kamis)')),sk=h('select',{'aria-label':'Periode'});
 const pilih=()=>{const l=daftar(j);if(!l.includes(k))k=l.at(-1);sk.replaceChildren(...[...l].reverse().map(v=>h('option',{value:v},nama(j,v))));sk.value=k;sj.value=j};
 const gambar=()=>{const x=periode(j,k),ks=kesimpulan(j,k),judul='Laporan Keuangan '+(j==='bulan'?'Bulanan':'Pekanan'),baris=barisLap(x),url=new URL('keuangan.html?'+j+'='+k,location.hostname.includes('-admin')?'https://masjid-al-lathiif.vercel.app/':location.href).href;opsi.ubah?.(j,k);
  isi.replaceChildren(kpi([['Saldo awal',rp(x.awal)],['Penerimaan',rp(x.masuk)],['Pengeluaran',rp(x.keluar)],['Saldo akhir',rp(x.akhir)]]),
   kotak('Kesimpulan '+nama(j,k),h('ul',{},ks.map(t=>h('li',{},t)))),kotak('Ringkasan',tabel(['Pos Rutin','Jumlah'],baris,baris.map((b,i)=>b[0].startsWith(' ')?-1:i))),
   kotak('Ke mana uang dipakai',batang(x.out,NM.out,x.keluar,JINGGA)),kotak('Tren sepanjang 2026',tren(j)),
   h('p',{},tombol('Unduh PDF',()=>pdf('Laporan-'+j+'-'+(j==='bulan'?'2026-'+String(k).padStart(2,'0'):k)+'.pdf',judul+' — DKM Masjid Al Lathiif','Pos Rutin · '+nama(j,k),[{judul:'Ringkasan',kol:[['Uraian',130],['Jumlah',52,1]],baris},{judul:'Kesimpulan',teks:ks}])),' ',
    h('a',{class:'s p-btn',href:'https://wa.me/?text='+encodeURIComponent(judul+' DKM Masjid Al Lathiif, '+nama(j,k)+': '+url),target:'_blank',rel:'noopener'},'Bagikan ke WhatsApp'),' ',tombol('Salin link',async()=>{await navigator.clipboard.writeText(url);alert('Link tersalin')})))};
 sj.onchange=()=>{j=sj.value;k=null;pilih();gambar()};sk.onchange=()=>{k=j==='bulan'?+sk.value:sk.value;gambar()};
 if(j==='bulan'&&k)k=+k;pilih();gambar();
 box.replaceChildren(h('div',{class:'k-isi'},h('label',{},'Jenis',sj),h('label',{},'Periode',sk)),isi,h('p',{style:'font-size:12px;color:#64748b'},'Sumber: rekap Keuangan DKM Al Lathiif 2026 (Pos Rutin). Pembagian per pekan mengikuti tanggal pencatatan, sehingga bisa sedikit berbeda dari catatan kas pekanan.'));return box}

/* ---------- analitik ---------- */
async function analitik(box){await muat();const t=D.tot,jm=o=>Object.values(o).reduce((a,b)=>a+b,0),masuk=jm(t.in),keluar=jm(t.out),def=keluar-masuk,l=daftar('bulan'),p=l.map(k=>periode('bulan',k)),minus=p.filter(x=>x.luar<x.keluar).length;
 const bidang={'Imarah (kajian, TKA, konsumsi)':t.out.PJ+t.out.TK+t.out.KR,'SDM (staf / marbot)':t.out.MB,'Sarana (listrik, air, bangunan, barang)':t.out.PL+t.out.BG+t.out.IN+t.out.NI,'Sosial (penyaluran ZIS)':t.out.IS+t.out.ZM,'Administrasi & lainnya':t.out.AT+t.out.LL},nb=Object.fromEntries(Object.keys(bidang).map(k=>[k,k]));
 box.replaceChildren(kpi([['Penerimaan dari luar 2026',rp(masuk)],['Pengeluaran 2026',rp(keluar)],['Kekurangan sebelum pemindahan',rp(def)],['Pemindahan dari pos lain',rp(t.pindah)],['Rata-rata masuk per bulan',rp(masuk/12)],['Rata-rata keluar per bulan',rp(keluar/12)],['Bulan yang tekor',minus+' dari 12'],['Saldo akhir 2026',rp(t.akhir)]]),
  kotak('Kesimpulan',h('ul',{},[`Penerimaan dari luar hanya menutup ${pct(masuk,keluar)}% pengeluaran; sisanya ditopang saldo awal dan pemindahan dari pos lain.`,`${pct(t.in.JM,masuk)}% penerimaan berasal dari kotak amal Jumat dan kajian. Infaq rutin non-tunai (transfer/QRIS bulanan) perlu diperbesar.`,`Tiga pengeluaran terbesar (${urut(t.out).slice(0,3).map(([c])=>NM.out[c]).join(', ')}) mencapai ${pct(urut(t.out).slice(0,3).reduce((a,x)=>a+x[1],0),keluar)}% dari total.`,'Saldo akhir minus perlu dicocokkan dengan rekening koran sebelum tahun buku ditutup.'].map(x=>h('li',{},x)))),
  kotak('Tren bulanan',tren('bulan')),kotak('Tren pekanan',tren('pekan')),
  kotak('Sumber penerimaan',batang(t.in,NM.in,masuk,BIRU)),kotak('Pengeluaran per kategori',batang(t.out,NM.out,keluar,JINGGA)),kotak('Pengeluaran per bidang',batang(bidang,nb,keluar,JINGGA)),
  kotak('Angka per bulan',tabel(['Bulan','Saldo awal','Dari luar','Pemindahan','Pengeluaran','Saldo akhir'],l.map((k,i)=>[BLN[k-1],rp(p[i].awal),rp(p[i].luar),rp(p[i].pd),rp(p[i].keluar),rp(p[i].akhir)]))));return box}

/* ---------- neraca saldo ---------- */
function neraca(sd){const s={in:{},out:{},pd:0};for(const[m,a,c,n]of D.bulan)if(m<=sd){if(a==='pd')s.pd+=n;else s[a][c]=(s[a][c]||0)+n}
 const jm=o=>Object.values(o).reduce((a,b)=>a+b,0),kas=periode('bulan',sd).akhir,b=[];
 b.push(['1-100','Kas dan bank (Pos Rutin)',kas>0?kas:0,kas<0?-kas:0],['3-100','Saldo dana awal 1 Januari 2026',0,D.tot.awal]);
 ['JM','IS','ZM'].forEach((c,i)=>b.push(['4-'+(101+i),NM.in[c],0,s.in[c]||0]));b.push(['4-900','Pemindahan dari pos lain',0,s.pd]);
 Object.keys(NM.out).forEach((c,i)=>b.push(['5-'+(101+i),NM.out[c],s.out[c]||0,0]));
 /* sumber dibulatkan per akun; selisih beberapa rupiah dicatat terbuka */
 let d=Math.round(b.reduce((a,x)=>a+x[2],0)),k=Math.round(b.reduce((a,x)=>a+x[3],0));if(d!==k){b.push(['9-999','Pembulatan',k>d?k-d:0,d>k?d-k:0]);d=k=Math.max(d,k)}
 return{baris:b,d,k,kas}}
async function neracaSaldo(box){await muat();const s=h('select',{'aria-label':'Sampai akhir bulan'},daftar('bulan').map(m=>h('option',{value:m},BLN[m-1]+' 2026'))),isi=h('div');s.value=12;
 const gambar=()=>{const sd=+s.value,n=neraca(sd),kol=['Kode','Akun','Debit','Kredit'],rows=[...n.baris.map(x=>[x[0],x[1],x[2]?rp(x[2]):'-',x[3]?rp(x[3]):'-']),['Jumlah','',rp(n.d),rp(n.k)]],ct=['Neraca saldo ini disusun dari buku kas Pos Rutin (basis kas), 1 Januari sampai akhir '+BLN[sd-1]+' 2026.',...(n.kas<0?['Kas tercatat minus '+rp(-n.kas)+' sehingga muncul di kolom kredit. Ini tanda ada rekening atau penerimaan yang belum tercatat; cocokkan dengan rekening koran.']:[]),'Saldo 4 rekening BSI, aset tetap, utang, dan piutang belum ada di data sumber, jadi ini belum neraca lengkap.'];
  isi.replaceChildren(kotak('Neraca saldo per akhir '+BLN[sd-1]+' 2026 — '+(n.d===n.k?'seimbang':'TIDAK seimbang'),tabel(kol,rows,[rows.length-1])),kotak('Catatan',h('ul',{},ct.map(x=>h('li',{},x)))),
   h('p',{},tombol('Unduh PDF',()=>pdf('Neraca-Saldo-2026-'+String(sd).padStart(2,'0')+'.pdf','Neraca Saldo — DKM Masjid Al Lathiif','Pos Rutin · sampai akhir '+BLN[sd-1]+' 2026',[{judul:'Daftar akun',kol:[['Kode',20],['Akun',86],['Debit',38,1],['Kredit',38,1]],baris:rows},{judul:'Catatan',teks:ct}])),' ',tombol('Unduh CSV (Excel)',()=>unduhCsv('neraca-saldo-2026-'+sd+'.csv',[kol,...n.baris,['Jumlah','',n.d,n.k]]))))};
 s.onchange=gambar;gambar();box.replaceChildren(h('div',{class:'k-isi'},h('label',{},'Sampai akhir bulan',s)),isi);return box}

/* ---------- RAP 2027-2032 ---------- */
const TH=[2027,2028,2029,2030,2031,2032];
/* [kode, bidang, program, anggaran 2027 (juta), kenaikan: 'h' honor, 'o' operasional, 'i' ikut infaq] */
const PROG=[['PJ','Imarah',"Kajian, imam & majelis ta'lim",200,'h'],['TK','Imarah','Pendidikan TKA-TPA / PAUD',36,'h'],['KR','Imarah','Konsumsi kajian',6,'o'],['MB','Idarah','Kesejahteraan staf / marbot',177.6,'h'],['AT','Idarah','Administrasi & ATK',3,'o'],['LL','Idarah','Lain-lain',2,'o'],['PL',"Ri'ayah",'Listrik & air',29,'o'],['BG',"Ri'ayah",'Pemeliharaan bangunan',25,'o'],['NI',"Ri'ayah",'Perlengkapan habis pakai',9,'o'],['IN',"Ri'ayah",'Pengadaan inventaris',15,'o'],['IS','Sosial','Santunan dari infaq / shodaqoh',45,'i']];
const AWAL={jm:5,is:7,honor:5,op:5,zm:26,dukung:30};
function rap(a,ang){const naik=(n,p,i)=>n*(1+p/100)**i,t=D.tot;let saldo=t.akhir;
 return TH.map((th,i)=>{const masuk=[['Kotak amal Jumat & kajian',naik(t.in.JM,a.jm,i+1)],['Infaq dan shodaqoh',naik(t.in.IS,a.is,i+1)],['Zakat maal',naik(a.zm*1e6,a.jm,i)],['Dukungan dari pos ZIS / Ramadhan',a.dukung*1e6]],
  keluar=[...PROG.map(([c,b,n,,g])=>[b+': '+n,naik(ang[c]*1e6,g==='h'?a.honor:g==='o'?a.op:a.is,i)]),['Sosial: Penyaluran zakat maal (sesuai yang diterima)',naik(a.zm*1e6,a.jm,i)]];
  const bulat=l=>l.map(([n,v])=>[n,Math.round(v/1000)*1000]),m=bulat(masuk),k=bulat(keluar),tm=m.reduce((x,y)=>x+y[1],0),tk=k.reduce((x,y)=>x+y[1],0),awal=saldo;saldo+=tm-tk;return{th,m,k,tm,tk,awal,akhir:saldo}})}
async function rencana(box){await muat();const a={...AWAL},ang=Object.fromEntries(PROG.map(p=>[p[0],p[3]])),isi=h('div');
 const masukan=(l,o,k)=>h('label',{},l,h('input',{type:'number',step:'any',value:o[k],oninput:e=>{const v=Number(e.target.value);if(Number.isFinite(v)){o[k]=v;gambar()}}}));
 const gambar=()=>{const r=rap(a,ang),lima=r.slice(0,5),jl=f=>lima.reduce((x,y)=>x+f(y),0),t=D.tot,tetap=Object.values(t.out).reduce((x,y)=>x+y,0)-Object.values(t.in).reduce((x,y)=>x+y,0),lulus=r.find(y=>y.akhir>=0),tekor=r.filter(y=>y.tk>y.tm).map(y=>y.th),cad=r.at(-1).tk/4;
  const rows=[['Saldo awal',...r.map(y=>rp(y.awal))],['Jumlah penerimaan',...r.map(y=>rp(y.tm))],...r[0].m.map((x,i)=>['   '+x[0],...r.map(y=>rp(y.m[i][1]))]),['Jumlah pengeluaran',...r.map(y=>rp(y.tk))],...r[0].k.map((x,i)=>['   '+x[0],...r.map(y=>rp(y.k[i][1]))]),['Selisih tahun berjalan',...r.map(y=>rp(y.tm-y.tk))],['Saldo akhir / dana cadangan',...r.map(y=>rp(y.akhir))]];
  const ks=[`Lima tahun 2027–2031: rencana penerimaan ${rp(jl(y=>y.tm))}, pengeluaran ${rp(jl(y=>y.tk))}, selisih ${rp(jl(y=>y.tm-y.tk))}. Kolom 2032 untuk tahun serah terima kepengurusan.`,tekor.length?`Dengan asumsi ini masih tekor pada ${tekor.join(', ')}. Naikkan penerimaan atau turunkan anggaran.`:'Dengan asumsi ini tidak ada tahun yang tekor.',lulus?`Saldo kembali positif pada akhir ${lulus.th}.`:'Saldo belum kembali positif sampai 2032.',`Target dana cadangan 3 bulan pengeluaran sekitar ${rp(cad)}; saldo akhir 2032 ${r.at(-1).akhir>=cad?'sudah':'belum'} mencapainya.`,`Tanpa perubahan, pola 2026 menghasilkan kekurangan sekitar ${rp(tetap)} per tahun.`];
  const as=[`Dasar: realisasi 2026. Penerimaan dari luar saja; pemindahan antar rekening tidak dihitung sebagai pemasukan.`,`Kenaikan per tahun: kotak amal ${a.jm}%, infaq ${a.is}%, honor/gaji ${a.honor}%, operasional ${a.op}%.`,`Dukungan dari pos ZIS/Ramadhan ${rp(a.dukung*1e6)} per tahun. Hanya bagian infaq/sedekah yang boleh untuk operasional; mohon dipastikan dewan syariah. Zakat disalurkan kepada yang berhak.`,'Hanya Pos Rutin. Pos Dakwah, Renovasi, dan Ramadhan dianggarkan terpisah.','Ini draf untuk dimusyawarahkan pengurus, bukan keputusan.'];
  isi.replaceChildren(kpi([['Penerimaan 2027',rp(r[0].tm)],['Anggaran 2027',rp(r[0].tk)],['Selisih 2027',rp(r[0].tm-r[0].tk)],['Saldo akhir 2032',rp(r.at(-1).akhir)]]),kotak('Kesimpulan',h('ul',{},ks.map(x=>h('li',{},x)))),kotak('Rencana Anggaran Program',tabel(['Uraian',...TH.map(String)],rows,rows.map((x,i)=>x[0].startsWith(' ')?-1:i))),kotak('Asumsi',h('ul',{},as.map(x=>h('li',{},x)))),
   h('p',{},tombol('Unduh PDF',()=>pdf('RAP-DKM-Al-Lathiif-2027-2032.pdf','Rencana Anggaran Program (RAP) 2027–2032','DKM Masjid Al Lathiif · Draf untuk musyawarah · Pos Rutin',[{judul:'Rencana anggaran',kol:[['Uraian',89],...TH.map(t=>[String(t),30,1])],baris:rows},{judul:'Kesimpulan',teks:ks},{judul:'Asumsi',teks:as}],true)),' ',tombol('Unduh CSV (Excel)',()=>unduhCsv('rap-2027-2032.csv',[['Uraian',...TH],...rows.map(x=>[x[0].trim(),...x.slice(1).map(v=>Number(v.replace(/[^\d-]/g,'')))])]))))};
 gambar();
 box.replaceChildren(h('p',{},'Ubah angka di bawah untuk mencoba skenario; tabel langsung dihitung ulang. Perubahan tidak disimpan, jadi unduh PDF/CSV untuk menyimpan.'),
  h('div',{class:'k-isi'},masukan('Naik kotak amal % / tahun',a,'jm'),masukan('Naik infaq % / tahun',a,'is'),masukan('Naik honor/gaji % / tahun',a,'honor'),masukan('Naik operasional % / tahun',a,'op'),masukan('Zakat maal 2027 (juta)',a,'zm'),masukan('Dukungan pos ZIS (juta/tahun)',a,'dukung')),
  h('details',{class:'k-box'},h('summary',{},'Anggaran tiap program tahun 2027 (juta rupiah)'),h('div',{class:'k-isi',style:'margin-top:10px'},PROG.map(([c,b,n])=>masukan(b+': '+n,ang,c)))),isi);return box}
window.KEU={muat,laporan,analitik,neracaSaldo,rencana,periode,neraca,rap,daftar,PROG,AWAL,data:()=>D}})();
