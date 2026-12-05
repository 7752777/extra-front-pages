import React from 'react';
import {CHAPTERS} from './data.js';
import {getHeadline} from './engine.js'; import {articlePresentation} from './eraMechanics.js';

export function EditionProof({edition}) {
  if(!edition)return null;
  const chapter=CHAPTERS[edition.chapter];
  return <article className={`newspaper paper-texture edition-proof tone-${edition.tone}`} aria-label="你实际排印的本期头版">
    <div className="newspaper-overline"><span>{chapter.city} · {chapter.year}</span><span>第 {edition.chapter+1} 期</span></div>
    <h2 className="paper-name">{chapter.paper}</h2>
    <div className="paper-subline"><span>{chapter.date}</span><span>教学模拟版 · 非历史报纸复刻</span></div>
    <div className="proof-stories">{edition.slots.map((id,index)=>{
      const story=chapter.cards.find(c=>c.id===id);if(!story)return null;
      return <section key={id} className={`proof-story proof-story-${index} ${index===0&&edition.size==='large'?'large-type':''}`}>
        <small>{['首条','次条','短讯'][index]} · {story.beat}</small>
        <h3>{getHeadline(story,edition.tone,edition)}</h3><p>{articlePresentation(edition,chapter,story).body}</p>{articlePresentation(edition,chapter,story).label&&<small className="article-treatment">{articlePresentation(edition,chapter,story).label}</small>}
      </section>;
    })}</div>{edition.advert&&<div className="paid-ad"><b>广告夹页 · 已付费</b><p>本处为商业启事，不属新闻报道，不作事实背书。</p></div>}<footer>伦敦来讯 · 编者排印 · 角色与来稿均为教学创作</footer>
  </article>;
}

const ARCHIVE={
  '1695':{issue:'3131',date:'1695年11月11—14日（英国旧历）'},
  '1785':{issue:'12610',date:'1785年1月8日'},
  '1855':{issue:'21735',date:'1855年6月26日'}, '1896':{issue:'26736',date:'1896年5月5日'}, '1914':{issue:'28881',date:'1914年8月28日'}, '1922':{issue:'32779',date:'1922年12月22日'},
};
export function ArchivePrint({year}) {
  const item=ARCHIVE[year];if(!item)return null;
  return <figure className="archive-print"><a href={`https://www.thegazette.co.uk/London/issue/${item.issue}/data.pdf`} target="_blank" rel="noreferrer"><img src={`/gazette-${year}.webp`} alt={`原报影像节选：London Gazette 第${item.issue}期，${item.date}`} loading="lazy" width="1100" height="1400"/></a><figcaption><b>原报版式对读 · The London Gazette</b><span>第{item.issue}期 · {item.date}</span><p>这是同年另一份报纸的影像节选，不是本关虚构报馆的原件，也不是情境来稿的事实证据。</p><a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noreferrer">来源：The Gazette · Crown copyright · OGL v3.0</a></figcaption></figure>;
}
