// Copy the email address, and share a page with the phone's own share menu (or copy the link).
// Replaces mailto links, which open a desktop mail app such as Outlook.
document.addEventListener('click',async e=>{
  const c=e.target.closest&&e.target.closest('button.copy,button.share');if(!c)return;
  const say=t=>{const o=c.textContent;c.textContent=t;setTimeout(()=>{c.textContent=o},1800)};
  const copy=async v=>{try{await navigator.clipboard.writeText(v);return true}catch(err){const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}t.remove();return ok}};
  if(c.classList.contains('copy')){say(await copy(c.dataset.copy)?'Copied':'Press and hold to copy');return}
  const url=c.dataset.url||location.href.split('#')[0],title=c.dataset.title||document.title;
  if(navigator.share){try{await navigator.share({title,url});return}catch(err){if(err&&err.name==='AbortError')return}}
  say(await copy(url)?'Link copied':url);
});
