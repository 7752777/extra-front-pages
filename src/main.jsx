import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowLeft, BookOpen, Volume2, VolumeX, X, Clock3, Check, ShieldCheck, Send, Plus, Trash2, Pause, Play, HelpCircle, ChevronRight, ScrollText, RotateCcw, LockKeyhole, Newspaper, Settings2, Star, ExternalLink } from 'lucide-react';
import { CHAPTERS, RELEASE_CHAPTERS, SOURCES, TONES, LETTERS } from './data.js';
import { DURATION, freshRun, readSave, saveProgress, editionResult, completedProgress, readyForPrint, advanceClock } from './engine.js';
import EditorBoard from './EditorBoard.jsx';
import {RivalResult} from './RivalDuel.jsx';
import Newsroom from './Newsroom.jsx'; import {ERA_MODES} from './eraMechanics.js';
import {EditionProof,ArchivePrint} from './EditionProof.jsx';
import { setupAudio, setVolume, setMix, setAudioMood, sound, stopAudio, playMusic } from './audio.js';
import './style.css';
import './world.css';
import './desk.css';
import './theatre.css';
import HomeStage from './HomeStage.jsx';
import FirstEditionGuide from './FirstEditionGuide.jsx';

const available = CHAPTERS.slice(0, RELEASE_CHAPTERS); const lastYear=available[available.length-1].year;
const formatTime = s => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
function audioPreferences(){try{return JSON.parse(localStorage.getItem('extra-audio'))||{};}catch{return {};}}
function hasPractised(){try{return localStorage.getItem('extra-guide-v1')==='done';}catch{return false;}}

function Modal({ children, title, eyebrow, onClose, wide = false }) {
  const panel = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    panel.current?.focus();
    const key = e => {
      if (e.key === 'Escape' && onClose) onClose();
      if (e.key === 'Tab') {
        const focusable = Array.from(panel.current?.querySelectorAll('button:not(:disabled), a[href], input, select, summary, [tabindex="0"]')||[]).filter(node=>node.getClientRects().length);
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
  const [guideTarget,setGuideTarget] = useState('home');
  const [guideYear,setGuideYear] = useState(CHAPTERS[0].year);
  const [archiveChapter,setArchiveChapter] = useState(0);
  const [printing,setPrinting] = useState(false);
  const [result,setResult] = useState(null);
  const [printedRun,setPrintedRun] = useState(null);
  const [ethics,setEthics] = useState(null);
  const [resultView,setResultView] = useState('paper');
  useEffect(()=>{if(screen==='result')setResultView('paper');},[screen]);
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
  const notify = msg => { setToast(msg); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(()=>setToast(''),4200); };
  const fx = kind => { if(soundOn) sound(kind); };

  useEffect(() => {
    if (screen !== 'editor' || paused || !run) return;
    const timer = setInterval(() => setRun(r=>advanceClock(r)),1000);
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
  function begin(index) {
    clearTimeout(printTimer.current);printLocked.current=false;
    setRun(freshRun(index,Date.now(),progress.records?.[CHAPTERS[index-1]?.id])); setPrintedRun(null); setResult(null); setEthics(null); setScreen('editor'); setGuideTarget('start'); setGuideYear(CHAPTERS[index].year); setModal(hasPractised()?'briefing':'guide'); fx('paper');
  }
  function openGuide(target,year=chapter.year) {setGuideTarget(target);setGuideYear(year);setModal('guide');}
  function finishGuide(markDone=true) {if(markDone)try{localStorage.setItem('extra-guide-v1','done');}catch{}setModal(guideTarget==='help'?'help':null);}
  function requestBegin(index) {
    if (run) { setPendingChapter(index); setModal('replace'); }
    else begin(index);
  }
  function publish(auto = false) {
    if(!run||printing||printLocked.current) return;
    if(auto&&run.slots.filter(Boolean).length<2){setRun(null);setScreen('home');notify('截稿已到，未排满两篇稿件。本期未付印，请重新开工。');return;}
    if(run.slots.filter(Boolean).length<2 && !auto) return notify('先排入至少两篇稿件，再签字付印。');

    if(!auto && !readyForPrint(run)) { notify(ERA_MODES[chapter.mechanism]?'还有校样未处理或时代工位要求未达成；草稿已保留，请处理后再付印。':'先在头版下方完成“时代抉择”，再签字付印。'); requestAnimationFrame(()=>document.querySelector(ERA_MODES[chapter.mechanism]?'.era-workbench':'.era-decision')?.scrollIntoView({behavior:'smooth',block:'center'})); return; }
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
  function renderArchive() {
    const c = CHAPTERS[archiveChapter]; const unlocked = !!progress.completed[c.id];
    return <Modal title="新闻史长卷" eyebrow={`THE CHRONICLE · ${Object.keys(progress.completed).length} / ${RELEASE_CHAPTERS} 已收藏`} wide onClose={closeModal}>
      <div className="archive-layout"><nav className="timeline" aria-label="选择历史章节">{available.map((item,i)=><button key={item.id} onClick={()=>setArchiveChapter(i)} className={archiveChapter===i?'active':''}><b>{item.year}</b><span>{item.title}</span>{progress.completed[item.id]?<Check size={16}/>:<LockKeyhole size={15}/>}</button>)}</nav>
      <article className="history-card"><p className="eyebrow">{c.city} · {c.tag}</p><h3>{c.year} / {c.chinese}</h3>{unlocked?<><ArchivePrint year={c.year}/><p>{c.fact}</p><aside className="note"><b>别把历史讲简单了</b><p>{c.nuance}</p></aside><p className="small">人物：{c.people}</p><SourceLinks ids={c.sources}/></>:<div className="locked-history"><LockKeyhole size={30}/><h4>先做出这一期头版</h4><p>通过关卡即解锁史料与下一期；伦理问题不影响得分。</p><p className="small">章节机制：{c.rule}</p><SourceLinks ids={c.sources}/></div>}</article></div>
    </Modal>;
  }

  return <div className={`app theatrical screen-${screen} era-${Number(chapter.year)<1800?'colonial':Number(chapter.year)<1900?'industrial':'modern'}`}>
    <header className="topbar"><button className="wordmark" aria-label="返回编辑部首页" onClick={()=>{if(printing)return;setModal(null);setScreen('home');}}><span>Extra!</span><i>号外</i></button><span className="topbar-center">一部可以亲手排版的英国新闻史</span><nav aria-label="主导航"><button disabled={!!run?.paused||printing} onClick={()=>setModal('archive')}><BookOpen size={17}/><span>新闻史长卷</span></button><button disabled={!!run?.paused||printing} onClick={()=>setModal('credits')}><span>制作说明</span></button><button className="icon-btn" disabled={!!run?.paused||printing} onClick={()=>setModal('settings')} aria-label="声音与设置">{soundOn?<Volume2 size={18}/>:<VolumeX size={18}/>}</button></nav></header>
    {screen==='home' && <HomeStage progress={progress} run={run} onContinue={()=>{setScreen('editor');setRun(r=>({...r,paused:false}));}} onBegin={requestBegin} onHelp={year=>openGuide('home',year)} onArchive={()=>setModal('archive')}/>}

    {screen==='editor' && run && <EditorBoard chapter={chapter} run={run} setRun={setRun} paused={paused} dialogOpen={!!modal} printing={printing} onPublish={publish} onHome={()=>setScreen('home')} onHelp={()=>setModal('help')} notice={modal?'':toast} notify={notify} fx={fx}/>}

    {screen==='result' && result && <main data-view={resultView} className={`result-page ${result.duel?'with-duel':''}`}><p className="eyebrow">EDITION CLOSED · {chapter.year} · {chapter.city}</p><div className="result-heading"><div><h1>{result.label}</h1><p className="result-stars" aria-label={`${result.stars}星`}>{'★'.repeat(result.stars)}{'☆'.repeat(3-result.stars)}</p><p>{result.passed?'你给了这一天，一个值得留下的版本。':'头版已经付印，但证据与取舍还可以做得更好。'}</p></div><div className={`result-stamp ${result.passed?'':'retry'}`}>{result.passed?'付印合格':'待重编'}<span>EDITOR’S VERDICT</span></div></div><nav className="result-scenes" aria-label="出版后的场景">{[['paper','这一期头版'],['street','去看报摊'],['history','历史与选择']].map(([view,label])=><button key={view} aria-pressed={view===resultView} onClick={()=>{setResultView(view);window.scrollTo(0,0);}}>{label}</button>)}</nav><RivalResult edition={printedRun} result={result}/><section className="published-spread"><div><p className="eyebrow">你亲手排出的这一期</p><EditionProof edition={printedRun}/></div><aside><p className="eyebrow">与原报相遇</p><ArchivePrint year={chapter.year}/></aside></section><div className="result-grid"><section><div className="result-metrics"><Metric label="销量热度" value={result.sales} kind="sales" detail="游戏模拟指数，非历史发行量"/><Metric label="公信力" value={result.trust} kind="trust" detail="证据与措辞累积的读者信任"/><Metric label="政治压力" value={result.pressure} kind="pressure" detail="越高越承压，不等于道德失败"/></div><div className="edition-review"><h3>本期回声</h3>{result.notes.length?result.notes.map((note,i)=><p key={i}>{note}</p>):<p>{printedRun.tone==='watchdog'?'追问需要证据，压力也不会因报道属实自动消失。':'证据与措辞一起决定这张头版能否站得住。'}</p>}<p className="small">达标条件：{chapter.objective} 数值与因果为教学设计，不是历史测量。</p></div><div className="history-reveal"><p className="eyebrow">HISTORY, NOT REWRITTEN</p><h2>真实的历史，走向了哪里？</h2><p>{chapter.fact}</p><aside className="note"><b>一个重要的分寸</b><p>{chapter.nuance}</p></aside><SourceLinks ids={chapter.sources}/></div></section><aside className="ethics-card"><p className="eyebrow">BEYOND THE HEADLINE</p><span className="large-quote">“</span><h2>{chapter.ethics}</h2><p className="small">没有标准答案。你的选择不会影响得分。</p><div className="ethics-choices">{chapter.choices.map((choice,i)=><button key={i} className={ethics===i?'chosen':''} onClick={()=>finishEthics(i)}>{choice}{ethics===i?<Check size={18}/>:<ArrowRight size={18}/>}</button>)}</div>{ethics!==null && <div className="actual-choice"><b>历史回顾与讨论</b><p>{chapter.actual}</p></div>}<div className="mastery-note"><b>{result.passed?'通关已自动保存，伦理题可稍后思考。':'需重编：至少两篇已核实稿、公信力60、压力低于75、完成本期时代要求。'}</b>{result.mastery.length>0&&<p>三星还需：{result.mastery.join('；')}。</p>}</div></aside></div><div className="result-actions">{result.passed && printedRun.chapter+1<RELEASE_CHAPTERS?<button className="primary" onClick={()=>begin(printedRun.chapter+1)}>走进下一间编辑部<ArrowRight size={18}/></button>:result.passed?<button className="primary" onClick={()=>{setScreen('summary');window.scrollTo(0,0);}}>本卷完成 · 查看总结<BookOpen size={18}/></button>:null}<button className="secondary" onClick={()=>begin(printedRun.chapter)}><RotateCcw size={16}/>重新编这一期</button><button className="text-button" onClick={()=>{setScreen('home');setRun(null);}}>返回编辑部首页<ArrowLeft size={16}/></button></div></main>}

    {screen==='summary'&&<main className="campaign-summary"><p className="eyebrow">英国卷 · {RELEASE_CHAPTERS}期伦敦头版</p><h1>自由、独立，与读者。</h1><p>从1695走到{lastYear}，制度、成本、读者与媒介不断改变一张头版。</p><div className="summary-grid">{available.map((c,i)=><article key={c.id}><span>{c.year}</span><h2>{c.title}</h2><b>{'★'.repeat(progress.completed[c.id]||0)}</b><p>{c.fact}</p>{progress.records?.[c.id]&&<p>销量{progress.records[c.id].sales} · 公信力{progress.records[c.id].trust} · 压力{progress.records[c.id].pressure}</p>}<button className="secondary" onClick={()=>requestBegin(i)}>重编本期</button><SourceLinks ids={c.sources}/></article>)}</div><button className="primary" onClick={()=>setScreen('home')}>回到编辑部 <ArrowRight size={18}/></button></main>}
    {modal==='guide' && <Modal title="开工前，先试三个动作" eyebrow={guideYear+' · 伦敦报馆 · 操作练习'} onClose={()=>finishGuide(false)}><FirstEditionGuide year={guideYear} onDone={()=>finishGuide()} finishLabel={guideTarget==='start'?'正式开工':guideTarget==='help'?'回到手记':'回到报馆'}/></Modal>}
    {modal==='briefing' && <Modal title={chapter.title} eyebrow={chapter.year+' · '+chapter.city} onClose={closeModal}><div className="briefing-duel"><h3>{chapter.subtitle}</h3><p>你是今天的编辑。先拆信、核实，再把两篇查过的稿件排进头版。</p><button className="primary full" onClick={closeModal}>开始这一期<ArrowRight size={18}/></button><button className="text-button" onClick={()=>openGuide('start')}>先跟着做一遍</button><details><summary>需要时再看：本期规则与竞报</summary><p>{chapter.intro}</p><p>{chapter.rule}</p><p>{run?.duel?.name||'对手报馆'}正在编报。你有两位记者和 {run?.credits} 份经费；合格即可解锁，再赢下五个报摊中的三个，才算赢了竞报。点“推进时间”可等到下一件事，对手也会前进。</p><p>历史锚点有出处；对手、来稿、场景与经营因果为虚构教学设计。操作词是现代教学术语，画面不是史料复原。</p></details></div></Modal>}
    {modal==='help' && <Modal title="不是全查，是选对路线。" eyebrow="总编辑的几招" onClose={closeModal}><button className="secondary full" onClick={()=>openGuide('help')}>跟着做一遍 · 拆信、核实、上版<ArrowRight size={18}/></button><ol className="quick-guide"><li><b>直接在来稿上派人</b><span>一份经费核实一次。两位记者走不同路径，才能完成双核；记者在路上时继续处理别稿，或推进到下一件事。</span></li><li><b>对手的消息，也可能是你的机会</b><span>对手那条标红了。两路反证齐全后，把原传言改成“辟谣稿”再上版，会按核查结论结算；直接刊登传言仍会损失信誉。</span></li><li><b>抢印，是真的把话说出去</b><span>先排一篇首条，就可花1经费抢印快报，不必等整期。先于对手且消息属实有额外销量；失实会反噬，换头版也不能撤回。</span></li><li><b>来人敲门时，预算和版位都是筹码</b><span>每期有一次随机机遇。可以卖广告夹页换经费、购买急件通行或预订发行位置，也可以拒绝。抉择时暂停，后果会明写。</span></li><li><b>头版还是要经得住追问</b><span>至少两篇已核实稿、公信力≥60、压力低于75并完成时代要求，才算合格；再以证据、销量和速度争五个报摊。1896在标题下压稿，1914审阅附页，1922制作至少一篇双核背景稿。</span></li><li><b>历史不会被竞报输赢改写</b><span>对手报馆、发行竞赛与分数均为教学设计，不是当年的真实发行史；真实史料与分层标签可在付印后和长卷中查阅。</span></li></ol><button className="primary full" onClick={closeModal}>回去，把这期编好<ArrowRight size={18}/></button></Modal>}
    {modal==='settings' && <Modal title="编辑部设置" onClose={closeModal}><div className="settings-row"><div><h3>声音与原创配乐</h3><p>六段原创时代配乐，采用CC0真实乐器采样；纸张与印刷音效原创合成。</p></div><button className="secondary" onClick={toggleSound}>{soundOn?<Volume2 size={18}/>:<VolumeX size={18}/>} {soundOn?'已开启':'开启声音'}</button></div><label className="volume-label">总音量 <b>{Math.round(volume*100)}%</b><input type="range" min="0" max="1" step=".05" value={volume} onChange={e=>{const v=Number(e.target.value);setVolumeState(v);setVolume(v);}}/></label><label className="volume-label">时代配乐 <b>{Math.round(musicVolume*100)}%</b><input aria-label="时代配乐音量" type="range" min="0" max="1" step=".05" value={musicVolume} onChange={e=>setMusicVolume(Number(e.target.value))}/></label><label className="volume-label">报馆音效 <b>{Math.round(effectsVolume*100)}%</b><input aria-label="报馆音效音量" type="range" min="0" max="1" step=".05" value={effectsVolume} onChange={e=>setEffectsVolume(Number(e.target.value))}/></label><p className="small">截稿前60秒叠入印刷脉冲；暂停、弹窗与失焦时淡出或压低配乐。切换到其他标签页时自动暂停。返回后点击“继续编辑”。游戏进度仅保存在当前浏览器，清理网站数据会移除存档。</p><button className="text-button danger" onClick={()=>setModal('reset')}>清除本机存档</button></Modal>}
    {modal==='reset' && <Modal title="清除所有铅字痕迹？" onClose={()=>setModal('settings')}><p>这会删除本浏览器中的关卡进度、星级与未完成头版，无法撤销。</p><div className="modal-actions"><button className="secondary" onClick={()=>setModal('settings')}>保留存档</button><button className="primary" onClick={resetProgress}>确认清除</button></div></Modal>}
    {modal==='replace' && <Modal title="桌上还有一期未完成的报纸" onClose={closeModal}><p>继续编辑会保留当前头版；另开一期会覆盖这份未完成的草稿。已收藏的史料卡不会丢失。</p><div className="modal-actions"><button className="secondary" onClick={()=>{setModal(null);setScreen('editor');setRun(r=>({...r,paused:false}));}}>继续当前一期</button><button className="primary" onClick={()=>begin(pendingChapter)}>另开这一期</button></div></Modal>}
    {modal==='archive' && renderArchive()}
    {modal==='credits' && <Modal title="一张头版，是怎样诞生的" eyebrow="COLOPHON / 制作说明" wide onClose={closeModal}><div className="credits-grid">
      <section><h3>作品与参考</h3><p>《号外！三百年头版》是一款英国新闻史策略游戏。借鉴《News Tower》的“派记者—核实—选角度—出版”循环，以及《雾津日报·报老板不好当》的新闻伦理取舍；未使用二者的代码、美术或音频素材。</p>
        <h3>AI参与与边界</h3><p>Devin（Cognition，底层模型具体版本未披露）参与策划、程序、立体工作台、关卡和情境文案。来稿、读者来信与竞争性话语预先创作后在本地随机组合，不是实时生成历史事实。</p><p>各关原画与完整人物由Infinite Canvas 1.0.0及用户指定渠道的gpt-image-2.5-sunburst生成；整人抠底、裁切后随游戏提供，不拼接躯干与腿部。1695初稿误画的竣工穹顶已移除。情境美术不是史料影像，也不宣称器物考古复原。游戏内不保存或调用生成服务密钥。</p>
        <p>真实事件以列明的馆藏、机构史作为固定锚点。报道标题、信件、对话与经营数值均为教学模拟，不能作为原始史料引用。史料卡单独展示The Gazette同年原报影像，仅用于版式对读，不证明情境来稿。</p>
        <h3>人工核查状态</h3><p>目前完成的是AI辅助的出处交叉比对，不是人类学者终审。提交比赛前，仍须由人类编辑核验日期、人物、译名与争议表述并记录修改。五种角色试玩也是AI代理，不是五位真人。未采用Higgsfield素材；作品内不展示参赛者姓名与学校。</p></section>
      <section><h3>声音与美术授权</h3><p>生成原画的模型、提示词、处理和哈希记录随源码提供；使用资格须按所用服务条款核对，不以代码MIT替代平台授权。原画加载失败时的备用立体背景为本项目Three.js程序化建模，纸纹为CSS。史料影像来自The Gazette，依OGL v3.0使用公共部门信息。</p><p>六段32小节原创游戏配乐，以VSCO 2 Community Edition的CC0钢琴、弦乐、竖琴、长笛、单簧管和低音提琴采样编排。来源：Versilian Studios；采样为CC0 1.0，许可证随站提供。纸张、木质印章和印刷机音效由Web Audio原创合成。配乐只作时代气质设计，不是历史曲目或历史录音。Lucide图标：ISC；React、Vite、Three.js：MIT；随站Noto Serif CJK SC字体：SIL OFL 1.1。</p>
        <h3>学术阅读</h3><p>Jeremy Black, <i>The English Press 1621–1861</i>；James Curran &amp; Jean Seaton, <i>Power Without Responsibility</i>。这两部作品为延伸阅读，具体史实以逐章可追溯来源为准。</p>
        <h3>版本说明</h3><p>当前开放{RELEASE_CHAPTERS}个章节。目标是让选择可玩，让史实有据，让AI的参与可以被诚实地看见。</p><SourceLinks ids={[...new Set(available.flatMap(c=>c.sources))]}/></section>
    </div></Modal>}
    {printing && <div className="printing-overlay" role="status" aria-live="polite"><div className="printing-sheet"><EditionProof edition={run}/></div><h2>铅字落下，时代有声。</h2><p>印刷机正在转动 · 本期头版出纸</p></div>}
    {toast && !modal && <div className="toast" role="status">{toast}</div>}
    {saveError && <div className="save-warning" role="alert">浏览器禁止存档；离开页面后进度可能丢失。</div>}
  </div>;
}

function SourceLinks({ids}) { return <div className="sources"><h4>史料出处 / 可追溯来源</h4>{ids.map(id=>SOURCES[id]&&<a key={id} href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].name}<ExternalLink size={13}/></a>)}</div>; }

createRoot(document.getElementById('root')).render(<App/>);
