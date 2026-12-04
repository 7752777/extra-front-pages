import { CHAPTERS, RELEASE_CHAPTERS } from './data.js';

export const SAVE_KEY = 'extra-front-pages-v1';
export const DURATION = 210;
export const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));
export function random(seed) { let n = seed >>> 0; return () => { n += 0x6D2B79F5; let t = Math.imul(n ^ n >>> 15, 1 | n); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function freshRun(chapter, seed = Date.now()) {
  const rng = random(seed);
  return { chapter, seed, seconds: DURATION, cards: CHAPTERS[chapter].cards.map(c => c.id).sort(() => rng() - 0.5),
    evidence: {}, assignments: [], slots: [null, null, null], tone: 'measured', size: 'standard',
    credits: 6, dateline: false, decision: null, paused: false, elapsed: 0 };
}
export function evidenceCount(run, id) { return run.evidence[id] || 0; }
export function getHeadline(card, tone, seed = 0) {
  const title = card.versions[Math.abs(seed) % card.versions.length];
  return tone === 'sensational' ? `震动全城！${card.title}` : tone === 'watchdog' ? `追问｜${card.title}` : title;
}
export function editionResult(run) {
  const chapter = CHAPTERS[run.chapter];
  const stories = run.slots.filter(Boolean).map(id => chapter.cards.find(c => c.id === id)).filter(Boolean);
  let sales = 0, trust = 52, pressure = 12;
  const notes = [];
  stories.forEach((c, i) => {
    const checked = evidenceCount(run, c.id);
    sales += Math.round(c.value * (i === 0 ? 1.25 : 0.75));
    pressure += c.risk * (i === 0 ? 0.7 : 0.45);
    if (c.truth) { trust += checked ? 12 : 1; if (!checked) notes.push(`《${c.title}》虽未失实，但编辑部没有完成核实。`); }
    else { trust -= 30; notes.push(`《${c.title}》是未经证实的虚构消息，损害公信力。`); }
    if (c.stale && !run.dateline) { trust -= 18; notes.push('跨洋旧闻未标原始日期，被读者误当成当日新闻。'); }
    if (chapter.mechanism === 'sources' && checked < 2) { trust -= 22; notes.push('重大指控不足两个独立信源：证据链没有闭合。'); }
  });
  if (run.tone === 'sensational') { sales += 21; trust -= 10; pressure += 15; notes.push('煽情措辞带来额外销量，也增加政治压力并透支信任。'); }
  if (run.tone === 'watchdog') { pressure += 12; trust += stories.every(c => c.truth && evidenceCount(run, c.id)) ? 8 : -6; }
  if (run.size === 'large') { sales += 7; trust -= 2; }
  if (chapter.mechanism === 'trial') {
    if (run.decision === 'jury') { trust += 8; notes.push('你诉诸事实与陪审团判断；这不等于当时法律已经接受真实抗辩。'); }
    else { trust -= 12; notes.push('辩护忽视了当时法律环境，未能说明真实批评与煽动性诽谤的冲突。'); }
  }
  if (chapter.mechanism === 'license') { pressure += 18; notes.push('历史结局：9月29日，当局下令查禁。你的选稿改变本局评价，不改写史实。'); }
  if (chapter.mechanism === 'telegraph' && run.decision === 'lead') { sales += 10; trust += 5; notes.push('你先发核心事实，避免线路中断让最重要的信息丢失。'); }
  if (chapter.mechanism === 'tax' && run.decision === 'expand') { sales += 18; pressure += 4; }
  if (chapter.mechanism === 'concise' && run.decision === 'brief') { sales += 15; }
  if (chapter.mechanism === 'yellow' && run.tone === 'sensational') { pressure += 18; notes.push('你把尚未确定的责任推成了动员性情绪。新闻会参与塑造舆论，但不是战争的唯一原因。'); }
  if (chapter.mechanism === 'radio' && run.decision === 'depth') { trust += 10; sales += 8; }
  if (chapter.mechanism === 'courage' && run.decision === 'broadcast') { trust += 10; pressure += 18; }
  if (chapter.mechanism === 'injunction' && run.decision === 'appeal') { trust += 10; pressure += 10; }
  sales = clamp(Math.round(sales)); trust = clamp(Math.round(trust)); pressure = clamp(Math.round(pressure));
  const political = stories.some(c => c.beat === '政治' && evidenceCount(run, c.id) > 0 && c.truth);
  const passed = stories.length >= 2 && trust >= 60 && (chapter.mechanism !== 'trial' || (political && run.decision === 'jury')) && (chapter.mechanism !== 'sources' || stories.every(c => evidenceCount(run, c.id) >= 2));
  return { sales, trust, pressure, notes, passed, stars: passed ? (trust >= 85 && sales >= 60 ? 3 : 2) : 1, stories: stories.length,
    label: passed ? (trust >= 85 ? '有分量的头版' : '站得住的头版') : '这期需要重编' };
}
export function readSave(storage) {
  try {
    storage ??= globalThis.localStorage;
    const save = JSON.parse(storage.getItem(SAVE_KEY));
    if (!save || save.version !== 1) return { version: 1, completed: {}, unlocked: 0, run: null };
    const completed = Object.fromEntries(Object.entries(save.completed || {}).filter(([key, v]) => CHAPTERS.some(c => c.id === key) && Number.isInteger(v) && v >= 1 && v <= 3));
    return { version: 1, completed, unlocked: clamp(Number(save.unlocked) || 0, 0, RELEASE_CHAPTERS - 1), run: validRun(save.run) ? save.run : null };
  } catch { return { version: 1, completed: {}, unlocked: 0, run: null }; }
}
export function validRun(run) {
  if (!run || !Number.isInteger(run.chapter) || run.chapter < 0 || run.chapter >= RELEASE_CHAPTERS) return false;
  const ids = CHAPTERS[run.chapter].cards.map(c => c.id);
  const pendingTrial = CHAPTERS[run.chapter].mechanism === 'trial' && run.seconds === 0 && !run.decision;
  return Number.isFinite(run.seconds) && (run.seconds > 0 || pendingTrial) && run.seconds <= DURATION && Array.isArray(run.slots) && run.slots.length === 3 && run.slots.every(id => id === null || ids.includes(id)) && new Set(run.slots.filter(Boolean)).size === run.slots.filter(Boolean).length && Array.isArray(run.cards) && run.cards.length === ids.length && run.cards.every(id => ids.includes(id)) && run.evidence && typeof run.evidence === 'object' && Array.isArray(run.assignments) && Number.isFinite(run.credits) && Number.isFinite(run.elapsed);
}
export function saveProgress(progress, storage, { reset = false } = {}) {
  try {
    storage ??= globalThis.localStorage;
    const latest = reset ? { completed: {}, unlocked: 0 } : readSave(storage);
    const completed = { ...latest.completed };
    Object.entries(progress.completed || {}).forEach(([id, stars]) => { completed[id] = Math.max(stars, completed[id] || 0); });
    storage.setItem(SAVE_KEY, JSON.stringify({ ...progress, completed, unlocked: Math.max(latest.unlocked, progress.unlocked || 0) }));
    return true;
  } catch { return false; }
}
