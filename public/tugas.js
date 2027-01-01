/* Checklist Acara dan Tugas pengurus. */
const PENULIS_T=['ketua','sekretariat','bendahara','panitia','konten','operasional'],PENGHAPUS_T=['ketua','sekretariat','panitia'];
const TEMPLAT={
 'Kosong':[],
 'Kajian / Majelis Ilmu':[['Persiapan','Konfirmasi pemateri'],['Persiapan','Sebar poster dan pengumuman'],['Persiapan','Siapkan konsumsi'],['Hari H','Cek pengeras suara dan mikrofon'],['Hari H','Rapikan dan bersihkan ruangan'],['Hari H','Dokumentasi'],['Sesudah acara','Bereskan ruangan'],['Sesudah acara','Laporkan biaya ke bendahara']],
 "Shalat Jum'at":[['Persiapan','Konfirmasi imam dan khatib'],['Persiapan',"Siapkan Laporan Pengumuman Jum'at"],['Hari H','Cek pengeras suara'],['Hari H','Karpet dan tempat wudhu bersih'],['Hari H','Siapkan kencleng dan penitipan alas kaki'],['Sesudah acara','Hitung dan catat kencleng']],
 'Program Ramadhan':[['Persiapan','Bentuk panitia dan pembagian tugas'],['Persiapan','Susun jadwal imam dan penceramah'],['Persiapan','Buka penerimaan sedekah iftar dan sahur'],['Hari H','Terima dan data kiriman makanan'],['Hari H','Atur distribusi iftar dan sahur'],['Sesudah acara','Laporan penerimaan dan penyaluran']]};
const TAHAP=['Persiapan','Hari H','Sesudah acara'],STAT=['Belum','Dikerjakan','Selesai'],PRIO=['Tinggi','Sedang','Rendah'];
const opsT={required:false},bersih=v=>{for(const k in v)v[k]=String(v[k]).trim()||null;return v};
const batang=(s,n)=>el('div',{class:'maju'},el('div',{},el('i',{style:'width:'+(n?Math.round(s/n*100):0)+'%'})),el('span',{class:'mute'},s+' dari '+n+' selesai'));
const ubahT=(t,id,v)=>act(()=>q(db.from(t).update(v).eq('id',id).select()));
const hapusT=(t,id,tanya)=>confirm(tanya)&&act(()=>q(db.from(t).delete().eq('id',id).select()));
let acaraBuka=null,saringPic='';

async function lihatCeklis(){
 const[a,it]=await Promise.all([semua('ceklis_acara','tanggal'),semua('ceklis_item','id',true)]),tulis=boleh(...PENULIS_T),hapus=boleh(...PENGHAPUS_T),milik=id=>it.filter(x=>x.acara_id===id);
 const baru=tulis&&form([field('Nama acara','nama',{maxlength:120}),field('Tanggal','tanggal',{type:'date',value:hariIni()}),field('Tempat (opsional)','tempat',{maxlength:120,...opsT}),field('Mulai dari daftar','templat',{options:Object.keys(TEMPLAT)})],'Tambah acara',async v=>{const{templat,...d}=bersih(v),[x]=await q(db.from('ceklis_acara').insert(d).select());
  if(TEMPLAT[templat]?.length)await q(db.from('ceklis_item').insert(TEMPLAT[templat].map(([tahap,isi])=>({acara_id:x.id,tahap,isi}))).select());acaraBuka=x.id;return[x]});
 const kartu=x=>{const m=milik(x.id),s=m.filter(i=>i.selesai).length;
  const d=el('details',{class:'acara',open:acaraBuka===x.id,ontoggle:e=>{if(e.target.open)acaraBuka=x.id}},el('summary',{},el('b',{},x.nama),el('span',{class:'mute'},[tglP(x.tanggal),window.HIJRI(x.tanggal),x.tempat].filter(Boolean).join(' · ')),batang(s,m.length)),
   TAHAP.map(t=>{const r=m.filter(i=>i.tahap===t);return r.length&&el('div',{},el('h3',{},t),r.map(i=>el('div',{class:'butir'+(i.selesai?' beres':'')},el('label',{},el('input',{type:'checkbox',checked:i.selesai,disabled:!tulis,onchange:e=>ubahT('ceklis_item',i.id,{selesai:e.target.checked,selesai_pada:e.target.checked?new Date().toISOString():null})}),el('span',{},i.isi,i.pic&&el('small',{class:'mute'},' · '+i.pic))),hapus&&btn('Hapus',()=>hapusT('ceklis_item',i.id,'Hapus butir "'+i.isi+'"?')))))}),
   tulis&&form([field('Tambah butir','isi',{maxlength:200}),field('Tahap','tahap',{options:TAHAP}),field('PIC (opsional)','pic',{maxlength:80,...opsT})],'Tambah',v=>q(db.from('ceklis_item').insert({...bersih(v),acara_id:x.id}).select())),
   hapus&&btn('Hapus acara',()=>hapusT('ceklis_acara',x.id,'Hapus acara "'+x.nama+'" beserta seluruh checklist-nya?')));
  return d};
 return[el('h2',{},'Checklist Acara'),el('p',{class:'mute'},'Buat acara, pilih daftar awal, lalu centang yang sudah beres.'),baru,a.length?a.map(kartu):el('p',{},'Belum ada acara.')].flat()}

async function lihatTugas(){
 const d=await semua('tugas','id'),tulis=boleh(...PENULIS_T),hapus=boleh(...PENGHAPUS_T),r=edit?.t==='tugas'?d.find(x=>x.id===edit.id):null,h=hariIni();
 const f=tulis&&form([field('Judul tugas','judul',{maxlength:160,value:r?.judul}),field('PIC (opsional)','pic',{maxlength:80,value:r?.pic,...opsT}),field('No. WA PIC (opsional)','wa',{inputmode:'tel',maxlength:20,value:r?.wa,...opsT}),field('Tenggat (opsional)','tenggat',{type:'date',value:r?.tenggat,...opsT}),field('Prioritas','prioritas',{options:PRIO,value:r?.prioritas||'Sedang'}),field('Status','status',{options:STAT,value:r?.status||'Belum'}),field('Uraian (opsional)','uraian',{area:true,maxlength:1000,value:r?.uraian,...opsT})],r?'Simpan perubahan':'Tambah tugas',v=>{bersih(v);return q(r?db.from('tugas').update(v).eq('id',r.id).select():db.from('tugas').insert(v).select())},r&&(()=>{edit=null;render()}));
 const pics=[...new Set(d.map(x=>x.pic).filter(Boolean))].sort(),sel=el('select',{onchange:e=>{saringPic=e.target.value;render()}},el('option',{value:''},'Semua PIC'),pics.map(p=>el('option',{value:p,selected:p===saringPic},p)));
 const tampil=d.filter(x=>!saringPic||x.pic===saringPic).sort((a,b)=>PRIO.indexOf(a.prioritas)-PRIO.indexOf(b.prioritas)||(a.tenggat||'9999').localeCompare(b.tenggat||'9999'));
 const kartu=x=>{const lewat=x.tenggat&&x.tenggat<h&&x.status!=='Selesai',i=STAT.indexOf(x.status);
  return el('div',{class:'tugas'},el('span',{class:'cip '+{Tinggi:'tolak',Sedang:'tunggu',Rendah:'biru'}[x.prioritas]},x.prioritas),el('b',{},x.judul),x.uraian&&el('p',{},x.uraian),el('small',{class:lewat?'lewat':'mute'},[x.pic||'Belum ada PIC',x.tenggat&&(lewat?'Lewat tenggat ':'Tenggat ')+tglP(x.tenggat)].filter(Boolean).join(' · ')),
   el('div',{},tulis&&i>0&&btn('← '+STAT[i-1],()=>ubahT('tugas',x.id,{status:STAT[i-1]})),tulis&&i<2&&btn(STAT[i+1]+' →',()=>ubahT('tugas',x.id,{status:STAT[i+1]})),tulis&&btn('Edit',async()=>{edit={t:'tugas',id:x.id};await render();$('form.ubah')?.scrollIntoView({block:'center'})}),
    x.wa&&x.status!=='Selesai'&&tombolWa(x.wa,x.pic||'', "Assalamu'alaikum "+(x.pic||'')+', mengingatkan tugas: '+x.judul+(x.tenggat?' (tenggat '+tglP(x.tenggat)+')':'')+'. Jazakallahu khairan.','Ingatkan WA'),hapus&&btn('Hapus',()=>hapusT('tugas',x.id,'Hapus tugas "'+x.judul+'"?'))))};
 return[el('h2',{},'Tugas'),f,el('div',{class:'saring'},el('label',{},'Tampilkan PIC',sel)),el('div',{class:'papan'},STAT.map(s=>{const k=tampil.filter(x=>x.status===s);return el('section',{},el('h3',{},s+' ('+k.length+')'),k.length?k.map(kartu):el('p',{class:'mute'},'Kosong'))}))]}
