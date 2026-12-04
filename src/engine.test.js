import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRun,editionResult,readSave,saveProgress,validRun,dispatchReporter,choosePolicy,completedProgress,editionForecast} from './engine.js';
import {CHAPTERS} from './data.js';

const verified=(chapter,ids,decision)=>({...freshRun(chapter,42),slots:[...ids,null].slice(0,3),evidence:Object.fromEntries(ids.map(id=>[id,1])),decision});

test('1695 distinguishes the lapse of licensing from absolute immunity',()=>{
  const run=verified(0,['u-lapse','u-printer'],'verify');
  const result=editionResult(run);assert.equal(result.passed,true);
  assert.ok(result.notes.some(n=>n.includes('出版后')));
  run.decision='unlimited';assert.ok(editionResult(run).trust<result.trust);
  run.decision=null;assert.equal(editionResult(run).passed,false);
});
test('unverified sensational stories can sell but fail credibility',()=>{
  const run=freshRun(0,42);run.slots=['u-liberty','u-gold',null];run.tone='sensational';run.decision='verify';
  const result=editionResult(run);assert.ok(result.sales>80);assert.ok(result.trust<60);assert.equal(result.passed,false);
});
test('1785 refuses anachronistic newspaper names and rewards ad separation',()=>{
  const run=verified(1,['r-launch','r-type'],'separate');
  assert.equal(editionResult(run).passed,true);
  const trust=editionResult(run).trust;run.decision='sponsor';assert.ok(editionResult(run).trust<trust);
  run.slots=['r-times','r-type',null];assert.equal(editionResult(run).passed,false);
});
test('1855 expansion changes sales but cannot make a false story true',()=>{
  const run=verified(2,['t-stamp','t-paper'],'reserve');const reserve=editionResult(run);
  run.decision='expand';assert.equal(editionResult(run).sales-reserve.sales,18);
  run.slots=['t-free','t-stamp',null];assert.equal(editionResult(run).passed,false);
});

test('empty lead slots never promote a brief or earn large-type bonuses',()=>{
  const run=verified(0,['u-lapse','u-printer'],'verify');
  const withLead=editionResult(run),noLead={...run,slots:[null,'u-lapse','u-printer']};
  const standard=editionResult(noLead),large=editionResult({...noLead,size:'large'});
  assert.ok(withLead.sales>standard.sales);
  assert.equal(large.sales,standard.sales);assert.equal(large.trust,standard.trust);assert.equal(large.pressure,standard.pressure);
});
test('passing requires two checked stories, not just lucky true selections',()=>{
  const run=freshRun(0);run.slots=['u-lapse','u-printer',null];run.decision='verify';
  assert.equal(editionResult(run).passed,false);
});
test('invalid storage and denied property access never crash the game',()=>{
  assert.equal(readSave({getItem:()=>'{bad'}).run,null);
  assert.equal(saveProgress({}, {setItem:()=>{throw Error('quota');}}),false);
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('SecurityError');}});
  try {assert.equal(readSave().run,null);assert.equal(saveProgress({}),false);}
  finally {if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage;}
});
test('stale tabs do not erase newer chapter unlocks and explicit reset works',()=>{
  let value=null;const storage={getItem:()=>value,setItem:(_,next)=>{value=next;}};const stale=readSave(storage);
  saveProgress({...stale,completed:{london1695:3,register1785:2},unlocked:2},storage);
  saveProgress({...stale,completed:{london1695:2},run:freshRun(0)},storage);
  assert.deepEqual(readSave(storage).completed,{london1695:3,register1785:2});assert.equal(readSave(storage).unlocked,2);
  saveProgress(stale,storage,{reset:true});assert.deepEqual(readSave(storage).completed,{});
});
test('restoration rejects duplicate slots, foreign story IDs and finished drafts',()=>{
  const run=freshRun(0);assert.equal(validRun(run),true);
  assert.equal(validRun({...run,slots:['u-lapse','u-lapse',null]}),false);
  assert.equal(validRun({...run,slots:['b-fire',null,null]}),false);
  assert.equal(validRun({...run,seconds:0}),false);
  assert.equal(validRun({...run,chapter:99}),false);
});
test('every released British chapter has anchored facts and two evidence paths',()=>{
  assert.deepEqual(CHAPTERS.slice(0,3).map(c=>c.year),['1695','1785','1855']);
  CHAPTERS.forEach(ch=>{assert.ok(ch.sources.length);assert.ok(ch.fact.length>30);assert.ok(ch.nuance.length>30);assert.equal(new Set(ch.cards.map(c=>c.id)).size,ch.cards.length);ch.cards.forEach(c=>assert.equal(c.evidence.length,2));});
});

test('rapid same-frame dispatch cannot overdraw budget or double-book a reporter',()=>{
  let run=freshRun(0,42);const id=run.cards[0];
  for(let n=0;n<100;n++)run=dispatchReporter(run,id,0);
  assert.equal(run.credits,5);assert.equal(run.assignments.length,1);
  run={...run,assignments:[],evidence:{[id]:1},paths:{[id]:[0]}};
  assert.equal(dispatchReporter(run,id,0),run);
  assert.equal(dispatchReporter(run,id,1).credits,4);
});

test('malformed evidence paths never restore into a crashing draft',()=>{
  const run=freshRun(0,42);assert.equal(validRun({...run,paths:{[run.cards[0]]:1}}),false);
  assert.equal(validRun({...run,paths:{[run.cards[0]]:[0,0]}}),false);
  assert.equal(validRun({...run,paths:{[run.cards[0]]:[0,1]}}),true);
});
test('expansion reserves money once and refunds it when policy changes',()=>{
  let run=freshRun(2,42);run=choosePolicy(run,'expand');assert.equal(run.credits,4);
  run=choosePolicy(run,'expand');assert.equal(run.credits,4);
  run=choosePolicy(run,'reserve');assert.equal(run.credits,6);
  run={...run,credits:1};assert.equal(choosePolicy(run,'expand'),run);
});
test('completion persists immediately without an ethics answer and clears the draft',()=>{
  const run=verified(0,['u-lapse','u-printer'],'verify'),result=editionResult(run);
  const next=completedProgress(readSave({getItem:()=>null}),run,result);
  assert.equal(next.unlocked,1);assert.equal(next.run,null);assert.equal(next.completed.london1695,result.stars);
  assert.equal(next.records.london1695.trust,result.trust);
});

test('stale same-star autosaves cannot replace newer replay records',()=>{
  let value=null;const storage={getItem:()=>value,setItem:(key,text)=>value=text};
  const old={...readSave(storage),completed:{london1695:2},records:{london1695:{sales:55,trust:70,pressure:30,stars:2,recordedAt:1}}};
  saveProgress(old,storage);
  const newer={...old,records:{london1695:{sales:70,trust:82,pressure:20,stars:2,recordedAt:2}}};
  saveProgress(newer,storage);saveProgress(old,storage);
  assert.equal(readSave(storage).records.london1695.sales,70);
});
test('two paths improve trust and narrow forecasts; pressure has real consequences',()=>{
  const run=verified(0,['u-lapse','u-printer'],'verify');const once=editionResult(run);
  const forecast=editionForecast(run);assert.ok(forecast.trust[0]<forecast.trust[1]);
  const twice={...run,evidence:{'u-lapse':2,'u-printer':2}};
  assert.ok(editionResult(twice).trust>once.trust);assert.ok(editionResult(twice).pressure<once.pressure);
  assert.equal(editionForecast(twice).trust[0],editionForecast(twice).trust[1]);
  const reckless={...twice,inheritedPressure:70};assert.equal(editionResult(reckless).passed,false);
});
test('replays draw varied five-card editions; a strong prior issue carries resources',()=>{
  const editions=new Set();
  for(let seed=0;seed<40;seed++){
    const run=freshRun(0,seed);editions.add([...run.cards].sort().join(','));
    assert.equal(run.cards.filter(id=>CHAPTERS[0].cards.find(c=>c.id===id).truth).length,3);
  }
  assert.ok(editions.size>10);
  const next=freshRun(1,42,{sales:85,trust:90,pressure:40});assert.equal(next.credits,7);assert.equal(next.inheritedPressure,6);assert.equal(next.inheritedTrust,3);
});
