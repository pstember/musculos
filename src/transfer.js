// Restore a log from the CSV that Export writes. Spreadsheet apps may change the separator.
function parseCsv(text){
 text=text.replace(/^\uFEFF/,'');
 const first=text.split(/\r?\n/,1)[0],cut=[',',';','\t'].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
 const rows=[[]];let cell='',quoted=false;
 for(let n=0;n<text.length;n++){
  const c=text[n];
  if(quoted){if(c!=='"')cell+=c;else if(text[n+1]==='"'){cell+='"';n++}else quoted=false}
  else if(c==='"'&&!cell)quoted=true;
  else if(c===cut){rows.at(-1).push(cell);cell=''}
  else if(c==='\n'){rows.at(-1).push(cell.replace(/\r$/,''));cell='';rows.push([])}
  else cell+=c
 }
 rows.at(-1).push(cell.replace(/\r$/,''));
 return rows.filter(r=>r.some(v=>v.trim()))
}
// "Set 2: 22.5 kg × 10", "Set 1: 8 reps", "Set 1: −10 kg × 8", "Set 1: 24 kg"
function parseSet(text){
 const m=/^Set ([1-8]): (?:([-+−]?\d{1,3}(?:[.,]\d{1,2})?) kg)?(?: × )?(?:(\d{1,3})(?: reps)?)?$/.exec(text.trim());
 if(!m||m[2]===undefined&&m[3]===undefined)return null;
 return {z:m[1]-1,kg:m[2]===undefined?null:amount(m[2]),reps:m[3]===undefined?null:Number(m[3])}
}
// Turn rows into log entries. Rows that match no exercise in the plan are counted and skipped.
function planImport(text){
 const [head=[],...rows]=parseCsv(text),col=Object.fromEntries(head.map((h,n)=>[h.trim(),n]));
 if(!['Week','Day','Exercise','Result'].every(h=>h in col))return null;
 const out={entries:[],skipped:0,start:''};
 for(const row of rows){
  const get=h=>(row[col[h]]??'').trim(),from=get('Week 1 starts'),week=get('Week')-1,listed=names.indexOf(get('Day')),name=get('Exercise');
  if(!weeks[week]||listed<0){out.skipped++;continue}
  const fits=(dy,k)=>!!dayAt(week,dy).ex[k]&&options(week,dy,k).includes(name);
  // Look on the listed day first, then on other days, in case the week was rearranged after the export.
  let day=listed,place=get('Position')-1;
  if(!get('Position')||!fits(day,place)){
   place=-1;
   for(const dy of [listed,...names.keys()]){place=dayAt(week,dy).ex.findIndex((_,k)=>fits(dy,k));if(place>=0){day=dy;break}}
  }
  if(place<0){out.skipped++;continue}
  if(/^\d{4}-\d\d-\d\d$/.test(from)&&!isNaN(new Date(from+'T12:00:00')))out.start=from;
  const e=variant(week,day,place,name),k=logKey(week,day,place,name),marks=[],sets=[];
  for(const n of get('Set numbers').split(',').map(Number))if(n>=1&&n<=count(e,week))marks[n-1]=true;
  if(!['lift','hold'].includes(e.type)&&Number(get('Completed sets or activities'))>0)marks[0]=true;
  for(const part of get('Set results').split(';').filter(v=>v.trim())){const x=parseSet(part);if(x)sets.push(x);else out.skipped++}
  const note=get('Result').replace(/^'(?=[=+@\-\t\r])/,'').slice(0,180);
  const prefs={};
  if(get('Session warm-up')==='Done')prefs['intro-'+week+'-'+day]=true;
  if(get('Exercise warm-up')==='Done')prefs['warm-'+k]=true;
  if(get('Selected')==='Yes'&&name!==dayAt(week,day).ex[place].name)prefs['swap-'+slot(week,day,place)]=name;
  if(marks.some(Boolean)||sets.length||note||Object.keys(prefs).length)out.entries.push({k,marks,sets,note,prefs})
 }
 return out
}
// What the file would change in results that already exist here.
function clashes({k,marks,sets,note}){
 const mine=mem.marks[k]||[];
 return !!(note&&mem.notes[k]&&mem.notes[k]!==note)||
  sets.some(x=>{const y=readSet(k,x.z);return y.kg!==null&&x.kg!==null&&y.kg!==x.kg||y.reps!==null&&x.reps!==null&&y.reps!==x.reps})||
  mine.some(Boolean)&&marks.some(Boolean)&&Array.from({length:8},(_,z)=>!!mine[z]!==!!marks[z]).some(Boolean)
}
// Blank cells in the file never erase anything. fileWins decides what happens where both have a value.
function applyImport({entries,start},fileWins){
 if(start&&(fileWins||!mem.prefs.start))mem.prefs.start=isoDate(mondayOf(new Date(start+'T12:00:00')));
 for(const {k,marks,sets,note,prefs} of entries){
  const mine=mem.marks[k]||[];
  if(marks.some(Boolean)&&(fileWins||!mine.some(Boolean)))mem.marks[k]=Array.from({length:Math.max(mine.length,marks.length)},(_,z)=>!!marks[z]);
  if(note&&(fileWins||!mem.notes[k]))mem.notes[k]=note;
  for(const x of sets)for(const part of ['kg','reps'])if(x[part]!==null&&(fileWins||readSet(k,x.z)[part]===null))writeSet(k,x.z,part,x[part]);
  for(const [p,v] of Object.entries(prefs))if(fileWins||mem.prefs[p]===undefined)mem.prefs[p]=v
 }
 persist();render();notify(canSave?'Log imported':'Imported for this session only')
}
async function readImport(file){
 let found=null;
 try{if(file.size<2e6)found=planImport(await file.text())}catch{}
 if(!found||!found.entries.length){
  showDialog('Nothing to import','<p>'+(found?'This file holds no results.':'This is not a log exported from this app.')+' Your log has not changed.</p>');return
 }
 const n=found.entries.length,both=found.entries.filter(clashes).length,many=(x,t)=>x+' '+t+(x===1?'':'s');
 showDialog('Import log',`<p>${many(n,'exercise')} with results in this file.${found.skipped?' '+many(found.skipped,'item')+' could not be read and will be skipped.':''}</p>${both?`<p>${many(both,'exercise')} already ${both===1?'has':'have'} different results here. Which should win?</p>`:''}<div class="tools">${both?'<button class="solid" id="importKeep">Keep what is here</button><button class="border" id="importReplace">Use the file</button>':'<button class="solid" id="importKeep">Import</button>'}</div>`);
 const go=wins=>{closeDialog();applyImport(found,wins)};
 $('importKeep').onclick=()=>go(false);
 if($('importReplace'))$('importReplace').onclick=()=>go(true)
}
