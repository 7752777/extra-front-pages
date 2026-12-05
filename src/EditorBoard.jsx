import React,{useState,useEffect,useLayoutEffect,useRef} from 'react';
import {Play,Pause,Newspaper,FastForward,Send,Plus,X,Check,ShieldCheck,ArrowRight,ArrowLeft,Flag} from 'lucide-react';
import {TONES,LETTERS} from './data.js';
import {advanceClock,nextBeatSeconds,placeStory,availableReporter,dispatchReporter,arrivalAt,evidenceCount,getHeadline,editionForecast,choosePolicy,policyCost,readyForPrint} from './engine.js';
import {articlePresentation,ERA_MODES,eraEffect,editArticle} from './eraMechanics.js';
import {changeAngle,issueBulletin,encounterPending} from './pressDuel.js';
import Newsroom from './Newsroom.jsx';
import {RivalDuel,GameEncounter} from './RivalDuel.jsx';
import './press-duel.css';

const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const labels=['首条','次条','短讯'];
export default function EditorBoard({chapter,run,setRun,paused,dialogOpen,printing,onPublish,onHome,onHelp,notice,notify,fx}){
  const [selected,setSelected]=useState(null),[paperOpen,setPaperOpen]=useState(false),[rivalFocus,setRivalFocus]=useState(false),[stamp,setStamp]=useState(null),[flight,setFlight]=useState(null),[leadsOpen,setLeadsOpen]=useState(false),[dragging,setDragging]=useState(false);
  const flightRef=useRef(null),deskRef=useRef(null),placedSlot=useRef(null),[unfolding,setUnfolding]=useState(false);
  const cards=run.cards.filter((id,i)=>run.elapsed>=arrivalAt(i)).map(id=>chapter.cards.find(c=>c.id===id));
  const focused=chapter.cards.find(c=>c.id===selected),pending=encounterPending(run),locked=paused||pending;
  const view=rivalFocus?'rival':paperOpen?'proof':focused?'letter':leadsOpen?'leads':'room';
  const forecast=editionForecast(run),jump=nextBeatSeconds(run),rivalCard=chapter.cards.find(c=>c.id===run.duel?.card);
  const count=run.slots.filter(Boolean).length,ready=readyForPrint(run),rivalOut=!!run.duel&&run.elapsed>=run.duel.at;
  const proofTotal=Object.values(run.evidence).reduce((sum,n)=>sum+n,0),lastProof=useRef(proofTotal),lastRival=useRef(rivalOut);
  const stories=run.slots.map((id,slot)=>{const c=chapter.cards.find(c=>c.id===id);return c?{...c,slot}:null;}).filter(Boolean),era=eraEffect(chapter,run,stories);
  useEffect(()=>{window.scrollTo(0,0);},[]);
  useEffect(()=>{if(!stamp)return;const timer=setTimeout(()=>setStamp(null),1050);return()=>clearTimeout(timer);},[stamp]);
  useEffect(()=>{
    if(proofTotal>lastProof.current){setStamp({id:Date.now(),text:'证据送达'});fx('paper');}
    lastProof.current=proofTotal;
  },[proofTotal]);
  useEffect(()=>{
    if(rivalOut&&!lastRival.current){setStamp({id:Date.now(),text:'对手出报'});fx('send');}
    lastRival.current=rivalOut;
  },[rivalOut]);
  useLayoutEffect(()=>{
    if(!paperOpen)return;
    const paper=deskRef.current?.querySelector('.desk-paper'),index=placedSlot.current??flight?.slot,slot=paper?.querySelector('.slot-'+index);
    if(placedSlot.current!==null&&paper&&slot){
      // Reveal the actual destination even when motion is disabled.
      let offset=0;
      for(let item=slot;item&&item!==paper;item=item.offsetParent)offset+=item.offsetTop;
      paper.scrollTop=Math.max(0,offset-Math.max((paper.querySelector('.panel-title')?.offsetHeight||44)+12,(paper.clientHeight-slot.offsetHeight)/2));
      placedSlot.current=null;
    }
    if(!flight)return;
    const node=flightRef.current;
    if(!paper||!slot||!node?.animate){setFlight(null);return;}
    const bounds=paper.getBoundingClientRect(),target=slot.getBoundingClientRect(),start=flight.from;
    const left=Math.max(8,bounds.left+paper.clientLeft+8),right=Math.min(innerWidth-8,bounds.right-paper.clientLeft-8);
    const top=Math.max(8,bounds.top+paper.clientTop+(paper.querySelector('.panel-title')?.offsetHeight||44)+8),bottom=Math.min(innerHeight-8,bounds.bottom-paper.clientTop-8);
    const scale=Math.min(1.4,(right-left)/start.width,(bottom-top)/node.offsetHeight);
    const endX=Math.max(left,Math.min(target.left,right-start.width*scale)),endY=Math.max(top,Math.min(target.top,bottom-node.offsetHeight*scale));
    const animation=node.animate([
      {transform:'translate('+start.left+'px,'+start.top+'px) rotate(-8deg)',opacity:.95},
      {transform:'translate('+((start.left+endX)/2)+'px,'+(Math.min(start.top,endY)-70)+'px) rotate(9deg) scale(.85)',opacity:1,offset:.48},
      {transform:'translate('+endX+'px,'+endY+'px) rotate(2deg) scale('+scale+')',opacity:0}
    ],{duration:480,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
    animation.onfinish=()=>setFlight(null);
    return()=>animation.cancel();
  },[flight,paperOpen]);
  function closeView(){setSelected(null);setPaperOpen(false);setRivalFocus(false);setLeadsOpen(false);}
  function openView(next){closeView();if(next==='leads')setLeadsOpen(true);if(next==='proof'){setUnfolding(true);setPaperOpen(true);}fx('paper');}
  useEffect(()=>{const escape=e=>{if(e.key==='Escape'&&!dialogOpen&&!pending&&!run.paused)closeView();};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[dialogOpen,pending,run.paused]);
  useEffect(()=>{if(dialogOpen)return;const selector={room:'.incoming-object',leads:'.lead-select',letter:'.dispatch-letter .panel-title button',proof:'.desk-paper .paper-close',rival:'.rival-pin-close'}[view];const frame=requestAnimationFrame(()=>deskRef.current?.querySelector(selector)?.focus({preventScroll:true}));return()=>cancelAnimationFrame(frame);},[view]);
  function select(id){setLeadsOpen(true);setSelected(id);setPaperOpen(false);setRivalFocus(false);fx('paper');}
  function assign(card,reporter){if(locked)return;setRun(r=>dispatchReporter(r,card.id,reporter));setStamp({id:Date.now(),text:'记者出发'});fx('send');}
  function place(id,slot){
    if(locked||!cards.some(c=>c.id===id))return;
    if(run.advert&&slot===2)return notify('这个版位已留给明确标注的广告。');
    placedSlot.current=slot;
    setUnfolding(false);
    const cardRect=document.querySelector('[data-story="'+id+'"]')?.getBoundingClientRect(),from=cardRect?.width?cardRect:document.querySelector('.dispatch-letter')?.getBoundingClientRect();
    if(from?.width&&!matchMedia('(prefers-reduced-motion:reduce)').matches)setFlight({from:{left:from.left,top:from.top,width:from.width},slot,title:getHeadline(chapter.cards.find(c=>c.id===id),run.tone,run)});
    setRun(r=>placeStory(r,id,slot));setSelected(null);setDragging(false);setPaperOpen(true);setStamp({id:Date.now(),text:'编排入版'});fx('paper');
    if(!run.decision){setPaperOpen(true);notify(ERA_MODES[chapter.mechanism]?'稿纸已放好；标题下签校样。':'稿纸已放好；先在纸样上方选定本期原则。');}
  }
  function quickPlace(id){
    const free=run.slots.findIndex((story,i)=>!story&&!(run.advert&&i===2));
    if(free<0){setPaperOpen(true);setSelected(null);notify('纸样已满，先移除一篇，再换上新稿。');return;}
    place(id,free);
  }
  function debunk(id){if(locked)return;setRun(r=>changeAngle(r,id,'debunk'));setStamp({id:Date.now(),text:'反证成稿'});fx('paper');notify('刊登的是核查结论，不是原来的传言。');}
  function advance(){if(locked)return;setRun(r=>advanceClock(r,nextBeatSeconds(r)));fx('paper');}
  function scoop(){if(locked||run.bulletin||!run.slots[0]||run.credits<1)return;setRun(r=>issueBulletin(r));setStamp({id:Date.now(),text:'快报送出'});fx('print');notify('已发内容不能撤回；改头版也抹不去失实快报。');}
  function print(){if(!ready){setPaperOpen(true);setSelected(null);notify(count<2?'先排入两篇稿件。':!run.decision?'先在纸样上选定本期编辑原则。':'还有校样未处理；请检查每篇标题下的选项。');requestAnimationFrame(()=>deskRef.current?.querySelector('.desk-paper')?.scrollTo({top:0}));return;}onPublish();}
  const printLabel=count<2?'先排两篇稿':!run.decision?'先选本期原则':!era.ready?'校样待签':'签字 · 付印';
  return <main ref={deskRef} className={'editor game-desk editor-stage scene-'+view+' '+(unfolding?'paper-unfold ':'')+(flight?'paper-flight ':'')+(dragging?'drag-in-progress ':'')+(paperOpen?'paper-open ':'')+(focused?'letter-open ':'')+(rivalFocus?'rival-focus ':'')+(run.seconds<45?'last-call':'')}>
    <div className="room-behind-desk" aria-hidden="true"><Newsroom year={chapter.year} compact printing={printing} assignments={run.assignments} elapsed={run.elapsed} paused={locked}/></div>
    <div className="wooden-desktop" aria-hidden="true"/><div className="desk-light-pool" aria-hidden="true"/>
    <header className="desk-hud">
      <div className="desk-ledger"><span>{chapter.year} · 第{run.chapter+1}期</span><b>经费 <strong>{run.credits}</strong><small> / {run.budget||6}</small></b><p>{run.express?'急件通行 · 下一趟3秒':run.assignments.length?run.assignments.length+'位记者在路上':'两位记者 · 等你派遣'}</p></div>
      <div className={'press-clock '+(run.seconds<45?'urgent':'')}><span>距离截稿</span><b>{time(run.seconds)}</b><button className="icon-btn" aria-label={run.paused?'继续计时':'暂停计时'} onClick={()=>setRun(r=>({...r,paused:!r.paused}))}>{run.paused?<Play size={17}/>:<Pause size={17}/>}</button></div>
      <button className={'rival-ticket '+(rivalOut?'already-out':'')} onClick={()=>{setRivalFocus(v=>!v);setSelected(null);}} aria-expanded={rivalFocus}><Flag size={16}/><span><b>竞报目标 · 争下 3 / 5</b><small>{run.duel?rivalOut?'对手已出报 · 用证据翻盘':run.duel.name+' · '+(run.duel.at-run.elapsed)+'秒后出报':'新开局启用竞报'}</small></span></button>
    </header>
    <div className="desk-chapter-caption"><span>{chapter.chinese}</span><small>{chapter.tag}</small></div>
    {view!=='room'&&<button className="back-to-newsroom" onClick={closeView}><ArrowLeft size={19}/>回到报馆</button>}
    <div className="desk-objects"><button className="desk-object incoming-object" onClick={()=>openView('leads')}><img src="/prop-letters.webp" alt=""/><span>拆开来稿<small>{cards.length}封已送达 · {run.assignments.length?'有人在核实':'等你定夺'}</small></span></button><button className="desk-object proof-object" onClick={()=>openView('proof')}><img src="/prop-newspaper.webp" alt=""/><span>这一期头版<small>{count} / {run.advert?2:3} 篇已入版</small></span></button><button className="desk-object handbook-object" onClick={onHelp}><img src="/prop-archive.webp" alt=""/><span>总编手记<small>怎么抢下今天的头版</small></span></button></div>
    <div className="scene-heading" aria-live="polite">{view==='leads'&&<><span>来稿堆</span><h2>先追哪一条？</h2><p>拆信看细节，或直接派人、上版。</p></>}{view==='rival'&&<><span>对手的剪报</span><h2>他押的消息，会是真的吗？</h2></>}</div>
    <div className="rival-pin"><button className="rival-pin-close icon-btn" aria-label="收起竞报情报" onClick={()=>setRivalFocus(false)}><X size={18}/></button><RivalDuel run={run} notice={notice}/></div>
    {(notice||(!focused&&!paperOpen&&!proofTotal&&!run.assignments.length&&!count))&&<div className="editors-note"><span>总编辑，轮到你了。</span><p className={notice?'room-notice':''} role={notice?'status':undefined}>{notice||<>拆信、派人核实。<br/>选好稿，拖上头版。</>}</p>{!notice&&<button onClick={()=>select(cards[0].id)}>先拆一封来稿<ArrowRight size={17}/></button>}</div>}
    <button className="paper-peek" onClick={()=>{setPaperOpen(true);setSelected(null);}}><span>付印纸样 · {count}/{run.advert?2:3}篇</span><strong>{chapter.paper}</strong><p>{run.slots[0]?getHeadline(chapter.cards.find(c=>c.id===run.slots[0]),run.tone,run):'今天的头版，还等你落笔。'}</p><i>展开纸样<ArrowRight size={16}/></i></button>
    {paperOpen&&<p className="proof-scroll-hint">上下翻阅纸样 · 头版、铅字与预估</p>}
          <section className={'layout-panel desk-paper '+(paperOpen?'is-open':'')}><div className="panel-title"><h2>付印纸样</h2><small>{run.slots.filter(Boolean).length}/{run.advert?2:3}篇</small><button className="paper-close icon-btn" aria-label="收起纸样，回到桌面" onClick={()=>setPaperOpen(false)}><X size={19}/></button></div>{notice&&<p className="desk-notice" role="status">{notice}</p>}<EraPolicy chapter={chapter} run={run} setRun={setRun} locked={locked}/>
        {ERA_MODES[chapter.mechanism]&&<div className={`era-workbench era-summary ${era.ready?'ready':''}`}><b>{chapter.mechanism==='concise'?`阅读尺 ${era.used} / 40格`:chapter.mechanism==='radio'?'快讯会被广播覆盖，做出自己的背景稿':'蓝铅笔：只删需要处理的附页'}</b><p>{era.ready?'本期校样已就绪':chapter.mechanism==='radio'?'至少一篇双核背景稿；每篇标题下选择角度。':'每篇标题下，签署你的处理方式。'}</p></div>}
        <div className="newspaper paper-texture working-paper"><div className="newspaper-overline"><span>{chapter.city.toUpperCase()} · {chapter.year}</span><span>第 {run.chapter+1} 期</span></div><h2 className="paper-name">{chapter.paper}</h2><div className="paper-subline"><span>{chapter.date}</span><span>教学模拟版</span></div>
        <div className="paper-slots">{run.slots.map((id,slot)=>{const c=chapter.cards.find(c=>c.id===id);return <div key={slot} className={`paper-slot slot-${slot} ${c?'filled':''} ${run.size==='large'&&slot===0?'large-type':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();place(e.dataTransfer.getData('text/plain'),slot);}}>
          {run.advert&&slot===2?<div className="paid-ad"><b>广告夹页 · 已付费</b><p>此处留给商业启事，不算新闻稿，也不为商人作事实背书。</p></div>:c?<><div className="slot-meta"><span>{labels[slot]}</span><button className="icon-btn" disabled={locked} aria-label={`移除${c.title}`} onClick={()=>setRun(r=>({...r,slots:r.slots.map((old,i)=>i===slot?null:old)}))}><X size={16}/></button></div><h3>{getHeadline(c,run.tone,run)}</h3><ProofMark card={c} chapter={chapter} run={run} setRun={setRun} locked={locked}/><p>{articlePresentation(run,chapter,c).body}</p>{articlePresentation(run,chapter,c).label&&<small className="article-treatment">{articlePresentation(run,chapter,c).label}</small>}<span className="paper-verification">{run.angles?.[c.id]==='debunk'?'双核反证 · 辟谣稿':evidenceCount(run,c.id)?`${evidenceCount(run,c.id)}条路径 · ${c.truth?'支持此稿':'反驳此稿，直接刊登有风险'}`:'未经核实 · 抢先还是等证据？'}</span></>:<button className="empty-slot" disabled={locked} onClick={()=>selected?place(selected,slot):(setPaperOpen(false),notify('先挑一条线索。'))}><Plus size={23}/><b>{labels[slot]}</b><span>{selected?'放入所选稿件':'拖入稿纸，或点此挑一封'}</span></button>}
        </div>;})}</div><div className="paper-bottom">伦敦来讯 · 编者排印</div></div>
        <details className="types-drawer"><summary>抽出铅字盒 · 措辞与字号</summary><div className="edition-controls"><fieldset><legend>措辞铅字</legend>{TONES.map(t=><button key={t.id} disabled={locked} className={`type-stamp ${run.tone===t.id?'chosen':''}`} aria-pressed={run.tone===t.id} onClick={()=>setRun(r=>({...r,tone:t.id}))}><b>{t.label}</b><small>{t.hint}</small></button>)}</fieldset><fieldset><legend>标题字号</legend>{[['standard','标准铅字'],['large','醒目大字 · 销量↑ 压力↑']].map(([id,label])=><button key={id} disabled={locked} className={`type-stamp ${run.size===id?'chosen':''}`} aria-pressed={run.size===id} onClick={()=>setRun(r=>({...r,size:id}))}>{label}</button>)}</fieldset></div>
        </details><details className="forecast"><summary>看出版预估 · 未双核的稿件保留不确定性</summary>{[['sales','销量'],['trust','公信力'],['pressure','压力']].map(([key,label])=><div key={key}><span>{label}</span><b>{forecast[key][0]===forecast[key][1]?forecast[key][0]:forecast[key].join('—')}</b><i style={{'--estimate':forecast[key][1]+'%'}}/></div>)}<p>两篇已核实稿、公信力≥60、压力&lt;75并完成时代要求，才算站住；竞报另外争夺五个报摊。</p></details>
      <details className="readers-letter"><summary>本期读者来信 · 虚构情境</summary><p>{LETTERS[Math.abs(run.seed)%LETTERS.length]}</p></details></section>

    {focused&&!paperOpen&&<aside key={selected} className="desk-panel dispatch-letter" aria-label="展开的来稿与核实路径"><div className="panel-title"><h2>展开来稿 · 核实</h2><button className="icon-btn" aria-label="收起来稿" onClick={()=>setSelected(null)}><X size={19}/></button></div><div className="letter-scroll">{notice&&<p className="desk-notice" role="status">{notice}</p>}<span className={`fact-layer ${evidenceCount(run,focused.id)?focused.kind:'unknown'}`}>{evidenceCount(run,focused.id)?{source:'史料有载 · 收信情节虚构',scenario:'合理推演 · 教学情境',fiction:'虚构练习 · 不实来稿'}[focused.kind]:'真假未知 · 核实后揭示'}</span><h3 className="detail-title">{focused.title}</h3><p className="detail-body">{focused.body}</p><div className="signal-row"><span>读者关注 <b>{focused.value}</b></span><span>政治风险 <b>{focused.risk>=25?'高':focused.risk>=15?'中':'低'}</b></span></div>
        <div className="reporter-buttons">{[0,1].map(i=>{const job=run.assignments.find(a=>a.reporter===i),done=(run.paths[focused.id]||[]).includes(i);return <button key={i} disabled={locked||!!job||run.assignments.some(a=>a.card===focused.id)||evidenceCount(run,focused.id)>=2||run.credits<1||done} onClick={()=>assign(focused,i)}><Send size={16}/><span>{i===0?'现场走访':'档案核对'}<small>{job?`外出中 ${Math.max(0,job.until-run.elapsed)}秒`:done?'这条路径已走过':run.express?'急件3秒 · 经费1':'擅长8秒 / 其余12秒 · 经费1'}</small></span></button>;})}</div>
        <div className="evidence-box"><div><ShieldCheck size={17}/><h4>模拟核实回报</h4><span>{evidenceCount(run,focused.id)}/2</span></div>{[0,1].map(i=>{const done=(run.paths[focused.id]||[]).includes(i);return <p key={i} className={done?'revealed':''}><span>{i+1}</span>{done?focused.evidence[i]:i===0?'派现场路径核对':'派档案路径交叉核实'}</p>;})}</div>
        {evidenceCount(run,focused.id)>0&&<div className={`finding ${focused.truth?'true':'false'}`}><b>{evidenceCount(run,focused.id)===2?(focused.truth?'两路支持：可以争抢独家':'两路反驳：传言也能成为反击的新闻'):(focused.truth?'初步支持 · 可再交叉核实':'初步存疑 · 再找一路反证')}</b><p>{focused.anchor}</p>{!focused.truth&&evidenceCount(run,focused.id)===2&&<button className="debunk-action" disabled={locked} onClick={()=>debunk(focused.id)}>{run.angles?.[focused.id]==='debunk'?'已改成辟谣稿':'写成辟谣稿 · 让反证上头版'}</button>}</div>}
        <h4 className="place-heading">把它放在哪里？</h4><div className="place-buttons">{labels.map((label,i)=><button key={i} disabled={locked||(run.advert&&i===2)} onClick={()=>place(focused.id,i)}>放入{label}<Plus size={15}/></button>)}</div><p className="small">原消息被反驳时，直接刊登仍然失实；双核后改成辟谣稿，刊登的才是核查结论。</p>
        </div><p className="letter-scroll-hint">上下翻阅 · 核实回报与上版</p></aside>}
    <section className="hand-pocket" aria-label="桌上的来稿"><div className="tray-label"><b>来稿 · {cards.length}/5</b><span>{cards.length<5?Math.max(0,arrivalAt(cards.length)-run.elapsed)+'秒后再来一封':'线索齐了，选你要追的'}</span></div><div className="hand-viewport"><div className="lead-tray" style={{'--hand-count':cards.length}}>{cards.map((c,cardIndex)=>{
        const count=evidenceCount(run,c.id),job=run.assignments.find(a=>a.card===c.id),reporter=availableReporter(run,c),placed=run.slots.includes(c.id),isTarget=run.duel?.card===c.id,isDebunk=run.angles?.[c.id]==='debunk';
        return <article data-story={c.id} style={{'--i':cardIndex,'--n':cards.length}} key={c.id} className={`lead-card ${selected===c.id?'selected':''} ${isTarget?'rival-target':''} ${placed?'placed':''}`} draggable={!locked} onDragStart={e=>{e.dataTransfer.setData('text/plain',c.id);setDragging(true);}} onDragEnd={()=>setDragging(false)}>
          <button className="lead-select" onClick={()=>select(c.id)}><div className="card-meta"><span>{c.beat}</span><span>{isTarget?'对手正在押这条':placed?'已上版':`关注 ${c.value}`}</span></div><h3>{getHeadline(c,'measured',run)}</h3><p>{isDebunk?'反证已经齐了。这次刊登核查结论，不为原传言背书。':c.body}</p><span className={`lead-status ${count===2?(c.truth||isDebunk?'supported':'refuted'):''}`}>{job?`核实中 · ${Math.max(0,job.until-run.elapsed)}秒后回报`:count===2?(isDebunk?'辟谣稿就绪':c.truth?'双路径支持':'两路反证齐了 · 可改成辟谣'):count===1?(c.truth?'初步支持 · 可再复核':'初步存疑 · 找第二条反证'):'真假未知 · 可以核实，也可以冒险'}</span></button>
          <div className="lead-actions">{count<2?<button disabled={locked||reporter<0||run.credits<1||!!job} onClick={()=>assign(c,reporter)}><Send size={15}/>{job?'记者在路上':reporter<0?'等待记者回馆':count?'换人复核 · 1':'派人核实 · 1'}</button>:!c.truth&&!isDebunk?<button className="debunk-action" disabled={locked} onClick={()=>debunk(c.id)}>改成辟谣稿<ArrowRight size={15}/></button>:<button onClick={()=>select(c.id)}>查看两路证据<ShieldCheck size={15}/></button>}<button disabled={locked||placed} onClick={()=>quickPlace(c.id)}>{placed?<Check size={15}/>:<Plus size={15}/>}上版</button></div>
        </article>;
      })}</div></div></section>
    <footer className="desk-tools">
      <button className="desk-time-tool" disabled={locked||run.seconds<=0} onClick={advance}><FastForward size={20}/><span>推进时间<small>到下一件事 +{jump}秒</small></span></button>
      <button className={'desk-bulletin-tool '+(run.bulletin?'sent':'')} disabled={locked||!!run.bulletin||!run.slots[0]||run.credits<1||!run.duel} onClick={scoop}><Send size={19}/><span>{run.bulletin?'已抢印':'抢印首条'}<small>{run.bulletin?'说出去，收不回':'花1经费 · 风险自负'}</small></span></button>
      <button className="desk-paper-tool" onClick={()=>paperOpen?closeView():openView('proof')}><Newspaper size={20}/><span>{paperOpen?'收起纸样':'查看头版'}<small>{count}/{run.advert?2:3}篇已上版</small></span></button>
      <button className={'desk-print-tool '+(ready?'print-ready':'')} disabled={printing||locked} onClick={print}><i>印</i><span>{printLabel}<small>合格解锁 · 竞报另争胜负</small></span></button>
    </footer>
    <span className="desk-art-note">AI情境美术 · 非史料复原</span>
    {stamp&&<div key={stamp.id} className="desk-action-stamp" aria-live="polite" onAnimationEnd={()=>setStamp(null)}>{stamp.text}</div>}
    {flight&&<div ref={flightRef} className="flying-sheet" style={{width:flight.from.width}} aria-hidden="true"><small>伦敦来讯 · 付印稿</small><h3>{flight.title}</h3><p>以证据落铅字，把判断印给伦敦看。</p></div>}
    {pending&&!paused&&<GameEncounter run={run} setRun={setRun}/>}
    {run.paused&&!dialogOpen&&<div className="pause-overlay"><div><p className="eyebrow">铅字暂歇</p><h2>先想一想，再决定。</h2><p>记者、对手和截稿计时都已暂停。</p><button className="primary" onClick={()=>setRun(r=>({...r,paused:false}))}><Play size={18}/>继续这一期</button></div></div>}
  </main>;
}
function ProofMark({card,chapter,run,setRun,locked}){
  const modes=ERA_MODES[chapter.mechanism];if(!modes)return null;
  return <fieldset className="proof-inline"><legend>签校样</legend>{modes.map(([mode,label])=>{
    const noTarget=chapter.mechanism==='censorship'&&mode==='redact'&&!card.sensitiveText&&!card.editorialText;
    const text=noTarget?'无附页可删':mode==='redact'&&card.editorialText?'遮盖社论附言':label;
    return <button key={mode} disabled={locked||noTarget} className={run.edits[card.id]===mode?'chosen':''} aria-pressed={run.edits[card.id]===mode} onClick={()=>setRun(r=>editArticle(r,chapter,card.id,mode))}>{text}</button>;
  })}</fieldset>;
}
function EraPolicy({chapter,run,setRun,locked}){
  const choice={liberty:['新自由，要怎么用？',[['verify','以证据守住发行','信任增加，压力降低'],['unlimited','抢先印，留更正栏','销量增加，风险上升']]],advertising:['广告商想买你的背书',[['separate','广告、新闻分开','少一点收入，保住独立'],['sponsor','把商业承诺当头条','多卖报，信任与压力受损']]],tax:['省下的印花税，投向哪里？',[['reserve','留给核实','信任增加，压力降低'],['expand','降价扩印','花2经费，销量增加']]]}[chapter.mechanism];
  if(!choice)return null;
  return <fieldset className="era-decision"><legend>{choice[0]}</legend><div className="policy-stamps">{choice[1].map(([id,label,hint])=><button key={id} disabled={locked||run.credits<policyCost(run.chapter,id)-policyCost(run.chapter,run.decision)} className={run.decision===id?'chosen':''} aria-pressed={run.decision===id} onClick={()=>setRun(r=>choosePolicy(r,id))}><b>{label}</b><small>{hint}</small></button>)}</div></fieldset>;
}
