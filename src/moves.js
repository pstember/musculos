// Movement illustrations. Each figure is a set of joints, so stills and animation share one drawing.
// Views: s = side, f = front, t = from above. Units are arbitrary; the body keeps fixed limb lengths.
// A limb is one of:
//   [x, y, bend]       reach for a point; bend (+1 or -1) picks the side the joint folds to
//   [deg, deg]         angles of the upper and lower segment (0 down, 90 forward, 180 up)
//   [jx, jy, ex, ey]   exact joint and end points, used when a limb points towards the viewer
// a/b = near and far arm, l/m = near and far leg, fa/ga = near and far foot angle.
const rad=a=>a*Math.PI/180;
const LIMB={arm:[30,28],leg:[42,42]};
function limb(from,s,[p,q]){
 const [x,y]=from;
 if(s.length===2){
  const j=[x+p*Math.sin(rad(s[0])),y+p*Math.cos(rad(s[0]))];
  return [j,[j[0]+q*Math.sin(rad(s[1])),j[1]+q*Math.cos(rad(s[1]))]]
 }
 if(s.length===4)return [[s[0],s[1]],[s[2],s[3]]];
 let dx=s[0]-x,dy=s[1]-y,dist=Math.hypot(dx,dy)||1;
 const reach=Math.min(dist,p+q-.05),h=Math.sqrt(Math.max(0,p*p-reach*reach/4));
 dx/=dist;dy/=dist;
 return [[x+dx*reach/2+dy*h*s[2],y+dy*reach/2-dx*h*s[2]],[x+dx*reach,y+dy*reach]]
}
const mix=(a,b,t)=>a+(b-a)*t;
const between=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
// Joint positions for a pose.
function joints(p,v){
 if('side' in p)return {v,svg:sidePlank(p.side)};
 const J={v,fa:p.fa||0,ga:p.ga??p.fa??0};
 if(v==='s'){
  const t=p.t||0,h=t+(p.n||0);
  J.hip=p.h;J.sh=[p.h[0]+52*Math.sin(rad(t)),p.h[1]-52*Math.cos(rad(t))];
  J.head=[J.sh[0]+21*Math.sin(rad(h)),J.sh[1]-21*Math.cos(rad(h))];
  const a=limb(J.sh,p.a,LIMB.arm),l=limb(J.hip,p.l,LIMB.leg);
  const b=p.b?limb(J.sh,p.b,LIMB.arm):a.map(([x,y])=>[x+4,y-2]);
  const m=p.m?limb(J.hip,p.m,LIMB.leg):l.map(([x,y])=>[x+4,y-2]);
  [J.e,J.w]=a;[J.e2,J.w2]=b;[J.k,J.f]=l;[J.k2,J.f2]=m;
  return J
 }
 const [cx,sy,hy]=p.c,right=(q,z)=>[[cx+z*q[0],q[1]],[cx+z*q[2],q[3]]];
 J.c=cx;J.sh=[cx+18,sy];J.sh2=[cx-18,sy];J.head=[cx,v==='t'?sy-4:sy-22];
 [J.e,J.w]=right(p.a,1);[J.e2,J.w2]=right(p.b||p.a,-1);
 if(v==='f'){
  J.hip=[cx+9,hy];J.hip2=[cx-9,hy];
  [J.k,J.f]=right(p.l,1);[J.k2,J.f2]=right(p.m||p.l,-1)
 }
 return J
}
// Move from pose p to pose q. Limbs swing through an arc so they keep their length.
function poseAt(d,p,q,t){
 if(t<=0)return joints(p,d.v);
 if(t>=1)return joints(q,d.v);
 if('side' in p)return joints({side:mix(p.side,q.side,t)},d.v);
 const A=joints(p,d.v),B=joints(q,d.v),J={v:d.v,c:A.c,fa:mix(A.fa,B.fa,t),ga:mix(A.ga,B.ga,t)};
 for(const k in A)if(Array.isArray(A[k]))J[k]=between(A[k],B[k],t);
 if(d.v==='s'){
  const lean=mix(p.t||0,q.t||0,t),nod=lean+mix(p.n||0,q.n||0,t);
  J.sh=[J.hip[0]+52*Math.sin(rad(lean)),J.hip[1]-52*Math.cos(rad(lean))];
  J.head=[J.sh[0]+21*Math.sin(rad(nod)),J.sh[1]-21*Math.cos(rad(nod))]
 }
 const swing=(root,mid,end,x,y,len)=>{
  if(x&&y&&x.length===y.length&&x.length<4){
   const s=x.map((n,z)=>mix(n,y[z],t));if(x.length===3)s[2]=x[2];
   [J[mid],J[end]]=limb(J[root],s,len);return
  }
  const turn=(u,w)=>{
   const r=mix(Math.hypot(...u),Math.hypot(...w),t),s=Math.atan2(u[1],u[0]);
   let by=Math.atan2(w[1],w[0])-s;by=Math.atan2(Math.sin(by),Math.cos(by));
   return [r*Math.cos(s+by*t),r*Math.sin(s+by*t)]
  };
  const seg=(K,i,j)=>[K[j][0]-K[i][0],K[j][1]-K[i][1]];
  const u=turn(seg(A,root,mid),seg(B,root,mid)),w=turn(seg(A,mid,end),seg(B,mid,end));
  J[mid]=[J[root][0]+u[0],J[root][1]+u[1]];J[end]=[J[mid][0]+w[0],J[mid][1]+w[1]]
 };
 if(d.flat)return J;
 const two=d.v==='s';
 swing('sh','e','w',p.a,q.a,LIMB.arm);
 swing(two?'sh':'sh2','e2','w2',p.b||(two?null:p.a),q.b||(two?null:q.a),LIMB.arm);
 if(d.v!=='t'){
  swing('hip','k','f',p.l,q.l,LIMB.leg);
  if(!two||p.m)swing(two?'hip':'hip2','k2','f2',p.m||p.l,q.m||q.l,LIMB.leg)
 }
 if(two&&!p.b){J.e2=[J.e[0]+4,J.e[1]-2];J.w2=[J.w[0]+4,J.w[1]-2]}
 if(two&&!p.m){J.k2=[J.k[0]+4,J.k[1]-2];J.f2=[J.f[0]+4,J.f[1]-2]}
 return J
}
// Drawing helpers. Rounded to keep the markup small.
const r1=n=>Math.round(n*10)/10;
const at=(p,x=0,y=0)=>[p[0]+x,p[1]+y];
const path=(pts,cls,w)=>`<path class="${cls}" style="stroke-width:${w}" d="M${pts.map(p=>p.map(r1).join(' ')).join('L')}"/>`;
const dot=(p,r,cls)=>`<circle class="${cls}" cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}"/>`;
const box=(x,y,w,h,cls,r=4)=>`<rect class="${cls}" x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="${r}"/>`;
const floor=(y=192)=>path([[-60,y],[280,y]],'mv-floor',2);
const plate=p=>dot(p,14,'mv-plate')+dot(p,4,'mv-gear');
const bell=p=>dot(p,7.5,'mv-gear')+dot(p,2.5,'mv-hole');
const bells=(p,angle=0)=>{const u=[Math.cos(rad(angle)),Math.sin(rad(angle))],q=s=>[p[0]+u[0]*s,p[1]+u[1]*s];
 return path([q(-13),q(13)],'mv-line',4)+[-13,13].map(s=>path([[q(s)[0]+u[1]*5,q(s)[1]-u[0]*5],[q(s)[0]-u[1]*5,q(s)[1]+u[0]*5]],'mv-line',9)).join('')};
const kettle=(p,ux=0,uy=1)=>path([p,at(p,ux*8,uy*8)],'mv-line',7)+dot(at(p,ux*16,uy*16),10.5,'mv-gear');
const cable=(from,to)=>path([from,to],'mv-cable',2)+dot(from,5,'mv-gear');
const pad=(p,q,w=11)=>path([p,q],'mv-pad',w);
const post=(p,q)=>path([p,q],'mv-line',5);
const spot=p=>dot(p,13,'mv-spot');

function person(J,over=''){
 const foot=(p,a,far)=>{
  const c=Math.cos(rad(a)),s=Math.sin(rad(a)),q=(x,y)=>[p[0]+x*c-y*s,p[1]+x*s+y*c];
  return path([q(-3,3.5),q(14,4)],far?'mv-far':'mv-near',7.5)
 };
 const seg=(cls,p,j,e,w1,w2)=>path([p,j],cls,w1)+path([j,e],cls,w2);
 const arm=(p,j,e,cls)=>seg(cls,p,j,e,11.5,9)+dot(e,5.5,cls+' mv-fill');
 const edged=(p,j,e)=>seg('mv-edge',p,j,e,15,12.5)+arm(p,j,e,'mv-near');
 if(J.v==='s')return {
  back:seg('mv-far',J.hip,J.k2,J.f2,17,12.5)+foot(J.f2,J.ga,true)+arm(J.sh,J.e2,J.w2,'mv-far'),
  body:path([J.sh,between(J.sh,J.head,.6)],'mv-near',9)+dot(J.head,12,'mv-near mv-fill')+path([J.hip,J.sh],'mv-near',23)+seg('mv-near',J.hip,J.k,J.f,18,13.5)+foot(J.f,J.fa),
  arm:edged(J.sh,J.e,J.w)
 };
 if(J.v==='t')return {
  back:'',body:path([J.sh2,J.sh],'mv-near',21),
  arm:edged(J.sh2,J.e2,J.w2)+edged(J.sh,J.e,J.w)+dot(J.head,16,'mv-edge mv-fill')+dot(J.head,14,'mv-near mv-fill')
 };
 const {c,sh,hip}=J,sy=sh[1],hy=hip[1];
 return {
  back:'',
  body:path([[c,sy],[c,sy-14]],'mv-near',10)+dot(J.head,12.5,'mv-near mv-fill')+
   `<path class="mv-near mv-fill" style="stroke-width:8" d="M${c-17} ${r1(sy)}L${c+17} ${r1(sy)}L${c+11} ${r1(hy-14)}L${c+13} ${r1(hy+2)}L${c-13} ${r1(hy+2)}L${c-11} ${r1(hy-14)}Z"/>`+
   seg('mv-near',J.hip2,J.k2,J.f2,16,12)+seg('mv-near',J.hip,J.k,J.f,16,12)+
   path([at(J.f,0,4),at(J.f,4,5)],'mv-near',8)+path([at(J.f2,0,4),at(J.f2,-4,5)],'mv-near',8),
  arm:edged(J.sh2,J.e2,J.w2)+edged(J.sh,J.e,J.w)
 }
}
const swap=p=>({...p,a:p.b,b:p.a,l:p.m,m:p.l,fa:p.ga||0,ga:p.fa||0});
const sheet=(J,g={})=>{const p=person(J);return (g.back||'')+p.back+(g.mid||'')+p.body+(g.over||'')+p.arm+(g.front||'')};
// Hands-on-hips, used where the arms do no work.
const akimbo=(hx,hy)=>[hx-17,hy-27,hx+5,hy-4];

const walkA={h:[98,102],t:2,l:[121,182,1],m:[74,177,1],fa:-14,ga:28};
const walkB={h:[98,100],t:2,l:[98,184,1],m:[80,166,1],fa:0,ga:35};
const footfall=[walkA,walkB,swap(walkA),swap(walkB)];
const arms=(p,a,b)=>({...p,a,b});
const strideA={h:[96,99],t:7,l:[103,182,1],m:[62,142,1],fa:0,ga:70,a:[-50,45],b:[25,125]};
const strideB={h:[98,95],t:9,l:[66,170,1],m:[116,150,1],fa:52,ga:8,a:[40,140],b:[-55,40]};
const strides=[strideA,strideB,swap(strideA),swap(strideB)];
const running=(good,tip)=>({v:'s',cycle:true,show:[0,1],at:['Land under your hips','Push off behind you'],p:strides,draw:J=>sheet(J,{back:floor()}),tips:['Relax your jaw, shoulders and hands. Look about 20 m ahead.',good,tip]});
const kick={h:[92,112],t:90,n:-6,l:[50,116,8,116],m:[50,112,9,124],fa:172,ga:172};
const flip={l:[50,112,9,124],m:[50,116,8,116]};
const swimming={v:'s',box:[-16,22,232,175],cycle:true,show:[0,1],at:['Reach long','Catch and pull back'],
 p:[{...kick,a:[173,115,200,119],b:[118,122,92,128]},{...kick,...flip,a:[158,136,146,161],b:[124,90,142,108]},
  {...kick,a:[118,122,92,128],b:[173,115,200,119]},{...kick,...flip,a:[124,90,142,108],b:[158,136,146,161]}],
 draw:J=>sheet(J,{back:'<path class="mv-water" d="M-60 104q8 6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0V260H-60Z"/>'}),
 tips:['Float long and flat. Look at the bottom of the pool, not ahead.','Breathe out under water. Roll your body to breathe and keep one goggle in the water.','Lifting your head to breathe. Your hips sink and each length gets harder.']};
const ankle={v:'s',at:['Shin upright','Knee past toes'],track:'k',
 p:[{h:[82,114],t:2,a:akimbo(82,114),l:[112,184,1],m:[48,178,1],ga:32},{h:[99,119],t:4,a:akimbo(99,119),l:[112,184,1],m:[52,177,1],ga:36}],
 draw:J=>sheet(J,{back:floor(),front:spot([110,176])}),
 tips:['Take a short step. Hold a wall if you wobble.','Track your knee over your second toe. Feel the stretch low in your calf.','Letting your heel lift or your arch collapse inwards.']};
const lateral=(cabled)=>({v:'f',at:['Hand low','Hand at shoulder height'],track:'w',
 p:[{c:[100,56,108],a:[24,85,cabled?14:23,112],...(cabled?{b:[37,82,16,104]}:{}),l:[10,148,12,184]},{c:[100,56,108],a:[47,61,74,64],...(cabled?{b:[37,82,16,104]}:{}),l:[10,148,12,184]}],
 draw:J=>sheet(J,{back:floor()+(cabled?post([22,60],[22,192]):''),front:cabled?cable([26,182],J.w)+dot(J.w,4,'mv-gear'):bell(J.w)+bell(J.w2)})});

const moves={
'Hang power clean':{v:'s',box:[48,8,104,188],at:['Hang above knees','Stand tall and shrug','Catch high'],track:'w',
 p:[{h:[88,111],t:38,n:-22,a:[108,126,-1],l:[96,184,1]},{h:[102,96],t:-4,a:[108,101,-1],l:[97,177,1],fa:34},{h:[90,113],t:9,a:[128,69,117,61],l:[98,184,1]}],
 draw:J=>sheet(J,{back:floor(),front:plate(J.w)}),
 tips:['Feet hip width, hands just outside your legs. Keep the bar against your thighs.','Jump the bar up with your legs and hips. Then whip your elbows forward so the bar lands on your shoulders.','Pulling with your arms early. Keep them straight until your hips are fully open.']},
'Front squat':{v:'s',at:['Stand tall','Sit between your hips'],track:'hip',
 p:[{h:[98,101],t:1,a:[126,57,115,49],l:[98,184,1]},{h:[74,150],t:22,n:-12,a:[121,110,110,102],l:[98,184,1]}],
 draw:J=>sheet(J,{back:floor(),front:plate(J.w)}),
 tips:['Rest the bar on your front shoulders, not in your hands. Two or three fingers under it is enough.','Breathe in and brace before each rep. Let your knees travel forward, in line with your toes.','Elbows dropping on the way up. The bar rolls forward and your upper back rounds.']},
'Strict pull-up':{v:'f',box:[-10,-6,220,220],at:['Full hang','Chin over the bar'],track:'sh',
 p:[{c:[100,87,139],a:[25,58,32,30],l:[10,178,9,198]},{c:[100,46,98],a:[36,57,32,30],l:[10,138,9,158]}],
 draw:J=>sheet(J,{back:path([[20,30],[180,30]],'mv-line',6)}),
 tips:['Hands just wider than your shoulders, palms facing away. Squeeze your glutes.','Pull your shoulder blades down first, then your elbows. Lower for two to three seconds to straight arms.','Kicking, or cutting the bottom short. Use a band if you cannot reach a full hang.']},
'Incline dumbbell press':{v:'s',at:['Dumbbells by your chest','Arms straight'],track:'w',
 p:[{h:[112,140],t:-60,a:[82,121,80,94],l:[148,184,1]},{h:[112,140],t:-60,a:[70,85,72,57],l:[148,184,1]}],
 draw:J=>sheet(J,{back:floor()+post([62,136],[62,190])+post([124,160],[124,190])+pad([98,155],[36,119])+pad([104,160],[132,160]),front:bell(J.w)}),
 tips:['Set the bench at about 30°. Pull your shoulder blades back and down into the pad.','Keep your elbows at roughly 45° to your body. Lower until you feel a light chest stretch.','Elbows flared straight out to the sides, or lower back arching off the bench.']},
'Romanian deadlift':{v:'s',at:['Bar at your thighs','Hips back, back flat'],track:'w',
 p:[{h:[98,101],t:0,a:[107,105,-1],l:[98,184,1]},{h:[73,108],t:68,n:4,a:[109,144,-1],l:[96,184,1]}],
 draw:J=>sheet(J,{back:floor(),front:plate(J.w)}),
 tips:['Start standing with the bar on your thighs. Unlock your knees and keep that bend.','Push your hips towards the wall behind you. Slide the bar down your legs until your hamstrings feel tight.','Chasing the floor. Most people stop just below the knee. Going lower often rounds the back.']},
'Dumbbell lateral raise':{...lateral(false),
 tips:['Stand tall with a small bend in your elbows. Start lighter than you think.','Raise slightly in front of your body. Think “push the walls away”. Take two seconds to lower.','Swinging your hips or lifting your shoulders to your ears. Go lighter if you do.']},
'Easy swim':swimming,'Relaxed swim':swimming,
'Usual run':running('Take quick, light steps. Swing your arms forward and back, not across your body.','Reaching your foot out in front. It acts as a brake and loads your knees.'),
'Short easy run':running('You should be able to talk in full sentences. If not, slow down or walk.','Turning an easy run into a moderate one. Save your legs for Friday.'),
'Long run':running('Hold the same effort, not the same pace, on hills and in heat. Shorten your stride when you tire.','Starting too fast. The first 2 km should feel almost too easy.'),
'Easy run':running('You should be able to talk in full sentences. If not, slow down or walk.','Pushing the pace because it is short.'),
'Progressive run':running('Start slower than feels right. Speed up a little at each step, and finish strong but in control.','Going too fast early. You then slow down when you should speed up.'),
'Mile repeats':running('Run every mile at the same effort. Jog or walk between them until you can talk again.','Racing the first one. The last should be as fast as the first.'),
'On Off Ks':running('Make the “on” kilometres comfortably hard. Keep the “off” ones slow enough to recover.','Running the “off” kilometres too fast. They all end up at the same medium pace.'),
'Recovery run':running('Keep it easy enough to finish fresher than you started.','Checking your pace. Go by feel after a long run.'),
'Cool-down walk':{v:'s',cycle:true,show:[0,1],at:['Easy step','Stay tall'],
 p:footfall.map((p,k)=>arms(p,...[[[-24,-4],[22,38]],[[0,14],[0,14]],[[22,38],[-24,-4]],[[0,14],[0,14]]][k])),
 draw:J=>sheet(J,{back:floor()}),tips:['Go straight from the run into the walk.','Let your arms swing and your breathing slow by itself.','Stopping dead or sitting down straight away. You may feel light-headed.']},
'Suitcase carry':{v:'f',at:['Stand tall','Walk without leaning'],
 p:[{c:[100,56,108],a:[22,86,23,114],b:[27,84,27,110],l:[10,148,11,184]},{c:[100,56,108],a:[22,86,23,114],b:[29,83,31,108],l:[10,148,11,184],m:[12,142,11,168]}],
 draw:J=>sheet(J,{back:floor(),front:kettle(J.w)}),
 tips:['Pick the bell up with a flat back and bent knees. Set your shoulders level before you walk.','Take short, slow steps. Brace the side opposite the bell, as if someone might push you.','Leaning away from the bell or letting it rest on your leg.']},
'Cable Pallof press':{v:'t',from:'above',box:[10,20,180,180],at:['Hands at your chest','Press and hold'],track:'w',
 p:[{c:[110,140],a:[30,124,3,113]},{c:[110,140],a:[17,111,3,85]}],
 draw:J=>sheet(J,{back:post([24,60],[24,150])+cable([26,100],between(J.w,J.w2,.5)),front:dot(between(J.w,J.w2,.5),7,'mv-gear')}),
 tips:['Set the cable at chest height. Step out until it pulls you sideways. Feet shoulder width, knees soft.','Press straight out from your breastbone. Hold for one to two seconds while breathing out.','Hips or shoulders turning towards the machine. Step closer or drop the weight.']},
'Dead bug':{v:'s',box:[-14,20,220,170],at:['Knees over hips','Opposite arm and leg out'],
 p:[{h:[108,150],t:-90,a:[60,92,1],b:[64,92,1],l:[110,108,150,112],m:[114,107,154,110],fa:-78,ga:-78},{h:[108,150],t:-90,a:[60,92,1],b:[30,140,3,134],l:[148,139,188,146],m:[114,107,154,110],fa:-70,ga:-78}],
 draw:J=>sheet(J,{back:floor(165)}),
 tips:['Press your lower back gently into the floor. Hold that pressure for the whole set.','Breathe out fully as you reach. Go only as far as your back stays down.','Rushing, or your lower back lifting. Bend the moving leg more to make it easier.']},
'Chest-supported row':{v:'s',at:['Arms hang straight','Elbows to your hips'],track:'w',
 p:[{h:[76,122],t:52,n:6,a:[2,2],l:[50,183,1],fa:12},{h:[76,122],t:52,n:6,a:[90,100,97,126],l:[50,183,1],fa:12}],
 draw:J=>sheet(J,{back:floor()+post([112,122],[126,190])+pad([92,139],[134,106]),front:bells(J.w,-38)}),
 tips:['Set the pad so your breastbone sits near its top edge. Plant your feet.','Lead with your elbows. Pause for a second, then let your shoulder blades slide forward as you lower.','Lifting your chest off the pad to finish the rep. The weight is too heavy.']},
'Seated dumbbell press':{v:'f',at:['Dumbbells at ear height','Press overhead'],track:'w',
 p:[{c:[100,84,136],a:[42,100,41,72],l:[19,150,20,184]},{c:[100,84,136],a:[29,56,22,29],l:[19,150,20,184]}],
 draw:J=>sheet(J,{back:floor()+box(80,72,40,86,'mv-seat',8)+box(74,146,52,12,'mv-seat')+post([100,158],[100,190]),front:bells(J.w)+bells(J.w2)}),
 tips:['Set the backrest one notch back from upright. Put both feet flat.','Keep your forearms vertical. Press up and slightly in, so the weights finish over your shoulders.','Arching your lower back to push the weight up. Tighten your abs or go lighter.']},
'Straight-arm pulldown':{v:'s',at:['Arms at eye level','Bar to your thighs'],track:'w',
 p:[{h:[78,104],t:24,n:-8,a:[112,116],l:[86,184,1]},{h:[78,104],t:24,n:-8,a:[2,8],l:[86,184,1]}],
 draw:J=>sheet(J,{back:floor()+post([188,10],[188,192])+cable([182,18],J.w),front:bell(J.w)}),
 tips:['Stand a big step back from a high pulley. Hands shoulder width on the bar.','Squeeze your armpits shut, as if holding a towel there. Let your arms rise slowly.','Bending your elbows. That turns it into a triceps push.']},
'Rope face pull':{v:'s',flat:true,at:['Arms straight','Hands beside your ears'],track:'w',
 p:[{h:[82,101],t:-3,a:[98,98],l:[82,184,1],m:[70,184,1]},{h:[82,101],t:-3,a:[67,43,91,30],l:[82,184,1],m:[70,184,1]}],
 draw:J=>sheet(J,{back:floor()+post([188,10],[188,192])+cable([182,36],J.w),front:path([at(J.w,-2,-5),at(J.w,-2,7)],'mv-line',5)}),
 tips:['Set the pulley at about face height. Hold the rope with your thumbs towards you.','Finish with your knuckles pointing back and your elbows level with your shoulders. Hold for one second.','Leaning back to move the weight. This one works best light and slow.']},
'Kettlebell EMOM':{parts:[
 {name:'Swing',v:'s',at:['Hinge, bell behind knees','Snap hips, bell floats'],track:'w',
  p:[{h:[66,115],t:60,n:-14,a:[-38,-42],l:[86,184,1]},{h:[92,101],t:-2,a:[86,88],l:[90,184,1]}],
  draw:J=>{const d=Math.hypot(J.w[0]-J.e[0],J.w[1]-J.e[1]);return sheet(J,{back:floor(),mid:kettle(J.w,(J.w[0]-J.e[0])/d,(J.w[1]-J.e[1])/d)})},
  tips:['Start with the bell a foot in front of you. Hike it back between your legs.','Drive the bell with your hips. Stand tall and squeeze your glutes at the top. Your arms only guide it.','Squatting the bell or lifting it with your shoulders. Stop if you feel it in your lower back.']},
 {name:'Carry',v:'s',cycle:true,show:[0,1],at:['Short steps','Shoulders down'],
  p:footfall.map(p=>arms(p,[2,4],[6,8])),
  draw:J=>sheet(J,{back:floor()+kettle(J.w2),front:kettle(J.w)}),
  tips:['Stand between the bells. Lift both with a flat back.','Grip hard, keep your ribs down and walk at a steady pace.','Shrugging or letting the bells swing. Slow down.']}]},
'Wall slide':{v:'s',box:[-4,-6,204,204],at:['Elbows at shoulder height','Slide up'],track:'w',
 p:[{h:[108,102],t:4,a:[134,68,134,42],l:[102,184,1]},{h:[108,102],t:4,a:[132,33,134,6],l:[102,184,1]}],
 draw:J=>sheet(J,{back:floor()+box(140,-40,14,232,'mv-seat',0)}),
 tips:['Stand about a foot from the wall. Point your fingers at the ceiling.','Press your forearms lightly into the wall and breathe out as you slide up.','Ribs flaring or shoulders creeping to your ears. Stop the slide just before that point.']},
'Open book':{v:'s',from:'above',flat:true,box:[4,30,180,180],at:['Hands together','Open your top arm'],
 p:[{h:[112,122],t:-90,a:[62,92,58,66],b:[66,92,64,64],l:[114,82,154,88],fa:-84},{h:[112,122],t:-90,a:[52,150,44,177],b:[66,92,64,64],l:[114,82,154,88],fa:-84}],
 draw:J=>sheet(J,{back:box(22,98,30,48,'mv-seat',8)}),
 tips:['Lie with your hips and knees at 90°. Put a pillow under your head.','Follow your hand with your eyes. Breathe out as you open and pause for one breath.','Your knees sliding apart. Hold a cushion between them to keep your hips still.']},
'Ankle rock':ankle,
'Hip flexor stretch':{v:'s',at:['Half kneel','Tuck and shift forward'],track:'hip',
 p:[{h:[86,142],t:0,a:akimbo(86,142),l:[86,184,46,187],m:[128,184,1],fa:180,ga:0},{h:[100,144],t:-2,a:akimbo(100,144),l:[86,184,46,187],m:[128,184,1],fa:180,ga:0}],
 draw:J=>sheet(J,{back:floor(),front:spot(at(J.hip,5,5))}),
 tips:['Kneel on something soft. Put your front foot flat with the shin upright.','Squeeze the glute of the kneeling leg first. A small shift is enough to feel it.','Arching your lower back to go further. The stretch then leaves your hip.']},
'Upper-back rotation':{v:'s',flat:true,at:['Elbow to the floor','Elbow to the ceiling'],track:'e',
 p:[{h:[62,140],t:84,a:[120,161,136,139],b:[112,186,1],l:[62,182,22,186],fa:180},{h:[62,140],t:84,a:[116,105,135,125],b:[112,186,1],l:[62,182,22,186],fa:180}],
 draw:J=>sheet(J,{back:floor()}),
 tips:['Start on hands and knees. Place one hand behind your head.','Turn from your ribs and follow your elbow with your eyes. Breathe out as you open.','Rocking your hips to the side. Sit back towards your heels to lock them.']},
'Neutral-grip pulldown':{v:'s',at:['Reach up','Handles to upper chest'],track:'w',
 p:[{h:[80,140],t:-8,a:[84,60,92,33],l:[126,184,1]},{h:[80,140],t:-12,a:[76,118,94,97],l:[126,184,1]}],
 draw:J=>sheet(J,{back:floor()+pad([62,157],[102,157])+post([82,162],[82,190])+cable([100,6],J.w),front:bells(J.w)+dot([112,124],8,'mv-pad mv-fill')}),
 tips:['Lock your thighs under the pad. Palms face each other.','Drop your shoulders first, then drive your elbows to your back pockets. Return to a full stretch.','Leaning far back to move more weight. That makes it a row.']},
'Machine chest press':{v:'s',at:['Handles at mid chest','Press out'],track:'w',
 p:[{h:[70,140],t:-8,a:[58,116,84,107],l:[116,184,1]},{h:[70,140],t:-8,a:[92,97,120,100],l:[116,184,1]}],
 draw:J=>sheet(J,{back:floor()+pad([52,146],[43,74])+pad([54,157],[92,157])+post([72,162],[72,190])+post(at(J.w,2,0),[136,26])+post([136,26],[52,26])+post([52,26],[44,74]),front:path([at(J.w,0,-8),at(J.w,0,8)],'mv-line',6)}),
 tips:['Set the seat so the handles line up with the middle of your chest.','Keep your shoulder blades on the pad. Stop just short of locking your elbows, then return slowly.','Shoulders rolling forward at the end, or the stack touching down between reps.']},
'Seated cable row':{v:'s',box:[4,10,196,196],at:['Arms long, chest up','Handle to lower ribs'],track:'w',
 p:[{h:[62,140],t:4,a:[116,114,-1],l:[136,160,1],fa:-72},{h:[62,140],t:-3,a:[48,116,77,121],l:[136,160,1],fa:-72}],
 draw:J=>sheet(J,{back:floor()+pad([38,157],[84,157])+post([60,162],[60,190])+post([160,130],[146,186])+post([188,90],[188,192])+cable([184,118],J.w),front:path([at(J.w,0,-7),at(J.w,0,7)],'mv-line',5)}),
 tips:['Sit tall with soft knees and your feet flat on the plate.','Pull your shoulder blades together, then bring your elbows past your ribs.','Rocking back and forth. Your body should move only a few degrees.']},
'Cable lateral raise':{...lateral(true),
 tips:['Set the pulley at the bottom. Stand side-on and hold the handle with your far hand.','Reach out wide rather than up. The cable pulls from the first inch, so start gently.','Twisting or leaning to start the lift. Hold the machine with your free hand if needed.']},
'Reverse pec deck':{v:'t',from:'above',box:[10,24,180,180],at:['Hands together in front','Open wide'],track:'w',
 p:[{c:[100,130],a:[23,101,9,77]},{c:[100,130],a:[47,122,74,113]}],
 draw:J=>sheet(J,{back:box(82,100,36,14,'mv-seat',6)+[J.w,J.w2].map((p,z)=>path([[100+(z?-8:8),44],p],'mv-line',4)).join('')+dot([100,44],9,'mv-gear'),front:dot(J.w,5,'mv-gear')+dot(J.w2,5,'mv-gear')}),
 tips:['Set the seat so the handles sit at shoulder height. Chest flat on the pad.','Sweep your arms out in a wide arc. Think of moving your elbows, not your hands.','Squeezing your shoulder blades hard together. Your upper back takes over from your rear shoulders.']}
};

Object.assign(moves,{
'Kettlebell swing':moves['Kettlebell EMOM'].parts[0],
'Split squat':{v:'s',at:['Long stance, stand tall','Back knee near the floor'],track:'hip',
 p:[{h:[86,107],t:2,a:akimbo(86,107),l:[112,184,1],m:[52,178,1],ga:40},{h:[84,142],t:4,a:akimbo(84,142),l:[112,184,1],m:[52,178,1],ga:55}],
 draw:J=>sheet(J,{back:floor()}),
 tips:['Take a long step forward. Stand near a wall if you wobble.','Drop straight down, like a lift. Keep most of your weight on your front foot.','Pushing off your back leg, or your front knee falling inwards.']},
'Hammer curl':{v:'s',at:['Arms long, thumbs forward','Curl to your shoulders'],track:'w',
 p:[{h:[98,101],t:0,a:[3,8],l:[98,184,1]},{h:[98,101],t:0,a:[6,142],l:[98,184,1]}],
 draw:J=>sheet(J,{back:floor(),front:bells(J.w,Math.atan2(J.w[1]-J.e[1],J.w[0]-J.e[0])*180/Math.PI-90)}),
 tips:['Stand tall with a dumbbell in each hand. Palms face each other.','Move only your forearms. Lower until your arms are long again.','Swinging your back or gripping too hard. If your elbow hurts, go lighter or skip it.']},
'Rope pushdown':{v:'s',at:['Elbows by your ribs','Push until straight'],track:'w',
 p:[{h:[100,102],t:10,n:-6,a:[8,112],l:[100,184,1]},{h:[100,102],t:10,n:-6,a:[6,12],l:[100,184,1]}],
 draw:J=>sheet(J,{back:floor()+post([178,6],[178,192])+cable([172,14],J.w),front:path([at(J.w,-2,-6),at(J.w,-2,8)],'mv-line',5)}),
 tips:['Set the pulley high. Stand close, with a small lean forward.','Pin your elbows in place. Spread the rope slightly at the bottom.','Elbows drifting forward, so your shoulders do the work.']},
'Calf raise':{v:'s',at:['Heels down','Rise onto your toes'],track:'hip',
 p:[{h:[98,101],t:1,a:[118,72,139,62],l:[98,184,1]},{h:[103,92],t:1,a:[122,66,141,56],l:[98,175,1],fa:38}],
 draw:J=>sheet(J,{back:floor()+box(144,-20,14,212,'mv-seat',0)}),
 tips:['Stand near a wall and rest your fingertips on it. Feet hip width.','Rise as high as you can and pause for one second. Take three seconds to lower.','Bouncing, or rolling onto your little toes. Stop if your Achilles hurts.']},
'Leg press':{v:'s',at:['Legs long, knees soft','Knees to about 90°'],track:'f',
 p:[{h:[62,150],t:-42,a:[38,140,60,158],l:[128,103,1],fa:-52},{h:[62,150],t:-42,a:[38,140,60,158],l:[106,118,1],fa:-52}],
 draw:J=>sheet(J,{back:floor()+pad([48,168],[8,124])+pad([52,170],[80,170])+post([60,176],[60,190])+post([92,150],[176,92]),front:pad(at(J.f,-4,-20),at(J.f,20,13),9)}),
 tips:['Feet hip width in the middle of the plate. Lower back and hips flat on the pad.','Lower for two to three seconds. Keep your knees in line with your toes.','Hips curling off the pad at the bottom, or snapping your knees straight at the top.']},
'Push-up':{v:'s',box:[-6,40,212,160],at:['Arms straight','Chest near the floor'],track:'sh',
 p:[{h:[92,149],t:72,n:12,a:[146,187,-1],l:[13,180,1],fa:62},{h:[92,166],t:85,n:4,a:[146,187,-1],l:[12,181,1],fa:62}],
 draw:J=>sheet(J,{back:floor()}),
 tips:['Hands just wider than your shoulders. Squeeze your glutes and tighten your abs.','Lower your whole body as one piece. Point your elbows back at about 45°.','Hips sagging or your head poking forward. Raise your hands on a bench instead.']},
'Dumbbell Romanian deadlift':{...moves['Romanian deadlift'],draw:J=>sheet(J,{back:floor(),front:bells(J.w,90)}),
 tips:['Hold the dumbbells at the front of your thighs. Unlock your knees and keep that bend.','Push your hips towards the wall behind you. Let the dumbbells brush your legs on the way down.','Letting the dumbbells swing away from your legs. That loads your lower back.']},
'Bodyweight squat':{v:'s',at:['Stand tall','Sit down, arms forward'],track:'hip',
 p:[{h:[92,101],t:1,a:[8,14],l:[92,184,1]},{h:[68,150],t:24,n:-14,a:[92,90],l:[92,184,1]}],
 draw:J=>sheet(J,{back:floor()}),
 tips:['Feet just wider than your hips.','Reach forward for balance. Keep your heels down.','Rushing the bottom.']},
'Band pull-apart':{v:'t',from:'above',box:[10,24,180,180],at:['Arms straight ahead','Pull the band apart'],track:'w',
 p:[{c:[100,130],a:[21,101,16,74]},{c:[100,130],a:[47,121,74,111]}],
 draw:J=>sheet(J,{back:path([J.w2,J.w],'mv-line',4)}),
 tips:['Hold the band at shoulder height, palms down.','Pull until the band touches your chest.','Shrugging or bending your elbows.']},
'Glute bridge':{v:'s',box:[14,60,180,130],at:['Hips down','Squeeze and lift'],track:'hip',
 p:[{h:[107,158],t:-90,a:[112,164,-1],l:[138,164,1]},{h:[102,136],t:-115,n:25,a:[112,164,-1],l:[138,164,1]}],
 draw:J=>sheet(J,{back:floor(172)}),
 tips:['Lie on your back, feet flat and close to your hips.','Push through your heels and squeeze your glutes. Hold the top for two seconds.','Arching your lower back to get higher. Stop when your body makes a straight line.']},
'Bird dog':{v:'s',box:[-36,60,220,150],at:['Hands and knees','Reach arm and leg'],
 p:[{h:[62,140],t:84,a:[114,186,1],b:[118,185,1],l:[62,182,22,186],m:[66,181,26,185],fa:180,ga:180},{h:[62,140],t:84,a:[114,186,1],b:[142,130,169,125],l:[21,136,-20,131],m:[66,181,26,185],fa:90,ga:180}],
 draw:J=>sheet(J,{back:floor()}),
 tips:['Hands under your shoulders, knees under your hips.','Reach long, not high. Hold for two seconds, then switch sides.','Hips tipping to one side. Imagine a glass of water on your lower back.']},
'Side plank':{v:'f',flat:true,box:[-14,26,232,232],at:['Set your elbow','Lift into a straight line'],
 p:[{side:0},{side:1}],
 draw:J=>J.svg,
 tips:['Lie on your side with your elbow right under your shoulder. Stack your feet.','Push the floor away and lift your hips. Imagine a string pulling your top hip up.','Hips dropping or rolling back. End the hold when your line breaks.']},
'One-arm dumbbell row':{v:'s',at:['Arm hangs straight','Elbow to your hip'],track:'w',
 p:[{h:[70,120],t:74,a:[2,2],b:[134,146,1],l:[62,184,1],m:[84,184,1]},{h:[70,120],t:74,a:[92,96,94,122],b:[134,146,1],l:[62,184,1],m:[84,184,1]}],
 draw:J=>sheet(J,{back:floor()+pad([112,158],[178,158])+post([122,162],[122,190])+post([168,162],[168,190]),front:bells(J.w,-14)}),
 tips:['Put one hand on a bench and take a wide stance. Keep your back flat and hips level.','Start the pull with your elbow, not your hand. Lower slowly until your arm is long.','Turning your chest open to heave the weight up.']},
'Standing dumbbell press':{v:'f',at:['Dumbbells at ear height','Press overhead'],track:'w',box:[-6,-14,212,212],
 p:[{c:[100,58,110],a:[42,74,41,46],l:[11,149,13,184]},{c:[100,58,110],a:[29,30,22,3],l:[11,149,13,184]}],
 draw:J=>sheet(J,{back:floor(),front:bells(J.w)+bells(J.w2)}),
 tips:['Feet hip width. Squeeze your glutes before the first rep.','Keep your forearms vertical. Press up and slightly in, so the weights finish over your shoulders.','Leaning back as the set gets hard. Drop the weight instead.']},
'Dumbbell pullover':{v:'s',box:[-22,10,220,190],at:['Dumbbell above your chest','Lower behind your head'],track:'w',
 p:[{h:[112,140],t:-90,a:[176,184],l:[150,184,1]},{h:[112,140],t:-90,a:[246,256],l:[150,184,1]}],
 draw:J=>sheet(J,{back:floor()+pad([112,158],[40,158])+post([50,163],[50,190])+post([102,163],[102,190]),front:bells(J.w,90)}),
 tips:['Lie along the bench with your feet flat. Hold one end of the dumbbell with both hands.','Lower until your upper arms are near your ears. Feel the stretch down your sides.','Ribs lifting and your lower back arching. Shorten the range.']},
'Bent-over rear raise':{v:'f',at:['Hang below your chest','Raise out wide'],track:'w',
 p:[{c:[100,96,112],a:[20,125,12,150],l:[13,150,13,184]},{c:[100,96,112],a:[46,103,73,99],l:[13,150,13,184]}],
 draw:J=>{J.head=[J.c,90];const q=person(J);return floor()+q.body+q.arm+dot(J.head,14.5,'mv-edge mv-fill')+dot(J.head,12.5,'mv-near mv-fill')+bell(J.w)+bell(J.w2)},
 tips:['Hinge until your chest is close to parallel with the floor. Let the dumbbells hang.','Lead with your elbows and stop at shoulder height. Lower for two seconds.','Standing up as you lift, or using weights that need a swing.']}
});
// The side plank lies along the floor, so its figure is drawn directly.
function sidePlank(t){
 const feet=[196,246],sh=[56,mix(216,192,t)],hip=[112,mix(242,213,t)],elbow=[56,246];
 const head=[34,mix(204,181,t)],top=[58,mix(160,136,t)];
 return floor(253)+path([sh,elbow],'mv-far',11.5)+path([elbow,[30,247]],'mv-far',9)+path([between(sh,head,.4),head],'mv-near',9)+dot(head,12,'mv-near mv-fill')+
  path([sh,hip],'mv-near',23)+path([hip,feet],'mv-near',16)+path([feet,at(feet,2,-14)],'mv-near',7.5)+path([sh,top],'mv-edge',15)+path([sh,top],'mv-near',11)
}

const partOf=(name,n=0)=>{const m=moves[name];return m?.parts?m.parts[n]:m};
// The dashed arrow follows the real path of the hand, hip or knee into each position.
function trail(d,p,q){
 if(!d.track||d.cycle)return '';
 const pts=Array.from({length:17},(_,z)=>poseAt(d,p,q,z/16)[d.track]);
 const [a,b]=pts.slice(-2),end=Math.atan2(b[1]-a[1],b[0]-a[0]),wing=s=>[b[0]-9*Math.cos(end+s),b[1]-9*Math.sin(end+s)];
 return path(pts,'mv-trail',3)+path([wing(.5),b,wing(-.5)],'mv-tip',3)
}
const viewBox=d=>(d.box||[0,0,200,200]).join(' ');
function drawMove(d,k){
 const poses=d.p,shown=d.show||poses.map((_,z)=>z),idx=shown[k];
 return d.draw(joints(poses[idx],d.v))+(k?trail(d,poses[shown[k-1]],poses[idx]):'')
}
// Phase runs 0..1 over one full repetition (or one full stride or stroke).
function frameAt(d,phase){
 const n=d.p.length;
 if(d.cycle){const x=phase*n%n,k=Math.floor(x);return d.draw(poseAt(d,d.p[k],d.p[(k+1)%n],x-k))}
 const legs=n-1,x=phase<.5?phase*2*legs:(1-phase)*2*legs,k=Math.min(legs-1,Math.floor(x));
 const f=x-k,ease=Math.min(1,Math.max(0,(f-.12)/.76));
 return d.draw(poseAt(d,d.p[k],d.p[k+1],ease*ease*(3-2*ease)))
}
let movePart=0,moveFrame=0;
function stopMove(){cancelAnimationFrame(moveFrame);moveFrame=0}
function renderMove(name=current().name){
 stopMove();
 const all=moves[name],d=partOf(name,movePart);
 const tabs=all.parts?`<div class="zones">${all.parts.map((x,z)=>`<button data-part="${z}" aria-pressed="${z===movePart}">${x.name}</button>`).join('')}</div>`:'';
 $('movement').innerHTML=`<div class="map-title"><span>Movement${d.from?' · top view':''}</span><button id="playMove" class="link" aria-pressed="false"></button></div>${tabs}
 <div id="stills" class="stills">${d.at.map((t,k)=>`<figure><svg role="img" aria-label="${esc(name)}, position ${k+1}: ${esc(t)}" viewBox="${viewBox(d)}">${drawMove(d,k)}</svg><figcaption><b>${k+1}</b>${t}</figcaption></figure>`).join('')}</div>
 <div id="reel" hidden><svg role="img" aria-label="${esc(name)}, animated" viewBox="${viewBox(d)}"></svg></div>`;
 $('form').innerHTML=['Set up','Do it well','Avoid'].map((t,k)=>`<div class="${k===2?'avoid':''}"><dt>${ic(k===2?'x':k?'check':'pin')}${t}</dt><dd>${d.tips[k]}</dd></div>`).join('');
 const label=()=>{const on=!!moveFrame;$('playMove').innerHTML=ic(on?'pause':'play')+(on?'Show positions':'Play movement');$('playMove').setAttribute('aria-pressed',on);$('stills').hidden=on;$('reel').hidden=!on};
 label();
 $('playMove').onclick=()=>{
  if(moveFrame)stopMove();
  else{
   const svg=$('reel').querySelector('svg'),span=d.cycle?(d.box?3200:name==='Cool-down walk'||all.parts?1500:900):(d.p.length-1)*(name==='Hang power clean'||d.name==='Swing'?1700:3400);
   $('reel').style.height=$('stills').offsetHeight+'px';
   const begun=performance.now(),step=now=>{svg.innerHTML=frameAt(d,Math.max(0,now-begun)%span/span);moveFrame=requestAnimationFrame(step)};
   moveFrame=requestAnimationFrame(step)
  }
  label()
 };
 $('movement').querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>showPart(+b.dataset.part))
}
function showPart(n){if(n===movePart)return;movePart=n;renderMove()}
