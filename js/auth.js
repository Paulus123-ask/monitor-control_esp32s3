// Sesi login: token disimpan di sessionStorage
const TOKEN=sessionStorage.getItem('token'),USER=sessionStorage.getItem('user')||'-',ROLE=sessionStorage.getItem('role')||'viewer';
if(!TOKEN)location.replace('login.html');
function logout(){sessionStorage.clear();location.replace('login.html');}
$('logout').onclick=logout;
$('who').textContent=USER+' ('+ROLE+')';
