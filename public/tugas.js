/* Checklist Acara (pra-event, hari H, pasca-event) dan Tugas (Kanban, Kalender, Timeline). Butir checklist ikut tampil di Tugas. */
const PENULIS_T=['ketua','sekretariat','bendahara','panitia','konten','operasional','tatib','akhwat','ceklis'],PENGHAPUS_T=['ketua','sekretariat','panitia'];
const KAT=['Administrasi','Logistik','Keuangan','Petugas','Vendor','Konsumsi','Jamaah','Media','Program','Sound & Produksi','Lainnya'];
const ST=['Not Started','In Progress','Waiting','Issue','Completed'],KOL=['To Do','In Progress','Review','Done'],PRIO=['Tinggi','Sedang','Rendah'];
const KE_KOL={'Not Started':'To Do','In Progress':'In Progress','Waiting':'Review','Issue':'In Progress','Completed':'Done'},KE_ST={'To Do':'Not Started','In Progress':'In Progress','Review':'Waiting','Done':'Completed'};
const FASE=[['pra','Pra-event',h=>h<0],['hari','Hari H',h=>h===0],['pasca','Pasca-event',h=>h>0]];
const S={acara:null,lingkup:'semua',fase:'',kat:'',sembunyi:false,urut:'Waktu',tampil:'Kanban',pic:'',tkat:'',prio:'',turut:'Tenggat',bln:null};
const opsT={required:false},bersih=v=>{for(const k in v)v[k]=String(v[k]).trim()||null;return v};
const simpanT=(t,id,v)=>act(()=>q(db.from(t).update(v).eq('id',id).select()));
const hapusT=(t,k,v,tanya)=>confirm(tanya)&&act(()=>q(db.from(t).delete().eq(k,v).select()));
const selisih=(a,b)=>Math.round((new Date(a+'T00:00Z')-new Date(b+'T00:00Z'))/864e5),hLabel=h=>h===0?'Hari H':h<0?'H-'+-h:'H+'+h;
const relatif=t=>{const n=selisih(t,hariIni());return n===0?'hari ini':n===1?'besok':n===-1?'kemarin':n>0?n+' hari lagi':-n+' hari lalu'};
const pilih=(nilai,ops,fn,attr={})=>el('select',{...attr,onchange:e=>fn(e.target.value)},ops.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return el('option',{value:v,selected:String(v)===String(nilai)},t)}));
const pilihPic=(tim,ada=[])=>el('fieldset',{class:'pics'},el('legend',{},'Penanggung jawab'),tim.length?tim.map(t=>el('label',{},el('input',{type:'checkbox',name:'pics',value:t.nama,checked:ada.includes(t.nama)}),t.nama)):el('span',{class:'mute'},'Isi dulu di Kelola Tim'));
const dialog=(judul,isi)=>{const d=el('dialog',{class:'kotak',onclose:()=>d.remove()},el('div',{class:'kepala'},el('b',{},judul),btn('Tutup',()=>d.close())),isi);$('#view').append(d);d.showModal();return d};
/* form dengan pilihan PIC ganda */
const formPic=(isi,label,fn)=>el('form',{class:'isian',onsubmit:e=>{e.preventDefault();const b=e.submitter,f=new FormData(e.target),v=bersih(Object.fromEntries([...f].filter(x=>x[0]!=='pics')));v.pics=f.getAll('pics');b.disabled=true;act(()=>fn(v)).finally(()=>b.disabled=false)}},isi,el('button',{class:'p'},label));
const WARNA=['#f97316','#ec4899','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#3b82f6'],avatar=p=>el('i',{class:'av',title:p,style:'background:'+WARNA[[...p].reduce((a,c)=>a+c.charCodeAt(0),0)%WARNA.length]},p[0].toUpperCase());

function kelolaTim(tim){const hapus=boleh(...PENGHAPUS_T);
 dialog('Kelola Tim',el('div',{},el('p',{class:'mute'},'Nama di sini bisa dipilih sebagai penanggung jawab. Nomor WA dipakai untuk mengirim rekap tugas.'),
  form([field('Nama','nama',{maxlength:60}),field('No. WA (opsional)','wa',{inputmode:'tel',maxlength:20,...opsT})],'Simpan',v=>{S.buka=['tim'];return q(db.from('tim').upsert(bersih(v)).select())}),
  table(['Nama','No. WA','Aksi'],tim.map(t=>[t.nama,t.wa||'-',hapus?btn('Hapus',()=>(S.buka=['tim'],hapusT)('tim','nama',t.nama,'Hapus '+t.nama+' dari tim?')):'-']))))}

function kelolaTemplat(tpl,buka){const hapus=boleh(...PENGHAPUS_T),nama=[...new Set(tpl.map(t=>t.templat))];
 dialog('Kelola Template',el('div',{},el('p',{class:'mute'},'Daftar awal yang disalin saat acara baru dibuat. H-7 ditulis -7, hari H ditulis 0. Untuk template baru, ketik nama yang belum ada.'),
  form([field('Nama template','templat',{maxlength:80,value:buka,list:'daftarTpl'}),field('Hari (H)','h',{type:'number',min:-120,max:60,value:0}),field('Kategori','kategori',{options:KAT}),field('Butir tugas','isi',{maxlength:200})],'Tambah butir',v=>{bersih(v);S.buka=['tpl',v.templat];return q(db.from('ceklis_templat').insert(v).select())}),
  el('datalist',{id:'daftarTpl'},nama.map(n=>el('option',{value:n}))),
  nama.map(n=>el('details',{class:'acara',open:n===buka},el('summary',{},el('b',{},n),el('span',{class:'mute'},tpl.filter(t=>t.templat===n).length+' butir')),table(['H','Kategori','Butir',''],tpl.filter(t=>t.templat===n).sort((a,b)=>a.h-b.h||a.id-b.id).map(t=>[hLabel(t.h),t.kategori,t.isi,hapus?btn('Hapus',()=>(S.buka=['tpl',n],hapusT)('ceklis_templat','id',t.id,'Hapus butir ini dari template?')):'']))))))}

function editButir(i,tim,ac){const hapus=boleh(...PENGHAPUS_T);
 dialog('Ubah butir',el('div',{},formPic([field('Butir tugas','isi',{maxlength:200,value:i.isi}),field('Hari (H)','h',{type:'number',min:-120,max:60,value:i.h}),field('Kategori','kategori',{options:KAT,value:i.kategori}),field('Status','status',{options:ST,value:i.status}),field('Prioritas','prioritas',{options:PRIO,value:i.prioritas}),pilihPic(tim,i.pics)],'Simpan',v=>q(db.from('ceklis_item').update({...v,h:Number(v.h)}).eq('id',i.id).select())),hapus&&btn('Hapus butir',()=>hapusT('ceklis_item','id',i.id,'Hapus butir "'+i.isi+'"?'))))}

/* jendela kelola dibuka lagi setelah menyimpan */
const bukaLagi=(tim,tpl)=>{const b=S.buka;S.buka=null;if(b)setTimeout(()=>b[0]==='tim'?kelolaTim(tim):kelolaTemplat(tpl,b[1]))};

async function lihatCeklis(){
 const[ac,semuaItem,tim,tpl]=await Promise.all([semua('ceklis_acara','tanggal',true),semua('ceklis_item','id',true),semua('tim','nama',true),semua('ceklis_templat','id',true)]),tulis=boleh(...PENULIS_T),h=hariIni();
 bukaLagi(tim,tpl);
 const a=ac.find(x=>x.id===S.acara)||ac.find(x=>x.tanggal>=h)||ac[ac.length-1];
 const saya=(()=>{const s=ambil('sayaPic');return tim.some(t=>t.nama===s)?s:tim.find(t=>t.nama.toLowerCase()===String(me.nama||'').toLowerCase())?.nama||''})();
 const acaraBaru=()=>{const nama=[...new Set(tpl.map(t=>t.templat))];dialog('Acara baru',form([field('Nama acara','nama',{maxlength:120}),field('Tanggal','tanggal',{type:'date',value:h}),field('Tempat (opsional)','tempat',{maxlength:120,...opsT}),field('Template','templat',{options:[...nama.map(n=>[n,n]),['','Kosong']],required:false})],'Buat acara',async v=>{const{templat,...d}=bersih(v),[x]=await q(db.from('ceklis_acara').insert(d).select()),isi=tpl.filter(t=>t.templat===templat);
   if(isi.length)await q(db.from('ceklis_item').insert(isi.map(t=>({acara_id:x.id,h:t.h,kategori:t.kategori,isi:t.isi}))).select());S.acara=x.id;return[x]}))};
 const kepala=el('div',{class:'judulan'},el('p',{class:'mute'},'Checklist rutin pra-event, hari H, dan pasca-event. Centang langsung dari HP.'),el('div',{},tulis&&btn('+ Acara baru',acaraBaru),tulis&&btn('Kelola Tim',()=>kelolaTim(tim)),tulis&&btn('Kelola Template',()=>kelolaTemplat(tpl))));
 if(!a)return[el('div',{class:'lepas'},kepala,el('div',{class:'blok'},'Belum ada acara. Tekan "+ Acara baru".'))];
 const m=semuaItem.filter(i=>i.acara_id===a.id),tglItem=i=>geser(a.tanggal,i.h),beres=i=>i.status==='Completed',telat=i=>!beres(i)&&tglItem(i)<h,persen=(x,n)=>n?Math.round(x/n*100):0;
 const bar=(x,n,kls='')=>el('div',{class:'jalur '+kls},el('i',{style:'width:'+persen(x,n)+'%'})),sisaHari=selisih(a.tanggal,h),sel=m.filter(beres).length,milik=p=>m.filter(i=>i.pics.includes(p)),sy=milik(saya);
 const ringkas=el('div',{class:'blok'},el('label',{},'Acara',pilih(a.id,ac.map(x=>[x.id,tglP(x.tanggal,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+' — '+x.nama]),v=>{S.acara=Number(v);render()})),
  el('div',{class:'angka'},el('div',{},el('b',{},String(sel)),'/'+m.length,el('small',{class:'mute'},'item selesai · '+persen(sel,m.length)+'% · '+window.HIJRI(a.tanggal))),el('span',{class:'cip ok'},hLabel(-sisaHari))),bar(sel,m.length),
  el('div',{class:'petak tiga'},FASE.map(([,n,f])=>{const r=m.filter(i=>f(i.h));return el('div',{},el('small',{},n),el('b',{},r.filter(beres).length+'/'+r.length))})),
  m.some(telat)&&el('span',{class:'cip tolak'},m.filter(telat).length+' terlambat'),
  el('div',{class:'petak lima'},ST.map((s,k)=>el('div',{class:'s'+k},el('b',{},String(m.filter(i=>i.status===s).length)),el('small',{},s)))),
  boleh(...PENGHAPUS_T)&&el('div',{},btn('Hapus acara ini',()=>hapusT('ceklis_acara','id',a.id,'Hapus acara "'+a.nama+'" beserta seluruh checklist-nya?'))));
 const ku=el('div',{class:'blok saya'},el('div',{class:'angka'},el('b',{},'Progres saya'),el('span',{},persen(sy.filter(beres).length,sy.length)+'%')),bar(sy.filter(beres).length,sy.length),
  el('div',{class:'angka'},el('small',{},saya?sy.filter(beres).length+'/'+sy.length+' selesai · '+sy.filter(i=>!beres(i)).length+' tersisa · '+sy.filter(telat).length+' terlambat':'Pilih nama Anda untuk melihat tugas Anda.'),el('label',{class:'kecil'},'Saya adalah',pilih(saya,[['','-'],...tim.map(t=>[t.nama,t.nama])],v=>{simpan('sayaPic',v);render()}))));
 const rekap=p=>{const t=tim.find(x=>x.nama===p),r=milik(p).filter(i=>!beres(i)).sort((x,y)=>x.h-y.h);return t?.wa&&r.length&&tombolWa(t.wa,p,"Assalamu'alaikum "+p+'. Tugas yang belum selesai untuk '+a.nama+' ('+tglP(a.tanggal)+'):\n'+r.map((i,n)=>(n+1)+'. '+i.isi+' ('+hLabel(i.h)+', '+tglP(tglItem(i))+(telat(i)?', TERLAMBAT':'')+')').join('\n')+'\nJazakallahu khairan.','WA')};
 const orang=tim.filter(t=>milik(t.nama).length),perOrang=el('div',{class:'blok'},el('b',{},'Progres per orang'),el('small',{class:'mute'},orang.length?'Tombol hijau mengirim rekap tugas yang belum selesai lewat WhatsApp.':'Muncul setelah tim diisi dan butir diberi penanggung jawab (tekan judul butir).'),
  orang.map(t=>{const r=milik(t.nama),x=r.filter(beres).length,l=r.filter(telat).length;return el('div',{class:'orang'+(t.nama===saya?' aku':'')},el('span',{},t.nama+(t.nama===saya?' (kamu)':'')),bar(x,r.length,l?'merah':''),el('small',{},'sisa '+(r.length-x),l?el('em',{},l+' telat'):null),rekap(t.nama)||el('span'))}));
 const lingkup=S.lingkup==='saya'?sy:m,dasar=lingkup.filter(i=>!S.fase||FASE.find(f=>f[0]===S.fase)[2](i.h)),tampil=dasar.filter(i=>(!S.kat||i.kategori===S.kat)&&(!S.sembunyi||!beres(i)));
 const tab=(opsi,aktif,set)=>el('div',{class:'tab'},opsi.map(([v,t])=>el('button',{type:'button','aria-pressed':String(v===aktif),onclick:()=>{set(v);render()}},t)));
 const saring=el('div',{},tab([['saya','Tugas saya ('+sy.filter(i=>!beres(i)).length+')'],['semua','Semua tugas']],S.lingkup,v=>S.lingkup=v),tab([['','Semua'],...FASE.map(f=>[f[0],f[1]])],S.fase,v=>S.fase=v),
  el('div',{class:'cipkat'},[['','Semua kategori',0],...KAT.map(k=>[k,k,dasar.filter(i=>i.kategori===k).length]).filter(x=>x[2])].map(([v,t,n])=>el('button',{type:'button','aria-pressed':String(v===S.kat),onclick:()=>{S.kat=v;render()}},t+(n?' '+n:'')))),
  el('div',{class:'angka'},el('label',{class:'centang'},el('input',{type:'checkbox',checked:S.sembunyi,onchange:e=>{S.sembunyi=e.target.checked;render()}}),'Sembunyikan selesai'),el('label',{class:'kecil'},'Urut',pilih(S.urut,['Waktu','Kategori','PIC'],v=>{S.urut=v;render()}))));
 const kunci=i=>S.urut==='Waktu'?i.h:S.urut==='Kategori'?i.kategori:i.pics[0]||'Belum ada PIC',grup=[...new Set(tampil.map(kunci))].sort((x,y)=>typeof x==='number'?x-y:x.localeCompare(y));
 const butir=i=>el('div',{class:'butir'+(beres(i)?' beres':'')},el('input',{type:'checkbox',checked:beres(i),disabled:!tulis,'aria-label':'Selesai: '+i.isi,onchange:e=>simpanT('ceklis_item',i.id,{status:e.target.checked?'Completed':'Not Started'})}),
  el('div',{},el('button',{type:'button',class:'teks',disabled:!tulis,onclick:()=>editButir(i,tim,a)},i.isi),el('div',{class:'tanda'},el('span',{class:'cip tunggu'},i.kategori),telat(i)&&el('span',{class:'lewat'},'Terlambat'),!['Not Started','Completed'].includes(i.status)&&el('span',{class:'cip biru'},i.status),i.pics.map(p=>el('span',{class:'cip ok'},p===saya?'Kamu':p)))));
 const daftar=el('div',{},grup.length?grup.map(g=>{const r=tampil.filter(i=>kunci(i)===g),t=S.urut==='Waktu'&&geser(a.tanggal,g);return el('div',{},el('div',{class:'hari'},el('span',{},el('b',{},t?hLabel(g):g),t?' '+tglP(t,{weekday:'short',day:'numeric',month:'short'})+' · '+relatif(t):''),el('small',{},r.filter(beres).length+'/'+r.length)),r.map(butir))}):el('p',{class:'mute'},'Tidak ada butir di saringan ini.'));
 const tambah=tulis&&el('div',{},btn('+ Tambah butir',()=>dialog('Butir baru',formPic([field('Butir tugas','isi',{maxlength:200}),field('Hari (H)','h',{type:'number',min:-120,max:60,value:0}),field('Kategori','kategori',{options:KAT}),field('Prioritas','prioritas',{options:PRIO,value:'Sedang'}),pilihPic(tim)],'Tambah',v=>q(db.from('ceklis_item').insert({...v,h:Number(v.h),acara_id:a.id}).select())))));
 return[el('div',{class:'lepas'},kepala,ringkas,ku,perOrang,saring,daftar,tambah)]}

async function lihatTugas(){
 const[tg,it,ac,tim]=await Promise.all([semua('tugas','id'),semua('ceklis_item','id',true),semua('ceklis_acara','tanggal',true),semua('tim','nama',true)]),tulis=boleh(...PENULIS_T),hapus=boleh(...PENGHAPUS_T),h=hariIni();
 bukaLagi(tim,[]);
 const acara=Object.fromEntries(ac.map(a=>[a.id,a]));
 const semuaT=[...tg.map(x=>({...x,asal:'tugas',judul:x.judul,kol:x.status})),...it.filter(i=>acara[i.acara_id]).map(i=>({...i,asal:'ceklis',judul:i.isi,kol:KE_KOL[i.status],tenggat:geser(acara[i.acara_id].tanggal,i.h),acara:acara[i.acara_id].nama}))];
 const d=semuaT.filter(x=>(!S.pic||x.pics.includes(S.pic))&&(!S.tkat||(S.tkat==='Checklist'?x.asal==='ceklis':x.kategori===S.tkat))&&(!S.prio||x.prioritas===S.prio))
  .sort((a,b)=>S.turut==='Prioritas'?PRIO.indexOf(a.prioritas)-PRIO.indexOf(b.prioritas):S.turut==='Terbaru'?b.id-a.id:(a.tenggat||'9999').localeCompare(b.tenggat||'9999'));
 const lewat=x=>x.tenggat&&x.tenggat<h&&x.kol!=='Done';
 const buka=x=>{if(!tulis)return;if(x.asal==='ceklis')return editButir(it.find(i=>i.id===x.id),tim);formTugas(x)};
 const formTugas=x=>dialog(x?'Ubah tugas':'Tugas baru',el('div',{},formPic([field('Judul tugas','judul',{maxlength:160,value:x?.judul}),field('Kategori','kategori',{options:KAT,value:x?.kategori||'Lainnya'}),field('Prioritas','prioritas',{options:PRIO,value:x?.prioritas||'Sedang'}),field('Status','status',{options:KOL,value:x?.status||'To Do'}),field('Tenggat (opsional)','tenggat',{type:'date',value:x?.tenggat,...opsT}),field('Uraian (opsional)','uraian',{area:true,maxlength:1000,value:x?.uraian,...opsT}),pilihPic(tim,x?.pics)],x?'Simpan':'Tambah',v=>q(x?db.from('tugas').update(v).eq('id',x.id).select():db.from('tugas').insert(v).select())),x&&hapus&&btn('Hapus tugas',()=>hapusT('tugas','id',x.id,'Hapus tugas "'+x.judul+'"?'))));
 const pindah=(x,k)=>simpanT(x.asal==='ceklis'?'ceklis_item':'tugas',x.id,{status:x.asal==='ceklis'?KE_ST[k]:k});
 const cip=(t,k)=>el('span',{class:'cip '+k},t),kelasPrio={Tinggi:'tolak',Sedang:'tunggu',Rendah:''};
 const kartuT=x=>el('div',{class:'tugas'},el('div',{class:'atasT'},el('button',{type:'button',class:'teks',title:x.acara||x.uraian||'',onclick:()=>buka(x)},x.judul),el('span',{class:'avs'},x.pics.slice(0,3).map(avatar),x.pics.length>3&&el('i',{class:'av'},'+'+(x.pics.length-3)))),
  el('div',{class:'tanda'},x.asal==='ceklis'&&cip('Checklist','ok'),cip(x.kategori,'biru'),cip(x.prioritas,kelasPrio[x.prioritas]),x.status==='Issue'&&cip('Kendala','tolak')),
  el('div',{class:'atasT'},x.tenggat?el('small',{class:lewat(x)?'lewat':'mute'},tglP(x.tenggat,{day:'numeric',month:'short',year:'numeric'})):el('small'),tulis&&pilih('',[['','Pindah'],...KOL.filter(k=>k!==x.kol).map(k=>[k,k])],v=>v&&pindah(x,v),{'aria-label':'Pindahkan '+x.judul,class:'pindah'})));
 const kanban=()=>el('div',{class:'papan'},KOL.map(k=>{const r=d.filter(x=>x.kol===k);return el('section',{},el('h3',{},k,el('span',{class:'cip'},String(r.length))),r.length?r.map(kartuT):el('p',{class:'mute'},'Kosong'))}));
 const kalender=()=>{const b=S.bln||h.slice(0,7),awal=b+'-01',mulai=geser(awal,-((new Date(awal+'T00:00Z').getUTCDay()+6)%7)),ganti=n=>{const t=new Date(awal+'T00:00Z');t.setUTCMonth(t.getUTCMonth()+n);S.bln=t.toISOString().slice(0,7);render()};
  return el('div',{},el('div',{class:'angka'},btn('‹ Sebelumnya',()=>ganti(-1)),el('b',{},tglP(awal,{month:'long',year:'numeric'})),btn('Berikutnya ›',()=>ganti(1))),el('div',{class:'scroll'},el('div',{class:'kal'},['Sen','Sel','Rab','Kam','Jum','Sab','Ahd'].map(n=>el('b',{},n)),Array.from({length:42},(_,i)=>{const t=geser(mulai,i);return el('div',{class:(t.startsWith(b)?'':'luar')+(t===h?' kini':'')},el('small',{},String(Number(t.slice(8)))),d.filter(x=>x.tenggat===t).map(x=>el('button',{type:'button',class:x.kol==='Done'?'beres':lewat(x)?'telat':'',title:x.judul,onclick:()=>buka(x)},x.judul)))}))))};
 const timeline=()=>{const r=d.filter(x=>x.tenggat&&x.kol!=='Done'),nama=[...new Set(r.flatMap(x=>x.pics.length?x.pics:['Belum ada PIC']))];
  return el('div',{},el('p',{class:'mute'},'Tugas yang belum selesai, per orang, berurutan menurut tenggat.'),nama.length?nama.map(p=>el('div',{class:'blok'},el('b',{},p),el('div',{class:'garis'},r.filter(x=>p==='Belum ada PIC'?!x.pics.length:x.pics.includes(p)).sort((a,b)=>a.tenggat.localeCompare(b.tenggat)).map(x=>el('button',{type:'button',class:lewat(x)?'telat':'',onclick:()=>buka(x)},el('small',{},tglP(x.tenggat,{day:'numeric',month:'short'})),x.judul))))):el('p',{class:'mute'},'Tidak ada tugas bertenggat.'))};
 return[el('div',{class:'lepas'},el('div',{class:'judulan'},el('p',{class:'mute'},'Kanban, kalender, atau timeline per orang. Butir Checklist Acara ikut muncul di sini dan saling tersinkron.'),el('div',{},tulis&&btn('Kelola Tim',()=>kelolaTim(tim)))),
  el('div',{class:'angka'},el('div',{class:'tab'},['Kanban','Kalender','Timeline'].map(n=>el('button',{type:'button','aria-pressed':String(S.tampil===n),onclick:()=>{S.tampil=n;render()}},n))),
   el('div',{class:'saringT'},pilih(S.pic,[['','Semua Penanggung Jawab'],...tim.map(t=>[t.nama,t.nama])],v=>{S.pic=v;render()},{'aria-label':'Penanggung jawab'}),pilih(S.tkat,[['','Semua Kategori'],['Checklist','Dari Checklist'],...KAT.map(k=>[k,k])],v=>{S.tkat=v;render()},{'aria-label':'Kategori'}),pilih(S.prio,[['','Semua Prioritas'],...PRIO.map(p=>[p,p])],v=>{S.prio=v;render()},{'aria-label':'Prioritas'}),pilih(S.turut,['Tenggat','Prioritas','Terbaru'],v=>{S.turut=v;render()},{'aria-label':'Urutan'}))),
  ({Kanban:kanban,Kalender:kalender,Timeline:timeline})[S.tampil](),
  tulis&&el('button',{type:'button',class:'fab','aria-label':'Tambah tugas',onclick:()=>formTugas()},'+'))]}
