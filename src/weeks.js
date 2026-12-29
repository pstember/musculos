// The dates of this block and the days that differ from the usual week.
// Week 1 (28 December): Monday missed, no gym from Thursday to Sunday. The plan still ends on 17 January.
const firstMonday='2026-12-28';
const from=(day,name,extra={})=>({...days[day].ex.find(e=>e.name===name),...extra});
const floorWork=(name,reps,sec)=>({name,type:'lift',sets:2,sec,...spare[name],reps});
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
const legsAgain={...days[2],ex:days[2].ex.map(e=>e.name==='Straight-arm pulldown'?{...e,name:'Goblet squat',...spare['Goblet squat'],reps:'8–10',sec:90,left:3}:e),
 tip:'The goblet squats are light on purpose. They keep your legs strong without tiring them before Friday. '+days[2].tip};
// Optional wake-up moves for Thursday.
const wakeUp=(name,reps,cue,p,s,extra={})=>({name,type:'lift',sets:2,reps,sec:30,cue,p,s,optional:true,...extra});
const lightDay={...days[3],tip:'Finished early or feeling fresh? Add the three optional moves at the end, about 6 minutes. They should wake you up, not tire you, so skip them if your legs feel heavy. '+days[3].tip,
 ex:[...days[3].ex,
  wakeUp('Glute bridge','10','Lift your hips until your body makes a straight line from shoulders to knees. Lower slowly.','glutes','hams abs'),
  wakeUp('Bird dog','6','Reach one arm forward and the opposite leg back. Keep your back flat and still.','abs lumbar','glutes shoulders',{side:true}),
  wakeUp('Band pull-apart','12','Hold a light band in front of you with straight arms. Pull it apart until it touches your chest. No band? Skip this one.','rear upper','traps')
 ]};
const changes={1:{2:legsAgain,3:lightDay},2:{2:legsAgain,3:lightDay},0:{
 0:{title:'Rest day',meta:['Optional mobility'],ex:circuit,tip:circuitTip+' Your first session is tomorrow, so pack your gear tonight.'},
 6:{title:'Rest day',meta:['Optional mobility'],ex:circuit,tip:circuitTip},
 1:{...days[0],steps:warmSteps[0],meta:['50–55 min','Optional swim'],
  tip:'Moved from Monday. No run today. Alternate pull-ups and presses, resting between each set. Aim to finish in 55 minutes, warm-up included. If time runs out, finish your set and skip the rest. The most important lifts come first. Swim only if you still feel fresh.',
  ex:days[0].ex.map(e=>e.type==='swim'?{...e,optional:true}:e)},
 2:{title:'Upper body & core',meta:['40–50 min','Short easy run'],warm:5,steps:warmSteps[2],
  tip:'Last gym day this week. The kettlebell circuit is out because your legs worked hard yesterday. Lift first, then run short and very easy.',
  ex:[from(2,'Chest-supported row'),from(2,'Seated dumbbell press'),from(2,'Straight-arm pulldown'),from(2,'Rope face pull'),from(1,'Suitcase carry'),from(1,'Cable Pallof press'),from(2,'Short easy run')]},
 3:{title:'Mobility at home',meta:['Optional, 8 min'],tip:circuitTip+' Keep it gentle, so your legs are ready for tomorrow.',ex:circuit},
 4:{...days[4],tip:'If your legs still feel heavy from Tuesday, run nearer 12 km or trade this with tomorrow. '+days[4].tip},
 5:{title:'Run & floor work',meta:['15 min','Recovery run'],tip:'No gym needed. Run first, then do two easy rounds of floor work. Skip the run if your legs are sore.',
  ex:[from(5,'Recovery run'),floorWork('Push-up','8–12',60),floorWork('Side plank','20 sec',30),from(1,'Dead bug')]}
}};
days.forEach((day,n)=>day.steps=warmSteps[n]);
const dayAt=(week,day)=>changes[week]?.[day]||days[day];
const isRest=(day=d,week=w)=>!dayAt(week,day).ex.length;
