// Riwayat data + download CSV
const rec=[]; // cadangan lokal bila FB_URL kosong
let lastRec=0;
function recLocal(s){
  if(FB_URL||Date.now()-lastRec<10000)return; lastRec=Date.now();
  rec.push({t:Date.now(),temp:s.temp,level:s.level,pump:s.pump,heater:s.heater});
  if(rec.length>2000)rec.shift();
}
async function loadHistory(limit){
  if(!FB_URL)return rec.slice(-limit).reverse();
  const r=await fetch(FB_URL+'/'+FB_NODE+'/history.json?orderBy=%22$key%22&limitToLast='+limit);
  if(!r.ok)throw new Error('HTTP '+r.status);
  const o=await r.json()||{};
  return Object.values(o).filter(x=>x&&x.t).sort((a,b)=>b.t-a.t); // terbaru di atas
}
const fmtT=t=>new Date(t).toLocaleString('sv-SE');
async function showHistory(){
  $('hInfo').textContent='Memuat...';
  try{
    const rows=await loadHistory(+$('hLimit').value);
    $('hBody').innerHTML=rows.slice(0,100).map(r=>'<tr><td>'+fmtT(r.t)+'</td><td>'+(+r.temp).toFixed(1)+'</td><td>'+Math.round(r.level)+'</td><td>'+(r.pump?'RUN':'STOP')+'</td><td>'+(r.heater?'ON':'OFF')+'</td></tr>').join('');
    $('hInfo').textContent=rows.length+' data dari '+(FB_URL?'Firebase':'sesi browser (Firebase belum diisi)')+', tabel menampilkan 100 terbaru';
  }catch(e){$('hInfo').textContent='Gagal memuat riwayat: '+e.message;}
}
async function downloadCSV(){
  try{
    const rows=(await loadHistory(+$('hLimit').value)).reverse(); // lama -> baru
    if(!rows.length){$('hInfo').textContent='Belum ada data untuk diunduh.';return;}
    const lines=['waktu,suhu_c,level_persen,pompa,pemanas'].concat(
      rows.map(r=>[fmtT(r.t),(+r.temp).toFixed(1),Math.round(r.level),r.pump?1:0,r.heater?1:0].join(',')));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.download='aquarium_'+fmtT(Date.now()).replace(/[-: ]/g,'').slice(0,12)+'.csv';
    a.click();URL.revokeObjectURL(a.href);
    $('hInfo').textContent='CSV diunduh: '+rows.length+' baris';
  }catch(e){$('hInfo').textContent='Gagal mengunduh: '+e.message;}
}
$('hRefresh').onclick=showHistory;$('hCsv').onclick=downloadCSV;$('hLimit').onchange=showHistory;
showHistory();setInterval(showHistory,60000);
