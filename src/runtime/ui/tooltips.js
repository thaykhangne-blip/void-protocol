function setupTooltipHandlers(){
  // These two overlays live outside the modal so its scroll area cannot clip them.
  function makeTooltip(id,markup){
    const tip=document.createElement('div');
    tip.id=id;
    tip.setAttribute('role','tooltip');
    tip.innerHTML=markup;
    document.body.appendChild(tip);
    return tip;
  }
  const perkTip=makeTooltip('perkGlobalTooltip','<b></b><em></em><span></span>');
  const coreTip=makeTooltip('coreGlobalTooltip','<b></b><p></p>');
  const perkSelector='.perk-icon-item';
  const coreSelector='.core-ability-icon,.core-evo-icon,.core-exclusive-icons>span,.core-holo-mini-icon';
  let anchor=null;

  function dismiss(){
    anchor=null;
    perkTip.classList.remove('visible');
    coreTip.classList.remove('visible');
    if(portraitTier){portraitTier=0;portraitFrame=-1;}
  }

  function show(el){
    if(!el?.isConnected||$('overlay').matches('.hidden,.closing')){
      dismiss();
      return;
    }
    if(anchor!==el)dismiss();
    let tip;
    if(el.matches(perkSelector)){
      const card=el.querySelector('.perk-hover-card');
      if(!card)return;
      tip=perkTip;
      for(const tag of ['b','em','span'])tip.querySelector(tag).textContent=card.querySelector(tag)?.textContent||'';
      tip.style.setProperty('--perk-color',getComputedStyle(el).getPropertyValue('--perk-color').trim()||'#ffe38a');
    }else{
      const desc=el.dataset.tipDesc||el.querySelector('.core-hover-tip p')?.textContent||el.getAttribute('title')||el.getAttribute('aria-label');
      if(!desc)return;
      tip=coreTip;
      tip.querySelector('b').textContent=el.dataset.tipTitle||el.querySelector('.core-hover-tip b')?.textContent||el.getAttribute('title')||el.querySelector('small')?.textContent||'Details';
      tip.querySelector('p').textContent=desc;
      if(state==='coreselect'){portraitTier=Number(el.dataset.tier)||0;portraitFrame=-1;}
    }
    anchor=el;
    tip.classList.add('visible');
    const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.getBoundingClientRect().height;
    tip.style.left=Math.max(10,Math.min(window.innerWidth-w-10,r.left+r.width/2-w/2))+'px';
    const above=r.top-h-9;
    tip.style.top=Math.max(8,Math.min(window.innerHeight-h-8,above<8?r.bottom+9:above))+'px';
  }

  // Replacing the core selector under a stationary pointer fires mouseover.
  // Require real movement there so keyboard navigation can dismiss the tip.
  document.addEventListener('mouseover',e=>{
    const el=e.target.closest?.(perkSelector);
    if(el)show(el);
  });
  document.addEventListener('mousemove',e=>{
    if(anchor&&!anchor.isConnected)dismiss();
    if(e.target===c)return;
    const el=e.target.closest?.(coreSelector);
    if(el&&el!==anchor)show(el);
  });
  document.addEventListener('focusin',e=>{
    const el=e.target.closest?.(perkSelector+','+coreSelector);
    if(el)show(el);
    else if(anchor)dismiss();
  });
  function leave(e){
    if(anchor?.contains(e.target)&&!anchor.contains(e.relatedTarget))dismiss();
  }
  document.addEventListener('mouseout',leave);
  document.addEventListener('focusout',leave);
  document.addEventListener('keydown',e=>{
    if(anchor&&['Escape','ArrowLeft','ArrowRight','Enter','p','P'].includes(e.key))dismiss();
  });
  document.addEventListener('pointerdown',e=>{
    if(anchor&&!anchor.contains(e.target))dismiss();
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest?.('.core-holo-mini-icon');
    if(button)show(button);
    else if(anchor&&!anchor.isConnected)dismiss();
  });
  const reposition=()=>{if(anchor)show(anchor);};
  document.addEventListener('scroll',reposition,true);
  window.addEventListener('resize',reposition);
  window.addEventListener('blur',dismiss);
  return dismiss;
}
