import { CHAPTERS, RELEASE_CHAPTERS } from './data.js';
import {eraEffect,validEdits} from './eraMechanics.js';
import {printedCard} from './editorial.js';
import {createDuel,encounterPending,ENCOUNTER_AT,pressEffects,duelResult,validPressState} from './pressDuel.js';

export const SAVE_KEY='extra-front-pages-britain-v2';
export const DURATION=210;
export const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
export function random(seed){let n=seed>>>0;return()=>{n+=0x6D2B79F5;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(items,rng){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function freshRun(chapter,seed=Date.now(),previous={}){
  const rng=random(seed),pool=CHAPTERS[chapter].cards;
  const cards=shuffle([...shuffle(pool.filter(c=>c.truth),rng).slice(0,3),...shuffle(pool.filter(c=>!c.truth),rng).slice(0,2)],rng).map(c=>c.id);
  const bonus=previous.sales>=80?1:0;
  return{chapter,seed,seconds:DURATION,cards,evidence:{},paths:{},edits:{},angles:{},duel:createDuel(cards,rng),assignments:[],slots:[null,null,null],tone:'measured',size:'standard',credits:6+bonus,budget:6+bonus,inheritedPressure:Math.round((previous.pressure||0)*.15),inheritedTrust:previous.trust>=85?3:0,decision:null,paused:false,elapsed:0};
}
export const arrivalAt=index=>[0,0,18,40,65][index]??0;
export const evidenceCount=(run,id)=>run.evidence[id]||0;
export function readyForPrint(run){
  const chapter=CHAPTERS[run.chapter],stories=run.slots.map(id=>chapter.cards.find(c=>c.id===id)).filter(Boolean);
  return stories.length>=2&&!!run.decision&&eraEffect(chapter,run,stories).ready;
}
export function getHeadline(card,tone,run){if(run&&typeof run==='object')card=printedCard(run,card);return tone==='sensational'?`${card.risk>=20?'全城热议':'读者聚焦'}｜${card.title}`:tone==='watchdog'?`${card.risk>=15?'追查':'观察'}｜${card.title}`:card.title;}
export function advanceClock(run,seconds=1){
  if(!run||run.paused||run.seconds<=0||encounterPending(run)||!Number.isFinite(seconds)||seconds<=0)return run;
  let step=Math.min(seconds,run.seconds);
  if(run.duel&&!run.encounterChoice&&run.elapsed<ENCOUNTER_AT)step=Math.min(step,ENCOUNTER_AT-run.elapsed);
  const elapsed=run.elapsed+step,evidence={...run.evidence},paths={...run.paths};
  for(const a of run.assignments.filter(a=>a.until<=elapsed)){
    paths[a.card]=[...new Set([...(paths[a.card]||[]),a.reporter])];evidence[a.card]=paths[a.card].length;
  }
  return {...run,elapsed,seconds:Math.max(0,run.seconds-step),evidence,paths,assignments:run.assignments.filter(a=>a.until>elapsed)};
}
export function nextBeatSeconds(run){
  const beats=[run.elapsed+Math.min(20,run.seconds),...run.assignments.map(a=>a.until),...run.cards.map((_,i)=>arrivalAt(i)),...(run.duel?[run.duel.at,...(!run.encounterChoice?[ENCOUNTER_AT]:[])]:[])];
  return Math.max(0,Math.min(...beats.filter(t=>t>run.elapsed))-run.elapsed);
}
export function placeStory(run,id,slot){
  if(!run||run.paused||run.seconds<=0||![0,1,2].includes(slot)||!run.cards.includes(id)||run.elapsed<arrivalAt(run.cards.indexOf(id))||(run.advert&&slot===2))return run;
  return {...run,slots:run.slots.map((old,i)=>i===slot?id:old===id?null:old)};
}
export function availableReporter(run,card){
  return [0,1].filter(i=>!run.assignments.some(a=>a.reporter===i||a.card===card.id)&&!(run.paths[card.id]||[]).includes(i)).sort((a,b)=>reporterDuration(card,a)-reporterDuration(card,b))[0]??-1;
}
function reporterDuration(card,reporter){return reporter===0?(card.beat==='城市'||card.beat==='商业'?8:12):(card.beat==='公共'||card.beat==='科技'?8:12);}
export const policyCost=(chapter,decision)=>CHAPTERS[chapter].mechanism==='tax'&&decision==='expand'?2:0;
export function dispatchReporter(run,id,reporter){
  if(!run||run.paused||run.seconds<=0||run.credits<1||![0,1].includes(reporter)||!run.cards.includes(id)||run.elapsed<arrivalAt(run.cards.indexOf(id))||evidenceCount(run,id)>=2||(run.paths?.[id]||[]).includes(reporter)||run.assignments.some(a=>a.reporter===reporter||a.card===id))return run;
  const card=CHAPTERS[run.chapter].cards.find(c=>c.id===id);
  const duration=run.express?3:reporterDuration(card,reporter);
  return{...run,credits:run.credits-1,express:0,assignments:[...run.assignments,{card:id,reporter,until:run.elapsed+duration}]};
}
export function choosePolicy(run,decision){
  const difference=policyCost(run.chapter,decision)-policyCost(run.chapter,run.decision);
  return run.credits<difference?run:{...run,decision,credits:run.credits-difference};
}
export function completedProgress(progress,run,result){
  if(!result.passed)return{...progress,run:null};
  const id=CHAPTERS[run.chapter].id,better=result.stars>=(progress.completed[id]||0);
  return{...progress,run:null,completed:{...progress.completed,[id]:Math.max(result.stars,progress.completed[id]||0)},records:{...progress.records,...(better?{[id]:{sales:result.sales,trust:result.trust,pressure:result.pressure,stars:result.stars,recordedAt:Date.now()}}:{})},unlocked:Math.max(progress.unlocked,Math.min(run.chapter+1,RELEASE_CHAPTERS-1))};
}
export function editionResult(run,assumptions={}){
  const chapter=CHAPTERS[run.chapter];
  const stories=run.slots.map((id,slot)=>{const c=chapter.cards.find(c=>c.id===id);return c?{...printedCard(run,{...c,truth:assumptions[c.id]??c.truth}),slot}:null;}).filter(Boolean);
  let sales=0,trust=45+(run.inheritedTrust||0),pressure=14+(run.inheritedPressure||0);const notes=[`起始：公信力${trust}，政治压力${pressure}。`];
  for(const c of stories){
    const i=c.slot;
    const checked=evidenceCount(run,c.id);
    const saleChange=Math.round(c.value*(i===0?1.25:.75)),riskChange=c.risk*(i===0?.8:.5)*(checked===2?.55:checked===1?.85:1.15)+(c.truth?0:10),trustChange=c.truth?(checked===2?15:checked===1?8:0):-32;
    notes.push(`《${c.title}》：销量+${saleChange}，公信力${trustChange>=0?'+':''}${trustChange}，压力+${riskChange.toFixed(1)}。`);
    sales+=Math.round(c.value*(i===0?1.25:.75));
    pressure+=c.risk*(i===0?.8:.5)*(checked===2?.55:checked===1?.85:1.15);
    if(c.truth){trust+=checked===2?15:checked===1?8:0;if(!checked)notes.push(`《${c.title}》碰巧属实，但没有完成核实。`);}
    else{trust-=32;pressure+=10;notes.push(`《${c.title}》缺乏证据，失实内容将损害信誉。`);}
  }
  if(run.tone==='sensational'){sales+=21;trust-=14;pressure+=20;notes.push('煽情：销量+21、公信力−14、压力+20。');}
  if(run.tone==='watchdog'){pressure+=16;const solid=stories.some(c=>c.risk>=15&&c.truth&&evidenceCount(run,c.id)===2);trust+=solid?5:-4;notes.push(solid?'双重证据让追问有了底气，但压力仍上升。':'揭黑需要强证据，换个前缀不等于完成调查。');}
  if(run.size==='large'&&stories.some(c=>c.slot===0)){sales+=8;trust-=5;pressure+=12;notes.push('醒目大字：销量+8、公信力−5、压力+12。');}
  if(chapter.mechanism==='liberty'){
    if(run.decision==='verify'){trust+=6;pressure-=6;notes.push('事前许可终结，出版后的责任依然存在。你以证据换取稳健。');}
    if(run.decision==='unlimited'){sales+=12;pressure+=14;trust-=6;notes.push('抢先刊印扩大声量，但更正栏不能预先免除失实责任。');}
  }
  if(chapter.mechanism==='advertising'){
    if(run.decision==='separate'){trust+=8;sales-=3;notes.push('标明付费内容牺牲一点收入，却保住新闻独立。');}
    if(run.decision==='sponsor'){sales+=18;trust-=14;pressure+=10;notes.push('商业承诺成为头条，读者更难分辨付费宣传。');}
  }
  if(chapter.mechanism==='tax'){
    if(run.decision==='expand'){sales+=18;pressure+=10;notes.push('扩大发行花费2份采访经费；印花税取消，不代表纸张免费。');}
    if(run.decision==='reserve'){trust+=5;pressure-=4;notes.push('你把减税空间留给采访与更稳妥的证据链。');}
  }
  const era=eraEffect(chapter,run,stories);
  sales+=era.sales;trust+=era.trust;pressure+=era.pressure;notes.push(...era.notes);
  const press=pressEffects(run,stories,assumptions);sales+=press.sales;trust+=press.trust;pressure+=press.pressure;notes.push(...press.notes);
  sales=clamp(Math.round(sales));trust=clamp(Math.round(trust));pressure=clamp(Math.round(pressure));
  const checks=stories.filter(c=>evidenceCount(run,c.id)>0).length;
  const passed=stories.length>=2&&checks>=2&&trust>=60&&pressure<75&&!!run.decision&&era.ready;
  if(pressure>=75)notes.push('经营后果（教学模拟）：应诉与发行受阻，本期需重编。75以上压力不能过关。');
  const mastery=[...new Set(era.mastery)];
  if(trust<85)mastery.push('公信力达到85');
  const salesTarget=chapter.mechanism==='tax'?80:chapter.mechanism==='advertising'?65:55;
  if(sales<salesTarget)mastery.push(`销量达到${salesTarget}`);
  if(pressure>55)mastery.push('压力控制在55以内');
  const lead=stories.find(c=>c.slot===0);
  if(chapter.mechanism==='liberty'&&(!lead||evidenceCount(run,lead.id)<2))mastery.push('头条完成两条不同核实路径');
  if(chapter.mechanism==='advertising'){
    if(run.decision!=='separate')mastery.push('明确区分广告与新闻');
    if(stories.filter(c=>evidenceCount(run,c.id)===2).length<2)mastery.push('至少两篇稿件完成双重核实');
  }
  if(chapter.mechanism==='tax'&&stories.filter(c=>evidenceCount(run,c.id)===2).length<2)mastery.push('至少两篇稿件完成双重核实');
  const stars=passed?(mastery.length===0?3:2):1;
  const outcome={sales,trust,pressure,notes,passed,stars,mastery,stories:stories.length,label:passed?(stars===3?'经得住追问的头版':'站得住的头版'):'这期需要重编'};
  return {...outcome,duel:duelResult(run,outcome)};
}
export function editionForecast(run){
  const unknown=[...new Set([...run.slots,run.bulletin?.id].filter(id=>id&&evidenceCount(run,id)<2))],results=[];
  for(let mask=0;mask<2**unknown.length;mask++)results.push(editionResult(run,Object.fromEntries(unknown.map((id,i)=>[id,!!(mask&(1<<i))]))));
  return Object.fromEntries(['sales','trust','pressure'].map(key=>[key,[Math.min(...results.map(r=>r[key])),Math.max(...results.map(r=>r[key]))]]));
}
const emptySave=()=>({version:1,completed:{},records:{},unlocked:0,run:null});
export function readSave(storage){
  try{
    storage??=globalThis.localStorage;const save=JSON.parse(storage.getItem(SAVE_KEY));if(!save||save.version!==1)return emptySave();
    const completed=Object.fromEntries(Object.entries(save.completed||{}).filter(([id,stars])=>CHAPTERS.some(c=>c.id===id)&&Number.isInteger(stars)&&stars>=1&&stars<=3));
    const records=Object.fromEntries(Object.entries(save.records||{}).filter(([id,r])=>completed[id]&&r&&['sales','trust','pressure','stars'].every(k=>Number.isFinite(r[k])&&r[k]>=0&&r[k]<=100)));
    let next=0;while(next<RELEASE_CHAPTERS&&completed[CHAPTERS[next].id])next++;
    return{version:1,completed,records,unlocked:clamp(Math.max(Number(save.unlocked)||0,next),0,RELEASE_CHAPTERS-1),run:validRun(save.run)?save.run:null};
  }catch{return emptySave();}
}
export function validRun(run){
  if(!run||!Number.isInteger(run.chapter)||run.chapter<0||run.chapter>=RELEASE_CHAPTERS)return false;
  if(!run.paths||typeof run.paths!=='object'||Array.isArray(run.paths)||!Object.values(run.paths).every(path=>Array.isArray(path)&&path.length<=2&&new Set(path).size===path.length&&path.every(n=>[0,1].includes(n))))return false;
  const ids=CHAPTERS[run.chapter].cards.map(c=>c.id),has=id=>run.cards.includes(id);
  return Number.isFinite(run.seed)&&Number.isFinite(run.seconds)&&run.seconds>0&&run.seconds<=DURATION&&Array.isArray(run.cards)&&run.cards.length===5&&new Set(run.cards).size===5&&run.cards.every(id=>ids.includes(id))&&Array.isArray(run.slots)&&run.slots.length===3&&run.slots.every(id=>id===null||has(id))&&new Set(run.slots.filter(Boolean)).size===run.slots.filter(Boolean).length&&run.evidence&&Object.entries(run.evidence).every(([id,n])=>has(id)&&Number.isInteger(n)&&n>=0&&n<=2)&&Array.isArray(run.assignments)&&run.assignments.every(a=>a&&has(a.card)&&[0,1].includes(a.reporter)&&Number.isFinite(a.until))&&['measured','sensational','watchdog'].includes(run.tone)&&['standard','large'].includes(run.size)&&Number.isFinite(run.credits)&&run.credits>=0&&run.credits<=7&&Number.isFinite(run.elapsed)&&run.elapsed>=0&&validEdits(run,CHAPTERS[run.chapter])&&validPressState(run);
}
export function saveProgress(progress,storage,{reset=false}={}){
  try{
    storage??=globalThis.localStorage;const latest=reset?emptySave():readSave(storage),completed={...latest.completed},records={...latest.records};
    for(const[id,stars]of Object.entries(progress.completed||{})){
      const incoming=progress.records?.[id],existing=records[id];
      if(incoming&&(!existing||stars>(completed[id]||0)||(stars===completed[id]&&(incoming.recordedAt||0)>(existing.recordedAt||0))))records[id]=incoming;
      completed[id]=Math.max(stars,completed[id]||0);
    }
    storage.setItem(SAVE_KEY,JSON.stringify({...progress,records,completed,unlocked:Math.max(latest.unlocked,progress.unlocked||0)}));return true;
  }catch{return false;}
}
