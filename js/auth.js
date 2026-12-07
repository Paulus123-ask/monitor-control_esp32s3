// Sesi login: token disimpan di sessionStorage
const TOKEN=sessionStorage.getItem('token'),USER=sessionStorage.getItem('user')||'-',ROLE=sessionStorage.getItem('role')||'viewer';
if(!TOKEN)location.replace('login.html');
function logout(){sessionStorage.clear();location.replace('login.html');}
$('logout').onclick=logout;
// idToken Firebase yang selalu segar (diperbarui otomatis bila hampir habis)
async function fbToken(){
  if(!FB_API_KEY||sessionStorage.getItem('demo'))return sessionStorage.getItem('token');
  if(Date.now()<(+sessionStorage.getItem('exp')||0)-60000)return sessionStorage.getItem('token');
  const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+FB_API_KEY,{method:'POST',
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(sessionStorage.getItem('refresh')||'')});
  if(!r.ok){logout();throw new Error('sesi habis');}
  const d=await r.json();
  sessionStorage.setItem('token',d.id_token);sessionStorage.setItem('refresh',d.refresh_token);
  sessionStorage.setItem('exp',Date.now()+(+d.expires_in)*1000);
  return d.id_token;
}
$('who').textContent=USER+' ('+ROLE+')';
