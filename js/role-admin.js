import { makeCardExport } from './card-export.js?v=20261209-tabs1';
import { rpc } from './data-service.js?v=20261209-moderate1';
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
function signedOut(){session='';sessionStorage.removeItem(key);$('admin-tabs').hidden=true;$('manage').hidden=true;$('event-controls').hidden=true;$('card-controls').hidden=true;$('admin-cards').replaceChildren();if($('delete-dialog').open)$('delete-dialog').close('cancel');$('login').hidden=false;$('signout').hidden=true;}
async function show(){
  if(!session)return;
  if(!(await rpc('cmp_role_session',{p_token:session}))) {signedOut();status('請重新登入。');return;}
  $('login').hidden=true;$('signout').hidden=false;$('admin-tabs').hidden=false;activateTab(0);await Promise.all([loadDeadline(),loadAdminCards(0),loadRoles()]);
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
const taipei=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'medium',timeStyle:'short'});
const pageSize=30;
let page=0, pendingDelete=null;
const dateInput=$('deadline'), next=$('next-cards'), prev=$('prev-cards');
function failed(err,msg){
 if(err.message==='admin_required'){signedOut();status('登入已逾時，請重新登入。');}
 else status(msg);
}
function setDeadlineView(current){
 dateInput.value=current.deadline ? new Date(Date.parse(current.deadline)+8*3600000).toISOString().slice(0,16) : '';
 const configured=current.deadline ? '截止：'+taipei.format(new Date(current.deadline)) : '未設定截止時間';
 $('deadline-state').textContent=(current.open?'投稿開放中':'已停止收件')+' · '+configured;
}
async function loadDeadline(){
 try{setDeadlineView(await rpc('cmp_event_post_status'));}
 catch{ $('deadline-state').textContent='無法讀取截止時間，請重新整理。'; }
}
async function saveDeadline(value){
 const btn=$('save-deadline'), clear=$('clear-deadline');btn.disabled=clear.disabled=true;
 try{
  if(!(await rpc('cmp_role_deadline',{p_token:session,p_deadline:value})))throw new Error('save failed');
  await loadDeadline();status(value?'已儲存活動截止時間。':'已取消截止時間設定。');
 }catch(err){failed(err,'截止設定未儲存，請稍後再試。');}
 finally{btn.disabled=clear.disabled=false;}
}
$('deadline-form').addEventListener('submit',e=>{
 e.preventDefault();if(!dateInput.value){status('請輸入截止日期與時間。');return;}
 const value=dateInput.value+'+08:00';
 if(Date.parse(value)<=Date.now()&&!window.confirm('這個截止時間已經過了。確認現在停止收件？'))return;
 void saveDeadline(value);
});
$('clear-deadline').addEventListener('click',()=>{
 if(window.confirm('取消截止時間後，系統不再按日期停止收件。確定要取消？')) void saveDeadline(null);
});
function button(label,kind,fn){
 const b=document.createElement('button');b.type='button';b.className=kind;b.textContent=label;b.addEventListener('click',()=>fn(b));return b;
}
function renderCards(rows){
 const list=$('admin-cards');list.replaceChildren();
 for(const row of rows){
  const tile=document.createElement('article');tile.className='card-row';
  const title=document.createElement('strong');title.textContent=(row.public_name||'啟新夥伴')+' → '+row.recipient;
  const meta=document.createElement('small');meta.textContent=(row.visible?'公開中':'已隱藏')+' · '+taipei.format(new Date(row.created_at));
  const p=document.createElement('p');p.textContent=row.message;
  const actions=document.createElement('div');actions.className='actions';
  if(row.has_photo) actions.append(button('查看照片','secondary',async b=>{
   const existing=tile.querySelector('img');if(existing){existing.remove();b.textContent='查看照片';return;}
   b.disabled=true;try{
    const photo=await rpc('cmp_role_card_photo',{p_token:session,p_id:row.id});
    if(!photo){status('這張照片已不存在。');return;}
    const img=document.createElement('img');img.alt='小卡投稿照片';img.src='data:image/jpeg;base64,'+photo.replace(/\s/g,'');tile.append(img);b.textContent='收合照片';
   }catch(err){failed(err,'無法載入照片。');}finally{b.disabled=false;}
  }));
  actions.append(button(row.visible?'隱藏':'恢復公開','secondary',b=>void changeCard(row.id,row.visible?'hide':'show',b)),button('刪除','danger',b=>{
   pendingDelete={id:row.id,button:b};const dialog=$('delete-dialog');dialog.returnValue='cancel';dialog.showModal();
  }));
  tile.append(title,document.createElement('br'),meta,p,actions);list.append(tile);
 }
}
async function loadAdminCards(target=page){
 const token=session;if(!token)return;
 const refresh=$('refresh-cards');refresh.disabled=prev.disabled=next.disabled=true;
 $('cards-state').textContent='載入投稿中…';
 try{
  let rows=await rpc('cmp_role_cards',{p_token:token,p_offset:target*pageSize});
  if(!rows.length&&target>0){target--;rows=await rpc('cmp_role_cards',{p_token:token,p_offset:target*pageSize});}
  if(session!==token)return;
  page=target;renderCards(rows.slice(0,pageSize));prev.disabled=page===0;next.disabled=rows.length<=pageSize;
  $('cards-state').textContent=rows.length?'第 '+(page+1)+' 頁':'還沒有投稿。';
 }catch(err){
  $('cards-state').textContent='無法讀取投稿。';failed(err,'讀取投稿失敗，請重新整理。');
 }finally{refresh.disabled=false;}
}
async function changeCard(id,action,btn){
 btn.disabled=true;
 try{
  if(!(await rpc('cmp_role_card_change',{p_token:session,p_id:id,p_action:action}))) {status('這張小卡已不存在。');await loadAdminCards();return;}
  status({hide:'已隱藏小卡。',show:'已恢復公開。',delete:'已刪除小卡。'}[action]);await loadAdminCards();
 }catch(err){failed(err,'未能更新小卡，請再試一次。');}
 finally{btn.disabled=false;}
}
$('delete-dialog').addEventListener('close',()=>{
 const current=pendingDelete;pendingDelete=null;
 if(session&&current&&$('delete-dialog').returnValue==='delete')void changeCard(current.id,'delete',current.button);
});
$('refresh-cards').addEventListener('click',()=>void loadAdminCards(0));
prev.addEventListener('click',()=>void loadAdminCards(page-1));
next.addEventListener('click',()=>void loadAdminCards(page+1));
async function loadRoles(){
 const token=session;
 try{const names=await rpc('cmp_exec_names');if(session===token)render(names);}
 catch{if(session===token)status('無法載入主管名稱，請重新整理。');}
}
const tabs=['tab-cards','tab-event','tab-roles'].map($);
const panels=['card-controls','event-controls','manage'].map($);
function activateTab(index,focus=false){
 if(!session)return;
 tabs.forEach((tab,i)=>{
  const selected=i===index;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;panels[i].hidden=!selected;
 });
 if(focus)tabs[index].focus();
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>activateTab(i));
 tab.addEventListener('keydown',e=>{
  const nextIndex={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
  if(nextIndex!==undefined){e.preventDefault();activateTab(nextIndex,true);}
 });
});
$('export-cards').addEventListener('click',async()=>{
 const btn=$('export-cards'),token=session;if(!token||btn.disabled)return;
 btn.disabled=true;status('正在產生 Excel…');
 try{
  const rows=await rpc('cmp_role_export_cards',{p_token:token});
  if(session!==token)return;
  if(!Array.isArray(rows))throw new Error('invalid_export');
  const url=URL.createObjectURL(makeCardExport(rows));
  const link=document.createElement('a');link.href=url;link.download='啟新聖誕小卡_投稿明細_'+new Date(Date.now()+8*3600000).toISOString().slice(0,10)+'.xlsx';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  status('已下載投稿明細，共 '+rows.length+' 筆。');
 }catch(err){if(session===token)failed(err,'未能下載投稿明細，請再試一次。');}
 finally{btn.disabled=false;}
});
show().catch(()=>{signedOut();status('暫時無法確認登入，請重試。');});
