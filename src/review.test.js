import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRun,readyForPrint} from './engine.js';
import {CHAPTERS} from './data.js';
import {editArticle,articlePresentation,eraEffect,RADIO_FIRST} from './eraMechanics.js';

test('one proof mark cannot discard an unfinished two-story edition',()=>{
  const chapter=CHAPTERS[3];let run=freshRun(3,42);run.slots=[...run.cards.slice(0,2),null];
  run=editArticle(run,chapter,run.slots[0],'brief');
  assert.equal(run.decision,'proofs');assert.equal(readyForPrint(run),false);
  run=editArticle(run,chapter,run.slots[1],'brief');assert.equal(readyForPrint(run),true);
  assert.equal(run.slots.filter(Boolean).length,2);
});
