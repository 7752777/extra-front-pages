import {printedCard} from './editorial.js';
import {CHAPTERS} from './data.js';
export const policyCost=(chapter,decision)=>CHAPTERS[chapter].mechanism==='tax'&&decision==='expand'?2:0;
// Era-specific operations are teaching models, not historical measurements.
export const ERA_MODES = {
  concise: [['full','全稿'],['brief','压成短稿']],
  censorship: [['clear','保留原样'],['redact','遮盖行动细节']],
  radio: [['wire','快讯角度'],['background','改为背景稿']],
};
export const READING_SPACE = 40;
export const RADIO_FIRST = 45;

export function editArticle(run, chapter, id, mode) {
  if (!run || run.paused || run.seconds <= 0 || !run.cards.includes(id) ||
      !ERA_MODES[chapter.mechanism]?.some(([key]) => key === mode)) return run;
  return {...run, decision:'proofs', edits:{...run.edits,[id]:mode}};
}

export function validEdits(run, chapter) {
  if (run.edits === undefined) return true; // Already published v2 saves have no proof marks.
  return !!run.edits && typeof run.edits === 'object' && !Array.isArray(run.edits) &&
    Object.entries(run.edits).every(([id, mode]) => run.cards.includes(id) &&
      ERA_MODES[chapter.mechanism]?.some(([key]) => key === mode));
}

export function articlePresentation(run, chapter, card) {
  card = printedCard(run,card);
  const mode = run.edits?.[card.id], checked = run.evidence[card.id] || 0;
  let body = card.body, label = '';
  if (chapter.mechanism === 'concise' && mode === 'brief') {
    const brief = card.briefBody || card.body.match(/^[^。！？]+[。！？]?/)?.[0] || card.body;
    body = checked === 2 ? brief : `来稿摘述：${brief} 消息来处尚未交叉核实。`;
    label = checked === 2 ? '短稿 · 消息来处已交叉核对' : '短稿 · 来处待核，不能视为已证实';
  }
  if (chapter.mechanism === 'censorship' && mode === 'redact') {
    const target = card.sensitiveText || card.editorialText;
    body = target ? body.split(target).join(card.sensitiveText ? '【情境行动细节已遮盖】' : '【情境社论附言已遮盖】') : body;
    label = '删节校样 · 不免除失实责任';
  }
  if (chapter.mechanism === 'radio' && mode === 'background') {
    if (checked === 2) body += ` 背景与边界：${card.anchor}`;
    label = checked === 2 ? '背景稿 · 双路径核实' : '仍按快讯付印 · 背景证据未齐';
  }
  if(card.originalTruth===false)label=`辟谣稿 · 原情境传言已被反驳${label?' · '+label:''}`;
  return {body, label, mode};
}

export function eraEffect(chapter, run, stories) {
  const kind = chapter.mechanism, edits = run.edits || {};
  const result = {sales:0,trust:0,pressure:0,ready:true,notes:[],mastery:[],used:0};
  if (!ERA_MODES[kind]) return result;
  const unmarked = stories.some(c => !edits[c.id]);
  result.ready = stories.length >= 2 && !unmarked;
  if (unmarked) result.notes.push('时代工位：还有校样没有签署处理方式。');
  if (kind === 'concise') {
    result.used = stories.reduce((sum,c) => sum + (edits[c.id] === 'brief' ? Math.ceil((c.wordCost || 26)*.4) : (c.wordCost || 26)), 0);
    for (const c of stories.filter(c => edits[c.id] === 'brief')) {
      const checked = run.evidence[c.id] || 0, change = checked === 2 ? 5 : -2;
      result.sales += 5; result.trust += change;
      result.notes.push(`《${c.title}》压成短稿：销量+5，${checked === 2 ? '双核后核对消息来处，公信力+5' : '来处未交叉核实，短稿的证据密度不足，公信力−2'}。`);
    }
    if (result.used > READING_SPACE) {
      result.ready = false;
      result.notes.push(`阅读容量超出${result.used-READING_SPACE}格：通勤读者无法在本期时限读完，需重新编排。`);
    }
    result.mastery.push(...(stories.some(c => edits[c.id] === 'brief' && (run.evidence[c.id] || 0) < 2) ? ['压缩稿完成双路径核实'] : []));
  }
  if (kind === 'censorship') {
    for (const c of stories) {
      const reviewed = !!edits[c.id], redacted = edits[c.id] === 'redact';
      if (reviewed && (run.evidence[c.id] || 0) === 2) result.trust += 5;
      if (c.sensitiveText) {
        result.sales += redacted ? -8 : 8;
        result.pressure += redacted ? -8 : 34;
        result.notes.push(`《${c.title}》的虚构行动附页：${redacted ? '遮盖后销量−8、压力−8' : '原样刊出，销量+8、压力+34'}；这不是官方审查许可。`);
        if (!redacted) result.mastery.push('处理可能暴露行动的情境细节');
      } else if (redacted) {
        result.sales -= 8; result.trust -= 4;
        result.notes.push(`《${c.title}》没有行动细节却被删节：销量−8、公信力−4。`);
      }
    }
  }
  if (kind === 'radio') {
    let depth = 0;
    for (const c of stories) {
      const checked = run.evidence[c.id] || 0;
      if (edits[c.id] === 'background' && checked === 2) {
        depth++; result.sales += 12; result.trust += 5;
        result.notes.push(`《${c.title}》转成双核背景稿：销量+12、公信力+5。`);
      } else if (edits[c.id] === 'background') {
        result.trust -= 4;
        result.notes.push(`《${c.title}》背景稿的交叉证据未齐：公信力−4。`);
      }
      if (!(edits[c.id] === 'background' && checked === 2) && run.elapsed >= RADIO_FIRST) {
        const loss = Math.round(c.value * (c.slot === 0 ? 1.25 : .75) * .55);
        result.sales -= loss;
        result.notes.push(`《${c.title}》仍为快讯：同类话题已被广播覆盖（教学时钟），销量−${loss}。`);
      }
    }
    if (!depth) {
      result.ready = false;
      result.notes.push('至少一篇背景稿须有两条不同核实路径，才形成纸媒自己的版本。');
    }
  }
  if (!result.ready) result.mastery.unshift('完成本期时代工位要求');
  return result;
}
