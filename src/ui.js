const icons={
 book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14"/>',
 notebook:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h5"/>',
 sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4m10-4v4"/>',
 down:'<path d="m6 9 6 6 6-6"/>',prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v3m5 3 2-2m-7 8 3-3"/>',
 water:'<path d="M2 8q2.5 3 5 0t5 0 5 0 5 0M2 14q2.5 3 5 0t5 0 5 0 5 0M2 20q2.5 3 5 0t5 0 5 0 5 0"/>',
 run:'<circle cx="15" cy="4" r="2"/><path d="m4 11 3-4 5 .5 4 4h5M12 8l-3 6 5 2 2 6M9 14l-3 5H2"/>',
 dumb:'<path d="m6 18 12-12M3 12l9 9M1 15l8 8m3-20 9 9m-6-11 8 8M2 20l2 2M20 2l2 2"/>',
 reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 play:'<path fill="currentColor" stroke-width="1" d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
 pen:'<path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/>',
 moon:'<path d="M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
 pin:'<path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2"/>',
 swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>'
};
function ic(n){return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=ic(i.dataset.icon));
function esc(t){return (''+t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
const storeKey='vtaper-3w-log-v2';let mem={marks:{},notes:{},prefs:{},sets:{},pos:[0,0,0],sound:true},canSave=true;
const validLog=v=>v?.marks&&v.notes&&v.prefs&&Array.isArray(v.pos);
let saved='';
try{
 saved=localStorage.getItem(storeKey);
 let v=null;
 try{v=JSON.parse(saved)}catch{
  // Keep a copy of an unreadable log, then carry on saving to a fresh one.
  localStorage.setItem(storeKey+'-damaged',saved);localStorage.removeItem(storeKey);saved=null
 }
 if(validLog(v)){
  mem=v;
  if(!mem.sets||typeof mem.sets!=='object')mem.sets={};
  let [wk,dy,ex]=v.pos;
  if(!Number.isInteger(wk)||!weeks[wk]||!Number.isInteger(dy)||!days[dy]||!Number.isInteger(ex)||!(dayAt(wk,dy).ex[ex]||isRest(dy,wk)&&ex===0))mem.pos=[0,0,0]
 }
}catch{canSave=false}
// Reconcile work from another tab without changing this tab’s selected exercise or timers.
function syncLog(){
 if(!canSave)return false;
 try{
  const raw=localStorage.getItem(storeKey);
  if(!raw||raw===saved)return false;
  const incoming=JSON.parse(raw),base=JSON.parse(saved)||{};
  if(!validLog(incoming))return false;
  for(const group of ['marks','notes','prefs','sets']){
   for(const [k,val] of Object.entries(incoming[group]||{})){
    if(group==='marks'){
     const a=mem.marks[k]||[];
     val.forEach((value,n)=>{if(a[n]===base.marks?.[k]?.[n])a[n]=value});
     mem.marks[k]=a
    }else if(mem[group][k]===base[group]?.[k])mem[group][k]=val;
   }
  }
  if(mem.sound===base.sound)mem.sound=incoming.sound;
  saved=raw;return true;
 }catch{canSave=false;return false}
}
function persist(){
 mem.pos=[w,d,i];
 syncLog();
 if(canSave)try{saved=JSON.stringify(mem);localStorage.setItem(storeKey,saved)}catch{canSave=false}
 $('save').textContent=canSave?'Saved in this browser':'Session only • export your log to keep it';
}
function refreshLog(){
 const before=!isRest()&&current().name;
 if(!syncLog())return;
 soundIcon();renderNav();
 if(isRest())return;
 plan();
 if(current().name!==before){renderWarmup();renderExercise();drawClock();return}
 if(!$('sets').contains(document.activeElement)||document.activeElement.tagName!=='INPUT')renderSets();
 drawQuick();
 if($('prepSet'))$('prepSet').outerHTML=prepControl(current());
}
window.addEventListener('storage',ev=>{if(ev.key===storeKey)refreshLog()});
window.addEventListener('pageshow',refreshLog);
let [w,d,i]=mem.pos,toastid;
const current=()=>exAt(w,d,i),key=(idx=i,day=d,week=w)=>logKey(week,day,idx,chosen(week,day,idx));
function count(e,week=w){return week===0&&!e.fixed?Math.min(2,e.sets):e.sets}
function done(idx,day=d,week=w){
 const n=count(exAt(week,day,idx),week);
 return Array.from({length:n},(_,z)=>mem.marks[key(idx,day,week)]?.[z]).every(Boolean)
}
function dose(e,week=w){return e.type==='emom'?(week===0?'6 min':'8 min'):['lift','hold'].includes(e.type)?count(e,week)+' × '+e.reps+(e.side?' / side':''):e.reps}
function notify(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(toastid);toastid=setTimeout(()=>$('toast').style.display='none',2200)}
let modalAction='';
function showDialog(title,text,kind=''){
 modalAction=kind;$('modaltitle').textContent=title;$('modalbody').innerHTML=text;
 if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;
}
function closeDialog(){$('modal').close()}
$('close').onclick=closeDialog;
$('modal').onclick=e=>{if(e.target===$('modal')&&(e.clientX<$('modal').getBoundingClientRect().left||e.clientX>$('modal').getBoundingClientRect().right||e.clientY<$('modal').getBoundingClientRect().top||e.clientY>$('modal').getBoundingClientRect().bottom))closeDialog()};
function confirmAction(message,act,button='Continue'){
 showDialog('Timer in progress',`<p>${message}</p><div class="tools"><button class="solid" id="confirm">${button}</button><button class="border" id="cancel">Cancel</button></div>`);
 $('cancel').onclick=closeDialog;$('confirm').onclick=()=>{closeDialog();act()};
}
function renderNav(){
 $('week').value=w;
 const now=todaySlot(),isToday=j=>now&&now.w===w&&now.d===j;
 $('days').innerHTML=names.map((s,j)=>`<button data-day="${j}" aria-label="${s}, ${dayAt(w,j).title}${isToday(j)?', today':''}" aria-current="${d===j}" class="${!isRest(j)&&dayAt(w,j).ex.every((_,k)=>settled(k,j))&&dayAt(w,j).ex.some((_,k)=>done(k,j))?'done':''} ${isToday(j)?'today':''}"><span class="full">${s}</span><span class="short">${s.slice(0,3)}</span></button>`).join('');
}
function paint(p,s){
 const pri=p.split(' '),sec=s.split(' ');
 document.querySelectorAll('#figures path[data-m]').forEach(el=>{
  let n=el.dataset.m;
  el.classList.toggle('primary',pri.includes(n));el.classList.toggle('secondary',sec.includes(n))
 });
 const description=arr=>current().name.includes('lateral raise')&&arr.includes('shoulders')?'Side delts':[...new Set(arr.map(n=>labels[n]))].join(', ');
 const mobility=['Wall slide','Open book','Ankle rock','Hip flexor stretch','Upper-back rotation'].includes(current().name);
 $('legend').innerHTML=`<div class="key"><b>${mobility?'Focus':'Primary'}</b><span>${description(pri)}</span></div><div class="key alt"><b>Supporting</b><span>${description(sec)}</span></div>`;
}
function renderSets(){
 let e=current(),n=count(e),a=mem.marks[key()]||[],isLift=['hold','lift'].includes(e.type);
 const mine=gauge[e.name],plain=()=>`<div class="setrow">${Array.from({length:n},(_,z)=>`<button data-set="${z}" class="set ${a[z]?'checked':''}" aria-pressed="${!!a[z]}" aria-label="${isLift?'Set '+(z+1):'Activity'} completed">${a[z]?ic('check'):''}${isLift?z+1:a[z]?'Completed':'Mark complete'}</button>`).join('')}</div>`;
 const noun=mine?'note':isLift?'note':'result';
 $('sets').innerHTML=`<div class="setinfo row"><span class="small">${isLift?'Sets completed':'Activity'}${isLift?' · '+a.filter(Boolean).length+'/'+n:''}</span><button class="link" id="add">${ic('pen')}${mem.notes[key()]?'Edit '+noun:(noun==='note'?'Add ':'Log ')+noun}</button></div>${mine?setRows(e):plain()}${nextControl()}`;
 if(mine)bindSets(e);
 $('add').onclick=()=>openLog(true);
}
function metric(label,v){return `<div class="metric"><span class="small">${label}</span><strong>${v}</strong></div>`}
function renderExercise(){
 const e=current(),n=dayAt(w,d).ex.length;
 const metrics=['lift','hold'].includes(e.type)?metric('Sets',count(e))+metric(e.side?'Each side':'Reps',e.reps)+(effort(e)?.pct?metric('% of 1RM',effort(e).pct+'%'):effort(e)?metric('Reps left',effort(e).left):'')+(e.type==='lift'?metric('Rest',e.sec+'s'):''):
 e.type==='emom'?metric('Rounds',w?4:3)+metric('Minutes',w?8:6):
 e.type==='swim'?metric('Duration','30 min')+metric('Rounds',e.work===3?5:4):
 metric(e.type==='run'?'Run target':'Duration',e.reps);
 $('exercise').innerHTML=`<div class="row exhead"><span class="kicker">Exercise ${num(i+1)} / ${num(n)}</span><button class="arrow right" aria-label="Previous exercise" data-ex="${i-1}" ${i===0?'disabled':''}>${ic('prev')}</button><button class="arrow" aria-label="Next exercise" data-ex="${i+1}" ${i===n-1?'disabled':''}>${ic('next')}</button></div>
 <div class="titlebar"><h2 aria-live="polite">${e.name}</h2>${options(w,d,i).length>1?`<button id="swap" class="border" aria-label="Swap ${e.name} for another exercise">${ic('swap')}Swap</button>`:''}</div><div class="metrics ${effort(e)?'four':''}">${metrics}</div>${prepControl(e)}<p class="cue">${e.cue}${effort(e)?` <b>${effort(e).line}</b>`:''}${restLine(e)?` <b>${restLine(e)}</b>`:''}</p><div id="sets" class="sets"></div>`;
 if($('swap'))$('swap').onclick=openSwap;
 movePart=0;renderMove(e.name);paint(e.p,e.s);renderSets();
}
function render(){
 const x=dayAt(w,d),off=isRest();
 renderNav();persist();$('daytitle').textContent=x.title;$('app').hidden=off;$('sunday').hidden=!off;$('tip').hidden=off;$('session').hidden=off;if(off){stopMove();saveTimers()}
 $('meta').innerHTML=x.meta.map((t,j)=>`<span class="metaItem">${ic(!j?'clock':t.includes('swim')?'water':'run')}${t}</span>`).join('');
 if(off){
  const over=w===2&&d===6,[nw,nd]=d<6?[w,d+1]:[w+1,0];
  $('sunday').innerHTML=ic(over?'check':'moon')+'<h2>'+(over?'Block complete':'Time to recover')+'</h2><p>'+x.tip+'</p><button id="goNext" class="solid">'+(over?'Export all results':d<6?'See '+names[nd]:'Start week '+(w+2))+'</button>';
  $('goNext').onclick=()=>over?exportCsv():navigate(nw,nd,0);return
 }
 $('tip').innerHTML=ic('info')+'<span>'+x.tip+'</span>';
 plan();renderWarmup();renderExercise();drawSession();drawClock()
}
const mapinfo='The colours illustrate typical muscle involvement for this movement. Your technique and load can change which muscles work hardest. The shoulder regions are approximate. For mobility exercises, the map indicates the general area being moved or stretched.';
function zoomMap(zone){
 const root=$('modalbody');
 root.querySelectorAll('[data-zoom]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.zoom===zone));
 root.querySelector('.figures').className='figures '+zone;
 root.querySelectorAll('figure svg').forEach((el,k)=>{
  const v=zone==='upper'?[k?854:136,251,456,431]:zone==='lower'?[k?905:185,587,356,756]:[k?742:20,58,684,1310];
  el.setAttribute('viewBox',v.join(' '));
 });
}
function updateZoom(){
 let r=$('modalbody'),zone=r.querySelector('[data-zoom][aria-pressed=true]')?.dataset.zoom||'whole';
 r.querySelector('.figures').innerHTML=$('figures').innerHTML;
 r.querySelector('.legend').innerHTML=$('legend').innerHTML;
 zoomMap(zone)
}
$('expand').onclick=()=>{
 showDialog(current().name,'<div class="zones" aria-label="Muscle map area"><button data-zoom="whole">Full body</button><button data-zoom="upper">Upper body</button><button data-zoom="lower">Lower body</button></div><div class="figures"></div><div class="legend"></div><p>'+mapinfo+'</p>','map');
 updateZoom();
 document.querySelectorAll('[data-zoom]').forEach(el=>el.onclick=()=>zoomMap(el.dataset.zoom));
};
$('about').onclick=()=>showDialog('About the illustrations','<h3>Movements</h3><p>The figures show the main positions. The dashed arrow shows the path between them. Adjust the range to what feels comfortable for you. Stop if a movement hurts.</p><h3>Muscle maps</h3><p>'+mapinfo+'</p><p>Muscle maps adapted from react-native-body-highlighter, © 2022 ELABBASSI Hicham, under the MIT licence. Fonts are Inter and Barlow Condensed, used under the SIL Open Font License.</p>');
function openLog(single){
 const list=single?[current()]:exercises();
 const rows=list.map((e,j)=>{
  let k=key(single?i:j),hint=e.type==='run'?'Distance, time, effort':e.type==='swim'?'Metres, time':e.type==='emom'?'Bells, rounds, effort':gauge[e.name]?'How it felt, seat height, grip':'Notes';
  return `<label>${e.name} <span class="counter"> · ${dose(e)}</span><input data-log="${k}" placeholder="${hint}" maxlength="180" value="${esc(mem.notes[k]||'')}">${setsOf(k).length?`<small class="logged">${setsOf(k).map(x=>setText(x,e)).join(' · ')}</small>`:''}</label>`
 }).join('');
 const tabs=single?'':'<div class="zones"><button data-log-tab="day" aria-pressed="true">This day</button><button data-log-tab="progress" aria-pressed="false">Progress</button></div><div id="progress" hidden></div>';
 showDialog('Week '+(w+1)+' · '+names[d],tabs+'<div id="daylog">'+(rows||'<p>Full rest day</p>')+'<p>Save your notes here. Warm-up sets are tracked separately from working sets. Each week has its own log.</p><div class="tools"><button class="solid" id="saveLog">Save log</button><button class="border" id="export">Export all weeks (.csv)</button><button class="border" id="import">Import (.csv)</button><input type="file" id="importFile" accept=".csv,text/csv,text/comma-separated-values" hidden></div></div>','log');
 document.querySelectorAll('[data-log-tab]').forEach(b=>b.onclick=()=>{
  const chart=b.dataset.logTab==='progress';
  if(chart)$('progress').innerHTML=progressView();
  $('progress').hidden=!chart;$('daylog').hidden=chart;$('modaltitle').textContent=chart?'Your progress':'Week '+(w+1)+' · '+names[d];
  document.querySelectorAll('[data-log-tab]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 });
 function commit(){
  document.querySelectorAll('[data-log]').forEach(el=>mem.notes[el.dataset.log]=el.value.trim());persist();if(!isRest())renderSets()
 }
 $('saveLog').onclick=()=>{commit();closeDialog();notify(canSave?'Training log saved':'Saved for this session')};
 $('import').onclick=()=>{commit();$('importFile').click()};
 $('importFile').onchange=ev=>{const file=ev.target.files[0];ev.target.value='';if(file)readImport(file)};
 $('export').onclick=()=>{commit();exportCsv()}
}
// Every logged set in all weeks, with real dates, for a backup or the next plan.
function exportCsv(){
 let rows=[['Week','Day','Exercise','Target','Completed sets or activities','Set numbers','Session warm-up','Exercise warm-up','Result','Set results','Position','Selected','Week 1 starts','Date']];
 for(let a=0;a<3;a++)names.map((_,b)=>dayAt(a,b)).forEach((day,b)=>day.ex.forEach((_,c)=>options(a,b,c).forEach(name=>{
 const ex=variant(a,b,c,name),k=logKey(a,b,c,name),checked=mem.marks[k]||[],results=setsOf(k);
 // List a swap only if it is selected or holds results.
 if(name!==chosen(a,b,c)&&!checked.some(Boolean)&&!results.length&&!mem.notes[k])return;
 const nums=checked.flatMap((yes,n)=>yes?[n+1]:[]);
 const intro=day.warm?(mem.prefs['intro-'+a+'-'+b]?'Done':'Unchecked'):'';
 const prep=prepLabel(ex)?(mem.prefs['warm-'+k]?'Done':'Unchecked'):'';
 rows.push([a+1,names[b],ex.name,dose(ex,a),nums.length,['lift','hold'].includes(ex.type)?nums.join(', '):'',intro,prep,mem.notes[k]||'',results.map(x=>'Set '+(x.z+1)+': '+setText(x,ex)).join('; '),c+1,name===chosen(a,b,c)?'Yes':'No',mem.prefs.start??firstMonday,dateOf(a,b)])
 })));
 let blob=new Blob(['\uFEFF'+rows.map(r=>r.map(v=>'"'+(''+v).replace(/^[=+@\-\t\r]/,x=>"'"+x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='v-taper-log-'+isoDate(today())+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
$('logbook').onclick=()=>openLog(false);
$('guide').onclick=()=>{showDialog('Three-week guide','<h3>Programme start</h3><p>The app opens on today’s session, counted from this date.</p><label>First Monday<input type="date" id="startDate" value="'+(mem.prefs.start??firstMonday)+'"></label><h3>Without a signal</h3><p>Open this page once with a signal. After that it also opens without one, with your plan and results.</p><p>The PDF shows the original plan, before the changes made for this block.</p><div class="tools"><a class="border" href="workout.pdf">Original plan (PDF)</a><a class="border" href="workout.zip" download>Download ZIP</a></div>'+weeks.map((s,k)=>'<h3>Week '+(k+1)+'</h3><p>'+s+'</p>').join('')+
 '<h3>This block</h3><p>Week 1 is different: Monday’s session moves to Tuesday, Wednesday mixes upper body and core, Thursday pairs the long run with a short gym session, and Friday to Sunday need no gym. In weeks 2 and 3, Tuesday’s run is easy and Wednesday’s is hard. Wednesday adds light split squats, and its circuit is optional. Thursday is relaxed: light arms and shoulders, an easy swim and the sauna. Tuesday and Saturday add calf raises. The block finishes on 17 January.</p>'+
 '<h3>Monday’s 55 minutes</h3><p>0–8 warm-up · 8–16 cleans · 16–26 front squats · 26–41 alternate pull-ups and presses · 41–49 Romanian deadlifts · 49–55 lateral raises.</p><p>If Tuesday is a hard run, keep Monday’s squats to two sets and skip deadlifts if needed. Cut a press or squat set if time runs short.</p>'+
 '<h3>Wednesday’s circuit</h3><p>Use a moderate bell. Alternate swings and farmer’s carries each minute at 6/10 effort. March for 25 seconds if space is tight. It is optional in this block. Skip it when your legs feel heavy.</p>'+
 '<h3>Friday’s 12–16 km</h3><p>Keep Thursday easy. If you move the long run to Saturday, swap the full Friday and Saturday sessions. Sunday stays free. Stop for pain or a change in stride.</p>'+
 '<h3>Machine taken?</h3><p>Tap Swap next to the exercise name. The swap applies to that day only and keeps its own results.</p>'+
 '<h3>How heavy?</h3><p>1RM is the most you could lift once. Most people do not know theirs, so go by the reps left. If you could do more than the reps shown as left, add weight. If you could do fewer, take some off. The percentages are estimates.</p>'+
 '<h3>When to add weight</h3><p>From week 2, each exercise shows your last results and a suggestion. Reach the top of the rep range in every set, then add the smallest step. Ignore it if you are tired or your technique slips.</p>'+
 '<h3>Track your V-taper</h3><p>Open Logbook, then Progress. Compare strict pull-up reps and lateral raises at the same weight. Check whether the same circuit feels easier. Visible changes often take longer than three weeks.</p>'+
 '<h3>Using the timers</h3><p>Start the session clock to track gym time independently of rests. Pause it before cardio. It stops at 55 minutes. Tap an exercise for its movement, tips and muscle map. Use the bottom controls to move between exercises or tap Plan to return to the whole day. Set + rest ticks a working set and starts your rest. Tick amber warm-up sets separately. Use the play button for a timer alone. Type your weight and reps next to each set. Ticking a set repeats the weight of the set before it. Tap a rest time to customise it.</p><p>Keep this page open in the foreground for reliable sound and timing. The device may suspend alerts when locked. Start a swim timer from a dry, safe spot outside the pool.</p>'+
 '<h3>Saving results</h3><p>Results stay in this browser when storage is available. Timers keep counting if the page reloads. Export a CSV from Logbook for a separate copy. Import that file to restore your results or move them to another browser.</p>');
 $('startDate').onchange=ev=>{
  const v=ev.target.value;
  if(!v){mem.prefs.start='';persist();renderNav();notify('Start date cleared');return}
  const x=mondayOf(new Date(v+'T12:00:00'));mem.prefs.start=isoDate(x);ev.target.value=mem.prefs.start;persist();renderNav();notify('Week 1 starts '+niceDate(x))
 }
};
