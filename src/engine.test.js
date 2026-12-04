import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRun,editionResult,readSave,saveProgress,validRun,dispatchReporter,choosePolicy,completedProgress,editionForecast} from './engine.js';
import {CHAPTERS} from './data.js';
import {editArticle,eraEffect,articlePresentation,validEdits,RADIO_FIRST} from './eraMechanics.js';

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

const proofFixture=mechanism=>{
  const cards=[0,1].map((slot)=>({id:`proof-${slot}`,title:`校样${slot}`,body:'主要事实。补充细节。',anchor:'原始材料有明确边界。',value:30,risk:8,truth:true,slot}));
  return{chapter:{mechanism,cards},run:{cards:cards.map(c=>c.id),slots:cards.map(c=>c.id),seconds:120,elapsed:40,evidence:Object.fromEntries(cards.map(c=>[c.id,2])),edits:{},credits:6},cards};
};
test('1896 proof compression changes reading space, visible copy and evidence-dependent trust',()=>{
  const {chapter,cards}=proofFixture('concise');let {run}=proofFixture('concise');
  for(const card of cards)run=editArticle(run,chapter,card.id,'full');
  assert.equal(eraEffect(chapter,run,cards).ready,false);
  for(const card of cards)run=editArticle(run,chapter,card.id,'brief');
  const edited=eraEffect(chapter,run,cards);
  assert.equal(edited.ready,true);assert.equal(edited.sales,10);assert.equal(edited.trust,10);
  assert.equal(articlePresentation(run,chapter,cards[0]).body,'主要事实。');
  assert.ok(eraEffect(chapter,{...run,evidence:{...run.evidence,[cards[0].id]:1}},cards).trust<edited.trust);
});
test('1914 redaction removes only the fictional sensitive detail and does not change truth',()=>{
  const {chapter,cards}=proofFixture('censorship');let {run}=proofFixture('censorship');
  cards[0]={...cards[0],sensitiveText:'虚构码头凌晨三时',body:'情境附件：虚构码头凌晨三时。公共事实另行核查。',truth:false};
  for(const card of cards)run=editArticle(run,chapter,card.id,'clear');
  const exposed=eraEffect(chapter,run,cards);
  run=editArticle(run,chapter,cards[0].id,'redact');
  const safer=eraEffect(chapter,run,cards);
  assert.equal(exposed.pressure-safer.pressure,42);assert.ok(safer.sales<exposed.sales);
  assert.ok(!articlePresentation(run,chapter,cards[0]).body.includes('虚构码头凌晨三时'));
  assert.equal(cards[0].truth,false);assert.equal(safer.ready,true);
});
test('1922 radio competes on a teaching clock and depth needs independent corroboration',()=>{
  const {chapter,cards}=proofFixture('radio');let {run}=proofFixture('radio');
  for(const card of cards)run=editArticle(run,chapter,card.id,'wire');
  assert.equal(eraEffect(chapter,run,cards).sales,0);
  run={...run,elapsed:RADIO_FIRST};const late=eraEffect(chapter,run,cards);
  assert.ok(late.sales<0);assert.equal(late.ready,false);
  run=editArticle(run,chapter,cards[0].id,'background');
  assert.equal(eraEffect(chapter,run,cards).ready,true);
  assert.ok(eraEffect(chapter,run,cards).sales>late.sales);
  run={...run,evidence:{...run.evidence,[cards[0].id]:1}};
  assert.equal(eraEffect(chapter,run,cards).ready,false);
  assert.ok(!articlePresentation(run,chapter,cards[0]).body.includes(cards[0].anchor));
});
test('proof marks cannot reference foreign cards or modes and paused desks cannot edit',()=>{
  const {chapter,run,cards}=proofFixture('concise');
  assert.equal(editArticle(run,chapter,'foreign','brief'),run);
  assert.equal(editArticle(run,chapter,cards[0].id,'redact'),run);
  const paused={...run,paused:true};assert.equal(editArticle(paused,chapter,cards[0].id,'brief'),paused);
  assert.equal(validEdits({...run,edits:{foreign:'brief'}},chapter),false);
  assert.equal(validEdits({...run,edits:{[cards[0].id]:'redact'}},chapter),false);
  assert.equal(validEdits({...run,edits:[]},chapter),false);
});
test('old completed editions unlock the first newly released chapter without replaying the former finale',()=>{
  const completed=Object.fromEntries(CHAPTERS.slice(0,3).map(c=>[c.id,2]));
  const save=readSave({getItem:()=>JSON.stringify({version:1,completed,unlocked:2,records:{},run:null})});
  assert.equal(save.unlocked,Math.min(3,CHAPTERS.length-1));
  assert.deepEqual(save.completed,completed);
});
