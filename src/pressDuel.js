import {CHAPTERS} from './data.js';
import {policyCost} from './eraMechanics.js';

const RIVALS=[['北街报馆',74,78],['橡树报馆',90,81],['铜钟报馆',105,84]];
export const ENCOUNTER_AT=45;
export function createDuel(cards,rng){
  const [name,at,score]=RIVALS[Math.floor(rng()*RIVALS.length)];
  return {name,at,score,card:cards[Math.floor(rng()*cards.length)],encounter:['courier','advert','distribution'][Math.floor(rng()*3)]};
}
export const encounterPending=run=>!!run?.duel&&run.elapsed>=ENCOUNTER_AT&&!run.encounterChoice;
export const advertGain=run=>Math.max(0,Math.min(2,7-policyCost(run.chapter,run.decision)-run.credits));
export function chooseEncounter(run,choice){
  if(!run||run.paused||run.seconds<=0||!encounterPending(run)||!['take','pass'].includes(choice))return run;
  if(choice==='pass')return {...run,encounterChoice:choice};
  const kind=run.duel.encounter;
  if(kind!=='advert'&&run.credits<1)return run;
  if(kind==='advert'){
    const gain=advertGain(run);if(!gain)return run;
    const credits=run.credits+gain;
    return {...run,encounterChoice:choice,advert:true,credits,budget:Math.max(run.budget||6,credits+policyCost(run.chapter,run.decision)),slots:[run.slots[0],run.slots[1],null]};
  }
  return {...run,encounterChoice:choice,credits:run.credits-1,...(kind==='courier'?{express:1}:{distribution:true})};
}
export function changeAngle(run,id,angle){
  const card=CHAPTERS[run.chapter].cards.find(c=>c.id===id);
  if(run.paused||run.seconds<=0||!run.cards.includes(id)||!['report','debunk'].includes(angle)||
    (angle==='debunk'&&(!card||card.truth||run.evidence[id]!==2)))return run;
  return {...run,angles:{...run.angles,[id]:angle}};
}
export function issueBulletin(run){
  if(!run||!run.duel||run.paused||run.seconds<=0||encounterPending(run)||run.bulletin||run.credits<1||!run.slots[0])return run;
  const id=run.slots[0];
  return {...run,credits:run.credits-1,bulletin:{id,at:run.elapsed,checked:run.evidence[id]||0,angle:run.angles?.[id]||'report'}};
}
export function pressEffects(run,stories,assumptions={}){
  const effect={sales:run.distribution?12:0,trust:0,pressure:0,notes:[]};
  if(run.distribution)effect.notes.push('预订发行位置：花费1经费，本期销量+12。');
  if(run.advert){effect.sales-=5;effect.notes.push('广告夹页换来采访预算，短讯位留给明确标注的广告，新闻销量−5。');}
  const bulletin=run.bulletin;
  if(bulletin){
    const card=CHAPTERS[run.chapter].cards.find(c=>c.id===bulletin.id),truth=assumptions[bulletin.id]??card.truth;
    const correct=bulletin.angle==='debunk'?bulletin.checked===2&&!truth:truth;
    if(!correct){effect.sales+=8;effect.trust-=22;effect.pressure+=16;effect.notes.push('抢印快报失实：改排头版也不能撤回已经发出的传言。销量+8、公信力−22、压力+16。');}
    else{
      const early=bulletin.at<run.duel.at;
      effect.sales+=early?12:4;effect.trust+=bulletin.checked===2?4:-3;
      effect.notes.push(`快报${early?'抢在对手前面':'追印送达'}：销量+${early?12:4}；${bulletin.checked===2?'两路证据齐全，公信力+4':'抢印时未双核，虽属实仍承受风险，公信力−3'}。`);
    }
  }
  if(run.duel&&stories.some(c=>c.id===run.duel.card&&c.originalTruth===false)){
    effect.sales+=10;effect.trust+=4;effect.notes.push('反击成功：你用两路证据驳回了对手押注的传言。销量+10、公信力+4。');
  }
  return effect;
}
export function duelResult(run,result){
  if(!run.duel)return null;
  const tempo=run.elapsed<run.duel.at?8:0;
  const score=Math.round(result.sales*.55+result.trust*.6-result.pressure*.22+tempo);
  let stands=Math.max(0,Math.min(5,Math.round(2.5+(score-run.duel.score)/10)));
  if(!result.passed)stands=Math.min(2,stands);
  return {stands,won:result.passed&&stands>=3,score,rivalScore:run.duel.score,tempo};
}
export function validPressState(run){
  if(run.duel!==undefined){const d=run.duel;if(!d||!RIVALS.some(([name,at,score])=>d.name===name&&d.at===at&&d.score===score)||!run.cards.includes(d.card)||!['courier','advert','distribution'].includes(d.encounter))return false;}
  if(run.angles!==undefined&&(!run.angles||Array.isArray(run.angles)||typeof run.angles!=='object'||!Object.entries(run.angles).every(([id,angle])=>run.cards.includes(id)&&['report','debunk'].includes(angle)&&(angle!=='debunk'||(run.evidence[id]===2&&!CHAPTERS[run.chapter].cards.find(c=>c.id===id).truth)))))return false;
  if(run.bulletin!==undefined&&run.bulletin!==null){const b=run.bulletin,card=CHAPTERS[run.chapter].cards.find(c=>c.id===b.id);if(!run.duel||!run.cards.includes(b.id)||!Number.isFinite(b.at)||b.at<0||b.at>run.elapsed||![0,1,2].includes(b.checked)||b.checked>(run.evidence[b.id]||0)||!['report','debunk'].includes(b.angle)||(b.angle==='debunk'&&(b.checked!==2||card.truth)))return false;}
  if(run.encounterChoice!==undefined&&(!run.duel||run.elapsed<ENCOUNTER_AT||!['take','pass'].includes(run.encounterChoice)))return false;
  if((run.advert!==undefined&&typeof run.advert!=='boolean')||(run.distribution!==undefined&&typeof run.distribution!=='boolean')||(run.express!==undefined&&![0,1].includes(run.express)))return false;
  if((run.advert&&(run.encounterChoice!=='take'||run.duel?.encounter!=='advert'))||(run.distribution&&(run.encounterChoice!=='take'||run.duel?.encounter!=='distribution'))||(run.express===1&&(run.encounterChoice!=='take'||run.duel?.encounter!=='courier')))return false;
  return !run.advert||run.slots[2]===null;
}
