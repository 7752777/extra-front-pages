import React, {useState} from 'react';
import {ArrowRight, Check, Send, ShieldCheck} from 'lucide-react';
import './guide.css';

const openings = {
  1695: '旧许可法未获续行，出版空间扩大，但出版后仍会被追责。',
  1785: '新日报刚刚创刊，广告与新闻挤在同一张纸上。',
  1855: '强制报纸印花税废除了。要扩印抢读者，还是留钱查清消息？',
  1896: '半便士的《每日邮报》走上街头，简明短稿争夺更多读者。',
  1914: '战争改变了报馆。发布之前，还要审看可能暴露行动的细节。',
  1922: '每日广播开播。只追快讯，还是让纸报解释得更深？'
};

export default function FirstEditionGuide({year, onDone, finishLabel}) {
  const [step, setStep] = useState(0);
  const [opened, setOpened] = useState(false);
  const [paths, setPaths] = useState([]);
  const [placed, setPlaced] = useState(false);
  const ready = step === 0 || (step === 1 && opened) || (step === 2 && paths.length === 2) || (step === 3 && placed);
  const titles = ['今天，这张报由你来编。', '拆信，不等于相信。', '换一条路，再核对一次。', placed ? '第一条，已经上版。' : '核实过了，再放上头版。'];
  const copy = [
    openings[year] + '你接下伦敦报馆的这一期。先试三个动作，把来信变成有证据的头版。',
    opened ? '“码头恢复通行”只是来信的说法，还不是事实。下一步，派人去找证据。' : '点一下信封，看看来信说了什么。先读，再决定要不要追这条消息。',
    '分别点两条核实路径。两个来源相互支持，比同一条传言重复两次更可靠。',
    placed ? '正式局要排两篇核实稿，完成纸样上的本期要求，再签字付印。竞报与抢印可以稍后翻手记，不必一次记住。' : '点“放入首条”，让查过的消息成为报纸的一部分。手机不用拖，也能用按钮上版。'
  ];
  return <div className="first-edition-guide">
    <div className="guide-progress" aria-label="操作练习进度">
      {['拆信', '核实', '上版'].map((label, i) => <span key={label} aria-current={step === i + 1 ? 'step' : undefined} className={step > i + 1 ? 'done' : ''}>{step > i + 1 ? <Check size={14}/> : <b>{i + 1}</b>}{label}</span>)}
      <small>不计时</small>
    </div>
    <div className="guide-stage">
      {step === 0 && <img className="guide-letters" src="/prop-letters.webp" alt="桌上等待拆开的来信"/>}
      {step === 1 && (!opened ? <button className="guide-envelope" onClick={() => setOpened(true)}><img src="/prop-letters.webp" alt=""/><span>拆开这封来信</span></button> : <article className="guide-letter"><small>练习来信 · 完全虚构</small><h3>码头恢复通行</h3><p>来信称，今天已有船只通过码头。</p><b>尚未核实</b></article>)}
      {step === 2 && <div className="guide-evidence">
        {[['现场走访', '现场记录：已有船只通过。'], ['档案核对', '码头登记：通行记录相符。']].map(([label, finding], i) => <div key={label}><button disabled={paths.includes(i)} onClick={() => setPaths(old => old.includes(i) ? old : [...old, i])}>{paths.includes(i) ? <Check size={16}/> : <Send size={16}/>} {label}</button><p>{paths.includes(i) ? finding : '点此取得练习回报'}</p></div>)}
        <strong role="status"><ShieldCheck size={17}/>{paths.length}/2 · {paths.length === 2 ? '两路支持' : paths.length ? '初步支持，再找一路' : '等待证据'}</strong>
        <small>练习立即回报；正式局需等记者回馆，或点“推进时间”。</small>
      </div>}
      {step === 3 && <article className={'guide-proof ' + (placed ? 'is-placed' : '')}><small>操作练习 · 不计入本期</small><h3>练习头版</h3>{placed ? <><h4>码头恢复通行</h4><span><Check size={17}/>已上版 · 两路核实</span></> : <button onClick={() => setPlaced(true)}>把核实稿放入首条<ArrowRight size={17}/></button>}</article>}
    </div>
    <div className="guide-copy" aria-live="polite"><h3>{titles[step]}</h3><p>{copy[step]}</p></div>
    <div className="guide-actions">
      <button className="primary" disabled={!ready} onClick={() => step === 3 ? onDone() : setStep(step + 1)}>{step === 0 ? '开始练习' : step === 3 ? finishLabel : '下一步'}<ArrowRight size={17}/></button>
      <button className="text-button" onClick={onDone}>跳过练习</button>
    </div>
    <p className="guide-footnote">只练操作，不花经费，不改变本期稿件与进度。</p>
  </div>;
}
