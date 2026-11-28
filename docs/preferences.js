(()=>{'use strict';
const endpoint=window.BVI_PREFERENCES_ENDPOINT||'';
const configured=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint);
const names=['Scott','Cheryl','Brett','Lauren','Brendan','Alyssa'];
const categories=['Breakfast','Lunch','Dinner','Snacks/Appetizers','Dessert','Food','Beer','Wine','Cocktails','Non-alcoholic','Drinks','Itinerary/Activities','Other'];
const label={'Snacks/Appetizers':'Appetizers & snacks','Dessert':'Desserts','Non-alcoholic':'Non-alcoholic drinks','Itinerary/Activities':'Itinerary & activities'};
const storageKey='bvi2027-guest-name';
function remembered(){return window.BVIGuest?.name()||''}
function remember(name){}
function token(){const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')}
function read(params){return window.BVIGuest.read(params)}
function setProgress(n){if(!Number.isInteger(n)||n<0||n>6)return;document.querySelectorAll('[data-pref-count]').forEach(x=>x.textContent=`${n} of 6 reviewed`);document.querySelectorAll('[data-pref-bar]').forEach(x=>{x.style.width=`${100*n/6}%`;x.parentElement.setAttribute('aria-valuenow',String(n))})}
async function progress(){try{const x=await read({action:'status'});if(x.ok){setProgress(x.count);window.BVIGuest.showCompleted(x.completed)}}catch{}}
window.addEventListener('bvi:guest',()=>{if(document.querySelector('[data-pref-count]'))progress()});if(remembered()&&document.querySelector('[data-pref-count]'))progress();
const options=(values,labels={})=>values.map(x=>`<option value="${x}">${labels[x]||x}</option>`).join('');
const dialog=document.createElement('dialog');dialog.className='pref-dialog';dialog.setAttribute('aria-labelledby','pref-title');
dialog.innerHTML=`<div class="pref-dialog-top"><h2 id="pref-title">Preferences</h2><button type="button" class="pref-close" aria-label="Close">×</button></div><form class="pref-form"><label>Your name<select name="guest" required><option value="">Choose your name</option>${options(names)}</select></label><div class="pref-fields"><label>Category<select name="category">${options(categories,label)}</select></label><label style="margin-top:12px">Suggestion<textarea name="notes" maxlength="1000" placeholder="What would you like to add or change?"></textarea></label></div><p class="muted">You can add or change your suggestions anytime, even after submitting.</p><button class="btn pref-submit" type="submit">Submit</button><p class="pref-status" role="status" aria-live="polite"></p></form>`;
document.body.append(dialog);
const form=dialog.querySelector('form'),guest=form.elements.guest,category=form.elements.category,notes=form.elements.notes,fields=dialog.querySelector('.pref-fields'),submit=dialog.querySelector('.pref-submit'),status=dialog.querySelector('.pref-status');
let mode='suggestion',busy=false,attempt=null,trigger=null;
function message(text,kind=''){status.textContent=text;status.dataset.kind=kind}
function open(m,cat,source){if(busy)return;trigger=source||null;mode=m;attempt=null;guest.value=remembered();guest.disabled=true;category.value=categories.includes(cat)?cat:'Other';notes.value='';fields.hidden=m==='review';category.disabled=m==='review';notes.disabled=m==='review';notes.required=m==='suggestion';dialog.querySelector('h2').textContent=m==='review'?'Done reviewing':'Add or change a suggestion';submit.textContent=m==='review'?'Confirm review':'Submit suggestion';submit.disabled=!configured||!remembered();message(!configured?'Online submissions are not available yet.':!remembered()?'Connecting to your account. Close and try again in a moment.':'','error');if(!dialog.open)dialog.showModal();guest.value? (m==='review'?submit:notes).focus():guest.focus()}
dialog.querySelector('.pref-close').addEventListener('click',()=>{if(!busy)dialog.close()});dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});dialog.addEventListener('close',()=>{if(trigger)trigger.focus()});guest.addEventListener('change',()=>remember(guest.value));
document.addEventListener('click',e=>{const a=e.target.closest('[data-pref-mode]');if(!a)return;e.preventDefault();open(a.dataset.prefMode,a.dataset.prefCategory,a)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!configured||!remembered()||!form.reportValidity())return;if(mode==='suggestion'&&!notes.value.trim()){message('Enter your suggestion.','error');notes.focus();return}remember(guest.value);const payload={guest:remembered(),kind:mode,category:mode==='review'?'Overall':category.value,notes:mode==='review'?'':notes.value.trim()};const fingerprint=JSON.stringify(payload);if(!attempt||attempt.fingerprint!==fingerprint)attempt={id:token(),fingerprint};const id=attempt.id;busy=true;submit.disabled=true;guest.disabled=true;category.disabled=true;notes.disabled=true;message('Saving…');
try{const body=new URLSearchParams({...payload,id,session:window.BVIGuest.token()}); // Simple cross-origin POST; opaque response is never treated as success.
const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),12000);try{await fetch(endpoint,{method:'POST',mode:'no-cors',credentials:'omit',body,signal:ctrl.signal})}catch{}finally{clearTimeout(timer)}
let saved=false;for(let i=0;i<6;i++){try{const r=await read({action:'receipt',id});if(r.ok&&r.saved){saved=true;setProgress(r.count);window.BVIGuest.showCompleted(r.completed);break}}catch{}if(i<5)await sleep(1200)}if(!saved)throw new Error('unconfirmed');message(mode==='review'?'Review recorded. Thank you!':'Suggestion saved. Thank you!','ok');attempt=null;submit.textContent='Saved ✓';if(mode==='suggestion')notes.value='';
}catch{message('Could not confirm the save. Tap submit again to retry.','error');submit.disabled=false}finally{busy=false;guest.disabled=true;category.disabled=mode==='review';notes.disabled=mode==='review';if(!attempt){submit.disabled=true;setTimeout(()=>{if(dialog.open&&submit.textContent==='Saved ✓')dialog.close()},1100)}}});
window.addEventListener('bvi:guest',()=>{if(dialog.open&&!busy&&remembered()){guest.value=remembered();submit.disabled=!configured;message('')}});
const q=new URLSearchParams(location.search);function deepLink(){if(!remembered())return;if(location.pathname.endsWith('/suggest.html')){if(q.has('category'))open('suggestion',q.get('category'));else if(q.has('review'))open('review','Overall');}}window.addEventListener('bvi:guest',deepLink,{once:true});if(remembered())deepLink();
})();
