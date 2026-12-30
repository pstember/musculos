// Exercise swaps, per-set results, suggestions and progress charts.

// Alternatives for each exercise that needs equipment. They keep the sets and rest of the planned exercise.
const swapsFor={
 'Hang power clean':['Kettlebell swing'],
 'Front squat':['Leg press','Split squat'],
 'Strict pull-up':['Neutral-grip pulldown'],
 'Incline dumbbell press':['Machine chest press','Push-up'],
 'Romanian deadlift':['Dumbbell Romanian deadlift'],
 'Dumbbell lateral raise':['Cable lateral raise'],
 'Split squat':['Leg press'],
 'Suitcase carry':['Side plank'],
 'Cable Pallof press':['Side plank'],
 'Chest-supported row':['Seated cable row','One-arm dumbbell row'],
 'Seated dumbbell press':['Standing dumbbell press'],
 'Straight-arm pulldown':['Dumbbell pullover'],
 'Rope face pull':['Reverse pec deck','Bent-over rear raise'],
 'Neutral-grip pulldown':['Strict pull-up'],
 'Machine chest press':['Incline dumbbell press','Push-up'],
 'Seated cable row':['Chest-supported row','One-arm dumbbell row'],
 'Cable lateral raise':['Dumbbell lateral raise'],
 'Reverse pec deck':['Rope face pull','Bent-over rear raise']
};
// Exercises that only appear as a swap.
const spare={
 'Kettlebell swing':{reps:'8',cue:'Hinge at your hips and snap them forward. Keep every rep fast. Stop the set if you slow down.',p:'glutes hams',s:'lumbar abs forearm'},
 'Split squat':{side:true,cue:'Hands on your hips, one foot forward. Lower your back knee towards the floor, then push up through your front foot. No weight needed.',p:'quads glutes',s:'adductors hams abs'},
 'Leg press':{cue:'Lower until your knees reach about 90°. Push through your whole foot.',p:'quads glutes',s:'adductors hams'},
 'Push-up':{cue:'Keep a straight line from head to heels. Raise your hands on a bench to make it easier.',p:'chest',s:'triceps shoulders abs'},
 'Dumbbell Romanian deadlift':{cue:'Push your hips back with soft knees. Keep the dumbbells close to your legs and stop before your back rounds.',p:'hams glutes',s:'lumbar forearm adductors'},
 'Side plank':{reps:'20 sec',side:true,cue:'Hold a straight line from your head to your feet. Breathe steadily. Bend your knees to make it easier.',p:'obliques abs',s:'glutes shoulders'},
 'One-arm dumbbell row':{side:true,cue:'Support yourself with one hand on a bench. Pull the dumbbell towards your hip without twisting.',p:'lats upper',s:'biceps rear forearm'},
 'Standing dumbbell press':{cue:'Squeeze your glutes and keep your ribs down. Press through a comfortable overhead range.',p:'shoulders',s:'triceps traps abs'},
 'Dumbbell pullover':{cue:'Lie on a bench holding one dumbbell above your chest. Lower it behind your head with soft elbows, then pull it back.',p:'lats',s:'chest triceps'},
 'Bent-over rear raise':{cue:'Hinge forward with a flat back. Raise light dumbbells out to the sides without shrugging.',p:'rear',s:'upper traps'}
};
// How each exercise is logged. step: smallest sensible jump in kg (0 = never suggest more weight).
// each: weight of one dumbbell. kind: bw = body weight plus or minus kg, reps = reps only, load = kg only.
const gauge={
 'Hang power clean':{step:0},'Front squat':{step:2.5},'Strict pull-up':{step:2.5,kind:'bw'},
 'Incline dumbbell press':{step:2,each:true},'Romanian deadlift':{step:2.5},'Dumbbell lateral raise':{step:1,each:true},
 'Suitcase carry':{step:0,kind:'load'},'Cable Pallof press':{step:2.5},
 'Chest-supported row':{step:2,each:true},'Seated dumbbell press':{step:2,each:true},'Straight-arm pulldown':{step:2.5},
 'Rope face pull':{step:2.5},'Neutral-grip pulldown':{step:2.5},'Machine chest press':{step:2.5},'Seated cable row':{step:2.5},
 'Cable lateral raise':{step:1.25},'Reverse pec deck':{step:2.5},
 'Kettlebell swing':{step:0},'Split squat':{step:0,kind:'reps'},'Calf raise':{step:0,kind:'reps'},'Hammer curl':{step:1,each:true},'Rope pushdown':{step:2.5},'Leg press':{step:5},'Push-up':{step:0,kind:'reps'},
 'Dumbbell Romanian deadlift':{step:2,each:true},'One-arm dumbbell row':{step:2},'Standing dumbbell press':{step:2,each:true},
 'Dumbbell pullover':{step:2},'Bent-over rear raise':{step:1,each:true}
};
const planned={};
days.forEach(day=>day.ex.forEach(e=>planned[e.name]??=e));
const options=(week,day,idx)=>{const {name}=dayAt(week,day).ex[idx];return [name,...(swapsFor[name]||[])]};
const slot=(week,day,idx)=>[week,day,idx].join('-');
// The exercise in one place of the plan, as planned or as a named swap.
function variant(week,day,idx,name){
 const base=dayAt(week,day).ex[idx];
 if(!name||name===base.name)return base;
 const {cue,p,s,side,reps}=spare[name]||{...planned[name],reps:name==='Strict pull-up'?'5–8':undefined};
 return {...base,name,cue,p,s,side,reps:reps||base.reps,planned:base.name}
}
function chosen(week,day,idx){
 const name=mem.prefs['swap-'+slot(week,day,idx)];
 return options(week,day,idx).includes(name)?name:dayAt(week,day).ex[idx].name
}
const exAt=(week,day,idx)=>variant(week,day,idx,chosen(week,day,idx));
const exercises=(day=d,week=w)=>dayAt(week,day).ex.map((_,k)=>exAt(week,day,k));
// Swapped exercises keep their own results, so switching back loses nothing.
const logKey=(week,day,idx,name)=>slot(week,day,idx)+(name===dayAt(week,day).ex[idx].name?'':'~'+name);

const amount=t=>{const v=(''+t).trim().replace(',','.').replace(/^[−–]/,'-');return /^[-+]?\d{1,3}(\.\d{1,2})?$/.test(v)?Number(v):null};
const kilos=(n,e)=>gauge[e.name]?.kind==='bw'?(n?(n>0?'body weight + ':'body weight − ')+Math.abs(n)+' kg':'body weight'):n+' kg'+(gauge[e.name]?.each?' each':'');
// One set is stored as "kg|reps". Either side can be blank.
function readSet(k,z){
 const [kg='',reps='']=(mem.sets[k+'-'+z]||'').split('|');
 return {kg:kg===''?null:Number(kg),reps:reps===''?null:Number(reps)}
}
function writeSet(k,z,part,value){
 const now={...readSet(k,z),[part]:value};
 mem.sets[k+'-'+z]=now.kg===null&&now.reps===null?'':(now.kg??'')+'|'+(now.reps??'')
}
function setsOf(k,n=8){
 return Array.from({length:n},(_,z)=>({z,...readSet(k,z)})).filter(x=>x.kg!==null||x.reps!==null)
}
const setText=(x,e)=>{
 const kind=gauge[e.name]?.kind;
 const load=x.kg===null?'':kind==='bw'&&x.kg?(x.kg>0?'+':'−')+Math.abs(x.kg)+' kg':kind==='bw'?'':x.kg+' kg';
 return [load,x.reps===null?'':x.reps+(load?'':' reps')].filter(Boolean).join(' × ')||'body weight'
};
// The latest earlier session with results for the same exercise. One with the same rep target is a better guide than a newer one without.
function lastTime(name,week=w,day=d,reps=''){
 let other=null;
 for(let n=week*7+day-1;n>=0;n--){
  const wk=Math.floor(n/7),dy=n%7;
  for(let k=0;k<dayAt(wk,dy).ex.length;k++){
   if(!options(wk,dy,k).includes(name))continue;
   const sets=setsOf(logKey(wk,dy,k,name)),was=variant(wk,dy,k,name);
   if(!sets.length)continue;
   const found={wk,dy,k,sets,need:count(was,wk),was};
   if(!reps||was.reps===reps)return found;
   other??=found
  }
 }
 return other
}
const target=reps=>{const r=reps.split('–').map(Number);return (r[0]+r.at(-1))/2};
// Double progression: reach the top of the rep range in every set, then add the smallest step.
function advice(e,last=lastTime(e.name,w,d,e.reps)){
 const g=gauge[e.name];
 if(!g||!last)return null;
 const loads=last.sets.map(x=>x.kg??(g.kind==='bw'?0:null)).filter(x=>x!==null);
 const kg=loads.length?Math.min(...loads):null;
 if(g.kind==='load')return kg===null?null:{kg,text:`Stay at ${kilos(kg,e)} if you had to lean. Otherwise try the next bell.`};
 const reps=last.sets.filter(x=>x.reps!==null).map(x=>x.reps);
 const [lo,hi=lo]=e.reps.split('–').map(Number);
 if(last.was&&last.was.reps!==e.reps&&g.step&&g.kind!=='bw'){
  // A different rep target needs a different weight. Convert through the estimated 1RM and round down.
  if(kg===null||!reps.length)return {kg:null,text:'Last time had a different rep target. Start light and leave the reps shown.'};
  const max=Math.min(...last.sets.filter(x=>x.kg!==null&&x.reps!==null).map(x=>x.kg*(1+(x.reps+spareReps(last.was,last.wk))/30)));
  if(!Number.isFinite(max))return {kg:null,text:'Last time had a different rep target. Start light and leave the reps shown.'};
  const start=Math.max(g.step,Math.floor(max/(1+(target(e.reps)+spareReps(e))/30)/g.step+1e-6)*g.step);
  return {kg:start,text:`That was for ${last.was.reps} reps. For ${e.reps} today, start at about ${kilos(start,e)} and adjust.`}
 }
 if(!reps.length)return kg===null?null:{kg,text:`You used ${kilos(kg,e)}. Log your reps this time to get a suggestion.`};
 const top=reps.length>=last.need&&reps.every(r=>r>=hi);
 if(g.kind==='reps')return {kg:null,text:top?'You reached the top of the range. Take three seconds to lower on each rep.':`Aim for one more rep per set, up to ${hi}.`};
 if(kg===null)return {kg:null,text:'Log the weight this time to get a suggestion.'};
 if(!g.step)return {kg,text:`Stay at ${kilos(kg,e)}. Add a little only if every rep was fast.`};
 if(top){const up=Math.round((kg+g.step)*100)/100;return {kg:up,up:true,text:`Try ${kilos(up,e)}. You did ${hi} or more reps in every set. Stay at ${kilos(kg,e)} if you had fewer than ${spareReps(e)===3?'three':'two'} reps left.`}}
 if(reps.some(r=>r<lo))return {kg,text:`Stay at ${kilos(kg,e)}, or go lighter. First reach ${lo} reps in every set.`};
 return {kg,text:`Stay at ${kilos(kg,e)}. Aim for ${hi} reps in every set, then add weight.`}
}

// Set checklist with weight and reps.
function setRows(e){
 const g=gauge[e.name],k=key(),a=mem.marks[k]||[],last=lastTime(e.name,w,d,e.reps),tip=advice(e,last);
 const old=z=>last?.was.reps===e.reps&&last.sets.find(x=>x.z===z)||{};
 const cell=(z,part,label,unit)=>{
  const v=readSet(k,z)[part],before=old(z)[part];
  return `<label class="cell"><input data-load="${z}" data-part-of="${part}" inputmode="${part==='kg'&&g.kind!=='bw'?'decimal':part==='kg'?'text':'numeric'}" autocomplete="off" enterkeyhint="done" maxlength="7" aria-label="Set ${z+1} ${label}" placeholder="${before??'–'}" value="${v??''}"><span>${unit}</span></label>`
 };
 const rows=Array.from({length:count(e)},(_,z)=>`<div class="setline"><button data-set="${z}" class="set ${a[z]?'checked':''}" aria-pressed="${!!a[z]}" aria-label="Set ${z+1} completed">${a[z]?ic('check'):z+1}</button>${g.kind==='reps'?'':cell(z,'kg',g.kind==='bw'?'added or assisted weight in kg':'weight in kg',g.kind==='bw'?'± kg':g.each?'kg each':'kg')}${g.kind==='load'?`<span class="fixed">${e.reps}</span>`:cell(z,'reps','reps','reps')}</div>`).join('');
 const past=last?`<div class="past"><p><b>${last.dy===d?(last.wk===w-1?'Last week':'Week '+(last.wk+1)):names[last.dy]+', week '+(last.wk+1)}</b> ${last.sets.map(x=>setText(x,e)).join(' · ')}</p>${tip?`<p class="tipline ${tip.up?'up':''}">${tip.text}</p>${tip.kg!==null&&!(g.kind==='bw'&&tip.kg===0)?`<button id="useLoad" class="border">Use ${g.kind==='bw'&&tip.kg>0?'+':''}${(''+tip.kg).replace('-','−')} kg</button>`:''}`:''}</div>`:'';
 return past+`<div class="setlist">${rows}</div>`
}
function bindSets(e){
 const k=key();
 document.querySelectorAll('#sets [data-load]').forEach(el=>{
  const z=+el.dataset.load,part=el.dataset.partOf;
  const check=()=>{
   const v=amount(el.value),bad=el.value.trim()!==''&&(v===null||part==='reps'&&(v<0||!Number.isInteger(v))||part==='kg'&&v<0&&gauge[e.name].kind!=='bw');
   el.setAttribute('aria-invalid',bad);return bad?undefined:v
  };
  el.oninput=()=>{const v=check();if(v!==undefined){writeSet(k,z,part,v);persist()}};
  el.onchange=()=>{if(check()===undefined){el.value=readSet(k,z)[part]??'';el.setAttribute('aria-invalid',false);notify('Use a number, such as '+(part==='kg'?'42.5':'8'))}};
  el.onkeydown=ev=>{if(ev.key==='Enter')el.blur()}
 });
 if($('useLoad'))$('useLoad').onclick=()=>{
  const {kg}=advice(e);let used=0;
  for(let z=0;z<count(e);z++)if(!mem.marks[k]?.[z]&&readSet(k,z).kg===null){writeSet(k,z,'kg',kg);used++}
  persist();renderSets();notify(used?'Weight filled in':'Your weights are already filled in')
 }
}
// Ticking a set repeats the weight of the set before it. Reps are never guessed.
function carryLoad(z){
 const k=key(),g=gauge[current().name];
 if(!g||g.kind==='reps'||z===0||readSet(k,z).kg!==null)return;
 const before=readSet(k,z-1).kg;
 if(before!==null)writeSet(k,z,'kg',before)
}

// Effort. Big lifts get a share of the one-rep max (1RM): the weight you could lift for the planned reps
// plus the reps left over (Epley), rounded to 5%. Nobody tests a 1RM on small or bodyweight moves, so those show reps left.
const byMax=['Front squat','Leg press','Incline dumbbell press','Romanian deadlift','Dumbbell Romanian deadlift','Chest-supported row','One-arm dumbbell row','Seated dumbbell press','Standing dumbbell press','Neutral-grip pulldown','Machine chest press','Seated cable row'];
const spareReps=(e,week=w)=>e.left||(week===0||/Romanian/.test(e.name)?3:2);
function effort(e,week=w){
 if(e.name==='Hang power clean')return {pct:70,line:'Use about 70% of your 1RM. Every rep should be fast.'};
 if(!gauge[e.name]||gauge[e.name].kind==='load'||e.name==='Kettlebell swing')return null;
 const left=spareReps(e,week),word=left===3?'three':'two';
 if(!byMax.includes(e.name))return {left,line:`Finish each set with ${word} good reps left.`};
 const mid=target(e.reps),pct=Math.round(100/(1+(mid+left)/30)/5)*5;
 return {pct,left,line:`Use about ${pct}% of your 1RM. You should finish each set with ${word} good reps left.`}
}

// Rest as a sentence for the exercise description.
function restLine(e){
 if(e.type!=='lift'||!e.sec)return '';
 const m=e.sec/60,time=Number.isInteger(m)?m+(m===1?' minute':' minutes'):e.sec+' seconds';
 return `Rest ${time} ${e.side?'once both sides are done':'after each set'}.`
}
// Warm-up steps for the day, below the plan.
function renderWarmup(){
 const own=dayAt(w,d).steps,first=own&&exercises().find(e=>e.type==='lift'),steps=own&&[...own,[first.name,'light sets',prepText(first),first.name]];
 $('warmup').hidden=!steps;
 if(!steps)return;
 $('warmup').innerHTML=`<div class="listhead row"><h2>Warm-up</h2><span class="counter">${dayAt(w,d).warm} min</span></div><ol>${steps.map(([name,amount,how,move])=>{
  const m=move&&partOf(move);
  return `<li><figure class="mini">${m?`<svg aria-hidden="true" viewBox="${viewBox(m)}">${drawMove(m,m.at.length-1)}</svg>`:ic('run')}</figure><div><b>${name}</b><span class="dose">${amount}</span><p>${how}</p></div></li>`
 }).join('')}</ol><p class="after">Rest 30–60 seconds between light sets. When you reach each later lift, do the warm-up set in its amber box first. Short on time? Skip to the light sets.</p>`
}

// Swap dialog.
function openSwap(){
 const base=dayAt(w,d).ex[i],now=current().name;
 const card=name=>{const m=partOf(name),last=m.at.length-1;
  return `<button class="swapcard" data-swap="${name}" aria-pressed="${name===now}"><figure class="mini"><svg aria-hidden="true" viewBox="${viewBox(m)}">${drawMove(m,last)}</svg></figure><span><b>${name}</b><small>${dose(variant(w,d,i,name))}${name===base.name?' · planned':''}</small></span>${name===now?ic('check'):''}</button>`};
 showDialog('Swap exercise','<p>This changes '+names[d]+' in week '+(w+1)+' only. Each exercise keeps its own results.</p><div class="swaps">'+options(w,d,i).map(card).join('')+'</div>','swap');
 $('modalbody').querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{
  const name=b.dataset.swap;closeDialog();
  if(name===now)return;
  mem.prefs['swap-'+slot(w,d,i)]=name===base.name?'':name;
  persist();plan();renderWarmup();renderExercise();drawClock();notify('Now doing '+name)
 })
}

// Today's session. The start date is the Monday of week 1.
const midnight=t=>{const x=new Date(t);x.setHours(12,0,0,0);return x};
const today=()=>midnight(Date.now());
const isoDate=x=>x.getFullYear()+'-'+num(x.getMonth()+1)+'-'+num(x.getDate());
const mondayOf=x=>{const y=midnight(x);y.setDate(y.getDate()-(y.getDay()+6)%7);return y};
function startDate(){
 const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(mem.prefs.start??firstMonday);
 return m?midnight(new Date(+m[1],m[2]-1,+m[3])):null
}
const dayNumber=()=>{const from=startDate();return from?Math.round((today()-from)/864e5):null};
// The calendar date of a day in the plan, for the export.
function dateOf(week,day){
 const x=startDate();if(!x)return '';
 x.setDate(x.getDate()+week*7+day);return isoDate(x)
}
function todaySlot(){
 const n=dayNumber();
 if(n===null)return null;
 return n>=0&&n<21?{w:Math.floor(n/7),d:n%7}:null
}
const niceDate=x=>names[(x.getDay()+6)%7].slice(0,3)+' '+x.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getMonth()];
// Optional work never holds a day open.
const settled=(k,day=d,week=w)=>!!dayAt(week,day).ex[k].optional||done(k,day,week);
const firstOpen=(week,day)=>Math.max(0,dayAt(week,day).ex.findIndex((_,k)=>!settled(k,day,week)));
let seenDay='';
// Open on today, or on the last day once the block is over. Never leave a running timer or an open dialog.
// Paused and finished timers from an earlier day do not hold the page back.
function goToday(first=false){
 const now=isoDate(today()),t=dayNumber()>20?{w:2,d:6}:todaySlot();
 if(now===seenDay&&!first)return;
 if(!first&&(timer.active||session.active||$('modal').open))return;
 seenDay=now;
 if(!t||t.w===w&&t.d===d)return;
 w=t.w;d=t.d;i=firstOpen(w,d);
 if(!first){timer=blank();session=blank();isWarm=false;render();goTop()}
}

// Timers survive a reload. Clock times are stored, so a timer keeps counting while the page is closed.
const timerKey='vtaper-timers-v1',keepFor=12*36e5;
function saveTimers(){
 try{
  const busy=timer.active||timer.elapsed||session.active||session.elapsed;
  if(busy)localStorage.setItem(timerKey,JSON.stringify({timer,session,isWarm,pos:[w,d,i],at:Date.now()}));
  else localStorage.removeItem(timerKey)
 }catch{}
}
function restoreTimers(){
 try{
  const v=JSON.parse(localStorage.getItem(timerKey));
  if(!v)return false;
  const [wk,dy,ex]=v.pos,age=Date.now()-v.at;
  const ok=t=>t&&typeof t.active==='boolean'&&Number.isFinite(t.elapsed)&&Number.isFinite(t.since);
  const stale=!v.timer?.active&&!v.session?.active&&isoDate(midnight(v.at))!==isoDate(today());
  if(stale||!(age>=0&&age<keepFor)||!weeks[wk]||!days[dy]||!dayAt(wk,dy).ex[ex]||!ok(v.timer)||!ok(v.session)||v.isWarm&&!dayAt(wk,dy).warm){localStorage.removeItem(timerKey);return false}
  [w,d,i]=[wk,dy,ex];timer={...blank(),...v.timer};session={...blank(),...v.session};isWarm=!!v.isWarm;
  return true
 }catch{return false}
}

// Progress: the best set of each week, in weight and in reps.
const tracked=['Strict pull-up','Dumbbell lateral raise','Cable lateral raise'];
function bestOf(name,week){
 let best=null;
 for(let dy=0;dy<7;dy++)dayAt(week,dy).ex.forEach((_,k)=>{
  if(!options(week,dy,k).includes(name))return;
  for(const x of setsOf(logKey(week,dy,k,name))){
   if(x.reps===null)continue;
   const y={kg:x.kg??(gauge[name].kind==='bw'?0:null),reps:x.reps};
   if(!best||(y.kg??-999)>(best.kg??-999)||y.kg===best.kg&&y.reps>best.reps)best=y
  }
 });
 return best
}
function miniChart(title,values,text=v=>v){
 const known=values.filter(v=>v!==null),lo=Math.min(...known),hi=Math.max(...known),flat=hi===lo;
 const X=[34,120,206],Y=v=>flat?52:76-(v-lo)/(hi-lo)*42;
 const pts=values.map((v,k)=>v===null?null:[X[k],Y(v)]).filter(Boolean);
 return `<figure class="mini-chart"><figcaption>${title}</figcaption><svg role="img" aria-label="${title}: ${values.map((v,k)=>'week '+(k+1)+' '+(v===null?'not logged':text(v))).join(', ')}" viewBox="0 0 240 112"><path class="axis" d="M14 90H226"/>${pts.length>1?`<path class="trend" d="M${pts.map(p=>p.map(r1).join(' ')).join('L')}"/>`:''}${values.map((v,k)=>(v===null?'':`<circle cx="${X[k]}" cy="${r1(Y(v))}" r="5"/><text class="val" x="${X[k]}" y="${r1(Y(v)-12)}">${text(v)}</text>`)+`<text x="${X[k]}" y="107">Week ${k+1}</text>`).join('')}</svg></figure>`
}
function verdict(name,rows){
 const got=rows.map((r,k)=>r&&{...r,k}).filter(Boolean),a=got[0],b=got.at(-1);
 if(got.length<2)return 'Log this in another week to see a change.';
 const reps=b.reps-a.reps,kg=a.kg===null||b.kg===null?0:Math.round((b.kg-a.kg)*100)/100,since=' since week '+(a.k+1);
 const r=n=>Math.abs(n)+(Math.abs(n)===1?' rep':' reps');
 if(kg>0)return `Up ${kg} kg${since}`+(reps<0?`, with ${r(reps)} fewer. That is normal after adding weight.`:reps>0?`, with ${r(reps)} more.`:', for the same reps.');
 if(kg<0)return `Down ${-kg} kg${since}`+(reps>0?`, with ${r(reps)} more.`:'.');
 return reps>0?`${r(reps)} more at the same weight${since}.`:reps<0?`${r(reps)} fewer at the same weight${since}. Check your sleep and recovery.`:`Same weight and reps${since}.`
}
function progressView(){
 const cards=tracked.map(name=>{
  const rows=[0,1,2].map(k=>bestOf(name,k)),bw=gauge[name].kind==='bw';
  if(!rows.some(Boolean))return `<section class="trackcard"><h3>${name}</h3><p>No reps logged yet.</p></section>`;
  const kg=rows.map(r=>r?r.kg:null);
  return `<section class="trackcard"><h3>${name}</h3><p>${verdict(name,rows)}</p><div class="charts">${miniChart('Reps',rows.map(r=>r?r.reps:null))}${kg.some(v=>v!==null)?miniChart(bw?'Added kg':gauge[name].each?'Weight, kg each':'Weight, kg',kg,v=>bw&&v>0?'+'+v:(''+v).replace('-','−')):''}</div></section>`
 }).join('');
 return cards+'<p>Each point is your heaviest set of the week, with its reps.</p>'
}
