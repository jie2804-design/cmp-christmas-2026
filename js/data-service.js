const cards = [
  {recipient:'每一位夥伴',senderName:'範例小卡 A',message:'謝謝你讓每個平凡的工作日都多了一點溫暖。',theme:'gold', sticker:'🎄'},
  {recipient:'辛苦的團隊',senderName:'範例小卡 B',message:'這一年一起完成了好多事，祝大家聖誕快樂！',theme:'emerald',sticker:'✨'},
  {recipient:'明年的自己',senderName:'範例小卡 C',message:'願新的一年保有好奇，勇敢開始。',theme:'ruby',sticker:'🎁'},
].map((item, i) => ({ ...item, id:'preview-' + (i+1), cardType:'online', imageUrl:null, createdAt:'2026-12-09T00:00:00Z' }));

const origin='https://ubaypwnruvmcgvogfpbx.supabase.co';
const publicKey='sb_publishable_zv7oxhSVjPLXyhxNQe1NVQ_wQFHBYvs';
export async function rpc(name,body={}){
  const response=await fetch(origin+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(20000)});
  const result=await response.json();
  if(!response.ok) throw new Error(result.message||'connection');
  return result;
}
export async function fetchPublicCards(){
  const all=[];
  for(let offset=0;offset<=3000;offset+=100){
    const page=await rpc('cmp_named_wall',{p_offset:offset});
    if(!Array.isArray(page)) throw new Error('Invalid wall response');
    all.push(...page);
    if(page.length<100) break;
  }
  if(!all.length) return {cards,stats:{totalCards:cards.length},demo:true};
  return {cards:all.map((c,i)=>({id:c.id,recipient:c.recipient,message:c.message,hasPhoto:c.has_photo,cardType:c.has_photo?'upload':'online',senderName:c.public_name||'啟新夥伴',sticker:['🎄','✨','🎁'][i%3],theme:['gold','emerald','ruby'][i%3],createdAt:c.created_at})),stats:{totalCards:all.length},demo:false};
}
export async function fetchCardPhoto(id){
  const b64=await rpc('cmp_open_photo',{p_id:id});
  return typeof b64==='string'&&b64 ? 'data:image/jpeg;base64,'+b64.replace(/\s/g,'') : null;
}
async function jpeg(file){
  if(!file.size)return null;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12000000)throw new Error('invalid_photo');
  let bitmap;
  try{bitmap=await createImageBitmap(file);}catch{throw new Error('invalid_photo');}
  const canvas=document.createElement('canvas'), scale=Math.min(1,960/Math.max(bitmap.width,bitmap.height));
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext('2d',{alpha:false});context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  for(const q of [.8,.65,.5,.35,.22]){
    const b64=canvas.toDataURL('image/jpeg',q).split(',')[1];
    if(b64&&b64.length<=292000)return b64;
  }
  throw new Error('invalid_photo');
}
export async function fetchExecutiveNames(){const rows=await rpc('cmp_exec_names');return Object.fromEntries(rows.map(r=>[r.role_id,r.display_name]));}
const errors={invalid_name:'公開署名不能超過 30 字，也不要含員工編號或聯絡資料。',closed:'目前已停止收件，仍可瀏覽祝福牆。',limit_10:'這個員編已達 10 張上限，這次未送出。',private_content:'請移除小卡裡的員編或聯絡資料，再送出。',invalid:'請確認填寫內容。',invalid_photo:'這張照片無法處理，請換成 JPG、PNG 或 WebP。',photo_capacity:'照片空間已滿，仍可送出文字小卡。',busy:'目前投稿較多，請稍後再試。'};
export function bindPostForm(refresh){
  const form=document.getElementById('cmp-post-form'),dlg=document.getElementById('cmp-post-dialog'),out=document.getElementById('cmp-post-result'),send=form.querySelector('button[type=submit]');let token=null,postingOpen=false;
  const deadline=document.getElementById('cmp-post-deadline');
  document.getElementById('cmp-post-open').addEventListener('click',async()=>{
    out.textContent='';deadline.hidden=true;send.disabled=true;postingOpen=false;dlg.showModal();
    try{const current=await rpc('cmp_event_post_status');postingOpen=current.open;send.disabled=!postingOpen;
      if(current.deadline){deadline.textContent='投稿截止：'+(new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'medium',timeStyle:'short'})).format(new Date(current.deadline))+'（台灣時間）';deadline.hidden=false;}
      if(!postingOpen)out.textContent=errors.closed;}catch{out.textContent='目前無法連線，請稍後再開啟表單。';}
  });
  document.getElementById('cmp-post-close').addEventListener('click',()=>dlg.close());
  form.addEventListener('input',()=>{token=null;});
  form.addEventListener('submit',async(e)=>{
    e.preventDefault();if(!postingOpen)return;const fd=new FormData(form),code=String(fd.get('staff')).normalize('NFKC').trim().toUpperCase(),message=String(fd.get('message')).trim(),file=fd.get('image');
    if(!/^[A-Z0-9][A-Z0-9_.-]{0,19}$/.test(code)){out.textContent='請輸入 1–20 字的員工編號。';return;}
    if(!message&&!file?.size){out.textContent='請填寫祝福內容，或選一張手寫小卡照片。';return;}
    send.disabled=true;out.textContent='正在送出…';
    try{
      const photo=file?.size?await jpeg(file):null;
      token ||= crypto.randomUUID();
      const x=await rpc('cmp_open_post_named',{p_code:code,p_public_name:String(fd.get('publicName')||'').trim(),p_recipient:String(fd.get('recipient')).trim(),p_message:message,p_token:token,p_photo:photo});
      form.reset();token=null;
      out.textContent='第 '+x.number+' 張已送出。'+(x.ticket?'這張計入抽獎資格。':'這張不計入抽獎。')+'已顯示在祝福牆。';
      await refresh().catch(()=>{});
    }catch(err){if(err.message==='closed')postingOpen=false;out.textContent=errors[err.message]||'暫時無法確認是否送出，可直接重試。';}finally{send.disabled=!postingOpen;}
  });
}
