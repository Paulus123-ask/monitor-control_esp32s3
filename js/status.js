// Halaman Status Sistem
function setSt(id,teks,ok){const e=$(id);e.textContent=teks;e.style.color=ok?'var(--run)':'var(--dim)';}
function cekStatus(){
  const mqOk=!!(mq&&mq.connected), segar=Date.now()-lastState<10000;
  setSt('stMq',mqOk?'TERHUBUNG':'TERPUTUS',mqOk);
  if(!mqOk)setSt('stEsp','TIDAK DIKETAHUI',false);
  else setSt('stEsp',espOn&&segar?'ONLINE':'OFFLINE',espOn&&segar);
  $('stLast').textContent=lastState?new Date(lastState).toLocaleTimeString('id-ID'):'belum ada';
}
async function cekFirebase(){
  if(!useFB())return setSt('stFb','BELUM DIATUR / MODE DEMO',false);
  try{
    const r=(await loadHistory(1))[0];
    if(!r)return setSt('stFb','TERHUBUNG, belum ada data',false);
    const baru=Date.now()-r.t<150000;
    setSt('stFb',(baru?'AKTIF':'TIDAK ADA DATA BARU')+' (terakhir '+fmtT(r.t)+')',baru);
  }catch(e){setSt('stFb','GAGAL: '+e.message,false);}
}
cekStatus();setInterval(cekStatus,2000);
cekFirebase();setInterval(cekFirebase,30000);
