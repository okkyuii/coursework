/**
 * Deterministic tests for the calendar code shipped inside index.html.
 * No browser, Firebase, network, packages or real student data are required.
 * The harness executes the application's actual date, filtering, rendering and
 * calendar click logic in a VM; it is not a browser/layout or accessibility audit.
 *
 * Usage: node test-calendar.mjs [path-to-index.html]
 */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createContext, runInContext} from 'node:vm';
import {test} from 'node:test';

const path = process.argv[2] ? resolve(process.argv[2]) : new URL('./index.html', import.meta.url);
const html = await readFile(path, 'utf8');
const script = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([,attrs]) => !/\bsrc\s*=/i.test(attrs))
  .map(([, ,body]) => body)
  .find(body => body.includes('function renderCalendarView('));
assert.ok(script, 'The shipped inline planner script must contain renderCalendarView');

function section(start, end) {
  const a = script.indexOf(start);
  const b = script.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, 'Cannot find planner source section: ' + start + ' → ' + end);
  return script.slice(a, b);
}

// These bounded source sections contain the actual application functions.
// If they change names/location, the test intentionally fails instead of
// silently testing a stale private copy.
const planner = [
  section('function validDate(', 'function validateWorkspace('),
  section('function escapeHtml(', 'function renderSemester('),
  section('function getDaysDiff(', 'function showToast('),
  section('function getFilteredItems(', 'function renderAll('),
  section('function renderItemRow(', 'const TAB_LABELS='),
  section('function renderView(', 'function renderChronologicalView('),
].join('\n');

// Exercise the calendar-specific prefix of the real delegated event handler.
const clickLogic = section('const cal=e.target.closest("[data-calendar-action]");',
                           'const library=e.target.closest("[data-library-select]");');

const fixture = (id, date, opts={}) => ({
  id, date, course:'TEST101', category:'Assignment', title:'Synthetic '+id,
  week:'Auto', displayDate:date, weightage:'', notes:'', completed:false, ...opts
});
const items = [
  fixture('first','2027-01-08'),
  fixture('done','2027-01-08',{completed:true}),
  fixture('third','2027-01-08',{category:'Test'}),
  fixture('fourth','2027-01-08',{course:'TEST202'}),
  fixture('late','2027-01-25'),
  fixture('window','2027-01-18',{displayDate:'18/01 – 07/02/2027',category:'Final Exam'}),
  fixture('week','2027-01-12',{displayDate:'Week 2'}),
  fixture('pending','2027-01-06',{displayDate:'TBC'}),
  fixture('prior','2026-12-30'),
  fixture('spring','2027-03-04',{course:'TEST202'}),
  fixture('escaped','2027-01-08',{title:'<script>unsafe&"text"</script>',notes:'<img src=x onerror=alert(1)>'})
];
const courses = [
  {code:'TEST101',name:'Synthetic first course',accent:'blue',lecturer:'',status:'active'},
  {code:'TEST202',name:'Synthetic second course',accent:'rose',lecturer:'',status:'active'},
];

function harness() {
  // Freeze "today" in local civil time to be deterministic across time zones.
  class FixedDate extends Date {
    constructor(...args) { if (args.length) super(...args); else super(2027,0,8,12,0,0); }
    static now() { return new Date(2027,0,8,12,0,0).getTime(); }
  }
  const elements = new Map();
  const focused = [];
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      innerHTML:'',textContent:'',hidden:false,value:'',attributes:{},
      classList:{toggle(){}},
      setAttribute(key,value){this.attributes[key]=value;},
      insertAdjacentHTML(where,text){assert.equal(where,'afterbegin');this.innerHTML=text+this.innerHTML;},
      focus(){focused.push(id);}
    });
    return elements.get(id);
  }
  const state = {data:{courses:structuredClone(courses),items:structuredClone(items)},
    view:'weekly',calendarMode:'month',calendarMonth:'2027-01-01',calendarDay:null,
    courseFilter:'ALL',categoryFilter:'ALL',search:'',locked:false};
  const editCalls = [];
  const context = createContext({
    Date:FixedDate,state,document:{getElementById:element,querySelector:selector=>element(selector)},
    ACCENT_HEX:{blue:'#0aafff',rose:'#ff6680',slate:'#8e8e93'},
    TAB_LABELS:{weekly:'Calendar'},updateDockUI(){},
    openAddOrEditItem(id){editCalls.push(id);element('itemDate').value='2027-01-08';}
  });
  runInContext(planner+'\nfunction handleCalendarClick(e){ if(state.locked)return; '+clickLogic+'\n}', context);
  return {
    state, element, focused, editCalls, context,
    render:() => {runInContext('renderView()',context);return element('viewStage').innerHTML;},
    classify:item => {context.__item=item;return runInContext('calendarClassification(__item)',context);},
    window:(label,date) => {context.__label=label;context.__date=date;return runInContext('calendarDateWindow(__label,__date)',context);},
    click:(selector,value) => {
      context.__event={target:{closest:query=>query===selector?{
        dataset:selector==='[data-calendar-action]'?{calendarAction:value}:{calendarDay:value}
      }:null}};
      runInContext('handleCalendarClick(__event)',context);
      return element('viewStage').innerHTML;
    }
  };
}
const dates = markup => [...markup.matchAll(/data-calendar-day="(\d{4}-\d{2}-\d{2})"/g)].map(m=>m[1]);
const rows = markup => [...markup.matchAll(/class="item-row[^"]*" data-id="([^"]+)"/g)].map(m=>m[1]);
const button = (markup,date) => (markup.match(new RegExp('<button[^>]+data-calendar-day="'+date+'"[^>]*>[\\s\\S]*?<\\/button>'))||[])[0]||'';

test('Month contains every local day exactly once, even in a blank workspace',()=>{
  const h=harness();
  h.state.data={courses:[],items:[]};
  const m=h.render(), all=dates(m);
  assert.equal(all.length,31);
  assert.equal(new Set(all).size,31);
  assert.equal(all[0],'2027-01-01');
  assert.equal(all.at(-1),'2027-01-31');
  assert.equal(h.element('viewCount').textContent,'0 assessments this month');
  assert.match(m,/No assessments dated this month/);
  assert.match(m,/Previous month/);
  assert.match(m,/Next month/);
  assert.match(button(m,'2027-01-08'),/aria-current="date"/);
  // Friday is four days after Monday in the first row of January 2027.
  assert.equal((m.slice(m.indexOf('calendar-grid'),m.indexOf('data-calendar-day="2027-01-01"')).match(/calendar-blank/g)||[]).length,4);
});

test('Agenda includes all exact and planning dates, completed rows and overflow items',()=>{
  const h=harness(),m=h.render(),ids=rows(m);
  assert.equal(new Set(ids).size,ids.length,'No duplicated agenda rows');
  assert.deepEqual(ids.sort(),['done','escaped','first','fourth','late','pending','third','week','window'].sort());
  assert.equal(h.element('viewCount').textContent,'8 assessments this month');
  assert.match(m,/class="item-row completed" data-id="done"/);
  assert.match(button(m,'2027-01-08'),/5 assessments, 1 completed/);
  assert.match(button(m,'2027-01-08'),/calendar-more/);
  assert.match(m,/Planning date · confirm exact date/);
  assert.ok(m.indexOf('data-agenda-date="2027-01-08"') < m.indexOf('data-agenda-date="2027-01-25"'));
  const undated=m.slice(m.indexOf('aria-label="Date to confirm"'));
  assert.match(undated,/data-id="pending"/);
  assert.ok(!button(m,'2027-01-06').includes('pending'));
  assert.match(m,/&lt;script&gt;unsafe&amp;&quot;text&quot;&lt;\/script&gt;/);
  assert.ok(!m.includes('<script>unsafe'));
  assert.ok(!m.includes('<img src=x onerror=alert(1)>'));
});

test('Date classification and cross-year windows stay provisional',()=>{
  const h=harness();
  assert.equal(h.classify(fixture('a','2027-01-08')),'dated');
  assert.equal(h.classify(fixture('a','2027-01-08',{displayDate:'Week 2'})),'window');
  assert.equal(h.classify(fixture('a','2027-01-08',{displayDate:'18/01 – 07/02/2027'})),'window');
  assert.equal(h.classify(fixture('a','2027-01-08',{displayDate:'Date to be confirmed'})),'unconfirmed');
  assert.equal(h.classify(fixture('a','invalid')),'unconfirmed');
  const range=h.window('29/12 – 03/01/2027','2027-01-01');
  assert.equal(range.start,'2026-12-29'); assert.equal(range.end,'2027-01-03');
  assert.equal(h.window('31/02 – 03/03/2027','2027-03-01'),null);
  assert.equal(h.window('Not a date range','2027-03-01'),null);
});

test('Real next/previous/today click handlers handle month and year boundaries',()=>{
  const h=harness(); h.render();
  h.state.calendarDay='2027-01-08';
  let m=h.click('[data-calendar-action]','next');
  assert.equal(h.state.calendarMonth,'2027-02-01');
  assert.equal(h.state.calendarDay,null);
  assert.equal(dates(m).length,28);
  assert.match(m,/Other date windows in this month/);
  assert.deepEqual(rows(m).sort(),['pending','window']);
  assert.equal(h.element('viewCount').textContent,'1 assessment this month');
  assert.equal(h.focused.at(-1),'[data-calendar-action="next"]');
  h.click('[data-calendar-action]','prev');
  m=h.click('[data-calendar-action]','prev');
  assert.equal(h.state.calendarMonth,'2026-12-01');
  assert.deepEqual(rows(m).sort(),['pending','prior']);
  m=h.click('[data-calendar-action]','today');
  assert.equal(h.state.calendarMonth,null);
  assert.equal(h.state.calendarDay,'2027-01-08');
  assert.equal(h.element('viewCount').textContent,'8 assessments this month');
  assert.match(button(m,'2027-01-08'),/aria-pressed="true"/);
  h.state.calendarMonth='2028-02-01';m=h.render();
  assert.equal(dates(m).length,29);assert.equal(dates(m).at(-1),'2028-02-29');
});

test('Selecting a day retains all month entries; add uses selected date; clearing preserves workspace',()=>{
  const h=harness(); h.render();
  const before=JSON.stringify(h.state.data);
  let m=h.click('[data-calendar-day]','2027-01-08');
  assert.equal(h.state.calendarDay,'2027-01-08');
  assert.match(m,/5 assessments · highlighted below/);
  assert.match(m,/calendar-agenda-day is-selected" data-agenda-date="2027-01-08"/);
  assert.match(m,/data-id="late"/);
  h.click('[data-calendar-action]','add');
  assert.equal(h.editCalls.length,1);
  assert.equal(h.element('itemDate').value,'2027-01-08');
  m=h.click('[data-calendar-action]','clear-day');
  assert.equal(h.state.calendarDay,null);
  assert.match(button(m,'2027-01-08'),/aria-pressed="false"/);
  assert.equal(JSON.stringify(h.state.data),before);
  h.click('[data-calendar-day]','2027-02-31');
  assert.equal(h.state.calendarDay,null);
});

test('Course and category filters affect both agenda and count; week switch still works',()=>{
  const h=harness();
  h.state.courseFilter='TEST202';
  let m=h.render();
  assert.deepEqual(rows(m),['fourth']);
  assert.equal(h.element('viewCount').textContent,'1 assessment this month');
  h.state.courseFilter='ALL';h.state.categoryFilter='Test';
  m=h.render();assert.deepEqual(rows(m),['third']);
  h.state.categoryFilter='ALL';h.state.search='Synthetic late';
  m=h.render();assert.deepEqual(rows(m),['late']);
  h.state.search='';
  m=h.click('[data-calendar-action]','week');
  assert.equal(h.state.calendarMode,'week');
  assert.match(m,/week-card/);assert.match(m,/data-calendar-action="week" aria-pressed="true"/);
  m=h.click('[data-calendar-action]','month');
  assert.equal(h.state.calendarMode,'month');
  assert.equal(dates(m).length,31);
});

test('Calendar navigation cannot change account-transition locked state',()=>{
  const h=harness();h.render();
  h.state.locked=true;
  h.click('[data-calendar-action]','next');
  h.click('[data-calendar-day]','2027-01-08');
  h.click('[data-calendar-action]','add');
  assert.equal(h.state.calendarMonth,'2027-01-01');
  assert.equal(h.state.calendarDay,null);
  assert.deepEqual(h.editCalls,[]);
});
