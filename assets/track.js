// Counts where visitors come from and which step they reach. No cookies and nothing that identifies a person.
// A link such as https://alaskaheliskiprep.com/?from=annarbor#manual names the source. Without it, the referring
// site is used, or "direct". The source lasts for the visit (sessionStorage) and goes along with every form.
(()=>{
  const EP='https://script.google.com/macros/s/AKfycbwkKleThIxTpsrwoYxVoLYaksC65hlq7hMRcPr4X2yDtT1X_Ts65dso-YA1tgdcQbHUjQ/exec';
  const clean=v=>String(v||'').toLowerCase().replace(/[^a-z0-9.-]/g,'').slice(0,40);
  const get=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}};
  const q=new URLSearchParams(location.search);
  let named=clean(q.get('from'));
  if(!named&&q.get('talk'))named='talk-'+clean(q.get('talk'));
  let from=named||get('ahsp_from');
  if(!from){
    let host='';try{host=clean(new URL(document.referrer).hostname.replace(/^www\./,''))}catch(e){}
    from=host&&host!==location.hostname.replace(/^www\./,'')?host:'direct';
  }
  set('ahsp_from',from);
  window.ahspFrom=from;
  function count(step){
    if(navigator.webdriver||get('ahsp_did_'+step))return;
    set('ahsp_did_'+step,'1');
    fetch(EP,{method:'POST',mode:'no-cors',keepalive:true,body:new URLSearchParams({kind:'step',step,from})}).catch(()=>{});
  }
  count('visit');
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a[href$="heli-ready-manual.pdf"]'))count('download')});
})();
