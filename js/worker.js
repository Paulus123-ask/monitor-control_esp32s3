// Web Worker: polling HTTP /api/sensors (mode tanpa MQTT)
let timer=null;
onmessage=({data:c})=>{
  clearInterval(timer);
  const tick=async()=>{
    try{
      const r=await fetch(c.api+'/api/sensors',{cache:'no-store',headers:{'X-Token':c.token}});
      if(r.status===401)return postMessage({ok:false,status:401});
      if(!r.ok)throw 0;
      postMessage({ok:true,status:200,data:await r.json()});
    }catch(e){postMessage({ok:false,status:0});}
  };
  tick();timer=setInterval(tick,c.ms);
};
