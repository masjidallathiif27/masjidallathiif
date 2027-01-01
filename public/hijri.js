/* Tanggal Hijriah mengikuti Kalender Islam Global 2027 (al-habib.info). Di luar rentang tabel memakai perkiraan Umm al-Qura. Perbarui MULAI setiap tahun. */
window.HIJRI=(()=>{
const BLN=['Muharam','Shafar',"Rabiul Awal","Rabiul Akhir",'Jumadil Ula','Jumadil Akhirah','Rajab',"Sya'ban",'Ramadhan','Syawal','Dzulqaidah','Dzulhijah'];
const MULAI=[['2026-12-10',7,1448],['2027-01-09',8,1448],['2027-02-08',9,1448],['2027-03-10',10,1448],['2027-04-08',11,1448],['2027-05-07',12,1448],['2027-06-06',1,1449],['2027-07-05',2,1449],['2027-08-04',3,1449],['2027-09-02',4,1449],['2027-10-01',5,1449],['2027-10-31',6,1449],['2027-11-29',7,1449],['2027-12-29',8,1449]];
const AKHIR='2028-01-26',um=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
return t=>{const d=new Date(String(t).slice(0,10)+'T00:00Z');if(isNaN(d))return'';
 const iso=d.toISOString().slice(0,10),m=iso<=AKHIR&&MULAI.filter(x=>x[0]<=iso).pop();
 if(m)return(Math.round((d-new Date(m[0]+'T00:00Z'))/864e5)+1)+' '+BLN[m[1]-1]+' '+m[2]+' H';
 const p=Object.fromEntries(um.formatToParts(d).map(x=>[x.type,x.value]));return p.day+' '+BLN[p.month-1]+' '+parseInt(p.year)+' H'}})();
/* Adzan Dzuhur Kota Bandung (WIB): saat matahari melintasi meridian ditambah ihtiyat; cocok dengan jadwal Kemenag, pola jadwal Kemenag. */
window.DZUHUR=t=>{const d=Date.parse(String(t).slice(0,10)+'T05:00Z');if(isNaN(d))return'';
 const r=Math.PI/180,T=(d/864e5+2440587.5-2451545)/36525,L=(280.46646+36000.76983*T)%360*r,M=(357.52911+35999.05029*T)*r,e=.016708634-.000042037*T,y=Math.tan((23.439291-.0130042*T)*r/2)**2;
 const eot=4/r*(y*Math.sin(2*L)-2*e*Math.sin(M)+4*e*y*Math.sin(M)*Math.cos(2*L)-y*y*Math.sin(4*L)/2-1.25*e*e*Math.sin(2*M));
 const m=Math.ceil(720-4*107.6098-eot+420)+3;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
