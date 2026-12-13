// 공유/복사 공용: 휴대폰은 공유창(카톡 등), 아니면 클립보드, 그것도 안 되면 예전 방식 복사
async function shareText(t){
 const say=m=>setTimeout(()=>{const el=document.getElementById('toast');if(el)el.textContent=m},0);
 if(navigator.share&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){
  try{await navigator.share({text:t});say('공유창을 열었어요.');return}catch(e){if(e&&e.name==='AbortError'){say('');return}}
 }
 if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(t);return}catch(e){}}
 const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
 document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();
 if(!ok)throw new Error('copy failed');
}
