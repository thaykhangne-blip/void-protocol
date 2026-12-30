function showPatchNotes(){
  state='patchNotes';
  $('phase').textContent='PATCH NOTES';
  const overlay=$('overlay'),modal=$('modal');
  overlay.classList.remove('hidden','closing');
  modal.className='modal patch-notes-modal';
  const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  // Notes are plain text from the bundled changelog, never executable markup.
  const text=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const entries=PATCH_NOTES.map(({version,date,title,changes},index)=>`
  <details class="patch-entry"${index===0?' open':''}>
   <summary tabindex="0">
    <span class="patch-meta">
     ${index===0?'<strong>LATEST</strong>':''}
     <span>v${version}</span>
     <time datetime="${date}">${dateFormat.format(new Date(date))}</time>
    </span>
    <span class="patch-title">${text(title)}</span>
   </summary>
   <ul>${changes.map(change=>'<li>'+text(change)+'</li>').join('')}</ul>
  </details>`).join('');
  renderDeck(menuHeading('BETA v'+GAME_VERSION,'PATCH NOTES','clock','patchNotesBack','main menu'),
  '<div class="patch-history">'+entries+'</div>');
  overlay.scrollTop=modal.scrollTop=0;
  $('patchNotesBack').onclick=()=>{
    showMainMenu();
    $('openPatchNotes').focus();
  };
  $('patchNotesBack').focus({preventScroll:true});
  if(saveData.lastPatchRead!==latestPatchId()){
    saveData.lastPatchRead=latestPatchId();
    persist();
  }
}
