import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRun,readyForPrint} from './engine.js';
import {CHAPTERS} from './data.js';
import {editArticle,articlePresentation,eraEffect,RADIO_FIRST} from './eraMechanics.js';

test('brief copy visibly distinguishes a claimed source from a corroborated source',()=>{
  const chapter=CHAPTERS[3],card=chapter.cards[0],run={...freshRun(3),edits:{[card.id]:'brief'}};
  const partial=articlePresentation({...run,evidence:{[card.id]:1}},chapter,card);
  const complete=articlePresentation({...run,evidence:{[card.id]:2}},chapter,card);
  assert.notEqual(partial.body,complete.body);assert.match(partial.body,/尚未交叉核实/);assert.ok(!complete.body.includes('尚未交叉核实'));
});

test('redacting the political excerpt removes only the fictional editorial',()=>{
  const chapter=CHAPTERS[4],card=chapter.cards.find(c=>c.id==='1914_t3'),run={...freshRun(4),edits:{[card.id]:'redact'}};
  const copy=articlePresentation(run,chapter,card).body;
  assert.ok(!copy.includes(card.editorialText));assert.ok(copy.includes('惊恐'));assert.match(copy,/社论附言已遮盖/);
});

test('an unfinished background label cannot evade broadcast competition',()=>{
  const chapter=CHAPTERS[5],card=chapter.cards[0],base={...freshRun(5),elapsed:RADIO_FIRST+1,evidence:{[card.id]:1}},stories=[{...card,slot:0}];
  const wire=eraEffect(chapter,{...base,edits:{[card.id]:'wire'}},stories);
  const shallow=eraEffect(chapter,{...base,edits:{[card.id]:'background'}},stories);
  assert.equal(shallow.sales,wire.sales);assert.ok(shallow.sales<0);
  assert.match(articlePresentation({...base,edits:{[card.id]:'background'}},chapter,card).label,/仍按快讯/);
});

test('redaction works in ES2020 without String.replaceAll',()=>{
  const chapter=CHAPTERS[4],card=chapter.cards.find(c=>c.sensitiveText),run={...freshRun(4),edits:{[card.id]:'redact'}};
  const replaceAll=String.prototype.replaceAll;
  try{String.prototype.replaceAll=undefined;assert.ok(!articlePresentation(run,chapter,card).body.includes(card.sensitiveText));}
  finally{String.prototype.replaceAll=replaceAll;}
});

test('one proof mark cannot discard an unfinished two-story edition',()=>{
  const chapter=CHAPTERS[3];let run=freshRun(3,42);run.slots=[...run.cards.slice(0,2),null];
  run=editArticle(run,chapter,run.slots[0],'brief');
  assert.equal(run.decision,'proofs');assert.equal(readyForPrint(run),false);
  run=editArticle(run,chapter,run.slots[1],'brief');assert.equal(readyForPrint(run),true);
  assert.equal(run.slots.filter(Boolean).length,2);
});
