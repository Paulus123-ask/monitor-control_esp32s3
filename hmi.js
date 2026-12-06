let S={temp:27,level:70,pump:false,heater:false,mode:'auto'};
let cfg={level:30,tOn:26,tOff:28};
let online=false,sim=true,alarms={},lastPump=0;

function log(msg,cls='n'){const d=document.createElement('div');d.className=cls;
  d.textContent=new Date().toLocaleTimeString('id-ID')+'  '+msg;$('alist').prepend(d);}

async function post(path,body){
  if(sim||ROLE==='viewer')return;
  if(FB_URL){ // kirim perintah lewat Firebase, ESP32 membacanya berkala
    const f=path==='/api/pump'?{pump:body.state}:path==='/api/heater'?{heater:body.state}:body;
    try{await fetch(FB_URL+'/'+FB_NODE+'/cmd.json',{method:'PATCH',body:JSON.stringify(f)});}
    catch(e){log('Gagal kirim perintah ke Firebase','a');}
    return;
  }
  try{const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json','X-Token':TOKEN},body:JSON.stringify(body)});
    if(r.status===401)logout();}
  catch(e){log('Gagal kirim perintah ke ESP32','a');}
}

// Polling di Web Worker agar UI tidak tersendat
const worker=new Worker('js/worker.js');
worker.onmessage=({data:m})=>{
  if(m.status===401)return logout();
  if(m.ok){S=m.data;online=true;sim=false;}else{online=false;sim=true;simulate();}
  render();
};
worker.postMessage({api:API,token:TOKEN,ms:POLL_MS,fb:FB_URL,node:FB_NODE});

function simulate(){ // demo tampilan tanpa ESP32
  S.temp+=(S.heater?0.15:-0.06)+(Math.random()-.5)*.05;
  S.level=Math.min(100,Math.max(0,S.level+(S.pump?3:-0.25)));
  if(S.mode==='auto'){
    if(S.level<cfg.level&&Date.now()-lastPump>15000){S.pump=true;lastPump=Date.now();}
    if(S.pump&&S.level>=cfg.level+20)S.pump=false;
    if(S.temp<cfg.tOn)S.heater=true; if(S.temp>cfg.tOff)S.heater=false;
  }
}

function render(){
  $('link').className='dot '+(online?'on':'sim');
  const stale=online&&S.t&&Date.now()-S.t>120000;
  $('linkTxt').textContent=!online?'SIMULASI (data tidak terdeteksi)':stale?'DATA LAMA (ESP32 mati?)':FB_URL?'FIREBASE ONLINE':'ESP32 ONLINE';
  $('clock').textContent=new Date().toLocaleTimeString('id-ID');
  $('vTemp').textContent=S.temp.toFixed(1)+' °C';
  $('vLvl').textContent=Math.round(S.level)+' %';
  const h=Math.round(200*S.level/100);
  $('water').setAttribute('height',h);$('water').setAttribute('y',352-h);

  const pc=S.pump?'var(--run)':'var(--stop)', hc=S.heater?'#ff7a1a':'var(--stop)';
  $('pumpC').setAttribute('stroke',pc);$('pumpT').setAttribute('fill',pc);$('valve').setAttribute('stroke',pc);
  $('htr').setAttribute('fill',hc);
  document.querySelectorAll('.pipe').forEach(p=>p.classList.toggle('flow',S.pump));
  document.querySelectorAll('.flowline').forEach(p=>p.classList.toggle('flow',S.pump));
  $('pumpS').textContent=S.pump?'RUN':'STOP';$('pumpS').style.fill=S.pump?'var(--run)':'var(--dim)';
  $('htrS').textContent=S.heater?'ON':'OFF';$('htrS').style.fill=S.heater?'#ff7a1a':'var(--dim)';
  $('fpPump').textContent=S.pump?'RUN':'STOP';$('fpHtr').textContent=S.heater?'ON':'OFF';

  const man=S.mode==='manual',ro=ROLE==='viewer';
  $('bAuto').className=man?'':'act mode';$('bMan').className=man?'act mode':'';
  ['pOn','pOff','hOn','hOff'].forEach(i=>$(i).disabled=!man||ro);
  ['bAuto','bMan','save'].forEach(i=>$(i).disabled=ro);
  $('pOn').className=S.pump?'act run':'';$('pOff').className=!S.pump?'act stp':'';
  $('hOn').className=S.heater?'act run':'';$('hOff').className=!S.heater?'act stp':'';

  const act=[];
  [['lvl',S.level<cfg.level,'LT-101 level air rendah'],
   ['tLo',S.temp<cfg.tOn-2,'TT-101 suhu air terlalu rendah'],
   ['tHi',S.temp>cfg.tOff+2,'TT-101 suhu air terlalu tinggi']].forEach(([k,v,m])=>{
    if(v)act.push(m);
    if(v!==!!alarms[k]){alarms[k]=v;log(v?'ALARM '+m:m.split(' ')[0]+' kembali normal',v?'a':'n');}});
  const ac=$('alarmCount');ac.textContent=act.length;ac.hidden=!act.length;
  const lv=$('liveBadge');lv.textContent=online?'LIVE':'SIM';lv.className='bd'+(online?'':' yel');
  const b=$('banner');
  if(act.length){b.className='alarm';b.textContent='ALARM - '+act.join(' | ');}
  else if(man){b.className='warn';b.textContent='PERINGATAN - mode MANUAL aktif, logika otomatis dinonaktifkan';}
  else{b.className='';b.textContent='NORMAL - tidak ada alarm aktif';}

  hist.push([(S.temp-15)*4,S.level]);if(hist.length>60)hist.shift();
  recLocal(S);
  drawTrend();
}

function cmd(path,body,patch){Object.assign(S,patch);post(path,body);render();
  log('Operator: '+path.replace('/api/','')+' '+JSON.stringify(body));}
$('bAuto').onclick=()=>cmd('/api/mode',{mode:'auto'},{mode:'auto'});
$('bMan').onclick=()=>cmd('/api/mode',{mode:'manual'},{mode:'manual'});
$('pOn').onclick=()=>cmd('/api/pump',{state:true},{pump:true});
$('pOff').onclick=()=>cmd('/api/pump',{state:false},{pump:false});
$('hOn').onclick=()=>cmd('/api/heater',{state:true},{heater:true});
$('hOff').onclick=()=>cmd('/api/heater',{state:false},{heater:false});
$('save').onclick=()=>{cfg={level:+$('spLvl').value,tOn:+$('spTOn').value,tOff:+$('spTOff').value};
  post('/api/settings',{levelMin:cfg.level,tempOn:cfg.tOn,tempOff:cfg.tOff});log('Setpoint disimpan','n');};

log('HMI dimulai','n');
