// Run with Node and Playwright after python3 build.py. No external requests.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pageHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
// Most tests need a normal week 1, so they run without this block's changed days. The end of the run uses the real page.
const usualHtml = pageHtml.replace('const changes={','const changes={},unusedChanges={');
assert.notEqual(usualHtml,pageHtml);

async function verify(browser) {
  const context = await browser.newContext({
    viewport: { width: 393, height: 664 },
    isMobile: true, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce'
  });
  const errors = [];
  let body = usualHtml;
  context.on('page', tab => tab.on('pageerror', error => errors.push(error.message)));
  const url = 'https://workout.test/musculos/';
  await context.route('**/*', route => route.request().url()===url
    ? route.fulfill({ contentType: 'text/html', body })
    : route.abort());
  // A fixed Monday, so the start date and today's session do not depend on when the test runs.
  await context.addInitScript(() => {
    const monday = new Date(2026,11,28,10).getTime(), stored = () => { try { return Number(localStorage.getItem('testNow')); } catch { return 0; } };
    Date.now = () => (stored() || monday) + performance.now();
  });
  const p = await context.newPage();
  p.setDefaultTimeout(4500);
  await p.goto(url);
  await p.evaluate(() => document.fonts.ready);
  const tap = selector => p.tap(selector);
  const read = selector => p.locator(selector).innerText();
  const clock = () => read('#clock');
  const choose = n => p.selectOption('#week', String(n));
  const jump = seconds => p.evaluate(n => {
    window.time += n * 1000;
    tick();
  },seconds);
  await p.evaluate(() => { window.time = Date.now(); Date.now = () => window.time });

  // At the short Safari viewport all the Monday items fit and the default is light.
  assert.equal(await p.locator('.item').count(), 7);
  assert.equal(await clock(),'01:30');
  const background = () => p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await background();
  assert.equal(await p.locator('#warmup li').count(),3);
  assert.match(await read('#warmup'),/Hang power clean\s*light sets\s+5 reps with just the bar/);
  assert.match(await read('.cue'),/Rest 90 seconds after each set/);
  assert.deepEqual(await p.evaluate(() => [exAt(0,0,1),exAt(0,1,1),exAt(0,4,0),exAt(0,2,4)].map(restLine)),['Rest 2 minutes after each set.','Rest 45 seconds once both sides are done.','','']);
  assert.deepEqual(await p.evaluate(() => days.map(day => !!day.warm===!!day.steps)),Array(7).fill(true));
  assert.match(await read('.cue'),/about 70% of your 1RM/);
  assert.deepEqual(await p.evaluate(() => [[0,0,1],[1,0,1],[0,0,2],[1,0,2],[0,0,3],[1,0,4],[0,2,0],[1,0,5]].map(([wk,dy,k]) => { const x = effort(exAt(wk,dy,k),wk); return x.pct || x.left; })),[80,80,3,2,70,75,70,2]);
  assert.deepEqual(await p.evaluate(() => [exAt(0,1,1),exAt(0,1,3),exAt(0,4,0),exAt(0,0,6)].map(e => effort(e))),[null,null,null,null]);
  await tap('#warm');
  await jump(10);
  assert.equal(await clock(),'07:50');
  await tap('#trigger');
  await jump(8);
  assert.equal(await clock(),'07:50');
  await tap('#warm');
  await jump(470);
  assert.match(await read('.warmstart'), /Done/);
  assert.equal(await clock(),'01:30');
  await tap('.item[data-ex="0"]');
  await tap('#prepSet');
  assert.equal(await p.locator('.set.checked').count(),0);
  await tap('#quick');
  assert.equal(await p.locator('.set.checked').count(),1);
  await jump(11);
  await p.emulateMedia({colorScheme:'dark'});
  assert.notEqual(await background(),light);
  await tap('#thumb [data-ex="1"]');
  assert.equal(await clock(),'01:19');
  await tap('#more');
  assert.equal(await clock(),'01:34');
  await tap('#less');
  await jump(79);
  assert.equal(await read('#phase'),'Complete');
  await tap('#quick');
  assert.equal(await clock(),'02:00');
  await tap('#reset');
  await tap('.thumb-plan');
  assert.equal(await p.evaluate(() => scrollY),0);
  await choose(1);
  assert.equal(await p.locator('.set.checked').count(),0);
  assert.equal(await p.getAttribute('#prepSet','aria-pressed'),'false');
  await choose(0);
  assert.equal(await p.getAttribute('#prepSet','aria-pressed'),'true');
  await tap('.thumb-focus');
  await tap('#expand');
  await tap('[data-zoom=upper]');
  await tap('[data-zoom=lower]');
  await tap('#close');
  await tap('#clock');
  await p.fill('#min','0');
  await p.fill('#sec','2');
  await tap('#custom button');
  await tap('#trigger');
  await jump(2);
  assert.equal(await read('#phase'),'Complete');
  await tap('#add');
  await p.fill('[data-log]','45 kg × 2');
  await tap('#saveLog');
  await tap('.thumb-plan');
  await tap('#sessionGo');
  await jump(3301);
  assert.equal(await read('#sessionTime'),'55:00');
  await tap('[data-day="2"]');
  await tap('.item[data-ex="4"]');
  await tap('#trigger');
  await jump(60);
  assert.match(await read('#phase'),/25 m carry/);
  assert.match(await read('#legend'),/Traps/);
  await tap('#skip');
  assert.match(await read('#phase'),/8 swings/);
  await jump(240);
  assert.equal(await read('#phase'),'Complete');
  await tap('.thumb-plan');
  await tap('[data-day="3"]');
  await tap('#trigger');
  await jump(300);
  assert.equal(await read('#phase'),'Swim · 1/4');
  await jump(240);
  assert.equal(await read('#phase'),'Rest · 1/4');
  await jump(1260);
  assert.equal(await read('#phase'),'Complete');
  await tap('[data-day="4"]');
  await tap('#trigger');
  await jump(3700);
  assert.equal(await clock(),'1:01:40');
  await tap('[data-day="5"]');
  await tap('#cancel');
  assert.equal(await clock(),'1:01:40');
  await tap('[data-day="6"]');
  await tap('#confirm');
  assert.equal(await p.locator('#dock').isVisible(),false);
  await tap('#goNext');
  assert.equal(await p.inputValue('#week'),'1');
  await choose(0);
  // Navigation from another tab must preserve the new set and warm-up data.
  const other = await context.newPage();
  await other.goto(url);
  await tap('.thumb-focus');
  await tap('[data-set="2"]');
  await other.tap('[data-day="2"]');
  await other.close();
  await p.reload();
  await tap('[data-day="0"]');
  assert.equal(await p.locator('.set.checked').count(),2);
  assert.equal(await p.getAttribute('#prepSet','aria-pressed'),'true');
  await tap('#logbook');
  const pending = p.waitForEvent('download');
  await tap('#export');
  const csv = fs.readFileSync(await (await pending).path(),'utf8');
  assert(csv.includes('"1, 3","Done","Done","45 kg × 2"'));
  await tap('#close');

  // Finishing an exercise offers the next one, under the sets and in the bottom bar.
  const before = await p.evaluate(() => JSON.stringify(mem));
  await p.evaluate(() => { mem.marks={}; timer=blank(); isWarm=false; persist(); i=1; render(); });
  assert.equal(await p.locator('#nextUp').count(),0);
  await tap('[data-set="0"]');
  assert.equal(await p.locator('#nextUp').count(),0);
  await tap('[data-set="1"]');
  assert.equal((await read('#nextUp')).trim(),'Next: Strict pull-up');
  await tap('#nextUp');
  assert.equal(await read('#exercise h2'),'Strict pull-up');
  assert(await p.evaluate(() => Math.abs($('work').getBoundingClientRect().top)<40));
  await tap('[data-set="0"]'); await tap('[data-set="1"]');
  assert.equal(await p.getAttribute('#quick','aria-label'),'Next: Incline dumbbell press');
  await tap('#quick');
  assert.equal(await read('#exercise h2'),'Incline dumbbell press');
  // The last one goes back to anything skipped, then says the session is complete.
  await p.evaluate(() => { days[0].ex.forEach((_,k) => { if(k!==0) mem.marks[key(k)]=Array(count(exAt(w,d,k))).fill(true); }); i=6; persist(); render(); });
  assert.equal((await read('#nextUp')).trim(),'Next: Hang power clean');
  await p.evaluate(() => { mem.marks[key(0)]=Array(4).fill(true); persist(); render(); });
  assert.match(await read('.nextup'),/Session complete/);
  assert.equal(await p.locator('#quick').isVisible(),false);
  await p.evaluate(old => { mem=JSON.parse(old); i=0; persist(); render(); goTop(); },before);

  // Every exercise needs a drawing and three tips. Hands, feet and head stay in frame, and limbs keep their length.
  const drawings = await p.evaluate(() => {
    const issues = [];
    for (const name of new Set([...days.flatMap(day => day.ex.map(e => e.name)),...Object.keys(spare),'Calf raise','Easy run','Progressive run','Mile repeats','On Off Ks','Glute bridge','Bird dog','Band pull-apart',...Object.values(warmSteps).flat().map(step => step[3]).filter(Boolean),...Object.values(swapsFor).flat()])) {
      if (!moves[name]) { issues.push(name+': no movement'); continue; }
      for (const m of moves[name].parts || [moves[name]]) {
        if (m.tips.length!==3 || m.tips.some(t => !t)) issues.push(name+': tips');
        if (m.at.length!==(m.show||m.p).length) issues.push(name+': labels');
        const [x,y,wide,high] = m.box || [0,0,200,200];
        m.p.forEach((pose,k) => {
          const next = m.p[(k+1)%m.p.length];
          for (const t of m.cycle||k<m.p.length-1 ? [0,.25,.5,.75,1] : [0]) {
            const J = poseAt(m,pose,next,t), span = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
            for (const part of ['head','w','w2','e','e2','k','k2','f','f2']) {
              const q = J[part];
              if (q && !(q[0]>=x && q[0]<=x+wide && q[1]>=y && q[1]<=y+high)) issues.push([name,part,'out of frame',t,q].join(' '));
            }
            for (const [a,b,max] of [['sh','e',33],['e','w',33],['hip','k',46],['k','f',46]])
              if (J[a] && J[b] && span(J[a],J[b])>max) issues.push([name,a,b,'stretched',t,span(J[a],J[b])].join(' '));
          }
        });
        if (/NaN|undefined/.test(m.at.map((_,k) => drawMove(m,k)).join('')+frameAt(m,.3))) issues.push(name+': bad path');
      }
    }
    return issues;
  });
  assert.deepEqual(drawings,[]);
  await tap('.item[data-ex="1"]');
  assert.equal(await p.locator('#stills figure').count(),2);
  assert.equal(await p.locator('#form dd').count(),3);
  assert.equal(await p.locator('#stills path.mv-near').first().evaluate(el => getComputedStyle(el).strokeWidth),'9px');
  await tap('#playMove');
  assert.equal(await p.locator('#reel').isVisible(),true);
  const still = await p.locator('#reel svg').innerHTML();
  await p.waitForFunction(old => document.querySelector('#reel svg').innerHTML!==old,still);
  await tap('#playMove');
  assert.equal(await p.locator('#stills').isVisible(),true);
  await tap('#playMove');
  await tap('#thumb [data-ex="2"]');
  assert.equal(await p.evaluate(() => moveFrame),0);

  // Editing a running rest and cancelling must not pause it.
  await tap('#quick');
  await tap('#clock');
  await tap('#close');
  assert.equal(await p.evaluate(() => timer.active),true);
  await tap('#reset');
  // Pausing releases the only screen lock, even when requests overlap.
  await p.evaluate(() => {
    window.held = 0; wake = null;
    Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request: async () => {
      await new Promise(done => setTimeout(done,15));
      held++; const heard = [];
      return { addEventListener: (_,f) => heard.push(f), release: async () => { held--; heard.forEach(f => f()); } };
    }}});
  });
  await tap('#trigger');
  await p.waitForFunction(() => held===1);
  await p.waitForTimeout(40);
  assert.equal(await p.evaluate(() => held),1);
  await tap('#trigger');
  await p.waitForFunction(() => held===0);
  // A fast start and pause must not strand a lock either.
  await p.evaluate(() => { $('trigger').click(); $('trigger').click(); });
  await p.waitForTimeout(60);
  assert.equal(await p.evaluate(() => held),0);
  // Restarting while the old lock is being released must take a new one.
  await p.evaluate(() => $('trigger').click());
  await p.waitForFunction(() => held===1);
  await p.evaluate(() => { $('trigger').click(); $('trigger').click(); });
  await p.waitForTimeout(80);
  assert.equal(await p.evaluate(() => held),1);
  await tap('#reset');
  await p.waitForFunction(() => held===0);
  // Audio resumes after iOS interrupts it.
  assert.equal(await p.evaluate(() => {
    let resumed = false; const before = ctx;
    ctx = { state:'interrupted', resume() { resumed = true; return Promise.resolve(); } };
    initSound(); ctx = before; return resumed;
  }),true);
  // Keyboard focus survives a redraw.
  await p.focus('[data-set="0"]');
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => document.activeElement.dataset.set==='0');
  // The circuit drawing follows the timer.
  await tap('.thumb-plan');
  await tap('[data-day="2"]');
  if (await p.locator('#confirm').isVisible()) await tap('#confirm');
  await tap('.item[data-ex="4"]');
  await tap('#skip');
  assert.equal(await p.getAttribute('[data-part="1"]','aria-pressed'),'true');
  await tap('#reset');
  assert.equal(await p.getAttribute('[data-part="0"]','aria-pressed'),'true');
  // An unreadable log is kept aside and saving still works.
  await p.evaluate(() => localStorage.setItem(storeKey,'{damaged'));
  await p.reload();
  await tap('[data-set="0"]');
  assert.equal(await read('#save'),'Saved in this browser');
  assert.equal(await p.evaluate(() => localStorage.getItem(storeKey+'-damaged')),'{damaged');
  await p.reload();
  assert.equal(await p.locator('.set.checked').count(),1);

  // Weight, reps, last results and suggestions.
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload();
  await tap('.item[data-ex="3"]');
  await p.fill('[data-load="0"][data-part-of="kg"]','22,5');
  await p.fill('[data-load="0"][data-part-of="reps"]','10');
  await tap('[data-set="0"]');
  await tap('[data-set="1"]');
  assert.equal(await p.inputValue('[data-load="1"][data-part-of="kg"]'),'22.5');
  assert.equal(await p.inputValue('[data-load="1"][data-part-of="reps"]'),'');
  await p.fill('[data-load="1"][data-part-of="reps"]','10');
  await p.fill('[data-load="1"][data-part-of="reps"]','abc');
  await p.locator('[data-load="1"][data-part-of="reps"]').blur();
  assert.equal(await p.inputValue('[data-load="1"][data-part-of="reps"]'),'10');
  await p.reload();
  assert.equal(await p.inputValue('[data-load="0"][data-part-of="kg"]'),'22.5');
  await choose(1);
  await tap('.item[data-ex="3"]');
  assert.match(await read('.past'),/Last week 22.5 kg × 10 · 22.5 kg × 10/);
  assert.match(await read('.past'),/Try 24.5 kg each/);
  assert.equal(await p.getAttribute('[data-load="0"][data-part-of="reps"]','placeholder'),'10');
  await tap('#useLoad');
  assert.equal(await p.inputValue('[data-load="2"][data-part-of="kg"]'),'24.5');
  assert.equal(await p.locator('.set.checked').count(),0);
  assert.deepEqual(await p.evaluate(() => {
    const e = exAt(1,0,3), a = (kg,reps,need=2) => advice(e,{sets:reps.map((r,z) => ({z,kg,reps:r})),need}), pull = exAt(1,0,2);
    return [a(20,[10]).kg,a(20,[10,9]).kg,a(20,[10,7]).text.includes('First reach 8'),a(null,[10,10]).kg,
      advice(pull,{sets:[{z:0,kg:-10,reps:8},{z:1,kg:-10,reps:8}],need:2}).kg,
      advice(pull,{sets:[{z:0,kg:null,reps:8},{z:1,kg:null,reps:9}],need:2}).kg,
      advice(exAt(1,0,0),{sets:[1,2,3,4].map(z => ({z,kg:60,reps:2})),need:4}).kg];
  }),[20,20,true,null,-7.5,2.5,60]);

  // A swap keeps separate results and applies to one session.
  await tap('#swap');
  assert.equal(await p.locator('[data-swap]').count(),3);
  await tap('[data-swap="Push-up"]');
  assert.equal(await read('#exercise h2'),'Push-up');
  assert.match(await read('.item[data-ex="3"]'),/Push-up/);
  assert.equal(await p.locator('[data-part-of="kg"]').count(),0);
  await p.fill('[data-load="0"][data-part-of="reps"]','15');
  await p.reload();
  await choose(1);
  await tap('.item[data-ex="3"]');
  assert.equal(await read('#exercise h2'),'Push-up');
  await tap('#swap');
  await tap('[data-swap="Incline dumbbell press"]');
  assert.equal(await p.inputValue('[data-load="2"][data-part-of="kg"]'),'24.5');
  await choose(2);
  await tap('.item[data-ex="3"]');
  assert.equal(await read('#exercise h2'),'Incline dumbbell press');
  await tap('#logbook');
  const swapped = p.waitForEvent('download');
  await tap('#export');
  const sheet2 = fs.readFileSync(await (await swapped).path(),'utf8');
  assert(sheet2.includes('"Set 1: 22.5 kg × 10; Set 2: 22.5 kg × 10"'));
  assert(sheet2.includes('"Push-up"') && sheet2.includes('"Set 1: 15 reps"'));
  assert.equal((sheet2.match(/"Machine chest press"/g)||[]).length,3);

  // Import restores an export exactly, merges by choice and refuses other files.
  await tap('#close');
  const load = async (name,text) => {
    if (!await p.locator('#modal').evaluate(el => el.open)) await tap('#logbook');
    await p.setInputFiles('#importFile',{name,mimeType:'text/csv',buffer:Buffer.from(text)});
    await p.waitForFunction(() => ['Import log','Nothing to import'].includes($('modaltitle').textContent));
  };
  const log = () => p.evaluate(() => {
    const tidy = o => Object.fromEntries(Object.entries(o).filter(([,v]) => Array.isArray(v) ? v.some(Boolean) : v).map(([k,v]) => [k,Array.isArray(v) ? Array.from(v,Boolean) : v]).sort());
    return { marks:tidy(mem.marks), notes:tidy(mem.notes), sets:tidy(mem.sets), prefs:tidy(mem.prefs) };
  });
  await p.evaluate(() => {
    Object.assign(mem.sets,{'0-0-2-0':'-10|8','0-0-2-1':'2.5|6','0-1-1-0':'24|','0-1-2~Side plank-0':''});
    Object.assign(mem.notes,{'0-0-0':'=felt "good"; fast, clean','0-1-2~Side plank':'second slot'});
    Object.assign(mem.marks,{'0-1-2~Side plank':[true,true],'0-0-6':[true]});
    Object.assign(mem.prefs,{start:'2026-12-28','swap-0-1-2':'Side plank','warm-0-0-0':true,'intro-0-0':true});
    persist(); render();
  });
  const original = await log();
  assert.equal(original.prefs.start,'2026-12-28');
  await tap('#logbook');
  const saving = p.waitForEvent('download');
  await tap('#export');
  const backup = fs.readFileSync(await (await saving).path(),'utf8');
  await p.evaluate(() => { mem.marks={}; mem.notes={}; mem.sets={}; mem.prefs={}; localStorage.clear(); saved=null; });
  await tap('#close');
  await load('log.csv',backup);
  assert.match(await read('#modalbody'),/exercises with results/);
  await tap('#importKeep');
  assert.deepEqual(await log(),original);
  await load('log.csv',backup.split('\r\n').map(row => row.replaceAll('","','";"')).join('\n'));
  await tap('#importKeep');
  assert.deepEqual(await log(),original);
  await p.evaluate(() => { mem.sets['0-0-3-0']='30|5'; persist(); });
  await load('log.csv',backup);
  assert.match(await read('#modalbody'),/1 exercise already has different results/);
  await tap('#importKeep');
  assert.equal(await p.evaluate(() => mem.sets['0-0-3-0']),'30|5');
  await load('log.csv',backup);
  await tap('#importReplace');
  assert.deepEqual(await log(),original);
  await load('other.csv','Name,Age\r\nA,3');
  assert.match(await read('#modalbody'),/not a log exported from this app/);
  await tap('#close');
  await load('odd.csv','Week,Day,Exercise,Result\r\n9,Monday,Front squat,x\r\n1,Monday,Front squat,"<img src=x onerror=alert(1)>"');
  assert.match(await read('#modalbody'),/1 item could not be read/);
  await tap(await p.locator('#importReplace').count() ? '#importReplace' : '#importKeep');
  await tap('#logbook');
  assert.equal(await p.locator('#modalbody img').count(),0);

  // Progress charts.
  await p.evaluate(() => { mem.sets['0-0-2-1']=''; });
  await p.evaluate(() => [[0,'0|6'],[1,'0|8'],[2,'2.5|7']].forEach(([wk,v]) => mem.sets[wk+'-0-2-0']=v));
  await tap('[data-log-tab="progress"]');
  assert.match(await read('#progress'),/Up 2.5 kg since week 1, with 1 rep more/);
  assert.equal(await p.locator('#progress .mini-chart').count(),2);
  await tap('#close');

  // Timers survive a reload and count the time away. Old ones are dropped.
  const later = ms => p.evaluate(n => localStorage.setItem('testNow',Date.now()+n),ms);
  await choose(0);
  await tap('.item[data-ex="1"]');
  await tap('#sessionGo');
  await tap('#trigger');
  await later(30000);
  await p.reload();
  assert.equal(await read('#exercise h2'),'Front squat');
  assert.match(await clock(),/^01:(29|30|2\d)$/);
  assert.match(await read('#sessionTime'),/^00:3\d$/);
  await tap('#trigger');
  const paused = await clock();
  await later(60000);
  await p.reload();
  assert.equal(await clock(),paused);
  await tap('#trigger');
  await later(13*36e5);
  await p.reload();
  assert.equal(await p.evaluate(() => timer.active||session.active),false);

  // The app opens on today's session, skips finished exercises and stays put outside the programme.
  const openOn = async (days,pos=[0,0,0]) => {
    await p.evaluate(([n,at]) => { mem.pos=at; localStorage.setItem(storeKey,JSON.stringify(mem)); localStorage.setItem('testNow',new Date(2026,11,28+n,9).getTime()); },[days,pos]);
    await p.reload();
    return p.evaluate(() => [w,d,i]);
  };
  assert.deepEqual(await openOn(9),[1,2,0]);
  assert.equal(await p.locator('#days .today').innerText(),'Wed');
  assert.deepEqual(await openOn(13),[1,6,0]);
  assert.deepEqual(await openOn(9,[1,2,3]),[1,2,3]);
  // Once the block is over, the page opens on its last day with the export.
  assert.deepEqual(await openOn(30,[2,5,1]),[2,6,0]);
  assert.equal(await read('#goNext'),'Export all results');
  const last = p.waitForEvent('download');
  await tap('#goNext');
  const lastFile = await last;
  assert.equal(lastFile.suggestedFilename(),'v-taper-log-2027-01-27.csv');
  assert(fs.readFileSync(await lastFile.path(),'utf8').includes('"Date"'));
  assert.deepEqual(await p.evaluate(() => [dateOf(0,0),dateOf(2,6)]),['2026-12-28','2027-01-17']);
  // A finished or paused timer from yesterday does not hold the page on yesterday. A running one does.
  const overnight = active => p.evaluate(on => {
    localStorage.setItem('testNow',new Date(2026,11,29,21).getTime());
    const at = new Date(2026,11,28,20).getTime(), idle = { active:false, since:0, elapsed:0, finished:false, part:0 };
    localStorage.setItem('testNow',new Date(2026,11,29,6).getTime());
    mem.pos=[0,0,1]; localStorage.setItem(storeKey,JSON.stringify(mem));
    localStorage.setItem(timerKey,JSON.stringify({ timer:on?{...idle,active:true,since:at}:{...idle,elapsed:90,finished:true}, session:idle, isWarm:false, pos:[0,0,1], at }));
  },active);
  await overnight(false); await p.reload();
  assert.equal(await p.evaluate(() => d),1);
  await p.evaluate(() => { timer.elapsed=90; timer.finished=true; const n=new Date(2026,11,30,8).getTime(), old=Date.now; Date.now=()=>n; goToday(); Date.now=old; });
  assert.equal(await p.evaluate(() => d),2);
  assert.deepEqual(await openOn(-3,[0,1,1]),[0,1,1]);
  await tap('#guide');
  await p.fill('#startDate','2027-01-06');
  assert.equal(await p.inputValue('#startDate'),'2027-01-04');
  await tap('#close');
  // A log from before this version still loads.
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem(storeKey,JSON.stringify({marks:{'0-0-0':[true]},notes:{'0-0-0':'60 kg'},prefs:{},pos:[0,0,0],sound:true})); });
  await p.reload();
  assert.equal(await p.locator('.set.checked').count(),1);
  await p.fill('[data-load="0"][data-part-of="kg"]','60');
  await p.reload();
  assert.equal(await p.inputValue('[data-load="0"][data-part-of="kg"]'),'60');
  await p.evaluate(() => { mem.prefs.start=''; for (let k=0;k<4;k++) mem.sets['0-0-0-'+k]='102.5|2'; persist(); });
  console.log('Passed set results, suggestions, swaps, CSV import, charts, saved timers and today.');
  console.log('Passed movement drawings, tips, screen lock, sound recovery, focus and damaged storage.');
  console.log('Passed timers, system appearance, warm-ups, navigation, muscle maps, multi-tab storage and CSV.');

  // The real plan: a changed week 1, then two usual weeks.
  body = pageHtml;
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  assert.equal((await read('#daytitle')).toLowerCase(),'rest day');
  assert.equal(await read('#plan .counter'),'Optional');
  assert.equal(await p.locator('#days .done').count(),0);
  assert.equal(await p.evaluate(() => dayAt(0,0).ex.length===5 && dayAt(0,0).ex.every(e => e.optional && !gauge[e.name]) && dayAt(0,4).ex.every(e => e.optional)),true);
  await tap('[data-day="1"]');
  assert.equal((await read('#daytitle')).toLowerCase(),'full body power');
  assert.match(await read('#plan .counter'),/0 \/ 6 done/);
  assert.match(await read('.item[data-ex="6"]'),/Optional/);
  assert.equal(await p.locator('#warmup li').count(),3);
  await p.fill('[data-load="0"][data-part-of="kg"]','60');
  await p.fill('[data-load="0"][data-part-of="reps"]','2');
  assert.deepEqual(await p.evaluate(() => [0,1,2,3,4,5,6].map(day => dayAt(0,day).ex.map(e => e.name).join(', '))),[
    'Hip flexor stretch, Ankle rock, Bodyweight squat, Upper-back rotation, Open book',
    'Hang power clean, Front squat, Strict pull-up, Incline dumbbell press, Romanian deadlift, Dumbbell lateral raise, Easy swim',
    'Chest-supported row, Seated dumbbell press, Straight-arm pulldown, Rope face pull, Suitcase carry, Cable Pallof press, Short easy run',
    'Long run, Neutral-grip pulldown, Machine chest press, Cable lateral raise',
    'Easy run, Ankle rock, Hip flexor stretch, Upper-back rotation',
    'Recovery run, Push-up, Side plank, Dead bug',
    'On Off Ks, Hip flexor stretch, Ankle rock, Bodyweight squat, Upper-back rotation, Open book']);
  assert.deepEqual(await p.evaluate(() => [0,1,2].map(wk => days.flatMap((_,n) => dayAt(wk,n).ex.filter(e => e.type==='run').map(e => names[n].slice(0,3)+' '+e.name+' '+e.reps)).join(', '))),[
    'Wed Short easy run Easy effort, Thu Long run 12 km, Fri Easy run 4 km, Sat Recovery run 6.5 km, Sun On Off Ks 8 km',
    'Tue Easy run 7 km, Wed Progressive run 8 km, Fri Long run 14 km, Sat Recovery run 7 km',
    'Tue Easy run 6 km, Wed Mile repeats 8 km, Fri Long run 16 km, Sat Recovery run 8 km']);
  assert.deepEqual(await p.evaluate(() => [1,2,5].map(day => dayAt(1,day).ex.map(e => e.name+(e.optional?'?':'')).join(', '))),[
    'Easy run, Suitcase carry, Cable Pallof press, Dead bug, Calf raise',
    'Progressive run, Chest-supported row, Seated dumbbell press, Split squat, Rope face pull, Kettlebell EMOM?',
    'Neutral-grip pulldown, Machine chest press, Seated cable row, Cable lateral raise, Reverse pec deck, Calf raise, Recovery run']);
  assert.equal(await p.evaluate(() => { navigate(2,2,0); return $('warmup').innerText.includes('Chest-supported row'); }),true);
  // A different rep target converts the weight instead of repeating it.
  assert.deepEqual(await p.evaluate(() => {
    const old = JSON.stringify(mem);
    mem.prefs['swap-1-0-1']='Leg press'; mem.prefs['swap-1-2-3']='Leg press';
    for (let z=0;z<3;z++) mem.sets['1-0-1~Leg press-'+z]='140|5';
    navigate(1,2,3);
    const x = [current().name,advice(current()).kg,document.querySelector('[data-load]').placeholder];
    mem = JSON.parse(old); return x;
  }),['Leg press',120,'–']);
  assert.deepEqual(await p.evaluate(() => dayAt(1,3).ex.filter(e => e.optional).map(e => e.name)),['Glute bridge','Bird dog','Band pull-apart']);
  await p.evaluate(() => navigate(1,3,0));
  assert.match(await read('#plan .counter'),/0 \/ 4 done/);
  await choose(1);
  await p.evaluate(() => navigate(1,0,0));
  assert.match(await read('.past'),/Tuesday, week 1 60 kg × 2/);
  // A file saved before week 1 changed still finds its exercise.
  assert.equal(await p.evaluate(() => planImport('Week,Day,Exercise,Result,Position\n1,Monday,Front squat,x,2').entries[0].k),'0-1-1');
  assert.deepEqual(await openOn(0),[0,0,0]);
  assert.deepEqual(await openOn(1),[0,1,0]);
  assert.deepEqual(await openOn(7),[1,0,0]);
  assert.deepEqual(await openOn(20),[2,6,0]);
  assert.equal(await p.evaluate(() => [0,1,2].every(wk => days.every((_,n) => !!dayAt(wk,n).warm===!!dayAt(wk,n).steps))),true);
  console.log('Passed the changed week 1.');
  // The published page opens without a signal, and picks up a new version when there is one.
  const http = require('http');
  let version = 1;
  const server = http.createServer((q,res) => {
    const js = q.url.startsWith('/sw.js');
    res.writeHead(200,{'content-type':js?'text/javascript':'text/html'});
    res.end(js ? fs.readFileSync(path.join(__dirname,'../public/sw.js')) : pageHtml.replace('</title>',' v'+version+'</title>'));
  });
  await new Promise(up => server.listen(0,'127.0.0.1',up));
  const apart = await browser.newContext(), solo = await apart.newPage();
  await solo.goto('http://127.0.0.1:'+server.address().port+'/');
  await solo.evaluate(() => navigator.serviceWorker.ready);
  await solo.waitForFunction(() => navigator.serviceWorker.controller);
  version = 2;
  await solo.reload();
  assert.match(await solo.title(),/v2$/);
  await new Promise(down => { server.close(down); server.closeAllConnections(); });
  await solo.reload();
  assert.match(await solo.title(),/v2$/);
  assert.equal(await solo.locator('#days button').count(),7);
  await apart.close();
  console.log('Passed opening without a signal.');

  for (const [width,height,bottom,top] of [
    [393,664,0,0],[393,700,0,0],[393,754,0,0],[393,852,34,59],
    [402,874,34,62],[430,932,34,59],[440,956,34,62]
  ]) {
    await p.setViewportSize({width,height});
    const issues = await p.evaluate(([bottom,top]) => {
      const issues = [];
      document.documentElement.style.setProperty('--pad-bottom',bottom+'px');
      document.documentElement.style.setProperty('--pad-top',top+'px');
      for (let wk=0;wk<3;wk++) for (let day=0;day<6;day++) {
        dayAt(wk,day).ex.forEach((_,k) => options(wk,day,k).forEach((name,choice) => {
          mem.prefs['swap-'+slot(wk,day,k)] = choice ? name : '';
          const ex = exAt(wk,day,k);
          if(wk===w && day===d && k===i) render(); else navigate(wk,day,k);
          const area = el => el.getBoundingClientRect();
          const problem = text => issues.push([wk,day,ex.name,text]);
          if(config().at(-1).end!==1800 && ex.type==='swim') problem('swim duration');
          if(config().at(-1).end!==(wk?480:360) && ex.type==='emom') problem('circuit duration');
          if(!document.querySelector('#figures .primary')) problem('muscle map');
          if(document.querySelectorAll('.item').length!==dayAt(wk,day).ex.length) problem('missing rows');
          if(area(document.querySelector(".timerbtns")).right>area($("dock")).right) problem("timer buttons clipped");
          if(!k && area($('plan')).bottom>area($('dock')).top) problem('plan covered');
          for(const el of [document.documentElement,...document.querySelectorAll('.timerbtns,#warmup,#warmup li,#work,.metric,.item,#session,.setline,.titlebar,.past')]){
            if(el.scrollWidth>el.clientWidth+2) problem((el.className||el.id||'page')+' overflow');
          }
          for(const el of document.querySelectorAll('#days button,.item,#warm,#thumb button,.timerbtns button,#prepSet,#nextUp,#swap,#useLoad,.setline button,.setline input')){
            if(area(el).width && (area(el).width<44 || area(el).height<44)) problem('small target '+el.outerHTML.slice(0,60));
          }
          mem.prefs['swap-'+slot(wk,day,k)] = '';
        }));
      }
      return issues;
    },[bottom,top]);
    assert.deepEqual(issues.slice(0,3),[],width+' × '+height+' '+JSON.stringify(issues.slice(0,3)));
    console.log('Passed all three weeks at',width,height);
  }
  assert.deepEqual(errors,[]);
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try { await verify(browser); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1 });
