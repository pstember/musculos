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
