import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowLeft, BookOpen, Volume2, VolumeX, X, Clock3, Check, ShieldCheck, Send, Plus, Trash2, Pause, Play, HelpCircle, ChevronRight, ScrollText, RotateCcw, LockKeyhole, Newspaper, Settings2, Star, ExternalLink } from 'lucide-react';
import { CHAPTERS, RELEASE_CHAPTERS, SOURCES, TONES, LETTERS } from './data.js';
import { DURATION, SAVE_KEY, freshRun, readSave, saveProgress, evidenceCount, editionResult, getHeadline, editionForecast, arrivalAt, policyCost, choosePolicy, dispatchReporter, completedProgress, readyForPrint } from './engine.js';
import Newsroom from './Newsroom.jsx'; import EraWorkbench from './EraWorkbench.jsx'; import {ERA_MODES,articlePresentation} from './eraMechanics.js';
import {EditionProof,ArchivePrint} from './EditionProof.jsx';
import { setupAudio, setVolume, setMix, setAudioMood, sound, stopAudio, playMusic } from './audio.js';
import './style.css';
import './world.css';

const available = CHAPTERS.slice(0, RELEASE_CHAPTERS); const lastYear=available[available.length-1].year;
const formatTime = s => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
function audioPreferences(){try{return JSON.parse(localStorage.getItem('extra-audio'))||{};}catch{return {};}}

function Modal({ children, title, eyebrow, onClose, wide = false }) {
  const panel = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    panel.current?.focus();
    const key = e => {
      if (e.key === 'Escape' && onClose) onClose();
      if (e.key === 'Tab') {
        const focusable = panel.current?.querySelectorAll('button:not(:disabled), a[href], input, select, [tabindex="0"]');
        if (!focusable?.length) { e.preventDefault(); return; }
        const first = focusable[0], last = focusable[focusable.length-1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown',key);
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown',key); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <div className="modal-backdrop" onClick={e => { if(e.target===e.currentTarget && onClose) onClose(); }}><section ref={panel} tabIndex={-1} className={`modal paper-texture ${wide?'wide':''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div className="modal-head"><div><p className="eyebrow">{eyebrow || 'THE EDITOR’S DESK'}</p><h2 id="modal-title">{title}</h2></div>{onClose && <button className="icon-btn" onClick={onClose} aria-label="关闭"><X size={22}/></button>}</div>{children}
  </section></div>;
}

function Metric({label, value, kind, detail}) { return <div className={`metric ${kind}`}><span>{label}</span><b>{value}<small>/100</small></b><div className="meter"><i style={{width:`${value}%`}}/></div>{detail && <small>{detail}</small>}</div>; }

function App() {
  const [progress,setProgress] = useState(readSave);
  const [run,setRun] = useState(() => readSave().run);
  const [screen,setScreen] = useState('home');
  const [modal,setModal] = useState(null);
  const [selected,setSelected] = useState(null);
  const [mobileTab,setMobileTab] = useState('inbox');
  const [archiveChapter,setArchiveChapter] = useState(0);
  const [printing,setPrinting] = useState(false);
  const [result,setResult] = useState(null);
  const [printedRun,setPrintedRun] = useState(null);
  const [ethics,setEthics] = useState(null);
  const [toast,setToast] = useState('');
  const [pendingChapter,setPendingChapter] = useState(null);
  const [soundOn,setSoundOn] = useState(()=>!!audioPreferences().enabled);
  const [volume,setVolumeState] = useState(()=>Math.max(0,Math.min(1,Number(audioPreferences().volume??.25))));
  const [musicVolume,setMusicVolume] = useState(()=>Math.max(0,Math.min(1,Number(audioPreferences().music??.7))));
  const [effectsVolume,setEffectsVolume] = useState(()=>Math.max(0,Math.min(1,Number(audioPreferences().effects??.8))));
  const [saveError,setSaveError] = useState(false);
  const printTimer = useRef(null);
  const printLocked = useRef(false);
  const toastTimer = useRef(null);
  const chapter = CHAPTERS[(screen==='result'?printedRun:run)?.chapter || 0];
  const paused = !!modal || screen !== 'editor' || printing || run?.paused;
  const cards = run ? run.cards.filter((id,index)=>run.elapsed>=arrivalAt(index)).map(id => chapter.cards.find(c=>c.id===id)).filter(Boolean) : [];
  const forecast=run?editionForecast(run):null;
  const focused = chapter.cards.find(c=>c.id===selected);
  const notify = msg => { setToast(msg); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(()=>setToast(''),4200); };
  const fx = kind => { if(soundOn) sound(kind); };

  useEffect(() => {
    if (screen !== 'editor' || paused || !run) return;
    const timer = setInterval(() => setRun(r => {
      if(!r)return r;
      const elapsed = r.elapsed + 1;
      const finished = r.assignments.filter(a=>a.until<=elapsed);
      const evidence = {...r.evidence},paths={...r.paths};
      finished.forEach(a=>{evidence[a.card]=Math.min(2,(evidence[a.card]||0)+1);paths[a.card]=[...(paths[a.card]||[]),a.reporter];});
      return {...r,seconds:Math.max(0,r.seconds-1),elapsed,evidence,paths,assignments:r.assignments.filter(a=>a.until>elapsed)};
    }),1000);
    return ()=>clearInterval(timer);
  },[paused,screen,run?.chapter]);
  useEffect(() => { if(run?.seconds===0 && screen==='editor' && !printing) publish(true); },[run?.seconds,screen,printing,modal]);
  useEffect(() => {
    const onVisibility = () => { setAudioMood({hidden:document.hidden});if(document.hidden && screen==='editor') setRun(r=>r?{...r,paused:true}:r); };
    document.addEventListener('visibilitychange',onVisibility); return ()=>document.removeEventListener('visibilitychange',onVisibility);
  },[screen]);
  useEffect(()=> {
    const next = {...progress,run:screen==='result' ? null : run};
    if(!saveProgress(next)) setSaveError(true);
  },[progress,run,screen]);
  useEffect(()=>()=>{ clearTimeout(printTimer.current); clearTimeout(toastTimer.current); stopAudio(); },[]);
  useEffect(()=>{if(soundOn)playMusic(chapter.year).catch(()=>notify('配乐暂未载入，机械音效仍可用；可重开声音重试。'));},[soundOn,chapter.year]);
  useEffect(()=>{setMix(musicVolume,effectsVolume);},[musicVolume,effectsVolume]);
  useEffect(()=>{setAudioMood({scene:screen,paused:screen==='editor'&&!!run?.paused,ducked:(!!modal&&modal!=='settings')||printing,urgency:screen==='editor'?Math.max(0,1-(run?.seconds??60)/60):0});},[screen,run?.paused,run?.seconds,modal,printing]);
  const evidenceTotal=Object.values(run?.paths||{}).reduce((sum,paths)=>sum+paths.length,0),lastEvidence=useRef(evidenceTotal);
  useEffect(()=>{if(evidenceTotal>lastEvidence.current)fx('verify');lastEvidence.current=evidenceTotal;},[evidenceTotal]);
  useEffect(()=>{if(screen==='result')fx(result?.passed?'success':'fail');},[screen]);

  useEffect(()=>{try{localStorage.setItem('extra-audio',JSON.stringify({enabled:soundOn,volume,music:musicVolume,effects:effectsVolume}));}catch{}},[soundOn,volume,musicVolume,effectsVolume]);
  useEffect(()=>{const resume=()=>{if(soundOn)try{setupAudio(volume);playMusic(chapter.year).catch(()=>notify('配乐暂未载入，机械音效仍可用。'));}catch{}};document.addEventListener('pointerdown',resume);document.addEventListener('keydown',resume);return()=>{document.removeEventListener('pointerdown',resume);document.removeEventListener('keydown',resume);};},[soundOn,chapter.year,volume]);
  useEffect(()=>{if(!history.state?.extra)history.replaceState({extra:'home'},'','#home');},[]);
  useEffect(()=>{if(history.state?.extra!==screen)history.pushState({extra:screen},'','#'+screen);},[screen]);
  useEffect(()=>{const back=e=>{setModal(null);const next=e.state?.extra;setScreen(next==='editor'&&run?'editor':next==='result'&&result?'result':next==='summary'?'summary':'home');};window.addEventListener('popstate',back);return()=>window.removeEventListener('popstate',back);},[run,result]);
  useEffect(()=>{if(screen==='editor'&&!paused&&run?.elapsed>0&&[18,40,65].includes(run.elapsed)){notify('新来稿送到：回到来稿匣查看。');fx('paper');}},[run?.elapsed]);
  useEffect(()=>{if(screen==='editor'&&matchMedia('(max-width:800px), (max-height:500px)').matches)requestAnimationFrame(()=>document.querySelector(`.${mobileTab==='paper'?'layout':mobileTab==='desk'?'desk':'inbox'}-panel`)?.scrollIntoView({behavior:'smooth',block:'start'}));},[mobileTab]);
  function begin(index) {
    clearTimeout(printTimer.current);printLocked.current=false;
    setRun(freshRun(index,Date.now(),progress.records?.[CHAPTERS[index-1]?.id])); setPrintedRun(null); setSelected(null); setResult(null); setEthics(null); setMobileTab('inbox'); setScreen('editor'); setModal('briefing'); fx('paper');
  }
  function requestBegin(index) {
    if (run) { setPendingChapter(index); setModal('replace'); }
    else begin(index);
  }
  function assign(card, reporter) {
    if (run.seconds<=0) return;
    const count = evidenceCount(run,card.id);
    if(count>=2) return notify('这篇稿件的两条核实路径均已完成。');
    if((run.paths?.[card.id]||[]).includes(reporter))return notify('这条路径已核过，请派另一位记者交叉核实。');
    if(run.assignments.some(a=>a.card===card.id)) return notify('记者正在核实，请稍等。');
    if(run.assignments.some(a=>a.reporter===reporter)) return notify('这位记者正在外出核实。');
    if(run.credits<1) return notify('本期采访经费已用完，请根据现有证据选稿。');
    setRun(r=>dispatchReporter(r,card.id,reporter));
    fx('send'); notify(`${reporter===0?'现场记者':'文献记者'}已出发，擅长领域8秒，其余12秒。`);
  }
  function place(id,slot) {
    if(run.seconds<=0) return;
    setMobileTab('paper');
    setRun(r=>({...r,slots:r.slots.map((old,i)=>i===slot?id:old===id?null:old)})); fx('paper'); notify(`已排入${['首条','次条','短讯'][slot]}。可在头版调整。`);
  }
  function publish(auto = false) {
    if(!run||printing||printLocked.current) return;
    if(auto&&run.slots.filter(Boolean).length<2){setRun(null);setScreen('home');notify('截稿已到，未排满两篇稿件。本期未付印，请重新开工。');return;}
    if(run.slots.filter(Boolean).length<2 && !auto) return notify('先排入至少两篇稿件，再签字付印。');

    if(!auto && !readyForPrint(run)) { setMobileTab('paper'); notify(ERA_MODES[chapter.mechanism]?'还有校样未处理或时代工位要求未达成；草稿已保留，请处理后再付印。':'先在头版下方完成“时代抉择”，再签字付印。'); requestAnimationFrame(()=>document.querySelector(ERA_MODES[chapter.mechanism]?'.era-workbench':'.era-decision')?.scrollIntoView({behavior:'smooth',block:'center'})); return; }
    finishPrint(run);
  }
  function finishPrint(edition) {
    if(printLocked.current)return;printLocked.current=true;
    setModal(null); setPrinting(true); fx('print');
    setToast('');
    printTimer.current = setTimeout(()=>{const outcome=editionResult(edition),next=completedProgress(progress,edition,outcome);if(!saveProgress(next))setSaveError(true);setProgress(next);setPrintedRun(edition);setResult(outcome);setRun(null);setPrinting(false);printLocked.current=false;setScreen('result');setEthics(null);window.scrollTo(0,0);},2200);
  }
  function finishEthics(choice) {
    setEthics(choice);

  }
  function toggleSound() {
    if(soundOn) { stopAudio(); setSoundOn(false); }
    else { try { setupAudio(volume);setMix(musicVolume,effectsVolume); setSoundOn(true); sound('paper'); } catch { notify('当前浏览器无法播放声音，仍可完整游玩。'); } }
  }
  function resetProgress() {
    const empty={version:1,completed:{},records:{},unlocked:0,run:null};
    if(!saveProgress(empty,undefined,{reset:true})) setSaveError(true);
    setProgress(empty); setRun(null); setScreen('home'); setModal(null); notify('本机存档已清除。');
  }
  const closeModal=()=>setModal(null);
  function visitStation(station) {
    const tab=station==='print'?'paper':station;
    setMobileTab(tab);
    if(station==='desk' && !selected) setSelected(cards[0]?.id);
    requestAnimationFrame(()=>document.querySelector(tab==='paper'?'.layout-panel':tab==='desk'?'.desk-panel':'.inbox-panel')?.scrollIntoView({behavior:'smooth',block:'start'}));
  }

  function renderArchive() {
    const c = CHAPTERS[archiveChapter]; const unlocked = !!progress.completed[c.id];
    return <Modal title="新闻史长卷" eyebrow={`THE CHRONICLE · ${Object.keys(progress.completed).length} / ${RELEASE_CHAPTERS} 已收藏`} wide onClose={closeModal}>
      <div className="archive-layout"><nav className="timeline" aria-label="选择历史章节">{available.map((item,i)=><button key={item.id} onClick={()=>setArchiveChapter(i)} className={archiveChapter===i?'active':''}><b>{item.year}</b><span>{item.title}</span>{progress.completed[item.id]?<Check size={16}/>:<LockKeyhole size={15}/>}</button>)}</nav>
      <article className="history-card"><p className="eyebrow">{c.city} · {c.tag}</p><h3>{c.year} / {c.chinese}</h3>{unlocked?<><ArchivePrint year={c.year}/><p>{c.fact}</p><aside className="note"><b>别把历史讲简单了</b><p>{c.nuance}</p></aside><p className="small">人物：{c.people}</p><SourceLinks ids={c.sources}/></>:<div className="locked-history"><LockKeyhole size={30}/><h4>先做出这一期头版</h4><p>通过关卡即解锁史料与下一期；伦理问题不影响得分。</p><p className="small">章节机制：{c.rule}</p><SourceLinks ids={c.sources}/></div>}</article></div>
    </Modal>;
  }

  return <div className={`app screen-${screen} era-${Number(chapter.year)<1800?'colonial':Number(chapter.year)<1900?'industrial':'modern'}`}>
    <header className="topbar"><button className="wordmark" aria-label="返回编辑部首页" onClick={()=>{if(printing)return;setModal(null);setScreen('home');}}><span>Extra!</span><i>号外</i></button><span className="topbar-center">一部可以亲手排版的英国新闻史</span><nav aria-label="主导航"><button disabled={!!run?.paused||printing} onClick={()=>setModal('archive')}><BookOpen size={17}/><span>新闻史长卷</span></button><button disabled={!!run?.paused||printing} onClick={()=>setModal('credits')}><span>制作说明</span></button><button className="icon-btn" disabled={!!run?.paused||printing} onClick={()=>setModal('settings')} aria-label="声音与设置">{soundOn?<Volume2 size={18}/>:<VolumeX size={18}/>}</button></nav></header>
    {screen==='home' && <main className="home">
      <div className="edition-line"><span>THE EDITOR’S CHRONICLE</span><span>英国卷 · 1695—{lastYear} · {RELEASE_CHAPTERS}期头版</span><span>策略 × 事实核查 × 历史</span></div>
      <section className="hero"><div className="hero-copy"><p className="eyebrow"><span className="tiny-line"/> 每一个时代，都需要一张站得住的头版</p><h1>号外！<br/><span>三百年头版</span></h1><p className="english-title">THREE CENTURIES OF FRONT PAGES</p><p className="hero-description">销量，还是分量？<br/>从1695走到{lastYear}，把你的判断，印给伦敦看。</p><div className="hero-actions"><button className="primary" onClick={()=>run?(setScreen('editor'),setRun(r=>({...r,paused:false}))):begin(Math.min(progress.unlocked,RELEASE_CHAPTERS-1))}>{run?'继续这一期':'走进编辑部'}<ArrowRight size={19}/></button><button className="text-button" onClick={()=>setModal('help')}>怎么玩 <ChevronRight size={16}/></button></div><p className="small quiet">单关约3—5分钟 · 自动存档 · 无需登录</p></div>
      <div className="hero-feature"><Newsroom year="1695"/><span className="room-coordinate">51°30′ N · 0°07′ W<br/>伦敦，舰队街的截稿之夜</span></div><div className="hero-bottomline"><span>一张头版。两位记者。一个不能重来的时代。</span><span>英国卷 <b>·</b> {RELEASE_CHAPTERS}关开放</span></div></section>
      <section className="chapter-section"><div className="section-heading"><div><p className="eyebrow">YOUR NEXT EDITION</p><h2>时代在变，问题还在。</h2></div><button className="text-button" onClick={()=>setModal('archive')}>翻阅历史长卷 <ArrowRight size={17}/></button></div>
      <div className="chapters-grid">{available.map((c,i)=><button key={c.id} disabled={i>progress.unlocked} onClick={()=>requestBegin(i)} className={`chapter-button ${i===progress.unlocked?'current':''}`}><div className="chapter-top"><span>第 {String(i+1).padStart(2,'0')} 期 · {c.city}</span>{progress.completed[c.id]?<span className="stars">{'★'.repeat(progress.completed[c.id])}</span>:i>progress.unlocked?<LockKeyhole size={16}/>:<span className="available-label">待付印</span>}</div><div className="chapter-title"><b>{c.year}</b><ArrowRight size={23}/></div><h3>{c.title}</h3><p>{c.subtitle}</p><span className="chapter-tag">{c.tag}</span></button>)}</div></section>
      <footer className="home-footer"><span>铅字会留下痕迹。选择也是。</span><span>原创历史策略游戏 · {RELEASE_CHAPTERS}关英国版 <button onClick={()=>setModal('credits')}>作品说明 ↗</button></span></footer>
    </main>}

    {screen==='editor' && run && <main className="editor">
      <div className="editor-top"><button className="text-button back" onClick={()=>setScreen('home')}><ArrowLeft size={16}/>封存本期</button><div><p className="eyebrow">第 {String(run.chapter+1).padStart(2,'0')} 期 · {chapter.city} · {chapter.date}</p><h1>{chapter.chinese} <span>{chapter.year}</span></h1></div><div className={`deadline ${run.seconds<45?'urgent':''}`}><Clock3 size={20}/><div><small>距离截稿</small><b>{formatTime(run.seconds)}</b></div><button className="icon-btn" aria-label={run.paused?'继续计时':'暂停计时'} onClick={()=>setRun(r=>({...r,paused:!r.paused}))}>{run.paused?<Play size={18}/>:<Pause size={18}/>}</button></div><button className="primary print-button" disabled={printing} onClick={()=>publish()}><Newspaper size={19}/>{run.slots.filter(Boolean).length<2?'先排入两篇稿':'签字付印'}</button></div>
      <div className="rule-strip"><span className="rule-label">本期规则 / {chapter.tag}</span><p>{chapter.rule}</p><button className="icon-btn" aria-label="查看玩法帮助" onClick={()=>setModal('help')}><HelpCircle size={18}/></button></div>
      <div className="editor-scene"><Newsroom year={chapter.year} compact printing={printing} assignments={run.assignments} elapsed={run.elapsed} paused={paused} onStation={visitStation}/><div className="staff-status"><span><i className={run.assignments.some(a=>a.reporter===0)?'busy':''}/>现场记者 · {run.assignments.some(a=>a.reporter===0)?'核实中':'待命'}</span><span><i className={run.assignments.some(a=>a.reporter===1)?'busy':''}/>文献记者 · {run.assignments.some(a=>a.reporter===1)?'核实中':'待命'}</span><b>采访经费 {run.credits} / {run.budget||6}</b></div></div>
      <div className="workspace">
        <section className={`inbox-panel mobile-${mobileTab==='inbox'?'show':'hide'}`}><div className="panel-title"><h2>来稿匣 <span>{cards.length}</span></h2><small>INCOMING</small></div><p className="panel-help">点击来稿开始核实 · 可拖入版位</p>{cards.length<5&&<p className="arrival-note">信使途中还有{5-cards.length}份来稿 · 下封约{Math.max(0,arrivalAt(cards.length)-run.elapsed)}秒后到</p>}<div className="news-cards">{cards.map((c,i)=>{const count=evidenceCount(run,c.id),job=run.assignments.find(a=>a.card===c.id),placed=run.slots.includes(c.id);return <button draggable onDragStart={e=>e.dataTransfer.setData('text/plain',c.id)} key={c.id} onClick={()=>{setSelected(c.id);setMobileTab('desk');fx('paper');}} className={`news-card ${selected===c.id?'selected':''} ${placed?'placed':''}`}><div className="card-meta"><span>{c.beat} / {c.sender}</span><span>0{i+1}</span></div><h3>{c.title}</h3><p>{c.body}</p><div className="card-foot"><span className={count?'checked':''}>{job?`核实中 · ${Math.max(0,job.until-run.elapsed)}s`:count?`${count===2?'双路径核实':'核实返回'} ${c.truth?'✓':'· 存疑'}`:'待核实'}</span><span>{placed?'已入版':`关注度 ${c.value}`}</span></div></button>;})}</div><div className="letter"><span>✉ 读者来信 · 情境创作</span><p>{LETTERS[Math.abs(run.seed)%LETTERS.length]}</p></div></section>
        <section className={`layout-panel mobile-${mobileTab==='paper'?'show':'hide'}`}><div className="panel-title"><h2>今日头版</h2><small>FRONT PAGE</small></div><div className="newspaper paper-texture"><div className="newspaper-overline"><span>{chapter.city.toUpperCase()} · {chapter.year}</span><span>第 {run.chapter+1} 期</span></div><h2 className="paper-name">{chapter.paper}</h2><div className="paper-subline"><span>伦敦来讯 · 编者排印</span><span>{chapter.date}</span><span>教学模拟版</span></div><div className="paper-slots">{run.slots.map((id,slot)=>{const c=chapter.cards.find(c=>c.id===id);return <div key={slot} className={`paper-slot slot-${slot} ${c?'filled':''} ${run.size==='large'&&slot===0?'large-type':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(chapter.cards.some(c=>c.id===id))place(id,slot);}}>{c?<><div className="slot-meta"><span>{['首条 / 教学版位','次条 / 教学版位','短讯 / 教学版位'][slot]}</span><button className="icon-btn" aria-label={`移除${c.title}`} onClick={()=>setRun(r=>({...r,slots:r.slots.map((old,i)=>i===slot?null:old)}))}><X size={16}/></button></div><h3>{getHeadline(c,run.tone,run.seed)}</h3><p>{articlePresentation(run,chapter,c).body}</p>{articlePresentation(run,chapter,c).label&&<small className={`article-treatment ${run.edits?.[c.id]==='redact'?'redacted':''}`}>{articlePresentation(run,chapter,c).label}</small>}<div className="column-text" aria-hidden="true"/><span className="paper-verification">{evidenceCount(run,c.id)?`${evidenceCount(run,c.id)}条核实路径 · ${c.truth?'有据可查':'证据存疑'}`:'未经核实 · 编辑自担风险'}</span></>:<button className="empty-slot" onClick={()=>{if(selected)place(selected,slot);else{setMobileTab('inbox');notify('先选择来稿，再点击版位；也可以直接拖稿入版。');}}}><Plus size={23}/><b>{['首条','次条','短讯'][slot]}</b><span>{selected?'点击放入所选稿件':'拖入稿件 / 先选稿再点此处'}</span></button>}</div>;})}</div><div className="paper-bottom">伦敦来讯 · 编者排印</div></div>
        <EraWorkbench chapter={chapter} run={run} setRun={setRun}/><div className="edition-controls"><fieldset><legend>措辞铅字</legend>{TONES.map(t=><button key={t.id} className={`type-stamp ${run.tone===t.id?'chosen':''}`} aria-pressed={run.tone===t.id} onClick={()=>setRun(r=>({...r,tone:t.id}))}><b>{t.label}</b><small>{t.hint}</small></button>)}</fieldset><fieldset><legend>标题字号</legend>{[['standard','标准铅字'],['large','醒目大字 · 销量↑ 压力↑']].map(([id,label])=><button key={id} className={`type-stamp ${run.size===id?'chosen':''}`} aria-pressed={run.size===id} onClick={()=>setRun(r=>({...r,size:id}))}>{label}</button>)}</fieldset></div>{chapter.mechanism==='stale' && <label className="checkbox-row"><input type="checkbox" checked={run.dateline} onChange={e=>setRun(r=>({...r,dateline:e.target.checked}))}/>为海外旧闻标注原始日期（1703年12月）</label>}
        <div className="forecast" aria-label="出版预估"><h3>出版预估 <small>未双重核实的稿件显示区间</small></h3>{[['sales','销量'],['trust','公信力'],['pressure','政治压力']].map(([key,label])=><div key={key}><span>{label}</span><b>{forecast[key][0]===forecast[key][1]?forecast[key][0]:forecast[key].join('—')}</b><i style={{'--estimate':forecast[key][1]+'%'}}/></div>)}<p>过关：两篇已核实稿、公信力≥60、压力&lt;75，并完成{ERA_MODES[chapter.mechanism]?'时代工位要求':'时代抉择'}。</p></div><EraDecision chapter={chapter} run={run} setRun={setRun}/></section>
        <section className={`desk-panel mobile-${mobileTab==='desk'?'show':'hide'}`}><div className="panel-title"><h2>总编手记</h2><small>VERIFY FIRST</small></div>{focused?<><p className="eyebrow desk-category">线索 {focused.beat}</p><span className={`fact-layer ${evidenceCount(run,focused.id)?focused.kind:'unknown'}`}>{evidenceCount(run,focused.id)?{source:'史料有载 · 收信情节虚构',scenario:'合理推演 · 教学情境',fiction:'虚构练习 · 不实来稿'}[focused.kind]:'待核来稿 · 标签核实后揭示'}</span><h3 className="detail-title">{focused.title}</h3><p className="detail-body">{focused.body}</p><div className="signal-row"><span>读者关注 <b>{focused.value}</b></span><span>政治风险 <b>{focused.risk>=25?'高':focused.risk>=15?'中':'低'}</b></span></div><div className="evidence-box"><div><ShieldCheck size={17}/><h4>模拟核实回报</h4><span>{evidenceCount(run,focused.id)}/2</span></div>{[0,1].map(i=><p key={i} className={evidenceCount(run,focused.id)>i?'revealed':''}><span>{i+1}</span>{evidenceCount(run,focused.id)>i?focused.evidence[i]:i===0?'派记者核对原始消息':'另寻独立路径，交叉核实'}</p>)}</div><p className="small">每次核实消耗1份经费；最多同时派出2位记者。现场擅长城市与商业，档案擅长公共与科技；交叉核实须换一位记者。</p><div className="reporter-buttons">{[0,1].map(i=>{const job=run.assignments.find(a=>a.reporter===i);return <button key={i} disabled={!!job || run.assignments.some(a=>a.card===focused.id) || evidenceCount(run,focused.id)>=2 || run.credits<1 || (run.paths?.[focused.id]||[]).includes(i)} onClick={()=>assign(focused,i)}><Send size={16}/><span>{i===0?'现场走访':'档案核对'}<small>{job?`外出中 ${Math.max(0,job.until-run.elapsed)}s`:`${(run.paths?.[focused.id]||[]).includes(i)?'已核实':'擅长8秒 / 其余12秒'} · 经费1`}</small></span></button>;})}</div>{evidenceCount(run,focused.id)>0 && <div className={`finding ${focused.truth?'true':'false'}`}><b>{evidenceCount(run,focused.id)===2?(focused.truth?'交叉核实支持此稿':'交叉核实反驳此稿'):(focused.truth?'初步支持 · 建议换一路径复核':'初步存疑 · 建议换一路径复核')}</b><p>{focused.anchor}</p></div>}<h4 className="place-heading">排入版面</h4><div className="place-buttons">{['设为首条','放入次条','放入短讯'].map((text,i)=><button key={i} onClick={()=>place(focused.id,i)}>{text}<Plus size={15}/></button>)}</div></>:<div className="empty-desk"><ScrollText size={34}/><h3>每一条线索，都值得追问。</h3><p>从来稿匣选一篇稿件。查明来处，再决定让它占据多大的版面。</p><span>01 选稿 → 02 核实 → 03 排版</span></div>}<aside className="objective"><span>本期目标</span><p>{chapter.objective}</p></aside></section>
      </div><nav className="mobile-tabs" aria-label="编辑台分栏">{[['inbox','来稿匣'],['desk','核实手记'],['paper','头版排版']].map(([tab,text])=><button key={tab} className={mobileTab===tab?'active':''} onClick={()=>setMobileTab(tab)}>{text}{tab==='paper'&&<small>{run.slots.filter(Boolean).length}/3</small>}</button>)}</nav>
      {run.paused && !modal && <div className="pause-overlay"><div><p className="eyebrow">THE PRESS CAN WAIT</p><h2>铅字暂歇。</h2><p>进度已保存，记者与截稿计时都已暂停。</p><button className="primary" onClick={()=>setRun(r=>({...r,paused:false}))}><Play size={18}/>继续编辑</button></div></div>}
    </main>}

    {screen==='result' && result && <main className="result-page"><p className="eyebrow">EDITION CLOSED · {chapter.year} · {chapter.city}</p><div className="result-heading"><div><h1>{result.label}</h1><p className="result-stars" aria-label={`${result.stars}星`}>{'★'.repeat(result.stars)}{'☆'.repeat(3-result.stars)}</p><p>{result.passed?'你给了这一天，一个值得留下的版本。':'头版已经付印，但证据与取舍还可以做得更好。'}</p></div><div className={`result-stamp ${result.passed?'':'retry'}`}>{result.passed?'付印合格':'待重编'}<span>EDITOR’S VERDICT</span></div></div><section className="published-spread"><div><p className="eyebrow">你亲手排出的这一期</p><EditionProof edition={printedRun}/></div><aside><p className="eyebrow">与原报相遇</p><ArchivePrint year={chapter.year}/></aside></section><div className="result-grid"><section><div className="result-metrics"><Metric label="销量热度" value={result.sales} kind="sales" detail="游戏模拟指数，非历史发行量"/><Metric label="公信力" value={result.trust} kind="trust" detail="证据与措辞累积的读者信任"/><Metric label="政治压力" value={result.pressure} kind="pressure" detail="越高越承压，不等于道德失败"/></div><div className="edition-review"><h3>本期回声</h3>{result.notes.length?result.notes.map((note,i)=><p key={i}>{note}</p>):<p>{printedRun.tone==='watchdog'?'追问需要证据，压力也不会因报道属实自动消失。':'证据与措辞一起决定这张头版能否站得住。'}</p>}<p className="small">达标条件：{chapter.objective} 数值与因果为教学设计，不是历史测量。</p></div><div className="history-reveal"><p className="eyebrow">HISTORY, NOT REWRITTEN</p><h2>真实的历史，走向了哪里？</h2><p>{chapter.fact}</p><aside className="note"><b>一个重要的分寸</b><p>{chapter.nuance}</p></aside><SourceLinks ids={chapter.sources}/></div></section><aside className="ethics-card"><p className="eyebrow">BEYOND THE HEADLINE</p><span className="large-quote">“</span><h2>{chapter.ethics}</h2><p className="small">没有标准答案。你的选择不会影响得分。</p><div className="ethics-choices">{chapter.choices.map((choice,i)=><button key={i} className={ethics===i?'chosen':''} onClick={()=>finishEthics(i)}>{choice}{ethics===i?<Check size={18}/>:<ArrowRight size={18}/>}</button>)}</div>{ethics!==null && <div className="actual-choice"><b>历史回顾与讨论</b><p>{chapter.actual}</p></div>}<div className="mastery-note"><b>{result.passed?'通关已自动保存，伦理题可稍后思考。':'需重编：至少两篇已核实稿、公信力60、压力低于75、完成本期时代要求。'}</b>{result.mastery.length>0&&<p>三星还需：{result.mastery.join('；')}。</p>}</div><div className="result-actions">{result.passed && printedRun.chapter+1<RELEASE_CHAPTERS?<button className="primary" onClick={()=>begin(printedRun.chapter+1)}>走进下一间编辑部<ArrowRight size={18}/></button>:result.passed?<button className="primary" onClick={()=>{setScreen('summary');window.scrollTo(0,0);}}>本卷完成 · 查看总结<BookOpen size={18}/></button>:null}<button className="secondary" onClick={()=>begin(printedRun.chapter)}><RotateCcw size={16}/>重新编这一期</button><button className="text-button" onClick={()=>{setScreen('home');setRun(null);}}>返回编辑部首页<ArrowLeft size={16}/></button></div></aside></div></main>}

    {screen==='summary'&&<main className="campaign-summary"><p className="eyebrow">英国卷 · {RELEASE_CHAPTERS}期伦敦头版</p><h1>自由、独立，与读者。</h1><p>从1695走到{lastYear}，制度、成本、读者与媒介不断改变一张头版。</p><div className="summary-grid">{available.map((c,i)=><article key={c.id}><span>{c.year}</span><h2>{c.title}</h2><b>{'★'.repeat(progress.completed[c.id]||0)}</b><p>{c.fact}</p>{progress.records?.[c.id]&&<p>销量{progress.records[c.id].sales} · 公信力{progress.records[c.id].trust} · 压力{progress.records[c.id].pressure}</p>}<button className="secondary" onClick={()=>requestBegin(i)}>重编本期</button><SourceLinks ids={c.sources}/></article>)}</div><button className="primary" onClick={()=>setScreen('home')}>回到编辑部 <ArrowRight size={18}/></button></main>}
    {modal==='briefing' && <Modal title={chapter.title} eyebrow={`${chapter.year} · ${chapter.city} / EDITORIAL BRIEFING`}><p className="briefing-intro">{chapter.intro}</p><div className="briefing-mission"><span>本期任务</span><h3>{chapter.objective}</h3><p>{chapter.rule}</p></div><ol className="quick-guide"><li><b>收稿与核实</b><span>选择来稿，派记者核实。每次8—12秒，花费1经费。</span></li><li><b>决定头版</b><span>点击“设为首条”等按钮或拖稿入版，调整措辞与字号。</span></li><li><b>签字付印</b><span>销量、公信力、政治压力一同结算。假新闻可能大卖，但会损害信任。</span></li></ol><p className="small fiction-note">史实锚点有出处；信件、人物、服饰、场景比例与经营数值为风格化教学情境。界面操作词为现代教学术语，不冒充当时职业制度。假稿是AI时代事实核查的历史化隐喻，非当时使用AI。</p><button className="primary full" onClick={closeModal}>开工，距离截稿 {formatTime(run?.seconds||DURATION)}<ArrowRight size={18}/></button></Modal>}
    {modal==='help' && <Modal title="把判断，排进头版。" eyebrow="HOW TO PLAY" onClose={closeModal}><ol className="quick-guide"><li><b>读线索，不先信线索</b><span>点击来稿查看内容。关注度不是可信度；多个转述不等于独立信源。</span></li><li><b>记者不是无限的</b><span>两位记者可同时工作，核实一次花费1经费。本期6—7份经费，计时210秒；扩印选择会占用2份经费。核实返回后阅读证据，再决定是否刊登。</span></li><li><b>让重要的事成为头条</b><span>把稿件拖进首条、次条或短讯；手机可用“设为首条”等按钮。1896需逐篇压稿，1914需审阅校样，1922需选角度并制作双核背景稿。不想刊登的稿件留在来稿匣即可。</span></li><li><b>别让大字盖过证据</b><span>煽情通常带来销量，也损害信任。揭黑需要扎实的核实。排满两篇后到时自动付印，也可提前签字；空版不会出版。</span></li><li><b>历史不会被得分改写</b><span>1695年的许可法失效不等于绝对新闻自由。付印合格即保存星级、收藏史料卡并解锁下一章；伦理问题可以稍后思考。</span></li></ol><button className="primary full" onClick={closeModal}>我来当总编辑<ArrowRight size={18}/></button></Modal>}
    {modal==='settings' && <Modal title="编辑部设置" onClose={closeModal}><div className="settings-row"><div><h3>声音与原创配乐</h3><p>六段原创时代配乐，采用CC0真实乐器采样；纸张与印刷音效原创合成。</p></div><button className="secondary" onClick={toggleSound}>{soundOn?<Volume2 size={18}/>:<VolumeX size={18}/>} {soundOn?'已开启':'开启声音'}</button></div><label className="volume-label">总音量 <b>{Math.round(volume*100)}%</b><input type="range" min="0" max="1" step=".05" value={volume} onChange={e=>{const v=Number(e.target.value);setVolumeState(v);setVolume(v);}}/></label><label className="volume-label">时代配乐 <b>{Math.round(musicVolume*100)}%</b><input aria-label="时代配乐音量" type="range" min="0" max="1" step=".05" value={musicVolume} onChange={e=>setMusicVolume(Number(e.target.value))}/></label><label className="volume-label">报馆音效 <b>{Math.round(effectsVolume*100)}%</b><input aria-label="报馆音效音量" type="range" min="0" max="1" step=".05" value={effectsVolume} onChange={e=>setEffectsVolume(Number(e.target.value))}/></label><p className="small">截稿前60秒叠入印刷脉冲；暂停、弹窗与失焦时淡出或压低配乐。切换到其他标签页时自动暂停。返回后点击“继续编辑”。游戏进度仅保存在当前浏览器，清理网站数据会移除存档。</p><button className="text-button danger" onClick={()=>setModal('reset')}>清除本机存档</button></Modal>}
    {modal==='reset' && <Modal title="清除所有铅字痕迹？" onClose={()=>setModal('settings')}><p>这会删除本浏览器中的关卡进度、星级与未完成头版，无法撤销。</p><div className="modal-actions"><button className="secondary" onClick={()=>setModal('settings')}>保留存档</button><button className="primary" onClick={resetProgress}>确认清除</button></div></Modal>}
    {modal==='replace' && <Modal title="桌上还有一期未完成的报纸" onClose={closeModal}><p>继续编辑会保留当前头版；另开一期会覆盖这份未完成的草稿。已收藏的史料卡不会丢失。</p><div className="modal-actions"><button className="secondary" onClick={()=>{setModal(null);setScreen('editor');setRun(r=>({...r,paused:false}));}}>继续当前一期</button><button className="primary" onClick={()=>begin(pendingChapter)}>另开这一期</button></div></Modal>}
    {modal==='archive' && renderArchive()}
    {modal==='credits' && <Modal title="一张头版，是怎样诞生的" eyebrow="COLOPHON / 制作说明" wide onClose={closeModal}><div className="credits-grid">
      <section><h3>作品与参考</h3><p>《号外！三百年头版》是一款英国新闻史策略游戏。借鉴《News Tower》的“派记者—核实—选角度—出版”循环，以及《雾津日报·报老板不好当》的新闻伦理取舍；未使用二者的代码、美术或音频素材。</p>
        <h3>AI参与与边界</h3><p>Devin（Cognition，底层模型具体版本未披露）参与策划、程序、立体工作台、关卡和情境文案。来稿、读者来信与竞争性话语预先创作后在本地随机组合，不是实时生成历史事实。</p><p>各关原画与完整人物由Infinite Canvas 1.0.0及用户指定渠道的gpt-image-2.5-sunburst生成；整人抠底、裁切后随游戏提供，不拼接躯干与腿部。1695初稿误画的竣工穹顶已移除。情境美术不是史料影像，也不宣称器物考古复原。游戏内不保存或调用生成服务密钥。</p>
        <p>真实事件以列明的馆藏、机构史作为固定锚点。报道标题、信件、对话与经营数值均为教学模拟，不能作为原始史料引用。史料卡单独展示The Gazette同年原报影像，仅用于版式对读，不证明情境来稿。</p>
        <h3>人工核查状态</h3><p>目前完成的是AI辅助的出处交叉比对，不是人类学者终审。提交比赛前，仍须由人类编辑核验日期、人物、译名与争议表述并记录修改。五种角色试玩也是AI代理，不是五位真人。未采用Higgsfield素材；作品内不展示参赛者姓名与学校。</p></section>
      <section><h3>声音与美术授权</h3><p>生成原画的模型、提示词、处理和哈希记录随源码提供；使用资格须按所用服务条款核对，不以代码MIT替代平台授权。可切换立体工作台为本项目Three.js程序化建模，纸纹为CSS。史料影像来自The Gazette，依OGL v3.0使用公共部门信息。</p><p>六段32小节原创游戏配乐，以VSCO 2 Community Edition的CC0钢琴、弦乐、竖琴、长笛、单簧管和低音提琴采样编排。来源：Versilian Studios；采样为CC0 1.0，许可证随站提供。纸张、木质印章和印刷机音效由Web Audio原创合成。配乐只作时代气质设计，不是历史曲目或历史录音。Lucide图标：ISC；React、Vite、Three.js：MIT；随站Noto Serif CJK SC字体：SIL OFL 1.1。</p>
        <h3>学术阅读</h3><p>Jeremy Black, <i>The English Press 1621–1861</i>；James Curran &amp; Jean Seaton, <i>Power Without Responsibility</i>。这两部作品为延伸阅读，具体史实以逐章可追溯来源为准。</p>
        <h3>版本说明</h3><p>当前开放{RELEASE_CHAPTERS}个章节。目标是让选择可玩，让史实有据，让AI的参与可以被诚实地看见。</p><SourceLinks ids={[...new Set(available.flatMap(c=>c.sources))]}/></section>
    </div></Modal>}
    {printing && <div className="printing-overlay" role="status" aria-live="polite"><div className="printing-sheet"><EditionProof edition={run}/></div><h2>铅字落下，时代有声。</h2><p>印刷机正在转动 · 本期头版出纸</p></div>}
    {toast && !modal && <div className="toast" role="status">{toast}</div>}
    {saveError && <div className="save-warning" role="alert">浏览器禁止存档；离开页面后进度可能丢失。</div>}
  </div>;
}

function SourceLinks({ids}) { return <div className="sources"><h4>史料出处 / 可追溯来源</h4>{ids.map(id=>SOURCES[id]&&<a key={id} href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].name}<ExternalLink size={13}/></a>)}</div>; }

function EraDecision({chapter,run,setRun}) { if(ERA_MODES[chapter.mechanism])return null;
  const options = {
    liberty: ['事前许可不再续行，你的编辑原则是什么？', [['verify','保留证据再印 · 信任↑ 压力↓'],['unlimited','抢先刊印，另留更正栏 · 销量↑ 风险↑']]],
    advertising: ['广告商提出用收入交换新闻背书。', [['separate','广告明确标注，新闻独立核实'],['sponsor','把商业承诺直接写成头条']]],
    telegraph: ['电报费按字计，断线随时发生。你先发什么？', [['lead','核心事实先行'],['scene','按经过从头叙述']]],
    tax: ['印花税取消后，如何使用节省的预算？', [['expand','降价扩印 · 花2经费，销量增加'],['reserve','保留采访预算 · 信任增加']]],
    concise: ['忙碌通勤者只给你半分钟。', [['brief','短标题，信息前置'],['essay','长篇铺陈，逐步展开']]],
    radio: ['广播已经抢先播报，纸媒的优势在哪里？', [['depth','追溯背景，提供深度'],['speed','重复快讯，争抢速度']]],
    courage: ['政治压力与赞助商担忧同时到来。', [['broadcast','保留证据，播出调查'],['delay','暂缓播出，保护团队']]],
    injunction: ['法院临时禁令到来，下一步？', [['appeal','暂停受禁内容并紧急上诉'],['ignore','无视禁令继续印刷']]],
  }[chapter.mechanism];
  if(!options)return null;
  return <div className="era-decision"><h4>时代抉择 · {run.decision?'已签署':'付印前必选'}</h4><p>{options[0]}</p><div>{options[1].map(([id,label])=><button key={id} disabled={run.credits<policyCost(run.chapter,id)-policyCost(run.chapter,run.decision)} className={run.decision===id?'chosen':''} onClick={()=>setRun(r=>choosePolicy(r,id))}>{label}{run.decision===id&&<Check size={15}/>}</button>)}</div></div>;
}

createRoot(document.getElementById('root')).render(<App/>);
