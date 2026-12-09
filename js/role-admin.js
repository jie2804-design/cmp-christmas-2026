import { rpc } from './data-service.js?v=20261209-admin1';
const $=id=>document.getElementById(id), key='cmp_event_admin_session';
let session=sessionStorage.getItem(key)||'';
const status = t=>{$('status').textContent=t;};
function render(rows){
 const panel=$('names');panel.replaceChildren();
 for(const row of rows){
   const tile=document.createElement('div');tile.className='tile';
   const img=document.createElement('img');img.src='../assets/chibi/'+row.role_id+'.png';img.alt='角色 '+row.role_id.split('_')[1];
   const label=document.createElement('label');label.textContent='主管 '+row.role_id.split('_')[1];
   const field=document.createElement('input');field.name=row.role_id;field.maxLength=30;field.required=true;field.value=row.display_name;label.append(field);tile.append(img,label);panel.append(tile);
 }
}
function signedOut(){session='';sessionStorage.removeItem(key);$('manage').hidden=true;$('login').hidden=false;$('signout').hidden=true;}
async function show(){
  if(!session)return;
  if(!(await rpc('cmp_role_session',{p_token:session}))) {signedOut();status('請重新登入。');return;}
  render(await rpc('cmp_exec_names'));$('manage').hidden=false;$('login').hidden=true;$('signout').hidden=false;
}
$('login-form').addEventListener('submit',async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;status('登入中…');try{
   const result=await rpc('cmp_role_login',{p_user:$('user').value.trim(),p_password:$('pass').value});
   $('pass').value='';
   if(!result?.token){status(result?.limited?'嘗試次數過多，請稍候再試。':'帳號或密碼不正確。');return;}
   session=result.token;sessionStorage.setItem(key,session);status('');await show();
 }catch{status('暫時無法連線，請稍後再試。');}finally{btn.disabled=false;}
});
$('names-form').addEventListener('submit',async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;status('儲存中…');try{
  const names=Object.fromEntries(new FormData(e.target));
  if(!(await rpc('cmp_role_save',{p_token:session,p_names:names}))) throw new Error('no permission');
  status('已儲存 9 位主管的顯示名稱。');
 }catch(err){if(err.message==='admin_required'){signedOut();status('登入已逾時，請重新登入。');}else status('沒有儲存成功，請確認所有欄位都有填寫。');}finally{btn.disabled=false;}
});
$('signout').addEventListener('click',async()=>{try{await rpc('cmp_role_logout',{p_token:session});}catch{}signedOut();status('已登出。');});
show().catch(()=>{signedOut();status('暫時無法確認登入，請重試。');});
