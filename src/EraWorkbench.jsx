import React from 'react';
import { ERA_MODES, READING_SPACE, RADIO_FIRST, eraEffect, editArticle } from './eraMechanics.js';
import './era-workbench.css';

const EXPLAIN = {
  concise: ['通勤者的阅读尺','把逐篇校样压成短稿，或保留完整叙述。阅读格是教学单位；双核后再压缩，才能保留消息来处。'],
  censorship: ['蓝铅笔校样台','逐篇选择保留原样或遮盖行动附页。公共事实不必一概删去；删节不让假稿变真，也不等于获得官方许可。'],
  radio: ['无线电与背景案头','广播会先覆盖同类快讯。逐篇选择报道角度：背景稿必须换一条路径交叉核实，才能提供新增价值。'],
};

export default function EraWorkbench({chapter, run, setRun}) {
  const options = ERA_MODES[chapter.mechanism];
  if (!options) return null;
  const stories = run.slots.map((id,slot) => {
    const card = chapter.cards.find(c => c.id === id);
    return card ? {...card,slot} : null;
  }).filter(Boolean);
  const effect = eraEffect(chapter,run,stories), [title,explain] = EXPLAIN[chapter.mechanism];
  return <section className={`era-workbench workbench-${chapter.mechanism}`} aria-label={title}>
    <div className="workbench-heading"><span>本期时代工位</span><b>{title}</b><i className={effect.ready?'ready':''}>{effect.ready?'校样就绪':'待处理'}</i></div>
    <p>{explain}</p>
    {chapter.mechanism === 'concise' && <div className={`reading-ruler ${effect.used>READING_SPACE?'overfull':''}`}><span>阅读容量</span><b>{effect.used} / {READING_SPACE}格</b><meter min="0" max={READING_SPACE} value={Math.min(effect.used,READING_SPACE)}/></div>}
    {chapter.mechanism === 'radio' && <p className="wire-status" aria-live="polite">{run.elapsed < RADIO_FIRST ? `同类话题预计${RADIO_FIRST-run.elapsed}秒后被广播覆盖` : '同类话题已被广播覆盖 · 重复快讯销量衰减'}<small>教学时钟，不复刻BBC真实节目表或来稿</small></p>}
    {!stories.length && <p className="workbench-empty">先把来稿排入头版，再把每篇校样送到这里处理。</p>}
    {stories.map(c => <fieldset key={c.id} className="proof-mark"><legend>{c.title}</legend><div>{options.map(([mode,label]) => <button key={mode} className={run.edits?.[c.id]===mode?'chosen':''} aria-pressed={run.edits?.[c.id]===mode} aria-label={`将${c.title}设为${label}`} disabled={run.paused} onClick={() => setRun(current => editArticle(current,chapter,c.id,mode))}>{label}</button>)}</div>
      {chapter.mechanism === 'censorship' && <small>{c.sensitiveText?'附有虚构行动地点或时刻，需评估披露风险。':'本稿没有行动附页；不必把公共事实一概删去。'}</small>}
      {chapter.mechanism === 'radio' && run.edits?.[c.id]==='background' && <small>交叉核实 {run.evidence[c.id]||0} / 2 · 可在记者桌换一路径补证</small>}
    </fieldset>)}
    {!effect.ready && stories.length>0 && <p className="workbench-warning">{chapter.mechanism==='concise'&&effect.used>READING_SPACE?'阅读尺超载：压缩部分稿件，或减少篇数。':chapter.mechanism==='radio'&&!stories.some(c=>run.edits?.[c.id]==='background'&&run.evidence[c.id]===2)?'至少一篇背景稿须完成双路径核实。':'请逐篇签署处理方式。'}</p>}
  </section>;
}
