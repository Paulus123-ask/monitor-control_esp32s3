let S={temp:27,level:70,pump:false,fan:false,mode:'auto'};
let cfg={level:30,tOn:30};
let online=false,sim=true,alarms={},lastPump=0;

function log(msg,cls='n'){const d=document.createElement('div');d.className=cls;
  d.textContent=new Date().toLocaleTimeString('id-ID')+'  '+msg;$('alist').prepend(d);}

async function post(path,body){
  if(sim||ROLE==='viewer')return;
  if(MQTT_URL){ // perintah dikirim lewat MQTT
    mqttSend(path==='/api/pump'?{pump:body.state}:path==='/api/fan'?{fan:body.state}:body);
    return;
  }
  try{const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json','X-Token':TOKEN},body:JSON.stringify(body)});
    if(r.status===401)logout();}
  catch(e){log('Gagal kirim perintah ke ESP32','a');}
}

// Data masuk dari MQTT (live.js) atau polling HTTP lewat Web Worker
function onData(m){
  if(m.status===401)return logout();
  if(m.ok){S=m.data;online=true;sim=false;}else{online=false;sim=true;simulate();}
  render();
}
if(!MQTT_URL){
  const worker=new Worker('js/worker.js');
  worker.onmessage=({data:m})=>onData(m);
  worker.postMessage({api:API,token:TOKEN,ms:POLL_MS});
}

function simulate(){ // demo tampilan tanpa ESP32
  S.temp+=(S.fan?-0.15:0.06)+(Math.random()-.5)*.05;
  S.level=Math.min(100,Math.max(0,S.level+(S.pump?3:-0.25)));
  if(S.mode==='auto'){
    if(S.level<cfg.level&&Date.now()-lastPump>15000){S.pump=true;lastPump=Date.now();}
    if(S.pump&&S.level>=cfg.level+20)S.pump=false;
    S.fan=S.temp>cfg.tOn;
  }
}

function render(){
  $('link').className='dot '+(online?'on':'sim');
  const stale=online&&S.t&&Date.now()-S.t>120000;
  $('linkTxt').textContent=!online?'SIMULASI (data tidak terdeteksi)':stale?'DATA LAMA (ESP32 mati?)':MQTT_URL?'MQTT ONLINE':'ESP32 ONLINE';
  $('clock').textContent=new Date().toLocaleTimeString('id-ID');
  $('vTemp').textContent=S.temp.toFixed(1)+' °C';
  $('vLvl').textContent=Math.round(S.level)+' %';
  const h=Math.round(200*S.level/100);
  $('water').setAttribute('height',h);$('water').setAttribute('y',352-h);

  const pc=S.pump?'var(--run)':'var(--stop)', hc=S.fan?'var(--run)':'var(--stop)';
  $('pumpC').setAttribute('stroke',pc);$('pumpT').setAttribute('fill',pc);$('valve').setAttribute('stroke',pc);
  $('fanC').setAttribute('stroke',hc);$('fanB').setAttribute('stroke',hc);$('fanB').classList.toggle('on',S.fan);
  document.querySelectorAll('.pipe').forEach(p=>p.classList.toggle('flow',S.pump));
  document.querySelectorAll('.flowline').forEach(p=>p.classList.toggle('flow',S.pump));
  $('pumpS').textContent=S.pump?'RUN':'STOP';$('pumpS').style.fill=S.pump?'var(--run)':'var(--dim)';
  $('fanS').textContent=S.fan?'ON':'OFF';$('fanS').style.fill=S.fan?'var(--run)':'var(--dim)';
  $('fpPump').textContent=S.pump?'RUN':'STOP';$('fpFan').textContent=S.fan?'ON':'OFF';

  const man=S.mode==='manual',ro=ROLE==='viewer';
  $('bAuto').className=man?'':'act mode';$('bMan').className=man?'act mode':'';
  ['pOn','pOff','fOn','fOff'].forEach(i=>$(i).disabled=!man||ro);
  ['bAuto','bMan','save'].forEach(i=>$(i).disabled=ro);
  $('pOn').className=S.pump?'act run':'';$('pOff').className=!S.pump?'act stp':'';
  $('fOn').className=S.fan?'act run':'';$('fOff').className=!S.fan?'act stp':'';

  const act=[];
  [['lvl',S.level<cfg.level-(alarms.lvl?5:10),'LT-101 level air rendah'],   // ganti
   ['tLo',S.temp<20,'TT-101 suhu air terlalu rendah'],                      // ganti
   ['tHi',S.temp>cfg.tOn+2,'TT-101 suhu air terlalu tinggi']].forEach(([k,v,m])=>{   // ganti
    if(v)act.push(m);                                                       // biarkan
    if(v!==!!alarms[k]){alarms[k]=v;log(v?'ALARM '+m:m.split(' ')[0]+' kembali normal',v?'a':'n');}});
  const ac=$('alarmCount');ac.textContent=act.length;ac.hidden=!act.length;
  const lv=$('liveBadge');lv.textContent=online?'LIVE':'SIM';lv.className='bd'+(online?'':' yel');
  const b=$('banner');
  if(act.length){b.className='alarm';b.textContent='ALARM - '+act.join(' | ');}
  else if(man){b.className='warn';b.textContent='PERINGATAN - mode MANUAL aktif, logika otomatis dinonaktifkan';}
  else{b.className='';b.textContent='NORMAL - tidak ada alarm aktif';}

  pushTick(S.temp,S.level);
  recLocal(S);
  drawTrend();
}

function cmd(path,body,patch){Object.assign(S,patch);post(path,body);render();
  log('Operator: '+path.replace('/api/','')+' '+JSON.stringify(body));}
$('bAuto').onclick=()=>cmd('/api/mode',{mode:'auto'},{mode:'auto'});
$('bMan').onclick=()=>cmd('/api/mode',{mode:'manual'},{mode:'manual'});
$('pOn').onclick=()=>cmd('/api/pump',{state:true},{pump:true});
$('pOff').onclick=()=>cmd('/api/pump',{state:false},{pump:false});
$('fOn').onclick=()=>cmd('/api/fan',{state:true},{fan:true});
$('fOff').onclick=()=>cmd('/api/fan',{state:false},{fan:false});
$('save').onclick=()=>{cfg={level:+$('spLvl').value,tOn:+$('spTOn').value};
  post('/api/settings',{levelMin:cfg.level,tempOn:cfg.tOn});log('Setpoint disimpan','n');};

log('HMI dimulai','n');

log('HMI dimulai','n');
