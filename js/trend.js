// Grafik gaya trading: candlestick OHLC untuk suhu & level air
const ticks=[];                         // {t,temp,level} tiap data masuk
const SER={temp:{n:'Suhu air',u:'°C',d:1},level:{n:'Level air',u:'%',d:0}};
const cs={ser:'temp',tf:30,type:'candle',simHist:false};
let hover=null,seeded=false,cache={k:'',v:[]};
const UP='#26a69a',DN='#ef5350',STEP=9;

function pushTick(temp,level){
  if(!seeded){seeded=true;seedHistory(temp,level);}
  ticks.push({t:Date.now(),temp,level});
  if(ticks.length>20000)ticks.shift();
}
function seedHistory(temp,level){
  const first=ticks.length?ticks[0].t:Date.now(),old=[];
  if(typeof rec!=='undefined'&&rec.length&&!(typeof useFB==='function'&&useFB()))
    rec.forEach(r=>{if(r.t<first)old.push({t:r.t,temp:+r.temp,level:+r.level});});
  if(!old.length&&typeof online!=='undefined'&&!online){ // mode simulasi: isi riwayat contoh agar grafik tidak kosong
    cs.simHist=true;const N=1080,now=Date.now();let t0=temp,l0=level;
    for(let i=N;i>=1;i--){
      old.push({t:now-i*10000,
        temp:t0+0.9*Math.sin(i/70)+0.5*Math.sin(i/23)+(Math.random()-.5)*0.15,
        level:Math.min(100,Math.max(5,l0-12+22*Math.sin(i/55)+(Math.random()-.5)*1.5))});
    }
  }
  ticks.unshift(...old);
}
function getCandles(){
  const key=ticks.length+'|'+cs.ser+'|'+cs.tf;
  if(cache.k===key)return cache.v;
  const ms=cs.tf*1000,out=[];let cur=null;
  for(const p of ticks){
    const b=Math.floor(p.t/ms)*ms,v=p[cs.ser];
    if(!cur||cur.t!==b){cur={t:b,o:v,h:v,l:v,c:v};out.push(cur);}
    else{if(v>cur.h)cur.h=v;if(v<cur.l)cur.l=v;cur.c=v;}
  }
  cache={k:key,v:out};return out;
}
const p2=n=>String(n).padStart(2,'0');
function fmtClock(t,sec){const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())+(sec?':'+p2(d.getSeconds()):'');}
function niceStep(range,n){const r=range/n,m=Math.pow(10,Math.floor(Math.log10(r))),f=r/m;return(f<1.5?1:f<3?2:f<7?5:10)*m;}

function drawTrend(){
  const c=$('trend');if(!c)return;
  const r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  if(!r.width)return;
  const W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const w=r.width,h=r.height,pL=6,pR=60,pT=8,pB=20,pw=w-pL-pR,ph=h-pT-pB,dec=SER[cs.ser].d;
  g.clearRect(0,0,w,h);g.fillStyle='#161a1e';g.fillRect(0,0,w,h);
  g.font='11px "Segoe UI",Tahoma,Arial,sans-serif';

  const all=getCandles(),n=Math.max(5,Math.floor((pw-6)/STEP)),vis=all.slice(-n);
  if(!vis.length){g.fillStyle='#8d99a5';g.textAlign='center';g.fillText('Menunggu data...',w/2,h/2);updateOhlc(null,null);return;}

  // skala Y
  let lo=Math.min(...vis.map(k=>k.l)),hi=Math.max(...vis.map(k=>k.h));
  const minSpan=cs.ser==='temp'?0.5:5;
  if(hi-lo<minSpan){const m=(hi+lo)/2;lo=m-minSpan/2;hi=m+minSpan/2;}
  const pad=(hi-lo)*0.12;lo-=pad;hi+=pad;
  if(cs.ser==='level'){lo=Math.max(0,lo);hi=Math.min(100,hi);}
  const Y=v=>pT+ph*(1-(v-lo)/(hi-lo)),V=y=>lo+(hi-lo)*(1-(y-pT)/ph);
  const xAt=j=>w-pR-6-(vis.length-1-j)*STEP-STEP/2;

  // grid + sumbu harga (kanan)
  const st=niceStep(hi-lo,5);g.textAlign='left';g.textBaseline='middle';g.lineWidth=1;
  for(let v=Math.ceil(lo/st)*st;v<=hi;v+=st){
    const y=Math.round(Y(v))+.5;g.strokeStyle='#262d34';g.beginPath();g.moveTo(pL,y);g.lineTo(w-pR,y);g.stroke();
    g.fillStyle='#8d99a5';g.fillText(v.toFixed(dec),w-pR+6,y);
  }
  // sumbu waktu (bawah)
  g.textAlign='center';g.textBaseline='top';const every=Math.ceil(90/STEP);
  for(let j=vis.length-1;j>=0;j-=every){
    const x=Math.round(xAt(j))+.5;g.strokeStyle='#20262c';g.beginPath();g.moveTo(x,pT);g.lineTo(x,pT+ph);g.stroke();
    g.fillStyle='#8d99a5';g.fillText(fmtClock(vis[j].t,cs.tf<60),x,h-pB+5);
  }
  g.strokeStyle='#3a434c';g.strokeRect(pL+.5,pT+.5,pw,ph);

  // garis setpoint (seperti alert di aplikasi trading)
  if(typeof cfg!=='undefined'){
    const lines=cs.ser==='temp'?[[cfg.tOn,'Kipas ON']  ,[cfg.tOff,'Kipas OFF']]:[[cfg.level,'Pompa isi']];
    g.setLineDash([4,4]);g.textAlign='left';g.textBaseline='bottom';
    lines.forEach(([v,lb])=>{if(v<lo||v>hi)return;const y=Math.round(Y(v))+.5;
      g.strokeStyle='#f2b01e99';g.beginPath();g.moveTo(pL,y);g.lineTo(w-pR,y);g.stroke();
      g.fillStyle='#f2b01e';g.fillText(lb+' '+v,pL+4,y-2);});
    g.setLineDash([]);
  }

  // candle / garis
  if(cs.type==='candle'){
    vis.forEach((k,j)=>{
      const x=xAt(j),up=k.c>=k.o,col=up?UP:DN;g.strokeStyle=col;g.fillStyle=col;
      g.beginPath();g.moveTo(Math.round(x)+.5,Y(k.h));g.lineTo(Math.round(x)+.5,Y(k.l));g.stroke();
      const yo=Y(k.o),yc=Y(k.c);g.fillRect(x-STEP/2+1.5,Math.min(yo,yc),STEP-3,Math.max(1,Math.abs(yo-yc)));
    });
  }else{
    g.beginPath();vis.forEach((k,j)=>{const x=xAt(j),y=Y(k.c);j?g.lineTo(x,y):g.moveTo(x,y);});
    g.strokeStyle='#4d8dff';g.lineWidth=2;g.stroke();g.lineWidth=1;
    g.lineTo(xAt(vis.length-1),pT+ph);g.lineTo(xAt(0),pT+ph);g.closePath();
    const gr=g.createLinearGradient(0,pT,0,pT+ph);gr.addColorStop(0,'#4d8dff44');gr.addColorStop(1,'#4d8dff00');g.fillStyle=gr;g.fill();
  }

  // harga terakhir
  const last=vis[vis.length-1],lc=last.c>=last.o?UP:DN,ly=Math.round(Y(last.c))+.5;
  g.setLineDash([2,3]);g.strokeStyle=lc;g.beginPath();g.moveTo(pL,ly);g.lineTo(w-pR,ly);g.stroke();g.setLineDash([]);
  tag(g,last.c.toFixed(dec),w-pR,ly,lc,'#fff');

  // crosshair
  let hj=null;
  if(hover&&hover.x>=pL&&hover.x<=w-pR&&hover.y>=pT&&hover.y<=pT+ph){
    hj=vis.length-1-Math.round((w-pR-6-STEP/2-hover.x)/STEP);
    if(hj<0||hj>=vis.length)hj=null;
    const cx=hj!==null?Math.round(xAt(hj))+.5:hover.x,cy=Math.round(hover.y)+.5;
    g.setLineDash([4,4]);g.strokeStyle='#8d99a5';g.beginPath();g.moveTo(pL,cy);g.lineTo(w-pR,cy);g.moveTo(cx,pT);g.lineTo(cx,pT+ph);g.stroke();g.setLineDash([]);
    tag(g,V(hover.y).toFixed(dec),w-pR,cy,'#3a434c','#fff');
    if(hj!==null){g.font='11px "Segoe UI",Tahoma,Arial,sans-serif';const tx=fmtClock(vis[hj].t,true),tw=g.measureText(tx).width+12;
      g.fillStyle='#3a434c';g.fillRect(Math.min(Math.max(cx-tw/2,pL),w-pR-tw),pT+ph+1,tw,16);
      g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(tx,Math.min(Math.max(cx,pL+tw/2),w-pR-tw/2),pT+ph+9);}
  }
  updateOhlc(hj!==null?vis[hj]:last,hj!==null?vis[hj-1]||null:vis[vis.length-2]||null);
}
function tag(g,txt,x,y,bg,fg){
  g.font='11px "Segoe UI",Tahoma,Arial,sans-serif';g.fillStyle=bg;g.fillRect(x,y-8,56,16);
  g.fillStyle=fg;g.textAlign='left';g.textBaseline='middle';g.fillText(txt,x+5,y);
}
function updateOhlc(k,prev){
  const el=$('ohlc');if(!el)return;const s=SER[cs.ser],d=s.d,tfL=cs.tf<60?cs.tf+' dtk':(cs.tf/60)+' mnt';
  let h='<b>'+s.n+'</b> · '+tfL+(cs.simHist?' · <span class="sm">riwayat contoh (simulasi)</span>':'');
  if(k){const ch=k.c-(prev?prev.c:k.o),pc=prev&&prev.c?ch/prev.c*100:0,col=ch>=0?'up':'dn';
    h+='  <span>O <i>'+k.o.toFixed(d)+'</i></span><span>H <i>'+k.h.toFixed(d)+'</i></span><span>L <i>'+k.l.toFixed(d)+'</i></span><span>C <i class="'+col+'">'+k.c.toFixed(d)+'</i></span>'
      +'<span class="'+col+'">'+(ch>=0?'+':'')+ch.toFixed(d+1)+' ('+(ch>=0?'+':'')+pc.toFixed(2)+'%)</span>';}
  el.innerHTML=h;
}

(function(){
  const c=$('trend');
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();hover={x:e.clientX-r.left,y:e.clientY-r.top};drawTrend();});
  c.addEventListener('pointerleave',()=>{hover=null;drawTrend();});
  function seg(id,attr,key,conv){
    $(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      cs[key]=conv(b.dataset[attr]);[...$(id).children].forEach(x=>x.classList.toggle('on',x===b));drawTrend();});
  }
  seg('serSeg','s','ser',v=>v);seg('tfSeg','tf','tf',Number);seg('typeSeg','ty','type',v=>v);
  if(window.ResizeObserver)new ResizeObserver(()=>drawTrend()).observe(c);
})();
