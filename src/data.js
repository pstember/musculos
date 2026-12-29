'use strict';
const $=id=>document.getElementById(id);
const num=n=>String(n).padStart(2,'0');
const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const labels={quads:'Quads',hams:'Hamstrings',upper:'Upper back',lumbar:'Spinal erectors',traps:'Traps',glutes:'Glutes',forearm:'Forearms',abs:'Abs',obliques:'Obliques',calves:'Calves',lats:'Lats',chest:'Chest',triceps:'Triceps',biceps:'Biceps',rear:'Rear delts',shoulders:'Deltoids',adductors:'Adductors',tibialis:'Shins'};
function lift(name,sets,reps,sec,cue,p,s,extra={}){
 return {name,sets,reps,sec,cue,p,s,type:'lift',...extra}
}
function cardio(name,type,dose,cue,p,s,sec=0){
 return lift(name,1,dose,sec,cue,p,s,{type,fixed:true})
}
const run=(name,dose,cue)=>cardio(name,'run',dose,cue,'glutes quads calves','hams abs obliques');
const swim=(name,work)=>({...cardio(name,'swim','30 min',work===3?'Start with 5 easy minutes. Swim 5 rounds of 3 minutes easy and 1 minute rest. Finish with 5 easy minutes.':'Start with 5 easy minutes. Swim 4 rounds of 4 minutes relaxed and 1 minute rest. Finish with 5 easy minutes.','lats shoulders chest','triceps abs glutes'),work});
const days=[
{title:'Full body power',meta:['50–55 min','30 min swim'],warm:8,tip:'Warm up with the bar and a few light sets. Keep cleans crisp. Alternate pull-ups and presses, resting between each set. Stop lifting at 55 minutes.',ex:[
 lift('Hang power clean',4,'2',90,'Drive through the floor, extend your hips and catch the bar high. Keep effort at 6/10. Stop if speed or catch quality drops.','glutes quads hams traps','calves lumbar abs forearm',{fixed:true}),
 lift('Front squat',3,'5',120,'Brace your trunk, keep elbows high and push through your whole foot. Leave two good reps in reserve.','quads glutes','abs lumbar adductors'),
 lift('Strict pull-up',3,'5–8',75,'Pull your elbows towards your ribs without swinging. Add load or assistance as needed. Alternate with incline presses.','lats','biceps forearm upper traps'),
 lift('Incline dumbbell press',3,'8–10',75,'Use a low incline and stack your wrists over your elbows. Alternate with strict pull-ups.','chest','shoulders triceps'),
 lift('Romanian deadlift',2,'6–8',90,'Push your hips back with soft knees. Keep the bar close and stop before your back rounds. Leave three reps in reserve.','hams glutes','lumbar forearm adductors'),
 lift('Dumbbell lateral raise',3,'12–18',60,'Lead with your elbows to shoulder height. Control the descent and avoid shrugging. Focus on the side delts.','shoulders rear','traps'),
 swim('Easy swim',3)]},
{title:'Core & carries',meta:['12–15 min','Usual run'],tip:'Run first. If this is a hard run, skip the carries and Wednesday’s kettlebell circuit. Keep the weights light enough to maintain posture.',ex:[
 run('Usual run','Usual distance','Follow your regular running plan. If no workout is scheduled, keep a pace that lets you speak in full sentences.'),
 lift('Suitcase carry',2,'25 m',45,'Carry a kettlebell on one side. Walk tall without leaning. Switch hands before resting. In a small space, march for 25 seconds per side.','obliques forearm','traps glutes abs',{side:true}),
 lift('Cable Pallof press',2,'10',45,'Stand side-on to the cable. Press forward and pause, resisting rotation. Complete both sides before resting.','obliques abs','glutes shoulders',{side:true}),
 lift('Dead bug',2,'6',30,'Lie on your back with knees raised. Slowly extend your opposite arm and leg without arching your back.','abs','obliques',{side:true})]},
{title:'Full body conditioning',meta:['35–45 min','Short easy run'],warm:5,tip:'Allow five minutes to warm up and practise each lift. Separate your run and weights by a few hours if you can. Skip the circuit after a hard Tuesday or within 48 hours of the long run.',ex:[
 lift('Chest-supported row',3,'8–12',90,'Keep your chest on the pad. Pull towards your hips without shrugging or rocking.','lats upper traps','biceps rear forearm'),
 lift('Seated dumbbell press',2,'8–10',90,'Keep ribs down and your back supported. Press through a comfortable overhead range.','shoulders','triceps traps'),
 lift('Straight-arm pulldown',2,'12–15',60,'Hinge slightly, soften your elbows and sweep the cable bar towards your thighs. Keep the elbows still.','lats','upper rear triceps'),
 lift('Rope face pull',2,'12–18',60,'Pull the rope towards your eyebrows and separate your hands. Keep shoulders relaxed and use a light load.','rear upper','traps biceps'),
 cardio('Kettlebell EMOM','emom','6 min','Alternate 8 two-hand swings with a 25 m farmer’s carry. Start each move on the minute. Leave at least 20 seconds to rest every minute.','hams glutes','abs forearm lumbar'),
 run('Short easy run','Easy effort','Keep this short and conversational. If combining both workouts, lift first. Shorten the run if your legs feel heavy.') ]},
{title:'Swim & mobility',meta:['5–10 min','30 min swim'],tip:'Start in the pool. If shoulders feel tired, alternate one minute easy and one minute resting instead. Stop if your stroke deteriorates or you feel pain.',ex:[
 swim('Relaxed swim',4),
 lift('Wall slide',2,'8',30,'Face a wall with forearms against it. Slide upwards without arching your lower back. Move within a comfortable range.','shoulders traps','upper'),
 lift('Open book',1,'8',30,'Lie on your side, knees bent together. Rotate your top arm and chest backwards. Keep your knees together.','upper obliques','chest rear',{side:true}),
 lift('Ankle rock',1,'10',30,'Step forward and bend your knee over the toes while keeping the heel down. Pause and return.','calves','tibialis',{side:true})]},
{title:'Long run',meta:['5–8 min mobility','12–16 km run'],tip:'Choose a cooler part of the day in hot weather. Stick with familiar fluids and fuel. For runs over 90 minutes, 30–60 g of carbohydrate per hour is an option if well tolerated. No lifting today.',ex:[
 run('Long run','12–16 km','Start the first 5–10 minutes gently. Settle into your usual conversational effort. Keep the distance in your plan. Stop for pain or a change in stride.'),
 cardio('Cool-down walk','cool','5 min','Walk for 3–5 minutes until breathing feels comfortable. Rehydrate and have a snack or meal with carbohydrate and protein.','calves glutes','quads hams',300),
 lift('Ankle rock',2,'8',30,'Keeping your heel on the ground, move the knee forward over your toes. All mobility today is optional.','calves','tibialis',{side:true}),
 lift('Hip flexor stretch',2,'20 sec',20,'Half kneel and gently tuck your pelvis. Shift forward until you feel a comfortable stretch at the front of your hip. Repeat the timer on the other side.','quads','glutes abs',{side:true,type:'hold'}),
 lift('Upper-back rotation',2,'6',30,'Turn your upper body slowly while keeping your hips stable. Repeat on each side in a comfortable range.','upper obliques','rear',{side:true})]},
{title:'Upper body',meta:['35–45 min','Recovery run'],warm:5,tip:'Warm up for five minutes with light pulls and presses. Leave two reps in reserve. If still tired from Friday, do two sets each of pulldowns, chest presses and lateral raises, then rest.',ex:[
 lift('Neutral-grip pulldown',3,'8–12',90,'Pull the neutral handles towards your upper chest. Drive your elbows down without swinging backwards.','lats','upper biceps forearm'),
 lift('Machine chest press',3,'8–12',90,'Keep your shoulder blades supported and press with your wrists aligned over your forearms.','chest','triceps shoulders'),
 lift('Seated cable row',2,'10–12',90,'Pull towards your lower ribs. Pause briefly, then return slowly with a steady torso.','lats traps upper','biceps rear forearm'),
 lift('Cable lateral raise',3,'12–18',60,'Lift smoothly to shoulder height, leading with the elbow. Switch arms before resting. Focus on your side delts.','shoulders rear','traps',{side:true}),
 lift('Reverse pec deck',2,'12–18',60,'Open your arms with a soft bend in the elbows. Keep the chest supported and avoid shrugging.','rear','upper traps'),
 run('Recovery run','Short & easy','Use your familiar recovery distance and keep it relaxed. Shorten it or walk if your legs feel heavy after Friday.') ]},
{title:'Full rest day',meta:[],ex:[],tip:'Take the day off. Eat well, hydrate and give yourself time to recover before the next training week.'}
];
const weeks=['Use two sets per strength exercise and finish with three good reps left. Keep four easy clean doubles. The kettlebell circuit is three rounds.','Use the listed sets if you feel recovered. Keep two reps in reserve and your usual running mileage. Do up to four circuit rounds.','Add a rep within the range or a little weight at the top. Keep two reps in reserve. Keep cleans fast and repeat the circuit at the same effort.'];
// Warm-up steps by session: name, amount, how, drawing. Times add up to the session's warm-up.
const easyStart=(minutes,how)=>['Bike, rower or brisk walk',minutes+' min',how,''];
const upperSteps=[
 easyStart(2,'Keep it easy. Get your shoulders moving if you can.'),
 ['Wall slides','8','Slide up only as far as your ribs stay down.','Wall slide'],
 ['Band pull-aparts','15','Use a light band, or a very light face pull.','Band pull-apart'],
 ['Push-ups','8','Put your hands on a bench to make them easy.','Push-up']
];
const warmSteps={
 0:[
  easyStart(3,'Finish slightly out of breath.'),
  ['Leg swings','10 / leg','Swing front to back. Let the swing grow slowly.','Leg swing'],
  ['Bodyweight squats','10','Pause for two seconds at the bottom of the last three.','Bodyweight squat'],
  ['Ankle rocks','8 / side','Keep your heel down.','Ankle rock'],
  ['Wall slides','8','Slide up only as far as your ribs stay down.','Wall slide'],
  ['Empty bar','5 of each','Romanian deadlift, high pull, front squat, then hang power clean. For the high pull, drive with your legs and lift your elbows.','Hang power clean']
 ],
 2:[...upperSteps,['Hip hinges','10','Push your hips back with soft knees. This prepares you for the swings.','Hip hinge']],
 5:upperSteps
};
