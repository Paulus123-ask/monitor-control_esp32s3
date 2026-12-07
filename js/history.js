// Riwayat data + download CSV (disimpan di browser ini lewat localStorage)
const HKEY='aquaiot_hist_'+(typeof MQTT_PREFIX!=='undefined'?MQTT_PREFIX:'local');
let rec=[];try{rec=JSON.parse(localStorage.getItem(HKEY)||'[]');}catch(e){}
let lastRec=0;
const useFB=()=>!!(FB_URL&&FB_API_KEY)&&!sessionStorage.getItem('demo');
function recLocal(s){ // cadangan lokal bila Firebase belum diisi
  if(useFB()||!online||Date.now()-lastRec<30000)return;lastRec=Date.now();
  rec.push({t:Date.now(),temp:s.temp,level:s.level,pump:s.pump,fan:s.fan});
  if(rec.length>5000)rec.shift();
  try{localStorage.setItem(HKEY,JSON.stringify(rec));}catch(e){}
}
async function loadHistory(limit){ // terbaru di atas
  if(!useFB())return rec.slice(-limit).reverse();
  const r=await fetch(FB_URL+'/'+FB_NODE+'/history.json?orderBy=%22$key%22&limitToLast='+limit+'&auth='+await fbToken());
  if(!r.ok)throw new Error('HTTP '+r.status);
  const o=await r.json()||{};
  return Object.values(o).filter(x=>x&&x.t).sort((a,b)=>b.t-a.t);
}
const fmtT=t=>new Date(t).toLocaleString('sv-SE');
async function showHistory(){
  let rows;try{rows=await loadHistory(+$('hLimit').value);}catch(e){$('hInfo').textContent='Gagal memuat riwayat: '+e.message;return;}
  $('hBody').innerHTML=rows.slice(0,100).map(r=>'<tr><td>'+fmtT(r.t)+'</td><td>'+(+r.temp).toFixed(1)+'</td><td>'+Math.round(r.level)+'</td><td>'+(r.pump?'RUN':'STOP')+'</td><td>'+(r.fan?'ON':'OFF')+'</td></tr>').join('');
  $('hInfo').textContent=rows.length+' data dari '+(useFB()?'Firebase (per menit)':'browser ini')+', tabel menampilkan 100 terbaru';
}
async function downloadCSV(){
  let rows;try{rows=(await loadHistory(+$('hLimit').value)).reverse();}catch(e){$('hInfo').textContent='Gagal mengunduh: '+e.message;return;} // lama -> baru
  if(!rows.length){$('hInfo').textContent='Belum ada data untuk diunduh.';return;}
  const lines=['waktu,suhu_c,level_persen,pompa,kipas'].concat(
    rows.map(r=>[fmtT(r.t),(+r.temp).toFixed(1),Math.round(r.level),r.pump?1:0,r.fan?1:0].join(',')));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='aquarium_'+fmtT(Date.now()).replace(/[-: ]/g,'').slice(0,12)+'.csv';
  a.click();URL.revokeObjectURL(a.href);
  $('hInfo').textContent='CSV diunduh: '+rows.length+' baris';
}
$('hRefresh').onclick=showHistory;$('hCsv').onclick=downloadCSV;$('hLimit').onchange=showHistory;
showHistory();setInterval(showHistory,300000); // otomatis tiap 5 menit, hemat kuota
