// Akun demo, hanya dipakai bila ESP32 tidak terdeteksi (tampilan saja, bukan keamanan)
const DEMO={admin:{pw:'admin123',role:'admin'},viewer:{pw:'viewer123',role:'viewer'}};
let fails=0,lock=0;

if(sessionStorage.getItem('token'))location.replace('index.html');

function done(user,role,token){
  sessionStorage.setItem('token',token);sessionStorage.setItem('user',user);sessionStorage.setItem('role',role);
  location.replace('index.html');
}
function say(t,info){$('msg').textContent=t;$('msg').className=info?'info':'';}

function startLock(){
  lock=30;$('go').disabled=true;
  const t=setInterval(()=>{lock--;say('Terlalu banyak percobaan. Coba lagi dalam '+lock+' detik.');
    if(lock<=0){clearInterval(t);$('go').disabled=false;fails=0;say('');}},1000);
}

$('f').addEventListener('submit',async e=>{
  e.preventDefault();if(lock>0)return;
  const user=$('u').value.trim(),pass=$('p').value;
  say('Memeriksa...',true);$('go').disabled=true;
  try{
    const r=await fetch(API+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({user,pass})});
    if(r.ok){const d=await r.json();return done(user,d.role||'viewer',d.token);}
    if(r.status===401)throw new Error('denied');
    throw new Error('noserver'); // 404/405 dll: bukan ESP32 (mis. GitHub Pages)
  }catch(err){
    if(err.message!=='denied'){ // server tidak terjangkau -> mode demo
      $('hint').textContent='ESP32 tidak terdeteksi: mode demo. Coba admin / admin123 atau viewer / viewer123.';
      const a=DEMO[user];
      if(a&&a.pw===pass)return done(user,a.role,'demo');
    }
    fails++;say('Nama pengguna atau kata sandi salah.');
    $('p').value='';$('go').disabled=false;
    if(fails>=3)startLock();
  }
});
