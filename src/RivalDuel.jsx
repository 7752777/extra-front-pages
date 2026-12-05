import React,{useEffect,useRef} from 'react';
import {Flag,Newspaper,Check,ArrowRight,Coins,Zap} from 'lucide-react';
import {CHAPTERS} from './data.js';
import {chooseEncounter,encounterPending,advertGain} from './pressDuel.js';

export function RivalDuel({run,notice}){
  if(!run.duel)return null;
  const d=run.duel,card=CHAPTERS[run.chapter].cards.find(c=>c.id===d.card),known=run.evidence[d.card]===2;
  const out=run.elapsed>=d.at;
  let cue=known?(card.truth?'这条确有其事。抢先出报，或另找独家。':'你拿到了反证。把传言做成辟谣稿，反击对手。'):'查他押注的消息，还是抢一条自己的独家？';
  if(run.bulletin)cue='你的快报已送出。头版还可改，但抢印过的内容不能撤回。';
  return <aside className={`rival-dossier ${out?'rival-out':''}`} aria-label="竞争报馆情报">
    <div className="rival-portrait" aria-hidden="true"/>
    <div className="rival-copy"><div className="rival-kicker"><Flag size={14}/><span>虚构竞报 · {d.name}</span><b>{out?'已抢印':`${d.at-run.elapsed}秒后出报`}</b></div>
    {notice&&<p className="desk-notice" role="status">{notice}</p>}<h2>{out?'街上正在传这条':'对手盯上了这条'}</h2><p className="rival-headline">“{card.title}”</p><p className="rival-cue">{cue}</p></div>
  </aside>;
}

const ENCOUNTERS={
  courier:{title:'门外来了个跑腿的',body:'“给一枚铜板，我替你把下一趟急件送到。现在就走。”快一点拿到证据，还是把钱留给另一条线索？',take:'雇他送急件',cost:'经费−1 · 下一次采访只需3秒',pass:'不用，按原路核实',art:'letter'},
  advert:{title:'一位商人敲开了门',body:'“留一角给我的广告，采访钱我来出。”答应就能多追线索，但短讯版位要让给明确标注的广告；已放的短讯退回来稿匣。',take:'卖出广告夹页',cost:'经费+2（最多7）· 少一个新闻版位',pass:'不卖，留住第三篇稿',art:'duel'},
  distribution:{title:'街角还空着一个好位置',body:'发行商把一叠纸样放上桌：“预付一份定金，今天先把你的报摆到前面。”但少这笔钱，你还能把证据查齐吗？',take:'预订发行位置',cost:'经费−1 · 本期销量+12',pass:'靠稿件争读者，不花钱',art:'street'},
};
export function GameEncounter({run,setRun}){
  const panel=useRef(null),event=ENCOUNTERS[run.duel?.encounter];
  useEffect(()=>{
    const previous=document.activeElement;panel.current?.querySelector('button:not(:disabled)')?.focus();
    return()=>previous?.isConnected&&previous.focus();
  },[]);
  if(!event||!encounterPending(run))return null;
  const advert=run.duel.encounter==='advert',gain=advert?advertGain(run):0,unaffordable=advert?gain===0:run.credits<1;
  const choose=choice=>setRun(r=>chooseEncounter(r,choice));
  const keydown=e=>{
    if(e.key==='Escape'){e.preventDefault();choose('pass');}
    if(e.key==='Tab'){
      const buttons=[...panel.current.querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);
      e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();
    }
  };
  return <div className="encounter-shade"><section ref={panel} className="encounter-card" role="dialog" aria-modal="true" aria-labelledby="encounter-title" aria-describedby="encounter-body" onKeyDown={keydown}>
    <div className={`encounter-art art-${event.art}`} aria-hidden="true"/><div className="encounter-content"><p className="eyebrow">有人来找总编辑 · 抉择期间暂停截稿</p><h2 id="encounter-title">{event.title}</h2><p id="encounter-body">{event.body}</p>
    <button className="encounter-take" disabled={unaffordable} onClick={()=>choose('take')}><span>{event.take}<small>{advert?`经费+${gain}（扩印预留也在7份内）· 少一个新闻版位`:event.cost}</small></span><ArrowRight size={20}/></button>
    {unaffordable&&<small>{advert?'经费已满；可以不接受这次机会。':'经费不足；可以不接受这次机会。'}</small>}
    <button className="encounter-pass" onClick={()=>choose('pass')}>{event.pass}</button></div>
  </section></div>;
}

export function RivalResult({edition,result}){
  if(!result.duel||!edition.duel)return null;
  const {stands,won,tempo}=result.duel;
  return <section className={`duel-verdict ${won?'duel-won':'duel-lost'}`} aria-label="竞报结算">
    <div className="verdict-art" aria-hidden="true"/><div className="verdict-content"><p className="eyebrow">舰队街的这一局 · 虚构发行竞赛</p><h2>{won?'今天，伦敦先读你的。':result.passed?'守住了证据，还没赢下街角。':'抢到注意，不等于站得住。'}</h2>
    <p>你的头版赢得 <b>{stands} / 5</b> 个报摊 · {edition.duel.name}赢得其余位置</p>
    <div className="street-stands" aria-label={`五个报摊中，你赢得${stands}个`}>{Array.from({length:5},(_,i)=><div key={i} className={i<stands?'stand-yours':'stand-rival'}><Newspaper size={23}/><span>{i<stands?'你的头版':'对手头版'}</span><b>0{i+1}</b></div>)}</div>
    <div className="duel-tally"><span><Check size={15}/> 证据、销量与风险决定竞争力</span>{tempo>0&&<span><Zap size={15}/> 先于对手整期付印 +{tempo}</span>}<span>竞争力 {result.duel.score} : {result.duel.rivalScore}</span></div>
    <p className="duel-challenge">{won?'试试换条路线：抢印独家，还是用辟谣翻盘？':'下次可以更早抢印，或双核对手的传言，用辟谣夺回读者。'} 不合格的报纸不能赢得竞报。</p></div>
  </section>;
}
