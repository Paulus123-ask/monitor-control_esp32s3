// Grafik trend (canvas): suhu dipetakan 15-40 C ke 0-100%
const hist=[];
function drawTrend(){
  const c=$('trend'),g=c.getContext('2d'),W=c.width,H=c.height;
  g.clearRect(0,0,W,H);g.strokeStyle='#3a434c';g.fillStyle='#8d99a5';g.font='10px sans-serif';
  for(let i=0;i<=4;i++){const y=10+(H-24)*i/4;g.beginPath();g.moveTo(30,y);g.lineTo(W-6,y);g.stroke();g.fillText(100-i*25,4,y+3);}
  [['#f2b01e',0],['#3aa0e8',1]].forEach(([col,k])=>{
    g.strokeStyle=col;g.lineWidth=2;g.beginPath();
    hist.forEach((p,i)=>{const v=Math.min(100,Math.max(0,p[k])),x=30+(W-36)*i/59,y=10+(H-24)*(1-v/100);i?g.lineTo(x,y):g.moveTo(x,y);});
    g.stroke();});
}
