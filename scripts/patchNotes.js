// The first dated entries of CHANGELOG.md are also the in-game release log.
// Multiple updates may ship on the same day without changing the beta version.
export function readPatchNotes(markdown){
 const notes=[];
 for(const block of markdown.split(/^## /m).slice(1)){
  const [heading,...body]=block.trim().split(/\r?\n/);
  const match=heading.match(/^v(\d+\.\d+\.\d+) — (\d{4}-\d{2}-\d{2}) — (.+)$/);
  if(!match)break; // Older archive headings don't carry dates.
  const [,version,date,title]=match;
  const changes=body.map(line=>line.trim()).filter(Boolean);
  if(!changes.length||changes.some(line=>!line.startsWith('- '))){
   throw new Error('Expected one change per bullet under '+heading);
  }
  if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date){
   throw new Error('Invalid patch date in '+heading);
  }
  notes.push({version,date,title,changes:changes.map(line=>line.slice(2))});
  if(notes.length===10)break;
 }
 if(!notes.length)throw new Error('No dated patch notes at the top of CHANGELOG.md');
 return notes;
}
