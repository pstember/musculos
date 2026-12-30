// The dates of this block and the days that differ from the usual week.
// Week 1 (28 December): Monday missed, no gym from Friday to Sunday. The plan still ends on 17 January.
// Runs follow the distances in Philippe's running app. The whole block is at about 2,800 m.
const firstMonday='2026-12-28';
const from=(day,name,extra={})=>({...days[day].ex.find(e=>e.name===name),...extra});
const floorWork=(name,reps,sec)=>({name,type:'lift',sets:2,sec,...spare[name],reps});
const runOf=(name,km,cue,extra={})=>({...days[1].ex.find(e=>e.type==='run'),name,reps:km+' km',cue,...extra});
const byBreath='Go by breathing, not pace. You will be slower at this altitude for the same effort.';
const easyCue='Easy effort. You should be able to talk in full sentences. Slow down or walk on hills.';
const appCue='Follow the steps in your running app. '+byBreath;
// Put the real run in place of the generic one. The position stays the same, so saved results still line up.
const withRun=(day,r,extra={})=>({...day,...extra,meta:[day.meta[0],r.name+', '+r.reps],ex:day.ex.map(e=>e.type==='run'?r:e)});
// One easy round, no kit. Every move is optional.
const circuit=[
 from(4,'Hip flexor stretch',{sets:1}),
 from(3,'Ankle rock',{sec:15}),
 {name:'Bodyweight squat',type:'lift',sets:1,reps:'8',sec:15,cue:'Sink as low as feels comfortable. Stay there for one slow breath, then stand up.',p:'quads glutes',s:'adductors calves'},
 from(4,'Upper-back rotation',{sets:1,sec:15}),
 from(3,'Open book',{sec:15})
].map(e=>({...e,optional:true}));
const circuitTip='Only if you feel like it. Do one round, about 8 minutes, moving slowly. Go round again if it feels good. If you run too, do this after the run. Stop if anything hurts.';
// Weeks 2 and 3: legs twice a week, so a missed Monday costs less. Three reps left keeps Friday's run safe.
const legsAgain={...days[2],ex:days[2].ex.map(e=>e.name==='Straight-arm pulldown'?{...e,name:'Leg press',...spare['Leg press'],reps:'8–10',sec:90,left:3}:e),
 tip:'The leg press is light on purpose. It keeps your legs strong without tiring them before Friday. '+days[2].tip};
// Optional wake-up moves for Thursday.
const wakeUp=(name,reps,cue,p,s,extra={})=>({name,type:'lift',sets:2,reps,sec:30,cue,p,s,optional:true,...extra});
const lightDay={...days[3],tip:'Finished early or feeling fresh? Add the three optional moves at the end, about 6 minutes. They should wake you up, not tire you, so skip them if your legs feel heavy. '+days[3].tip,
 ex:[...days[3].ex,
  wakeUp('Glute bridge','10','Lift your hips until your body makes a straight line from shoulders to knees. Lower slowly.','glutes','hams abs'),
  wakeUp('Bird dog','6','Reach one arm forward and the opposite leg back. Keep your back flat and still.','abs lumbar','glutes shoulders',{side:true}),
  wakeUp('Band pull-apart','12','Hold a light band in front of you with straight arms. Pull it apart until it touches your chest. No band? Skip this one.','rear upper','traps')
 ]};
const usualWeek=(tuesday,wed,long,sat)=>({
 1:withRun(days[1],tuesday),2:withRun(legsAgain,runOf('Short easy run',wed,easyCue)),3:lightDay,
 4:withRun(days[4],runOf('Long run',long,'Easy effort all the way. '+byBreath)),5:withRun(days[5],runOf('Recovery run',sat,easyCue))
});
const changes={
1:usualWeek(runOf('Progressive run',8,appCue),7,14,7),
2:{...usualWeek(runOf('Mile repeats',8,appCue),6,16,8),0:{...days[0],tip:'Mile repeats are tomorrow, so stop one rep earlier on squats and deadlifts. '+days[0].tip}},
0:{
 0:{title:'Rest day',meta:['Optional mobility'],ex:circuit,tip:circuitTip+' Your first session is tomorrow, so pack your gear tonight.'},
 6:{title:'Faster run',meta:['Optional mobility','On Off Ks, 8 km'],tip:'Make this an easy run if Thursday is still in your legs, or if Monday is a gym day. The mobility is optional.',ex:[runOf('On Off Ks',8,appCue),...circuit]},
 1:{...days[0],steps:warmSteps[0],meta:['50–55 min','Optional swim'],
  tip:'Moved from Monday. No run today. Alternate pull-ups and presses, resting between each set. Aim to finish in 55 minutes, warm-up included. If time runs out, finish your set and skip the rest. The most important lifts come first. Swim only if you still feel fresh.',
  ex:days[0].ex.map(e=>e.type==='swim'?{...e,optional:true}:e)},
 2:{title:'Upper body & core',meta:['40–50 min','Short easy run'],warm:5,steps:warmSteps[2],
  tip:'The kettlebell circuit is out because your legs worked hard yesterday. Lift first, then run short and very easy.',
  ex:[from(2,'Chest-supported row'),from(2,'Seated dumbbell press'),from(2,'Straight-arm pulldown'),from(2,'Rope face pull'),from(1,'Suitcase carry'),from(1,'Cable Pallof press'),from(2,'Short easy run')]},
 3:{title:'Long run & upper body',meta:['25 min gym','Long run, 12 km'],
  tip:'Slept badly, or breathing hard on the stairs? Skip the run and only lift. Otherwise run first, eat something, then lift. Legs and rows are left out on purpose. Sauna is fine afterwards, but skip the cold plunge on a lifting day.',
  ex:[runOf('Long run',12,'Run it easy, without the faster parts. Expect 6:30–7:15 per km at this altitude. Check yourself after 2 km: if you cannot talk in full sentences, walk for a minute, then turn it into 6–8 km.'),
   from(5,'Neutral-grip pulldown'),from(5,'Machine chest press'),from(5,'Cable lateral raise')]},
 4:{title:'Easy day',meta:['5–8 min mobility','Easy run, 4 km'],tip:'All optional. The 4 km is the second half of Wednesday’s run. It is the easiest one to skip if you are tired or travelling.',
  ex:[runOf('Easy run',4,easyCue),from(4,'Ankle rock'),from(4,'Hip flexor stretch'),from(4,'Upper-back rotation')].map(e=>({...e,optional:true}))},
 5:{title:'Run & floor work',meta:['15 min','Recovery run, 6.5 km'],tip:'No gym needed. Run in the morning, then do two easy rounds of floor work. For fresher legs on Monday, trade runs with Sunday: the faster one today and this one tomorrow.',
  ex:[runOf('Recovery run',6.5,easyCue),floorWork('Push-up','8–12',60),floorWork('Side plank','20 sec',30),from(1,'Dead bug')]}
}};
days.forEach((day,n)=>day.steps=warmSteps[n]);
const dayAt=(week,day)=>changes[week]?.[day]||days[day];
const isRest=(day=d,week=w)=>!dayAt(week,day).ex.length;
