// Warm-up work is recorded independently of the prescribed working sets.
const practice = {
  'Hang power clean':'5 reps with just the bar. Then 2 reps at 50% of your working weight, 2 at 70% and 2 at 85%.',
  'Front squat':'5 reps at 50% of your working weight, then 3 at 75%.',
  'Leg press':'8 reps at 50% of your working weight.',
  'Split squat':'5 easy reps each side, holding a wall.',
  'Strict pull-up':'5 easy reps with a band, or 5 light pulldowns.',
  'Incline dumbbell press':'8 reps at 50% of your working weight.',
  'Romanian deadlift':'5 reps at 60% of your working weight.',
  'Chest-supported row':'8 reps at 50% of your working weight.',
  'Seated dumbbell press':'8 reps at 50% of your working weight.',
  'Straight-arm pulldown':'8 reps on a light setting.',
  'Rope face pull':'10 reps on a light setting. Find a comfortable rope height.',
  'Kettlebell EMOM':'8 swings with a light bell.',
  'Neutral-grip pulldown':'8 reps at 50% of your working weight.',
  'Machine chest press':'8 reps at 50% of your working weight.'
};
const phone=matchMedia('(max-width: 960px)');
function prepLabel(e){
 if(e.type==='swim')return '5 min warm-up';
 if(e.name==='Long run')return '5–10 min warm-up';
 if(practice[e.name]||practice[e.planned])return 'Warm-up set';
 return '';
}
function prepText(e){
 return practice[e.name] || (e.planned&&'One light set of 5–8 reps, at about half your effort.') || (e.type==='swim'?'The timer starts with five easy minutes in the pool.':'Start the first 5–10 minutes at a slower pace. Count these towards your run.');
}
function targetLine(e){
 if(e.type==='lift')return dose(e)+(effort(e)?.pct?' · '+effort(e).pct+'%':'')+' · '+e.sec+(e.side&&effort(e)?.pct?'s':'s rest');
 if(e.type==='swim')return '30 min · '+(e.work===3?'5 × 3 min':'4 × 4 min');
 if(e.type==='emom')return dose(e)+' · 8 swings / 25 m carry';
 return dose(e);
}
function finishedPrep(k=i){return mem.prefs['warm-'+key(k)]===true}
function list(){
 const es=exercises(), n=es.filter((_,k)=>done(k)).length, due=es.filter((_,k)=>done(k)||!settled(k)).length;
 const warm=dayAt(w,d).warm;
 const top=`<div class="listhead row"><h2>Session plan</h2><div class="progress"><span style="width:${due?100*n/due:0}%"></span></div><span class="counter">${due?n+' / '+due+' done':'Optional'}</span></div>`;
 const intro=warm?`<button class="warmband" id="warm" aria-label="Start ${warm}-minute warm-up">${ic('bolt')}<b>Warm-up</b><span>${warm} min</span><span class="warmstart">${ic('play')} Start</span></button>`:'';
 return top+intro+es.map((e,k)=>{
  const label=prepLabel(e),checked=finishedPrep(k),all=done(k);
  const used=(mem.marks[key(k)]||[]).filter(Boolean).length;
  const status=all?`<span class="dot checked">${ic('check')}</span>`:count(e)>1?`<span class="tally">${used}/${count(e)}</span>`:ic('next');
  const lead=e.type==='swim'?ic('water'):e.type==='run'?ic('run'):num(k+1);
  return `<button class="item" data-ex="${k}" aria-current="${i===k}" aria-controls="work"><span class="idx">${lead}</span><span class="txt">${e.name}<small>${targetLine(e)}${e.optional&&!all?'<span class="prep-tag">Optional</span>':''}${label&&!e.optional?`<span class="prep-tag ${checked?'verified':''}">${checked?ic('check'):''}${label}</span>`:''}</small></span>${status}</button>`
 }).join('')
}
function plan(){
 if(!isRest()){
  $('plan').innerHTML=list();
  if($('warm'))$('warm').onclick=warmup;
  paintWarm();
 }
 renderNav()
}
function paintWarm(){
 const b=$('warm');
 if(!b)return;
 const finished=mem.prefs['intro-'+w+'-'+d];
 b.classList.toggle('warming',isWarm);
 b.querySelector('.warmstart').innerHTML=isWarm?(timer.active?ic('pause')+' Pause':ic('play')+' Resume'):finished?ic('check')+' Done':ic('play')+' Start';
 b.setAttribute('aria-label',(isWarm?(timer.active?'Pause':'Resume'):finished?'Restart':'Start')+' '+dayAt(w,d).warm+'-minute warm-up')
}
function prepControl(e){
 const label=prepLabel(e);
 if(!label)return '';
 const checked=finishedPrep();
 const icon=checked?ic('check'):ic('bolt');
 return `<button id="prepSet" class="prepbox ${checked?'verified':''}" aria-pressed="${checked}"><span class="prepmark">${icon}</span><span><b>${label}${checked?' complete':''}</b><small>${prepText(e)}</small></span><span class="prepcheck">${checked?ic('check'):''}</span></button>`
}
function checkPrep(){
 mem.prefs['warm-'+key()]=!finishedPrep();
 persist();plan();
 $('prepSet').outerHTML=prepControl(current());
}
function markSet(n){
 const a=mem.marks[key()]||[];
 a[n]=!a[n];mem.marks[key()]=a;
 if(a[n]){carryLoad(n);navigator.storage?.persist?.().catch(()=>{})}
 persist();renderSets();plan();drawQuick();

}
// What to offer once an exercise is done: the next unfinished one, then any skipped earlier, then optional work.
function nextUp(){
 if(!done(i))return -1;
 const all=exercises().map((_,k)=>k),order=[...all.slice(i+1),...all.slice(0,i)];
 return order.find(k=>!settled(k))??order.find(k=>!done(k))??-1
}
function nextControl(){
 if(!done(i))return '';
 const k=nextUp();
 if(k<0)return `<div class="nextup"><p>${ic('check')}Session complete</p><button id="nextUp" class="border">Back to plan</button><button id="backup" class="link">Export all results</button></div>`;
 const e=exAt(w,d,k);
 return `<div class="nextup"><button id="nextUp" class="solid">${e.optional?'Optional':'Next'}: ${e.name}${ic('next')}</button></div>`
}
function goNext(){
 const k=nextUp();
 if(k>=0)move(w,d,k,true);else goTop()
}
const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
function inspectExercise(){
 if(phone.matches)$('work').scrollIntoView({block:'start',behavior:'instant'});
}
function inDetail(){
 return $('work').getBoundingClientRect().top<Math.min(160,innerHeight/3);
}
function alignSelection(detail){
 if(!phone.matches){
  // On a wide screen, only scroll when the top of the exercise is out of sight.
  if(detail&&$('work').getBoundingClientRect().top<0)$('work').scrollIntoView({block:'start',behavior:'instant'});
  return
 }
 if(detail){inspectExercise();return}
 const active=$('plan').querySelector('[aria-current=true]');
 if(!active)return;
 const box=active.getBoundingClientRect(),end=$('dock').getBoundingClientRect().top-8;
 if(box.bottom>end)scrollBy(0,box.bottom-end);
 else if(box.top<0)scrollBy(0,box.top-12);
}
function move(nw,nd,ni,detail=false){
 if($('modal').open)closeDialog();
 $('week').value=w;
 if(nw===w&&nd===d&&ni===i){
  if(detail)inspectExercise();
  return
 }
 const shift=nw!==w||nd!==d;
 const timing=(timer.active||timer.elapsed>0)&&!timer.finished;
 const retain=!shift&&timing&&(isWarm||(current().type==='lift'&&dayAt(nw,nd).ex[ni].type==='lift'));
 function go(){
  if(shift)session=blank();
  if(!retain){timer=blank();isWarm=false}
  else if(!isWarm){timer.custom=config()[0].dur;timer.inherited=true}
  w=nw;d=nd;i=ni;
  render();awake();
  if(shift)goTop();else alignSelection(detail);
 }
 if((timing&&!retain)||(shift&&(session.active||session.elapsed>0)&&!session.finished)){
  confirmAction(shift?'Changing the day or week resets both timers. Your results will stay saved.':'Switching activities ends this timer. The session clock keeps its current state.',go,'End & switch');
 }else go()
}
function navigate(nw,nd,ni){move(nw,nd,ni,false)}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.ex!=null)move(w,d,Number(b.dataset.ex),!!b.closest('#plan')||inDetail());
 if(b.dataset.day!=null&&Number(b.dataset.day)!==d)navigate(w,Number(b.dataset.day),0);
 if(b.dataset.set!=null)markSet(Number(b.dataset.set));
 if(b.id==='prepSet')checkPrep();
 if(b.id==='nextUp')goNext();
 if(b.id==='backup')exportCsv();
});
// Redrawing a control removes the focused button. Put keyboard focus back on its replacement.
let refocus;
document.addEventListener('click',ev=>{
 clearTimeout(refocus);
 const b=ev.target.closest('button');if(!b)return;
 const attr=['data-set','data-part','data-day'].find(a=>b.hasAttribute(a));
 const same=attr?`[${attr}="${b.getAttribute(attr)}"]`:b.id?'#'+b.id:b.closest('#plan')&&b.dataset.ex?`#plan [data-ex="${b.dataset.ex}"]`:'';
 if(same)refocus=setTimeout(()=>{if(document.activeElement===document.body&&!$('modal').open)document.querySelector(same)?.focus({preventScroll:true})})
},true);
$('week').onchange=e=>navigate(+e.target.value,d,0);
function drawQuick(){
 if(isRest())return;
 const e=current(),n=dayAt(w,d).ex.length;
 const a=mem.marks[key()]||[];
 const next=Array.from({length:count(e)},(_,z)=>z).find(z=>!a[z]);
 const lift=e.type==='lift'&&!isWarm;
 const last=next!==undefined&&a.filter(Boolean).length+1===count(e);
 const waiting=timer.active||(timer.elapsed>0&&!timer.finished);
 const step=next===undefined?'Completed':e.type==='lift'||e.type==='hold'?'Set '+(next+1)+' of '+count(e)+' · '+(/^[\d–]+$/.test(e.reps)?e.reps+' reps':e.reps)+(e.side?' each side':'') :dose(e);
 $('thumb').innerHTML=`<button class="thumb-plan" aria-label="Return to full session plan">${ic('list')}<span>Plan</span></button>
 <button class="thumb-focus" aria-label="View movement and tips for ${e.name}"><strong>${e.name}</strong><span>${step}</span></button>
 <button class="thumb-move" aria-label="Previous exercise" data-ex="${i-1}" ${i===0?'disabled':''}>${ic('prev')}</button>
 <button class="thumb-move" aria-label="Next exercise" data-ex="${i+1}" ${i===n-1?'disabled':''}>${ic('next')}</button>`;
 $('thumb').querySelector('.thumb-plan').onclick=goTop;
 $('thumb').querySelector('.thumb-focus').onclick=inspectExercise;
 const b=$('quick');
 if(!b)return;
 const ready=lift&&!waiting&&next!==undefined;
 // A rest carries over to the next lift. Other timers must finish or be stopped first.
 const onward=next===undefined&&!isWarm&&nextUp()>=0&&(!waiting||e.type==='lift');
 $('timer').classList.toggle('has-quick',ready||onward);
 b.hidden=!ready&&!onward;
 if(onward){
  b.innerHTML='Next'+ic('next');
  b.setAttribute('aria-label','Next: '+exAt(w,d,nextUp()).name);
  b.onclick=goNext
 }
 if(ready){
  b.innerHTML=ic('check')+(last?'Finish set '+(next+1):'Set '+(next+1)+' + rest');
  b.setAttribute('aria-label',last?'Complete final set':'Complete set '+(next+1)+' and start rest');
  b.onclick=()=>{
   if(waiting||done(i))return;
   markSet(next);
   if(!last)$('trigger').click()
  }
 }
}

function positionWeek(){
 const selector=document.querySelector('label.week');
 if(phone.matches)document.querySelector('.top').insertBefore(selector,document.querySelector('.toRight'));
 else document.querySelector('.schedule').prepend(selector)
}
phone.addEventListener('change',positionWeek);
positionWeek();
