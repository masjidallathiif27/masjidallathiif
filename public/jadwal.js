/* Jadwal sholat Kota Bandung (WIB), hitung mundur, dan jadwal pekanan. Dipakai web publik, layar TV, dan admin. Butuh hijri.js. */
window.JADWAL=(()=>{
const LAT=-6.9069,LON=107.6098,r=Math.PI/180,WAKTU=[['imsak','Imsak'],['subuh','Subuh'],['syuruq','Syuruq'],['dhuha','Dhuha'],['dzuhur','Dzuhur'],['ashar','Ashar'],['maghrib','Maghrib'],['isya','Isya']],ADZAN=['subuh','dzuhur','ashar','maghrib','isya'];
const kini=()=>new Date(Date.now()+252e5),hariIni=()=>kini().toISOString().slice(0,10),geser=(t,n)=>new Date(Date.parse(t+'T00:00Z')+n*864e5).toISOString().slice(0,10),selisih=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const jm=m=>{m=((m%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
/* Perhitungan astronomis: Subuh 20 derajat, Isya 18 derajat, Ashar bayangan satu kali, terbit/terbenam memakai ketinggian Bandung (1,8 derajat), ditambah ihtiyat. */
function sholat(iso,koreksi={}){
 const n=Date.parse(iso+'T05:00Z')/864e5+2440587.5-2451545,g=(357.529+.98560028*n)*r,q=280.459+.98564736*n,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=(23.439-36e-8*n)*r;
 const dek=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/r/15,eot=((q/15-ra)%24+36)%24-12,siang=720-LON*4-eot*60+420;
 const sudut=tinggi=>Math.acos((Math.sin(tinggi*r)-Math.sin(LAT*r)*Math.sin(dek))/(Math.cos(LAT*r)*Math.cos(dek)))/r*4;
 const ashar=Math.atan(1/(1+Math.tan(Math.abs(LAT*r-dek))))/r;
 const subuh=Math.ceil(siang-sudut(-20))+2;
 const m={imsak:subuh-10,subuh,syuruq:Math.floor(siang-sudut(-1.8))-2,dhuha:Math.ceil(siang-sudut(4.5))+2,dzuhur:Math.ceil(siang)+3,ashar:Math.ceil(siang+sudut(ashar))+2,maghrib:Math.ceil(siang+sudut(-1.8))+2,isya:Math.ceil(siang+sudut(-18))+2};
 for(const k in m)m[k]+=Number(koreksi[k]||0);
 return Object.fromEntries(Object.entries(m).map(([k,v])=>[k,jm(v)]))}
const detikDari=t=>{const[h,m]=t.split(':');return h*3600+m*60};
const detikKini=()=>{const d=kini();return d.getUTCHours()*3600+d.getUTCMinutes()*60+d.getUTCSeconds()};
/* adzan berikutnya (Imsak, Syuruq, Dhuha bukan waktu adzan) */
function berikut(koreksi){const h=hariIni(),s=detikKini();for(const[t,tambah]of[[h,0],[geser(h,1),86400]]){const j=sholat(t,koreksi);for(const[k,n]of WAKTU)if(ADZAN.includes(k)&&detikDari(j[k])+tambah>s)return{kunci:k,nama:n,jam:j[k],sisa:detikDari(j[k])+tambah-s}}}
const mundur=s=>[s/3600|0,(s%3600)/60|0,s%60].map(x=>String(x).padStart(2,'0')).join(':');
const tgl=(t,o={day:'numeric',month:'long',year:'numeric'})=>new Date(t+'T00:00Z').toLocaleDateString('id-ID',{timeZone:'UTC',...o});
/* hari besar yang belum lewat, terdekat dulu */
const menuju=rows=>{const h=hariIni();return rows.filter(x=>(x.sampai||x.tanggal)>=h).sort((a,b)=>a.tanggal.localeCompare(b.tanggal)).map(x=>({...x,sisa:selisih(h,x.tanggal)}))};
const labelSisa=x=>x.sisa>0?x.sisa+' hari lagi':x.sisa===0?'Hari ini':'Sedang berlangsung';
const rentangTgl=x=>x.sampai&&x.sampai!==x.tanggal?tgl(x.tanggal,{day:'numeric',month:'short'})+' - '+tgl(x.sampai):tgl(x.tanggal,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
/* kegiatan rutin 7 hari ke depan */
const kena=(x,t)=>{const d=new Date(t+'T00:00Z');if(x.hari!==d.getUTCDay())return false;if(!x.pekan)return true;const hij=x.pekan[0]==='H',n=Math.ceil((hij?parseInt(window.HIJRI(t)):d.getUTCDate())/7);return x.pekan.replace('H','').split(',').includes(String(n))};
const pekanIni=rows=>Array.from({length:7},(_,i)=>geser(hariIni(),i)).map(t=>({tanggal:t,acara:rows.filter(x=>kena(x,t)).sort((a,b)=>a.mulai.localeCompare(b.mulai))})).filter(h=>h.acara.length);
/* Ayyamul Bidh: 13-15 tiap bulan Hijriah; Ramadhan dilewati, 13 Dzulhijah (Tasyrik) tidak dipuasai */
const ayyamulBidh=(jumlah=3)=>{const h=hariIni(),out=[];for(let i=-3;i<500&&out.length<=jumlah;i++){const t=geser(h,i),m=window.HIJRI(t).match(/^(\d+) (.+) H$/);if(!m)continue;const d=+m[1],bulan=m[2];
 if(d<13||d>15||bulan.startsWith('Ramadhan')||(d===13&&bulan.startsWith('Dzulhijah')))continue;const x=out[out.length-1];if(x&&x.bulan===bulan)x.sampai=t;else out.push({bulan,nama:'Ayyamul Bidh '+bulan,hijriah:(bulan.startsWith('Dzulhijah')?'14-15 ':'13-15 ')+bulan+' H',tanggal:t,sampai:t})}
 return menuju(out).slice(0,jumlah)};
return{ADZAN,ayyamulBidh,WAKTU,kini,hariIni,geser,selisih,sholat,berikut,mundur,tgl,menuju,labelSisa,rentangTgl,pekanIni,detikDari,detikKini}})();
