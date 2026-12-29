// The dates of this block and the days that differ from the usual week.
// Week 1 (28 December): Monday missed, no gym from Thursday to Sunday. The plan still ends on 17 January.
const firstMonday='2026-12-28';
const from=(day,name,extra={})=>({...days[day].ex.find(e=>e.name===name),...extra});
const floorWork=(name,reps,sec)=>({name,type:'lift',sets:2,sec,...spare[name],reps});
const changes={0:{
 0:{title:'Rest day',meta:[],ex:[],tip:'Your first session is tomorrow. Pack your gear tonight.'},
 1:{...days[0],steps:warmSteps[0],meta:['50–55 min','Optional swim'],
  tip:'Moved from Monday. No run today. Alternate pull-ups and presses, resting between each set. Stop lifting at 55 minutes. Swim only if you still feel fresh.',
  ex:days[0].ex.map(e=>e.type==='swim'?{...e,optional:true}:e)},
 2:{title:'Upper body & core',meta:['40–50 min','Short easy run'],warm:5,steps:warmSteps[2],
  tip:'Last gym day this week. The kettlebell circuit is out because your legs worked hard yesterday. Lift first, then run short and very easy.',
  ex:[from(2,'Chest-supported row'),from(2,'Seated dumbbell press'),from(2,'Straight-arm pulldown'),from(2,'Rope face pull'),from(1,'Suitcase carry'),from(1,'Cable Pallof press'),from(2,'Short easy run')]},
 3:{title:'Mobility at home',meta:['5–10 min'],tip:'No gym or pool needed. Keep it gentle, so your legs are ready for tomorrow.',ex:days[3].ex.filter(e=>e.type!=='swim')},
 4:{...days[4],tip:'If your legs still feel heavy from Tuesday, run nearer 12 km or trade this with tomorrow. '+days[4].tip},
 5:{title:'Run & floor work',meta:['15 min','Recovery run'],tip:'No gym needed. Run first, then do two easy rounds of floor work. Skip the run if your legs are sore.',
  ex:[from(5,'Recovery run'),floorWork('Push-up','8–12',60),floorWork('Side plank','20 sec',30),from(1,'Dead bug')]}
}};
days.forEach((day,n)=>day.steps=warmSteps[n]);
const dayAt=(week,day)=>changes[week]?.[day]||days[day];
const isRest=(day=d,week=w)=>!dayAt(week,day).ex.length;
