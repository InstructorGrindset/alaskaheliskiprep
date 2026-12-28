// Email only capture. Posts to the same Apps Script as the camp form, tagged in the group and dates fields.
(function(){
  // ?talk=<id> from a club talk link, kept for the visit so a later page still counts it.
  var talk='';
  try{talk=(new URLSearchParams(location.search).get('talk')||sessionStorage.getItem('ahsp_talk')||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,20);if(talk)sessionStorage.setItem('ahsp_talk',talk)}catch(x){}
  var ENDPOINT='https://script.google.com/macros/s/AKfycbwkKleThIxTpsrwoYxVoLYaksC65hlq7hMRcPr4X2yDtT1X_Ts65dso-YA1tgdcQbHUjQ/exec';
  document.querySelectorAll('form.capture').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var em=f.elements.email,msg=f.querySelector('.capture-msg'),btn=f.querySelector('button');
      var v=String(em.value||'').trim();
      em.removeAttribute('aria-invalid');
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){em.setAttribute('aria-invalid','true');em.focus();msg.textContent='Enter a valid email.';return}
      if(f.elements.website&&f.elements.website.value)return;
      var d=new URLSearchParams({email:v,consent:'yes',group:'Newsletter',when:'Newsletter from '+location.pathname+(talk?'?talk='+talk:''),name:'',from:window.ahspFrom||''});
      btn.disabled=true;msg.textContent='Sending';
      fetch(ENDPOINT,{method:'POST',mode:'no-cors',body:d}).then(function(){
        f.innerHTML='<p class="capture-done"><b>You\'re signed up.</b> Watch your inbox for our newsletter from coachalexboss@gmail.com.</p>';
      }).catch(function(){msg.textContent='Something went wrong. Email coachalexboss@gmail.com and Alex will add you.';btn.disabled=false});
    });
  });
})();
