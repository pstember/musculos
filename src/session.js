// Warm-up work is recorded independently of the prescribed working sets.
const practice = {
  'Hang power clean':'Use the empty bar, then a few light doubles to reach your working weight.',
  'Front squat':'Build up with light squat sets before your first working set.',
  'Strict pull-up':'Practise a few easy reps with assistance or body weight.',
  'Incline dumbbell press':'Rehearse your press with a light pair of dumbbells.',
  'Romanian deadlift':'Practise the hinge and ramp up with a light load.',
  'Chest-supported row':'Start with a light set, keeping your chest supported.',
  'Seated dumbbell press':'Rehearse the overhead range with a light pair of dumbbells.',
  'Straight-arm pulldown':'Practise a few controlled pulls on a light setting.',
  'Rope face pull':'Use a light set to find a comfortable rope height.',
  'Kettlebell EMOM':'Practise a few light swings before you start the circuit.',
  'Neutral-grip pulldown':'Start with an easy set at a light cable setting.',
  'Machine chest press':'Rehearse the press with a light load before your first set.'
};
const phone=matchMedia('(max-width: 960px)');
function prepLabel(e){
 if(e.type==='swim')return '5 min warm-up';
 if(e.name==='Long run')return '5–10 min warm-up';
 if(practice[e.name]||practice[e.planned])return 'Warm-up set';
 return '';
}
function prepText(e){
 return practice[e.name] || (e.planned&&'Start with a light set to rehearse the movement.') || (e.type==='swim'?'The timer starts with five easy minutes in the pool.':'Start the first 5–10 minutes at a slower pace. Count these towards your run.');
}
function targetLine(e){
 if(e.type==='lift')return dose(e)+' · '+e.sec+'s rest';
 if(e.type==='swim')return '30 min · '+(e.work===3?'5 × 3 min':'4 × 4 min');
 if(e.type==='emom')return dose(e)+' · 8 swings / 25 m carry';
 return dose(e);
}
function finishedPrep(k=i){return mem.prefs['warm-'+key(k)]===true}
function list(){
 const es=exercises(), n=es.filter((_,k)=>done(k)).length, due=es.filter((_,k)=>done(k)||!resting(k)).length;
 const warm=days[d].warm;
 const top=`<div class="listhead row"><h2>Session plan</h2><div class="progress"><span style="width:${100*n/due}%"></span></div><span class="counter">${n} / ${due} done</span></div>`;
 const intro=warm?`<button class="warmband" id="warm" aria-label="Start ${warm}-minute warm-up">${ic('bolt')}<b>Warm-up</b><span>${warm} min</span><span class="warmstart">${ic('play')} Start</span></button>`:'';
 return top+intro+es.map((e,k)=>{
  const rest=resting(k)&&!done(k),label=rest?'':prepLabel(e),checked=finishedPrep(k),all=done(k);
  const used=(mem.marks[key(k)]||[]).filter(Boolean).length;
  const status=all?`<span class="dot checked">${ic('check')}</span>`:count(e)>1?`<span class="tally">${used}/${count(e)}</span>`:ic('next');
  const lead=e.type==='swim'?ic('water'):e.type==='run'?ic('run'):num(k+1);
  return `<button class="item" data-ex="${k}" aria-current="${i===k}" aria-controls="work"><span class="idx">${lead}</span><span class="txt">${e.name}<small>${targetLine(e)}${rest?'<span class="prep-tag">Skip this week</span>':''}${label?`<span class="prep-tag ${checked?'verified':''}">${checked?ic('check'):''}${label}</span>`:''}</small></span>${status}</button>`
 }).join('')
}
function plan(){
 if(d<6){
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
 b.setAttribute('aria-label',(isWarm?(timer.active?'Pause':'Resume'):finished?'Restart':'Start')+' '+days[d].warm+'-minute warm-up')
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
 if(a[n]){carryLoad(n);learnStart()}
 persist();renderSets();plan();drawQuick();
 if(done(i))notify(current().name+' complete');
}
const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
function inspectExercise(){
 if(phone.matches)$('work').scrollIntoView({block:'start',behavior:'instant'});
}
function inDetail(){
 return $('work').getBoundingClientRect().top<Math.min(160,innerHeight/3);
}
function alignSelection(detail){
 if(!phone.matches)return;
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
 const retain=!shift&&timing&&(isWarm||(current().type==='lift'&&days[nd].ex[ni].type==='lift'));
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
 if(d===6)return;
 const e=current(),n=days[d].ex.length;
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
 $('timer').classList.toggle('has-quick',ready);
 b.hidden=!ready;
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
