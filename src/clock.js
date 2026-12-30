const blank=()=>({active:false,since:0,elapsed:0,finished:false,part:0});
let timer=blank(),session=blank(),isWarm=false,ctx,wake,waking=false,recheck=false;
const secs=t=>t.elapsed+(t.active?Math.max(0,(Date.now()-t.since)/1000):0);
const fmt=n=>{n=Math.max(0,n);return (n>=3600?Math.floor(n/3600)+':':'')+num(Math.floor(n/60)%60)+':'+num(n%60)};
const stop=t=>{t.elapsed=secs(t);t.active=false};
const start=t=>{t.active=true;t.since=Date.now();initSound();awake()};
function initSound(){
 if(!mem.sound)return;
 try{ctx??=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch{}
}
function beep(final){
 if(!mem.sound)return;
 try{
  if(!ctx)return;
  (final?[660,880,1100]:[880]).forEach((freq,j)=>{
   const t=ctx.currentTime+j*.18,os=ctx.createOscillator(),vol=ctx.createGain();
   os.frequency.value=freq;os.connect(vol);vol.connect(ctx.destination);
   vol.gain.setValueAtTime(.001,t);vol.gain.exponentialRampToValueAtTime(.21,t+.012);vol.gain.exponentialRampToValueAtTime(.001,t+.165);os.start(t);os.stop(t+.18)
  })
 }catch{}
}
function soundIcon(){
 $('sound').innerHTML=ic(mem.sound?'sound':'mute');$('sound').setAttribute('aria-pressed',mem.sound);$('sound').title=mem.sound?'Mute timer sounds':'Enable timer sounds';
}
$('sound').onclick=()=>{mem.sound=!mem.sound;persist();soundIcon();if(mem.sound){initSound();beep(false)}notify(mem.sound?'Timer sounds on':'Timer sounds muted')};
// Hold one screen lock at most. Overlapping requests would leave a lock that nothing releases.
async function awake(){
 if(waking){recheck=true;return}
 waking=true;recheck=false;
 const wanted=()=>timer.active||session.active;
 try{
  if(wanted()&&!wake&&document.visibilityState==='visible'&&navigator.wakeLock){
   const lock=await navigator.wakeLock.request('screen');
   wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null})
  }
  if(!wanted()&&wake){const lock=wake;wake=null;await lock.release()}
 }catch{}
 waking=false;
 if(recheck)awake();
}
function drawSession(){
 const a=session.active,f=session.finished;
 $('session').innerHTML=`<button id="sessionGo" class="border" aria-describedby="sessionTime" aria-label="${a?'Pause session':f?'Restart session':'Start session'}">${ic(a?'pause':'play')}<span class="digits" id="sessionTime">${!a&&!session.elapsed?'<span class="full">Start session</span><span class="short">Session</span>':fmt(Math.floor(secs(session)))}</span></button>${a||session.elapsed?'<button class="bare" id="sessionReset" aria-label="Reset session clock">'+ic('reset')+'</button>':''}`;
 $('sessionGo').onclick=()=>{
  if(session.active)stop(session);else{if(session.finished)session=blank();start(session)}
  drawSession();awake()
 };
 saveTimers();
 if($('sessionReset'))$('sessionReset').onclick=()=>{session=blank();drawSession();awake()}
}
function config(){
 const e=current(),seq=[];
 const add=(label,dur)=>seq.push({label,dur,end:(seq.at(-1)?.end||0)+dur});
 if(isWarm)add('Warm-up',dayAt(w,d).warm*60);
 else if(e.type==='emom'){
  for(let z=1;z<=(w===0?3:4);z++){add('8 swings · '+z+'/'+(w?4:3),60);add('25 m carry · '+z+'/'+(w?4:3),60)}
 }else if(e.type==='swim'){
  add('Easy warm-up',300);
  const blocks=e.work===3?5:4;
  for(let z=1;z<=blocks;z++){add('Swim · '+z+'/'+blocks,e.work*60);add('Rest · '+z+'/'+blocks,60)}
  add('Easy finish',300)
 }else if(e.type==='run')add('Run stopwatch',Infinity);
 else add(e.type==='lift'?'Rest timer':e.type==='hold'?'Stretch · per side':'Cool-down',timer.custom??e.sec);
 return seq;
}
function warmup(){
 if(isWarm){$('trigger').click();return}

 const go=()=>{timer=blank();isWarm=true;start(timer);drawClock();if(phone.matches)$('warmup').scrollIntoView({block:'start'});else $('timer').scrollIntoView({block:'nearest'})};
 if(!timer.finished&&(timer.active||timer.elapsed))confirmAction('Starting the warm-up replaces the current exercise timer.',go,'Start warm-up');else go()
}
function setTime(s){
 timer=blank();timer.custom=s;drawClock();awake()
}
function editTime(){
 const v=config()[0].dur;
 showDialog('Custom rest time',`<form id="custom"><div class="row"><label>Minutes<input required id="min" type="number" min="0" max="59" value="${Math.floor(v/60)}"></label><label>Seconds<input id="sec" required type="number" min="0" max="59" value="${v%60}"></label></div><p>Choose a duration between one second and 59 minutes 59 seconds.</p><button class="solid">Set timer</button></form>`);
 $('custom').onsubmit=ev=>{ev.preventDefault();const s=+$('min').value*60+(+$('sec').value);if(s<1){$('sec').value=1;return}closeDialog();setTime(s)};
}
function drawClock(){
 if(isRest())return;
 const e=current(),a=timer.active,f=timer.finished,seq=config(),adjust=!isWarm&&e.type==='lift',multi=seq.length>1;
 const button=a?'Pause':f?'Restart':timer.elapsed?'Resume':isWarm?'Start':({lift:'Start rest',run:'Start run',emom:'Start EMOM',swim:'Start swim',hold:'Start hold',cool:'Start'})[e.type];
 const tag=adjust?'button':'div';
 $('timer').innerHTML=`<div class="progress"><span id="bar"></span></div><div class="timerbody"><div class="timerlabel">${ic('timer')}<span id="phase" aria-live="polite"></span></div><${tag} class="readout" id="clock" ${adjust?'aria-label="Edit rest duration" title="Edit rest duration"':''}></${tag}></div>
 <div class="timerbtns">${adjust?'<button class="soft" id="less" aria-label="Subtract 15 seconds">−15s</button><button class="soft" id="more" aria-label="Add 15 seconds">+15s</button>':''}${multi?'<button class="soft" id="skip" aria-label="Next interval">Next</button>':''}<button class="solid" id="trigger">${ic(a?'pause':'play')}<span>${button}</span></button><button id="reset" class="soft reset" aria-label="${isWarm?'Exit warm-up':'Reset exercise timer'}" title="${isWarm?'Exit warm-up':'Reset timer'}">${ic(isWarm?'x':'reset')}</button><button id="quick" class="solid" hidden></button></div>`;
 $('trigger').setAttribute('aria-label',button);
 $('trigger').onclick=()=>{
  if(timer.active)stop(timer);else{
   if(timer.finished){
    if(isWarm){isWarm=false;timer=blank();drawClock();return}
    const custom=timer.inherited?undefined:timer.custom;timer=blank();timer.custom=custom
   }
   start(timer)
  }
  drawClock();awake()
 };
 $('reset').onclick=()=>{timer=blank();isWarm=false;drawClock();awake()};
 if(adjust){
  $('clock').onclick=editTime;
  for(let [id,by] of [['less',-15],['more',15]])$(id).onclick=()=>{
   if(timer.finished)timer=blank();
   timer.custom=Math.min(3599,Math.max(Math.floor(secs(timer))+1,(timer.custom??e.sec)+by));
   drawClock()
  }
 }
 if(multi){
  $('skip').disabled=f||timer.part>=seq.length-1;
  $('skip').onclick=()=>{timer.elapsed=seq[timer.part].end;timer.since=Date.now();tick();drawClock()}
 }
 drawQuick();paintWarm();tick();saveTimers()
}
function syncMap(part){
 if(current().type!=='emom'||isWarm)return;
 showPart(part%2);
 if(part%2===0)paint(current().p,current().s);
 else paint('forearm traps','abs obliques glutes');
 if($('modal').open&&modalAction==='map')updateZoom()
}
function tick(){
 if(isRest())return;
 if(session.active){
  const elapsed=secs(session);
  if(elapsed>=3300){
   session={...blank(),elapsed:3300,finished:true};drawSession();notify('55 minutes reached · finish lifting');beep(true);awake()
  }else{
   $('sessionTime').textContent=fmt(Math.floor(elapsed));
   $('sessionTime').classList.toggle('warn',elapsed>=3000)
  }
 }
 const seq=config(),total=seq.at(-1).end,t=secs(timer);
 if(t>=total&&!timer.finished){
  timer.active=false;timer.finished=true;timer.elapsed=total;
  beep(true);notify(isWarm?'Warm-up complete':current().type==='lift'?'Rest complete':current().name+' timer complete');
  if(isWarm){mem.prefs['intro-'+w+'-'+d]=true;persist();isWarm=false;timer=blank()}
  drawClock();awake();return
 }
 const k=timer.finished?seq.length-1:Math.max(0,seq.findIndex(p=>t<p.end)),p=seq[k];
 if(timer.part!==k){timer.part=k;if(timer.active&&!timer.finished)beep(false);if($('skip'))$('skip').disabled=k===seq.length-1}
 const label=timer.finished?'Complete':p.label;
 if($('phase').textContent!==label){$('phase').textContent=label;syncMap(k)}
 const value=fmt(Number.isFinite(total)?Math.max(0,Math.ceil(p.end-t)):Math.floor(t));
 if($('clock').textContent!==value){
  $('clock').textContent=value;
  if($('clock').tagName==='BUTTON')$('clock').setAttribute('aria-label','Edit rest duration, '+value+' remaining');
 }
 $('bar').style.width=Number.isFinite(total)?(Math.min(1,t/total)*100)+'%':'0%';
}
if(!restoreTimers())goToday(true);
seenDay=isoDate(today());
soundIcon();render();
if(timer.active||session.active){awake();document.addEventListener('pointerdown',initSound,{once:true})}
setInterval(()=>{if(timer.active||session.active)tick()},125);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){tick();awake();goToday()}});
// Offline copy, only on the published site or a local server.
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
