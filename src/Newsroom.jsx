import React, { lazy, Suspense, useState } from 'react';

function UnavailableWorkshop(){return <div className="newsroom-world"><div className="world-fallback"><b>立体场景未能启动</b><span>你仍可使用下方编辑工作台。</span></div></div>;}
const Workshop3D=lazy(()=>import('./Workshop3D.jsx').catch(()=>({default:UnavailableWorkshop})));
const SCENES={
  '1695':{name:'烛火中的伦敦印坊',light:'candle'},
  '1785':{name:'创刊日的印字间',light:'morning'},
  '1855':{name:'蒸汽与廉价报纸',light:'steam'}, '1896':{name:'通勤者的半分钟',light:'morning'}, '1914':{name:'蓝铅笔下的战时消息',light:'candle'}, '1922':{name:'无线电与背景案头',light:'steam'},
};

function ReporterJourney({assignment,year,elapsed}){
  // The engine ticks whole seconds: travel must finish before its earliest
  // completion tick, then hold the desk pose until the evidence arrives.
  const [duration]=useState(()=>Math.max(0,assignment.until-elapsed-1));
  return <img className={`scene-runner runner-${assignment.reporter}`} src={`/newsroom-staff-${year}-${assignment.reporter}.webp`} alt="" aria-hidden="true" style={{'--trip':`${duration}s`}}/>;
}

export default function Newsroom({year='1695',printing=false,compact=false,assignments=[],elapsed=0,paused=false,onStation}){
  const [model,setModel]=useState(false);
  const era=SCENES[year]?year:'1695',scene=SCENES[era];
  return <div className={`newsroom-portal ${compact?'compact':''} ${printing?'is-printing':''} ${paused?'is-paused':''}`}>
    {model?<Suspense fallback={<div className="world-loading">正在打开立体工作台…</div>}><Workshop3D year={era} printing={printing} compact={compact} assignments={assignments} paused={paused&&!printing} onStation={onStation}/></Suspense>:<div className={`newsroom-world painted-world light-${scene.light}`}>
      <img className="scene-painting" src={`/newsroom-${era}.webp`} srcSet={`/newsroom-${era}-960.webp 960w, /newsroom-${era}.webp 1920w`} sizes="100vw" width="1920" height="768" decoding="async" fetchPriority="high" alt={`${era}年${scene.name}：完整人物、排字桌和印刷机。AI情境插画，非原始史料。`} onError={()=>setModel(true)}/>
      <div className="scene-light" aria-hidden="true"/>
      <div className="scene-atmosphere" aria-hidden="true"/>
      {onStation&&<div className="scene-hotspots" aria-label="场景交互">{[['inbox','来稿匣'],['desk','记者桌'],['print','印刷间']].map(([station,label])=><button key={station} aria-label={`在场景中打开${label}`} onClick={()=>onStation(station)}><span>{label}</span></button>)}</div>}
      {assignments.map(a=><ReporterJourney key={`${a.reporter}-${a.card}-${a.until}`} assignment={a} year={era} elapsed={elapsed}/>)}
      <span className="world-location">LONDON · {era}<i>{scene.name}</i></span>
      <span className="scene-provenance">AI情境美术 · 非史料复原</span>
      {onStation&&<nav className="world-stations" aria-label="报馆工作站">
        <button onClick={()=>onStation('inbox')}><i>01</i>来稿匣<span>收下新线索</span></button>
        <button onClick={()=>onStation('desk')}><i>02</i>记者桌<span>{assignments.length?`${assignments.length}位记者核实中`:'派人走一趟'}</span></button>
        <button onClick={()=>onStation('print')}><i>03</i>印刷间<span>{printing?'印刷机运转中':'让头版见报'}</span></button>
      </nav>}
    </div>}
    <button className="scene-style-toggle" disabled={paused} onClick={()=>setModel(v=>!v)} aria-pressed={model}>{model?'插画场景':'立体工作台'}</button>
  </div>;
}
