import React,{useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,LockKeyhole,Play} from 'lucide-react';
import {CHAPTERS,RELEASE_CHAPTERS} from './data.js';

export default function HomeStage({progress,run,onContinue,onBegin,onHelp,onArchive}){
  const [edition,setEdition]=useState(Math.min(progress.unlocked,RELEASE_CHAPTERS-1));
  const [choosing,setChoosing]=useState(false);
  const chapter=CHAPTERS[edition],locked=edition>progress.unlocked;
  return <main className={'lobby-stage '+(choosing?'choosing-era':'')}><button className="era-back" onClick={()=>setChoosing(false)}><ArrowLeft size={18}/>回到报馆门前</button>
    <div className="lobby-scene" key={chapter.year} aria-hidden="true"><img src={'/newsroom-'+chapter.year+'.webp'} srcSet={'/newsroom-'+chapter.year+'-960.webp 960w, /newsroom-'+chapter.year+'.webp 1536w'} sizes="100vw" alt=""/><div className="lobby-lamplight"/></div>
    <div className="lobby-ink" aria-hidden="true"/>
    <section className="lobby-title"><p className="eyebrow">伦敦 · 一场跨越时代的截稿之战</p><h1>号外<span>！</span><small>三百年头版</small></h1><p className="lobby-tagline">对手快印了。<br/>你的证据呢？</p><p className="lobby-promise">两位记者，一张头版。<br/>抢在时间之前，也要站在证据这边。</p>
      <div className="lobby-actions"><button className="start-edition" disabled={!run&&locked} onClick={()=>run?onContinue():onBegin(edition)}><span>{run?'继续这一局':locked?'先完成前一期':'开工，争夺头版'}</span><ArrowRight size={23}/></button><button className="lobby-help" onClick={()=>onHelp(chapter.year)}><Play size={16}/>怎么玩</button></div><button className="choose-era" onClick={()=>setChoosing(true)}>本期 {chapter.year} · 换一个年代<ArrowRight size={15}/></button>
    </section>
    <section className="edition-on-desk" key={chapter.id} aria-label="选择开局年代"><span className="edition-pinned">第 {String(edition+1).padStart(2,'0')} 期 · {chapter.city}</span><b className="edition-year">{chapter.year}</b><h2>{chapter.title}</h2><p>{chapter.subtitle}</p><div className="edition-status">{progress.completed[chapter.id]?<span>{'★'.repeat(progress.completed[chapter.id])} 已留在长卷里</span>:locked?<span><LockKeyhole size={15}/>先完成前一期头版</span>:<span>今天的编辑桌，正在等你。</span>}</div>
      <div className="edition-browse"><button aria-label="上一个年代" disabled={edition===0} onClick={()=>setEdition(i=>i-1)}><ArrowLeft size={21}/></button><span>{edition+1} / {RELEASE_CHAPTERS}</span><button aria-label="下一个年代" disabled={edition===RELEASE_CHAPTERS-1} onClick={()=>setEdition(i=>i+1)}><ArrowRight size={21}/></button></div>
      <button className="edition-enter" disabled={locked} onClick={()=>onBegin(edition)}>{locked?'尚未解锁':progress.completed[chapter.id]?'重编这一期':'走进这间报馆'}<ArrowRight size={18}/></button>
    </section>
    <button className="archive-object" onClick={onArchive}><img src="/prop-archive.webp" alt=""/><span><BookOpen size={16}/>新闻史长卷</span></button>
    <footer className="lobby-footer"><span>英国卷 · 1695—{CHAPTERS[RELEASE_CHAPTERS-1].year}</span><span>历史锚点有据 · 报馆与竞报为教学虚构</span></footer>
  </main>;
}
