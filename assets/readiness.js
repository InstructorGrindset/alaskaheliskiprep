// Readiness checklist pop-up (draft). Opens once per visitor about halfway down the page,
// or from any link to #readiness. Never opens while the booking or call form is in use,
// or after the visitor has sent a request. Questions live in /assets/readiness.json.
(()=>{
  const EP='https://script.google.com/macros/s/AKfycbwkKleThIxTpsrwoYxVoLYaksC65hlq7hMRcPr4X2yDtT1X_Ts65dso-YA1tgdcQbHUjQ/exec';
  const K='ahsp_rc_seen',SENT='ahsp_sent';
  let data=null,dlg=null,busy=false;
  const css=`.rc{border:0;padding:0;max-width:560px;width:calc(100% - 32px);border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.rc::backdrop{background:rgba(15,18,23,.45)}
.rc .bx{padding:24px 24px 20px;max-height:80vh;overflow:auto}
.rc h2{margin:0 36px .4em 0;font-size:1.4rem}.rc .x{position:absolute;top:10px;right:10px;background:none;border:0;font-size:28px;line-height:1;cursor:pointer;padding:6px 10px;color:var(--ink,#1b1f24)}
.rc ul{list-style:none;padding:0;margin:1em 0}.rc li{margin:.6em 0}.rc label.ck{display:flex;gap:10px;align-items:flex-start}
.rc input[type=checkbox]{margin-top:.3em;width:20px;height:20px;flex:none}.rc select,.rc input[name=first],.rc input[type=email]{display:block;font:inherit;width:100%;padding:10px 12px;border:1px solid #ccd;border-radius:6px;margin:.4em 0 .8em;box-sizing:border-box}
.rc .note{font-size:.9rem;color:var(--soft,#555)}.rc .btn{margin-top:.4em}
@media(max-width:640px){.rc{margin:auto 0 0;width:100%;max-width:none;border-radius:14px 14px 0 0}.rc .bx{max-height:75vh}}`;
  async function load(){if(data)return data;data=await (await fetch('/assets/readiness.json')).json();return data}
  function build(){
    const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    dlg=document.createElement('dialog');dlg.className='rc';dlg.setAttribute('aria-labelledby','rc-h');
    dlg.innerHTML='<button class="x" type="button" aria-label="Close">&times;</button><div class="bx"></div>';
    dlg.querySelector('.x').onclick=()=>dlg.close();
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
    document.body.appendChild(dlg);
  }
  function step1(){
    const b=dlg.querySelector('.bx');
    const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
    b.innerHTML=`<h2 id="rc-h">${data.title}</h2><p>${data.intro}</p><form novalidate><ul>${data.items.map(i=>`<li><label class="ck"><input type="checkbox" name="${i.id}"> <span>${i.q}</span></label></li>`).join('')}</ul>
<label>First name<input name="first" autocomplete="given-name" required maxlength="60"></label>
<label>Email<input type="email" name="email" autocomplete="email" required maxlength="200"></label>
<label>When is your trip? (optional)<select name="month"><option value="">Choose</option>${months.map(m=>`<option>${m}</option>`).join('')}<option>Not booked yet</option></select></label>
<label class="ck note"><input type="checkbox" name="consent" value="yes"> <span>Email me my manual, my results and heli ski prep tips. I can unsubscribe any time. <a href="/privacy/">Privacy</a></span></label>
<button class="btn" type="submit">${data.button}</button><p class="note" role="status"></p></form>`;
    const f=b.querySelector('form'),m=f.querySelector('[role=status]');
    f.onsubmit=async e=>{e.preventDefault();
      const first=f.elements.first.value.trim(),em=f.elements.email.value.trim();
      if(!first){m.textContent='Enter your first name.';f.elements.first.focus();return}
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){m.textContent='Enter a valid email.';f.elements.email.focus();return}
      if(!f.elements.consent.checked){m.textContent='Tick the box so Alex can email you.';return}
      const have=data.items.filter(i=>f.elements[i.id].checked).map(i=>i.id),miss=data.items.filter(i=>!have.includes(i.id)).map(i=>i.id);
      try{await fetch(EP,{method:'POST',mode:'no-cors',body:new URLSearchParams({kind:'readiness',name:first,email:em,month:f.elements.month.value,consent:'yes',have:have.join(','),miss:miss.join(','),page:location.pathname})})}catch(err){}
      localStorage.setItem(SENT,'1');step3(have)};
  }
  function step3(have){
    const miss=data.items.filter(i=>!have.includes(i.id)),b=dlg.querySelector('.bx');
    const q1=!have.includes('q1');
    b.innerHTML=`<h2 id="rc-h">Here's what we'll work on</h2><p>Check your inbox. Your manual and your results are on their way.</p>`+
      (miss.length?`<ul>${miss.map(i=>`<li>${i.teach}</li>`).join('')}</ul>`:'<p>You ticked every box. You bring the dream, and we bring the plan.</p>')+
      (q1?'<p><b>The best first step is a private lesson with Alex.</b></p>':'<p><b>Ski parallel? Book the camp. Period.</b></p>')+
      '<p><a class="btn" href="/#call">Get my 10 minute call with Alex</a></p>'+(q1?'':'<p class="note"><a href="/#signup">Or book your camp now</a></p>');
    b.scrollTop=0;b.querySelectorAll('a[href*="#"]').forEach(a=>a.onclick=()=>dlg.close());
  }
  async function open(force){
    if(busy||(!force&&(localStorage.getItem(K)||localStorage.getItem(SENT))))return;
    const a=document.activeElement;if(!force&&a&&a.closest&&a.closest('#signup,#callform'))return;
    busy=true;try{await load();if(!dlg)build();step1();localStorage.setItem(K,'1');dlg.showModal()}finally{busy=false}
  }
  // halfway trigger
  const onScroll=()=>{const h=document.documentElement;if((h.scrollTop+innerHeight)/h.scrollHeight>=.5){removeEventListener('scroll',onScroll);open(false)}};
  addEventListener('scroll',onScroll,{passive:true});
  // link trigger
  document.addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('a[href$="#readiness"]');if(l){e.preventDefault();open(true)}});
  if(location.hash==='#readiness')open(true);
  // a sent request means never pop up again
  document.addEventListener('submit',e=>{if(e.target.id==='signup'||e.target.id==='callform')localStorage.setItem(SENT,'1')},true);
})();
