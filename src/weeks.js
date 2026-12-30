// The dates of this block and the days that differ from the usual week.
// Week 1 (28 December): Monday missed, no gym from Friday to Sunday. The plan still ends on 17 January.
// Runs follow the distances in Philippe's running app. The whole block is at about 2,800 m.
days.forEach((day,n)=>day.steps=warmSteps[n]);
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
// Weeks 2 and 3. Tuesday is the easy run, so Monday's squats have a day to settle. Wednesday takes the hard run, before two days without one.
const slowReps=(name,reps,extra={})=>({name,type:'lift',sets:2,sec:45,left:3,...extra,reps});
const calves=slowReps('Calf raise','12–15',{cue:'Both feet, no weight. Slow on the way down. Skip this if your calves are sore from running.',p:'calves',s:'tibialis'});
const easyTuesday=km=>withRun({...days[1],tip:'Keep this run easy, so you are fresh for tomorrow’s hard one. Core comes after it.',ex:[...days[1].ex,calves]},runOf('Easy run',km,easyCue));
// The run leads on Wednesday. The circuit is optional: it is a hard running day and Friday is the long run.
function hardWednesday(r){
 const [run]=withRun(days[2],r).ex.filter(e=>e.type==='run');
 const gym=days[2].ex.filter(e=>e.type!=='run'&&e.name!=='Rope face pull').map(e=>e.name==='Straight-arm pulldown'?slowReps('Split squat','8–10',{...spare['Split squat'],sec:75}):e.type==='emom'?{...e,optional:true}:e);
 return {...days[2],title:'Hard run & full body',meta:['25–30 min',r.name+', '+r.reps],ex:[run,...gym],
  tip:'Run first. Eat, and lift a few hours later if you can. The split squats are light on purpose. The circuit is optional: skip it if your legs are tired, as Friday is the long run.'}
}
// Thursday has no run: light arms and shoulders, an easy swim, then sauna. No leg work before the long run.
const armWork=(name,sec,cue,p,s)=>({name,type:'lift',sets:2,reps:'10–15',sec,left:3,cue,p,s});
const relaxedDay={title:'Arms, shoulders & swim',meta:['15–20 min gym','30 min swim'],
 tip:'A relaxed day. Lift light, swim easily, then finish with the sauna. A short cold plunge is fine at the very end, after the swim and sauna. Drink water first. No leg work, so you are fresh for tomorrow’s long run.',
 ex:[from(5,'Cable lateral raise',{sets:2,left:3}),from(2,'Rope face pull',{left:3}),
  armWork('Hammer curl',45,'Thumbs up, elbows by your sides. Curl without swinging and take two seconds to lower.','biceps','forearm'),
  armWork('Rope pushdown',45,'Keep your elbows by your ribs. Push the rope down until your arms are straight, then return slowly.','triceps','forearm'),
  from(3,'Relaxed swim'),...[from(3,'Open book'),from(3,'Ankle rock')].map(e=>({...e,optional:true}))]};
const usualWeek=(tuesday,hard,long,sat)=>({
 1:easyTuesday(tuesday),2:hardWednesday(hard),3:relaxedDay,
 4:withRun(days[4],runOf('Long run',long,'Easy effort all the way. '+byBreath)),5:withRun({...days[5],ex:[...days[5].ex.slice(0,-1).map(e=>e.name==='Cable lateral raise'?{...e,sets:2}:e),calves,...days[5].ex.slice(-1)]},runOf('Recovery run',sat,easyCue)),
 6:{...days[6],tip:'Take the day off. Eat well and sleep. Export your results from the Logbook as a backup.'}
});
const changes={
1:usualWeek(7,runOf('Progressive run',8,appCue),14,7),
2:{...usualWeek(6,runOf('Mile repeats',8,appCue),16,8),6:{...days[6],tip:'That is the end of this block. Export your results: they are the starting point for your next plan.'}},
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
  tip:'Slept badly, or breathing hard on the stairs? Lift today and move the 12 km to Saturday. Otherwise run first, eat something, then lift. Legs and rows are left out on purpose. Sauna is fine afterwards, but skip the cold plunge on a lifting day.',
  ex:[runOf('Long run',12,'Run it easy, without the faster parts. Expect 6:30–7:15 per km at this altitude. Check yourself after 2 km: if you cannot talk in full sentences, stop and move this run to Saturday.'),
   from(5,'Neutral-grip pulldown'),from(5,'Machine chest press'),from(5,'Cable lateral raise')]},
 4:{title:'Easy day',meta:['5–8 min mobility','Easy run, 4 km'],tip:'All optional. The 4 km is the second half of Wednesday’s run. It is the easiest one to skip if you are tired or travelling.',
  ex:[runOf('Easy run',4,easyCue),from(4,'Ankle rock'),from(4,'Hip flexor stretch'),from(4,'Upper-back rotation')].map(e=>({...e,optional:true}))},
 5:{title:'Run & floor work',meta:['15 min','Recovery run, 6.5 km'],tip:'No gym needed. Run in the morning, then do two easy rounds of floor work. For fresher legs on Monday, trade runs with Sunday: the faster one today and this one tomorrow.',
  ex:[runOf('Recovery run',6.5,easyCue),floorWork('Push-up','8–12',60),floorWork('Side plank','20 sec',30),from(1,'Dead bug')]}
}};
const dayAt=(week,day)=>changes[week]?.[day]||days[day];
const isRest=(day=d,week=w)=>!dayAt(week,day).ex.length;
