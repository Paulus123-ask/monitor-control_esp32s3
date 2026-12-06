// Web Worker: ambil data terkini (Firebase atau ESP32 langsung)
let timer=null;
onmessage=({data:c})=>{
  clearInterval(timer);
  const tick=async()=>{
    try{
      if(c.fb){
        const r=await fetch(c.fb+'/'+c.node+'/now.json',{cache:'no-store'});
        const d=r.ok?await r.json():null;
        if(!d)throw 0;
        return postMessage({ok:true,status:200,data:d});
      }
      const r=await fetch(c.api+'/api/sensors',{cache:'no-store',headers:{'X-Token':c.token}});
      if(r.status===401)return postMessage({ok:false,status:401});
      if(!r.ok)throw 0;
      postMessage({ok:true,status:200,data:await r.json()});
    }catch(e){postMessage({ok:false,status:0});}
  };
  tick();timer=setInterval(tick,c.ms);
};
