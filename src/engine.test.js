import test from 'node:test';
import assert from 'node:assert/strict';
import { freshRun, editionResult, readSave, saveProgress, validRun } from './engine.js';
import { CHAPTERS } from './data.js';

test('unverified hoax can sell but fails credibility gate',()=>{
  const run=freshRun(0,42); run.slots=['b-court','b-gold',null]; run.tone='sensational';
  const result=editionResult(run);
  assert.ok(result.sales>80); assert.ok(result.trust<60); assert.equal(result.passed,false);
});
test('verified issue passes, but 1690 suppression remains historical',()=>{
  const run=freshRun(0,42);run.slots=['b-fire','b-print',null];run.evidence={'b-fire':1,'b-print':1};
  const result=editionResult(run);
  assert.equal(result.passed,true);assert.ok(result.notes.some(n=>n.includes('9月29日')));
});
test('dating stale news affects trust but does not turn a false story true',()=>{
  const run=freshRun(1);run.slots=['n-queen','n-harbor',null];run.evidence={'n-queen':1,'n-harbor':1};
  const withoutDate=editionResult(run);run.dateline=true;
  assert.equal(editionResult(run).trust-withoutDate.trust,18);
});
test('Zenger needs verified political reporting and a historically aware defense',()=>{
  const run=freshRun(2);run.slots=['z-dismiss','z-jail',null];run.evidence={'z-dismiss':1,'z-jail':1};
  run.decision='law';assert.equal(editionResult(run).passed,false);
  run.decision='jury';assert.equal(editionResult(run).passed,true);
  run.slots=['z-truth','z-jail',null];assert.equal(editionResult(run).passed,false);
});
test('invalid or unavailable storage degrades without crashing',()=>{
  assert.equal(readSave({getItem:()=>'{bad'}).run,null);
  assert.equal(readSave({getItem:()=>{throw Error('blocked')}}).unlocked,0);
  assert.equal(saveProgress({}, {setItem:()=>{throw Error('quota')}}),false);
});
test('denied localStorage getter does not crash startup or saving',()=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('SecurityError');}});
  try { assert.equal(readSave().run,null); assert.equal(saveProgress({}),false); }
  finally { if(descriptor) Object.defineProperty(globalThis,'localStorage',descriptor); else delete globalThis.localStorage; }
});
test('validates restored edition slots and chapter bounds',()=>{
  const run=freshRun(0);assert.equal(validRun(run),true);
  assert.equal(validRun({...run,chapter:99}),false);
  assert.equal(validRun({...run,slots:['b-fire','b-fire',null]}),false);
  assert.equal(validRun({...run,slots:['unknown',null,null]}),false);
});
test('expired Zenger draft survives reload until the defense is chosen',()=>{
  const run={...freshRun(2),seconds:0,slots:['z-dismiss','z-jail',null],evidence:{'z-dismiss':1,'z-jail':1}};
  const storage={getItem:()=>JSON.stringify({version:1,unlocked:2,completed:{},run})};
  assert.deepEqual(readSave(storage).run,run);
  assert.equal(validRun({...run,decision:'jury'}),false);
  assert.equal(validRun({...freshRun(0),seconds:0}),false);
});
test('stale tabs cannot erase completed chapters or lower stars',()=>{
  let value=null; const storage={getItem:()=>value,setItem:(_,next)=>{value=next;}};
  const stale=readSave(storage);
  saveProgress({...stale,completed:{boston1690:3,boston1704:2},unlocked:2},storage);
  saveProgress({...stale,completed:{boston1690:2},run:freshRun(0)},storage);
  assert.deepEqual(readSave(storage).completed,{boston1690:3,boston1704:2});
  assert.equal(readSave(storage).unlocked,2);
  saveProgress(stale,storage,{reset:true});
  assert.deepEqual(readSave(storage).completed,{});
});
test('all playable chapters have two-source evidence and traceable anchors',()=>{
  CHAPTERS.forEach(c=>{assert.ok(c.sources.length);assert.ok(c.fact.length>30);assert.equal(new Set(c.cards.map(x=>x.id)).size,c.cards.length);c.cards.forEach(x=>assert.equal(x.evidence.length,2));});
});
