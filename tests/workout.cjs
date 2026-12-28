// Run with Node and Playwright after python3 build.py. No external requests.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pageHtml = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');

async function verify(browser) {
  const context = await browser.newContext({
    viewport: { width: 393, height: 664 },
    isMobile: true, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce'
  });
  const errors = [];
  context.on('page', tab => tab.on('pageerror', error => errors.push(error.message)));
  const url = 'https://workout.test/musculos/';
  await context.route('**/*', route => route.request().url()===url
    ? route.fulfill({ contentType: 'text/html', body: pageHtml })
    : route.abort());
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
  await tap('#goMon');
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

  // Every exercise needs a drawing and three tips. Hands, feet and head stay in frame, and limbs keep their length.
  const drawings = await p.evaluate(() => {
    const issues = [];
    for (const name of new Set(days.flatMap(day => day.ex.map(e => e.name)))) {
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
  console.log('Passed movement drawings, tips, screen lock, sound recovery, focus and damaged storage.');
  console.log('Passed timers, system appearance, warm-ups, navigation, muscle maps, multi-tab storage and CSV.');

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
        days[day].ex.forEach((ex,k) => {
          navigate(wk,day,k);
          const area = el => el.getBoundingClientRect();
          const problem = text => issues.push([wk,day,ex.name,text]);
          if(config().at(-1).end!==1800 && ex.type==='swim') problem('swim duration');
          if(config().at(-1).end!==(wk?480:360) && ex.type==='emom') problem('circuit duration');
          if(!document.querySelector('#figures .primary')) problem('muscle map');
          if(document.querySelectorAll('.item').length!==days[day].ex.length) problem('missing rows');
          if(area(document.querySelector(".timerbtns")).right>area($("dock")).right) problem("timer buttons clipped");
          if(!k && area($('plan')).bottom>area($('dock')).top) problem('plan covered');
          for(const el of [document.documentElement,...document.querySelectorAll('.timerbtns,#work,.metric,.item,#session')]){
            if(el.scrollWidth>el.clientWidth+2) problem((el.className||el.id||'page')+' overflow');
          }
          for(const el of document.querySelectorAll('#days button,.item,#warm,#thumb button,.timerbtns button,#prepSet')){
            if(area(el).width && (area(el).width<44 || area(el).height<44)) problem('small target '+el.outerHTML.slice(0,60));
          }
        });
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
