// Akun demo, hanya aktif bila FB_API_KEY kosong (untuk mencoba tampilan)
const DEMO={admin:{pw:'admin123',role:'admin'},viewer:{pw:'viewer123',role:'viewer'}};
let fails=0,lock=0;

if(sessionStorage.getItem('token'))location.replace('index.html');

function done(user,role,token,extra={}){
  sessionStorage.setItem('token',token);sessionStorage.setItem('user',user);sessionStorage.setItem('role',role);
  Object.entries(extra).forEach(([k,v])=>sessionStorage.setItem(k,v));
  location.replace('index.html');
}
function say(t,info){$('msg').textContent=t;$('msg').className=info?'info':'';}
function startLock(){
  lock=30;$('go').disabled=true;
  const t=setInterval(()=>{lock--;say('Terlalu banyak percobaan. Coba lagi dalam '+lock+' detik.');
    if(lock<=0){clearInterval(t);$('go').disabled=false;fails=0;say('');}},1000);
}
if(!FB_API_KEY)$('hint').textContent='Mode demo (Firebase belum diisi): admin / admin123 atau viewer / viewer123.';

$('f').addEventListener('submit',async e=>{
  e.preventDefault();if(lock>0)return;
  const user=$('u').value.trim(),pass=$('p').value;
  say('Memeriksa...',true);$('go').disabled=true;
  try{
    if(FB_API_KEY){
      const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB_API_KEY,
        {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:user,password:pass,returnSecureToken:true})});
      const d=await r.json();
      if(!r.ok)throw new Error('denied');
      return done(d.email,ADMIN_EMAILS.includes(d.email)?'admin':'viewer',d.idToken,
        {refresh:d.refreshToken,exp:Date.now()+(+d.expiresIn)*1000});
    }
    const a=DEMO[user];
    if(a&&a.pw===pass)return done(user,a.role,'demo',{demo:'1'});
    throw new Error('denied');
  }catch(err){
    $('go').disabled=false;
    if(err.message!=='denied'){say('Gagal terhubung. Periksa koneksi internet Anda.');return;}
    fails++;say('Email atau kata sandi salah.');$('p').value='';
    if(fails>=3)startLock();
  }
});
