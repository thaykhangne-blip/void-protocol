function setupTooltipHandlers(){
const perkGlobalTooltip=document.createElement('div');perkGlobalTooltip.id='perkGlobalTooltip';perkGlobalTooltip.setAttribute('role','tooltip');perkGlobalTooltip.innerHTML='<b></b><em></em><span></span>';document.body.appendChild(perkGlobalTooltip);let activePerkIcon=null;

function showPerkTooltip(icon){if(!icon)return;const card=icon.querySelector('.perk-hover-card');if(!card)return;activePerkIcon=icon;const title=card.querySelector('b')?.textContent||'Perk',rank=card.querySelector('em')?.textContent||'',desc=card.querySelector('span')?.textContent||'';perkGlobalTooltip.querySelector('b').textContent=title;perkGlobalTooltip.querySelector('em').textContent=rank;perkGlobalTooltip.querySelector('span').textContent=desc;const color=getComputedStyle(icon).getPropertyValue('--perk-color').trim()||'#ffe38a';perkGlobalTooltip.style.setProperty('--perk-color',color);perkGlobalTooltip.classList.add('visible');const r=icon.getBoundingClientRect(),w=perkGlobalTooltip.offsetWidth;const left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2));perkGlobalTooltip.style.left=left+'px';const h=perkGlobalTooltip.getBoundingClientRect().height;let top=r.top-h-9;if(top<8)top=Math.min(window.innerHeight-h-8,r.bottom+9);top=Math.max(8,Math.min(window.innerHeight-h-8,top));perkGlobalTooltip.style.top=top+'px'}

function hidePerkTooltip(icon){if(icon&&activePerkIcon!==icon)return;activePerkIcon=null;perkGlobalTooltip.classList.remove('visible')}document.addEventListener('mouseover',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon)showPerkTooltip(icon)});document.addEventListener('mouseout',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon&&!icon.contains(e.relatedTarget))hidePerkTooltip(icon)});document.addEventListener('focusin',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon)showPerkTooltip(icon)});document.addEventListener('focusout',e=>{const icon=e.target.closest?.('.perk-icon-item');if(icon&&!icon.contains(e.relatedTarget))hidePerkTooltip(icon)});document.addEventListener('scroll',()=>{if(activePerkIcon?.isConnected)showPerkTooltip(activePerkIcon);else hidePerkTooltip() },true);window.addEventListener('resize',()=>{if(activePerkIcon?.isConnected)showPerkTooltip(activePerkIcon);else hidePerkTooltip()});const coreGlobalTooltip=document.createElement('div');coreGlobalTooltip.id='coreGlobalTooltip';coreGlobalTooltip.setAttribute('role','tooltip');coreGlobalTooltip.innerHTML='<b></b><p></p>';document.body.appendChild(coreGlobalTooltip);let activeCoreTip=null;

const coreTipSelector='.core-ability-icon,.core-evo-icon,.core-exclusive-icons>span,.core-holo-mini-icon';
function showCoreGlobalTip(el){if(!el||!el.matches(coreTipSelector))return;
 if(state==='coreselect'){portraitTier=Number(el.dataset.tier)||0;portraitFrame=-1;}
 const title=el.dataset.tipTitle||el.querySelector('.core-hover-tip b')?.textContent||el.getAttribute('title')||el.querySelector('small')?.textContent||'Details';const desc=el.dataset.tipDesc||el.querySelector('.core-hover-tip p')?.textContent||el.getAttribute('title')||el.getAttribute('aria-label')||'';if(!desc)return;activeCoreTip=el;coreGlobalTooltip.querySelector('b').textContent=title;coreGlobalTooltip.querySelector('p').textContent=desc;coreGlobalTooltip.classList.add('visible');const r=el.getBoundingClientRect(),w=coreGlobalTooltip.offsetWidth;let left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2));coreGlobalTooltip.style.left=left+'px';const h=coreGlobalTooltip.getBoundingClientRect().height;let top=r.top-h-9;if(top<8)top=Math.min(window.innerHeight-h-8,r.bottom+9);coreGlobalTooltip.style.top=Math.max(8,top)+'px'}

function hideCoreGlobalTip(el){if(el&&activeCoreTip!==el)return;
 if(portraitTier){portraitTier=0;portraitFrame=-1;}
 activeCoreTip=null;coreGlobalTooltip.classList.remove('visible')}
// Replacing the ability icons under a stationary pointer fires mouseover.
// Require real pointer movement so arrow-key navigation can dismiss the tip.
document.addEventListener('mousemove',e=>{
 if(e.target===c)return;
 const el=e.target.closest?.(coreTipSelector);
 if(el&&el!==activeCoreTip)showCoreGlobalTip(el);
});
document.addEventListener('mouseout',e=>{const el=e.target.closest?.(coreTipSelector);if(el&&!el.contains(e.relatedTarget))hideCoreGlobalTip(el)});document.addEventListener('focusin',e=>{const el=e.target.closest?.(coreTipSelector);if(el)showCoreGlobalTip(el)});document.addEventListener('focusout',e=>{const el=e.target.closest?.(coreTipSelector);if(el&&!el.contains(e.relatedTarget))hideCoreGlobalTip(el)});document.addEventListener('keydown',e=>{
 if(activeCoreTip && ['Escape','ArrowLeft','ArrowRight','Enter'].includes(e.key))hideCoreGlobalTip();
});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest?.('.core-holo-mini-icon'))hideCoreGlobalTip();
});
document.addEventListener('click',e=>{
 const button=e.target.closest?.('.core-holo-mini-icon');
 if(button)showCoreGlobalTip(button);
 else if(activeCoreTip&&!activeCoreTip.isConnected)hideCoreGlobalTip();
});
document.addEventListener('scroll',()=>{if(activeCoreTip?.isConnected)showCoreGlobalTip(activeCoreTip);else hideCoreGlobalTip()},true);window.addEventListener('resize',()=>{if(activeCoreTip?.isConnected)showCoreGlobalTip(activeCoreTip);else hideCoreGlobalTip()});
}
