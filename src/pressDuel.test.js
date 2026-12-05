import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRun,advanceClock,nextBeatSeconds,dispatchReporter,placeStory,editionResult,editionForecast,validRun,getHeadline,choosePolicy,readSave} from './engine.js';
import {CHAPTERS} from './data.js';
import {printedCard} from './editorial.js';
import {ENCOUNTER_AT,encounterPending,chooseEncounter,changeAngle,issueBulletin,advertGain} from './pressDuel.js';
import {articlePresentation} from './eraMechanics.js';

test('fast-forward returns actual independent evidence and stops at a decision',()=>{
  let run=freshRun(0,42),id=run.cards[0];run=dispatchReporter(run,id,0);
  const first=nextBeatSeconds(run);assert.ok(first>0&&first<=12);
  run=advanceClock(run,first);assert.equal(run.evidence[id],1);assert.deepEqual(run.paths[id],[0]);assert.equal(run.assignments.length,0);
  run=advanceClock(run,100);assert.equal(run.elapsed,ENCOUNTER_AT);assert.equal(encounterPending(run),true);
  assert.equal(advanceClock(run,20),run);run=chooseEncounter(run,'pass');assert.equal(advanceClock(run,20).elapsed,ENCOUNTER_AT+20);
  const paused={...run,paused:true};assert.equal(advanceClock(paused,20),paused);assert.equal(dispatchReporter(paused,id,1),paused);
});

test('a source that has not arrived cannot be sent out or placed',()=>{
  const run=freshRun(0,42),late=run.cards[4];assert.equal(dispatchReporter(run,late,0),run);assert.equal(placeStory(run,late,0),run);
});

test('a correction needs two different paths and prints the refutation, not the lie',()=>{
  let run={...freshRun(0,42),elapsed:70,seconds:140,encounterChoice:'pass'};
  const chapter=CHAPTERS[0],card=chapter.cards.find(c=>run.cards.includes(c.id)&&!c.truth);
  assert.equal(changeAngle(run,card.id,'debunk'),run);
  run={...run,evidence:{[card.id]:2},paths:{[card.id]:[0,1]}};run=changeAngle(run,card.id,'debunk');
  const correction=printedCard(run,card);assert.equal(card.truth,false);assert.equal(correction.truth,true);assert.equal(correction.originalTruth,false);
  assert.match(getHeadline(card,'measured',run),/说法不成立/);assert.match(articlePresentation(run,chapter,card).body,/刊登的是核查结论/);
  assert.equal(validRun(run),true);
});

test('replacing a later headline cannot undo the false bulletin already sent out',()=>{
  let run={...freshRun(0,42),elapsed:70,seconds:140,encounterChoice:'pass'};
  const chapter=CHAPTERS[0],lie=chapter.cards.find(c=>run.cards.includes(c.id)&&!c.truth),trueIds=run.cards.filter(id=>chapter.cards.find(c=>c.id===id).truth).slice(0,2);
  run=placeStory(run,lie.id,0);const before=run.credits;run=issueBulletin(run);assert.equal(run.credits,before-1);assert.equal(issueBulletin(run),run);
  run={...run,slots:[...trueIds,null],decision:'verify',evidence:Object.fromEntries(trueIds.map(id=>[id,2]))};
  const honest=editionResult({...run,bulletin:null}),after=editionResult(run);
  assert.ok(after.trust<honest.trust);assert.ok(after.notes.some(n=>n.includes('抢印快报失实')));
  const range=editionForecast(run);assert.ok(range.trust[0]<range.trust[1],'forecast must not leak an unchecked bulletin outside the final slots');
});

test('advert money is atomic, finite and really reserves the third newspaper slot',()=>{
  let run={...freshRun(0,42),elapsed:ENCOUNTER_AT,seconds:165};run.duel={...run.duel,encounter:'advert'};run.slots=[...run.cards.slice(0,3)];
  run=chooseEncounter(run,'take');assert.equal(run.credits,7);assert.equal(run.slots[2],null);assert.equal(run.advert,true);
  assert.equal(chooseEncounter(run,'take'),run);assert.equal(placeStory(run,run.cards[0],2),run);assert.equal(validRun(run),true);
});

test('a paid express delivery affects exactly one subsequent assignment',()=>{
  let run={...freshRun(0,42),elapsed:ENCOUNTER_AT,seconds:165};run.duel={...run.duel,encounter:'courier'};
  run=chooseEncounter(run,'take');run=dispatchReporter(run,run.cards[0],0);assert.equal(run.assignments[0].until-run.elapsed,3);assert.equal(run.express,0);
  run=dispatchReporter(run,run.cards[1],1);assert.ok(run.assignments[1].until-run.elapsed>=8);
});

test('advert revenue counts expansion escrow so refund and reload preserve the draft',()=>{
  for(const previous of [{},{sales:85}])for(const spent of [0,1,2]){
    let run=choosePolicy(freshRun(2,42,previous),'expand');
    run={...run,credits:run.credits-spent,elapsed:45,seconds:165,duel:{...run.duel,encounter:'advert'}};
    const before=run,gain=advertGain(run);run=chooseEncounter(run,'take');
    assert.equal(run.credits+2,before.credits+2+gain);assert.ok(run.credits+2<=7);
    if(!gain){assert.equal(run,before);assert.equal(run.advert,undefined);}
    run=choosePolicy(run,'report');assert.ok(run.credits<=7);assert.equal(validRun(run),true);
    const storage={getItem:()=>JSON.stringify({version:1,completed:{},records:{},unlocked:2,run})};
    assert.deepEqual(readSave(storage).run,run);
    assert.equal(choosePolicy(choosePolicy(run,'expand'),'report').credits,run.credits);
  }
});

test('malformed competition saves are refused; existing v2 drafts remain valid',()=>{
  const run=freshRun(0,42);assert.equal(validRun({...run,duel:{}}),false);assert.equal(validRun({...run,angles:[]}),false);
  assert.equal(validRun({...run,bulletin:{id:'foreign',at:0,checked:2,angle:'report'}}),false);
  const {duel,angles,...legacy}=run;assert.equal(validRun(legacy),true);
});

test('a restored bulletin cannot invent evidence or call a true historical anchor a debunk',()=>{
  const run=freshRun(0,42),id=run.cards.find(id=>CHAPTERS[0].cards.find(c=>c.id===id).truth);
  const bulletin={id,at:0,checked:2,angle:'report'};assert.equal(validRun({...run,bulletin}),false);
  assert.equal(validRun({...run,evidence:{[id]:2},bulletin:{...bulletin,angle:'debunk'}}),false);
  assert.equal(validRun({...run,advert:true}),false);assert.equal(validRun({...run,distribution:'yes'}),false);
});

test('fast, well-evidenced corrections can beat a rival without printing a true original claim',()=>{
  let run={...freshRun(0,42),elapsed:70,seconds:140,encounterChoice:'pass',decision:'verify'};
  const ids=run.cards.filter(id=>!CHAPTERS[0].cards.find(c=>c.id===id).truth);
  run={...run,slots:[...ids,null],evidence:Object.fromEntries(ids.map(id=>[id,2])),paths:Object.fromEntries(ids.map(id=>[id,[0,1]]))};
  for(const id of ids)run=changeAngle(run,id,'debunk');run.duel={...run.duel,card:ids[0]};
  const result=editionResult(run);assert.equal(result.passed,true);assert.equal(result.duel.won,true);assert.ok(result.duel.stands>=3);
  assert.ok(result.notes.some(n=>n.includes('反击成功')));
});
