// Navigasi sidebar: satu halaman, beberapa tampilan lewat #hash
const VIEWS=['dashboard','live','alarm','riwayat','status'];
function route(){
  const h=location.hash.slice(1),v=VIEWS.includes(h)?h:'dashboard';
  document.body.dataset.view=v;
  document.querySelectorAll('[data-v]').forEach(e=>e.hidden=!e.dataset.v.split(' ').includes(v));
  document.querySelectorAll('.sb a[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===v));
  drawTrend();
}
addEventListener('hashchange',route);
$('sbToggle').onclick=()=>$('sb').classList.toggle('min');
$('navCsv').onclick=e=>{e.preventDefault();downloadCSV();};
route();
