// Readiness checklist pop-up (draft). Opens once per visitor about halfway down the page,
// or from any link to #readiness. Never opens while the booking or call form is in use,
// or after the visitor has sent a request. Questions live in /assets/readiness.json.
(()=>{
  const EP='https://script.google.com/macros/s/AKfycbwkKleThIxTpsrwoYxVoLYaksC65hlq7hMRcPr4X2yDtT1X_Ts65dso-YA1tgdcQbHUjQ/exec';
  const K='ahsp_rc_seen',SENT='ahsp_sent';
  let data=null,dlg=null,busy=false,lead='',first='';
  const css=`.rc{border:0;padding:0;max-width:560px;width:calc(100% - 32px);border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.rc::backdrop{background:rgba(15,18,23,.45)}
.rc .bx{padding:24px 24px 20px;max-height:80vh;overflow:auto}
.rc h2{margin:0 36px .4em 0;font-size:1.4rem}.rc .x{position:absolute;top:10px;right:10px;background:none;border:0;font-size:28px;line-height:1;cursor:pointer;padding:6px 10px;color:var(--ink,#1b1f24)}
.rc ul{list-style:none;padding:0;margin:1em 0}.rc li{margin:.6em 0}.rc label.ck{display:flex;gap:10px;align-items:flex-start}
.rc input[type=checkbox]{margin-top:.3em;width:20px;height:20px;flex:none}.rc select,.rc input[name=first],.rc input[type=email]{display:block;font:inherit;width:100%;padding:10px 12px;border:1px solid #ccd;border-radius:6px;margin:.4em 0 .8em;box-sizing:border-box}
.rc .lead-in{margin:0 36px .6em 0;color:var(--blue,#1b5e9c)}.rc .rc-call{border-top:1px solid #dde;margin-top:1em;padding-top:1em}.rc input[name=phone]{display:block;font:inherit;width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #ccd;border-radius:6px;margin:.4em 0 .8em}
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
    b.innerHTML=`${lead?`<p class="lead-in"><b>${lead}</b></p>`:''}<h2 id="rc-h">${data.title}</h2><p class="stake"><b>&ldquo;Next year&rdquo; is how people never go.</b></p><p>${data.intro}</p><form novalidate><ul>${data.items.map(i=>`<li><label class="ck"><input type="checkbox" name="${i.id}"> <span>${i.q}</span></label></li>`).join('')}</ul>
<label>First name<input name="first" autocomplete="given-name" required maxlength="60"></label>
<label>Email<input type="email" name="email" autocomplete="email" required maxlength="200"></label>
<label>When is your trip? (optional)<select name="month"><option value="">Choose</option>${months.map(m=>`<option>${m}</option>`).join('')}<option>Not booked yet</option></select></label>
<label class="ck note"><input type="checkbox" name="consent" value="yes"> <span>Alex can email me about my results and send heli ski prep tips. I can unsubscribe any time. <a href="/privacy/">Privacy</a></span></label>
<button class="btn" type="submit">${data.button}</button><p class="note" role="status"></p></form>`;
    const f=b.querySelector('form'),m=f.querySelector('[role=status]');
    f.onsubmit=async e=>{e.preventDefault();
      first=f.elements.first.value.trim();const em=f.elements.email.value.trim();
      if(!first){m.textContent='Enter your first name.';f.elements.first.focus();return}
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){m.textContent='Enter a valid email.';f.elements.email.focus();return}
      if(!f.elements.consent.checked){m.textContent='Tick the box so Alex can email you.';return}
      const have=data.items.filter(i=>f.elements[i.id].checked).map(i=>i.id),miss=data.items.filter(i=>!have.includes(i.id)).map(i=>i.id);
      try{await fetch(EP,{method:'POST',mode:'no-cors',body:new URLSearchParams({kind:'readiness',name:first,email:em,month:f.elements.month.value,consent:'yes',have:have.join(','),miss:miss.join(','),page:location.pathname,from:window.ahspFrom||''})})}catch(err){}
      localStorage.setItem(SENT,'1');step3(have)};
  }
  function step3(have){
    const miss=data.items.filter(i=>!have.includes(i.id)),b=dlg.querySelector('.bx'),q1=!have.includes('q1');
    b.innerHTML=`<h2 id="rc-h">Here's what we'll work on</h2>`+
      (miss.length?`<ul>${miss.map(i=>`<li>${i.teach}</li>`).join('')}</ul>`:'<p>You ticked every box. You bring the dream, and we bring the plan.</p>')+
      `<p><b>${q1?'Book a private lesson first, right now.':'Ski parallel? Book the camp. Period.'}</b></p>
<p style="margin-bottom:.3em"><a class="btn" href="/downloads/heli-ready-manual.pdf" download>Download your dream right now</a></p><p class="note" style="margin-top:0">It&rsquo;s our free 8 page manual, as a PDF.</p>
<form class="rc-call" novalidate><p><b>Leave your number right now.</b> Alex will call you within 72 hours for a 10 minute call${q1?' to set up your private lesson':''}. If he misses you, he leaves a voicemail. Everything you need to know in a 10 minute call.</p>
<label>Phone number<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"></label>
<button class="btn" type="submit">Get my 10 minute call</button><p class="note" role="status">Alex uses your number only for this call.</p></form>`+
      (q1?'':'<p class="note">Ready now? <a href="/#signup">Book your camp right now!</a></p>');
    b.scrollTop=0;wire(b);
    const f=b.querySelector('.rc-call'),m=f.querySelector('[role=status]');
    f.onsubmit=async e=>{e.preventDefault();const v=f.elements.phone.value.trim();
      if(!/^[0-9+().\-\s]{7,30}$/.test(v)||v.replace(/\D/g,'').length<7){m.textContent='Enter a phone number Alex can call.';f.elements.phone.focus();return}
      try{await fetch(EP,{method:'POST',mode:'no-cors',body:new URLSearchParams({kind:'call',name:first,phone:v,from:window.ahspFrom||''})})}catch(err){}
      step4(q1)};
  }
  function step4(q1){
    const b=dlg.querySelector('.bx');
    b.innerHTML=`<h2 id="rc-h">Your number is in</h2><p>Alex will call you within 72 hours. If you miss it, he leaves you a voicemail. The call takes 10 minutes and covers everything you need to know.</p><p class="note">Your manual: <a href="/downloads/heli-ready-manual.pdf" download>download it right now</a> (PDF, only 8 pages).</p>`+
      (q1?'<p>On the call, Alex will help you plan your first private lesson.</p>':'<p>Ready now? You can book today and Alex will still call you.</p><p><a class="btn" href="/#signup">Book your camp right now!</a></p>');
    b.scrollTop=0;b.querySelectorAll('a[href^="/#"]').forEach(a=>a.onclick=()=>dlg.close());
  }
  function wire(b){b.querySelectorAll('a[href*="#"]').forEach(a=>a.onclick=()=>dlg.close())}
  async function open(force,ld){lead=ld||'';
    if(busy||(!force&&(localStorage.getItem(K)||localStorage.getItem(SENT))))return;
    const a=document.activeElement;if(!force&&a&&a.closest&&a.closest('#signup,#callform'))return;
    busy=true;try{await load();if(!dlg)build();step1();localStorage.setItem(K,'1');dlg.showModal()}finally{busy=false}
  }
  // halfway trigger
  const onScroll=()=>{const h=document.documentElement;if((h.scrollTop+innerHeight)/h.scrollHeight>=.5){removeEventListener('scroll',onScroll);open(false)}};
  // a link straight to the manual jumps past halfway: let the visitor get the manual first, the download opens the check
  if(location.hash!=='#manual')addEventListener('scroll',onScroll,{passive:true});
  // link trigger
  document.addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('a[href$="#readiness"],a[href$="#heli-ready-check"]');if(l){e.preventDefault();open(true)}});
  if(location.hash==='#readiness'||location.hash==='#heli-ready-check')open(true);
  // small yes 2: right after the manual download, offer the check
  document.addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('a[href$="heli-ready-manual.pdf"]');if(l&&!localStorage.getItem(SENT))setTimeout(()=>open(true,'Your manual is downloading. Do the 1 minute checklist right now to see where to start.'),900)});
  // a sent request means never pop up again
  document.addEventListener('submit',e=>{if(e.target.id==='signup'||e.target.id==='callform')localStorage.setItem(SENT,'1')},true);
})();
