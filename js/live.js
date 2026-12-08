// MQTT over WebSocket: terima data dari ESP32, kirim perintah
let mq=null,espOn=false,lastState=0;
if(MQTT_URL&&typeof mqtt!=='undefined'){
  mq=mqtt.connect(MQTT_URL,{clientId:'web-'+Math.random().toString(16).slice(2,8),username:MQTT_USER||undefined,password:MQTT_PASS||undefined,reconnectPeriod:3000});
  mq.on('connect',()=>mq.subscribe([MQTT_PREFIX+'/state',MQTT_PREFIX+'/status']));
  mq.on('message',(t,p)=>{
    const s=p.toString();
    if(t.endsWith('/status')){espOn=s==='online';if(!espOn)onData({ok:false,status:0});return;}
    if(!espOn)return;   // abaikan data lama saat ESP32 mati
    try{const d=JSON.parse(s);d.t=lastState=Date.now();onData({ok:true,status:200,data:d});}catch(e){}
  });
  mq.on('close',()=>{espOn=false;onData({ok:false,status:0});});
  // saat ESP32 offline: tampilan tetap hidup (simulasi)
  setInterval(()=>{if(!online)onData({ok:false,status:0});},POLL_MS);
}
function mqttSend(obj){if(mq&&mq.connected)mq.publish(MQTT_PREFIX+'/cmd',JSON.stringify(obj));}
