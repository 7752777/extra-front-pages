// Original scores use CC0 acoustic samples; see AUDIO-MANIFEST.json.
// Mechanical effects are procedural sound, not sampled recordings.
let ctx,master,musicBus,effectsBus,noiseBuffer,musicSource,musicGain;
let enabled=false,clockTimer,stopTimer,themeToken=0,themeYear,loadedYear,loadedBuffer,loadingYear,loading,activeYear;
let mix={music:.7,effects:.8},mood={scene:'home',paused:false,hidden:false,ducked:false,urgency:0};
let nextPulse=0,pulseCount=0;
const tempos={1695:88,1785:96,1855:105,1896:114,1914:76,1922:108};
const clamp=value=>Math.max(0,Math.min(1,Number(value)||0));

export function setupAudio(volume=.25){
  if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)throw new Error('Audio is unavailable');
    ctx=new Audio();
    master=ctx.createGain();musicBus=ctx.createGain();effectsBus=ctx.createGain();
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-12;compressor.ratio.value=3;compressor.knee.value=12;
    musicBus.connect(compressor);effectsBus.connect(compressor);compressor.connect(master);master.connect(ctx.destination);
    noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const data=noiseBuffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  enabled=true;clearTimeout(stopTimer);
  master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(clamp(volume),ctx.currentTime,.06);
  ctx.resume().catch(()=>{});
  if(!clockTimer)clockTimer=setInterval(deadlinePulse,100);
  applyMix();
}
export function setVolume(value){
  if(master&&enabled)master.gain.setTargetAtTime(clamp(value),ctx.currentTime,.07);
}
export function setMix(music,effects){
  mix={music:clamp(music),effects:clamp(effects)};applyMix();
}
export function setAudioMood(next){
  mood={...mood,...next};applyMix();
}
function applyMix(){
  if(!ctx)return;
  const muted=mood.paused||mood.hidden;
  const scene=mood.scene==='editor'?1:mood.scene==='home'?.78:.65;
  musicBus.gain.setTargetAtTime(muted?0:mix.music*scene*(mood.ducked?.22:1),ctx.currentTime,.18);
  effectsBus.gain.setTargetAtTime(muted?0:mix.effects,ctx.currentTime,.08);
}
export function stopAudio(){
  enabled=false;clearInterval(clockTimer);clockTimer=null;
  if(!ctx)return;
  master.gain.setTargetAtTime(0,ctx.currentTime,.035);
  stopTimer=setTimeout(()=>{if(!enabled)ctx.suspend().catch(()=>{});},160);
}
export async function playMusic(year){
  if(!ctx||!enabled)return; // No context, request or autoplay before a gesture.
  year=tempos[Number(year)]?Number(year):1695;
  if(activeYear===year&&musicSource)return;
  const token=++themeToken;
  themeYear=year;
  try{
    if(loadedYear!==year&&loadingYear!==year){loadingYear=year;loading=fetch('/music/newsroom-'+year+'.mp3').then(response=>{
      if(!response.ok)throw new Error('The music file could not be loaded');
      return response.arrayBuffer();
    }).then(data=>ctx.decodeAudioData(data));}
    const buffer=loadedYear===year?loadedBuffer:await loading;
    if(token!==themeToken||!enabled)return;
    if(musicSource){musicGain.gain.setTargetAtTime(0,ctx.currentTime,.18);musicSource.stop(ctx.currentTime+.85);}
    loadedYear=year;loadedBuffer=buffer;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(musicBus);
    gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(1,ctx.currentTime+.8);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.start();activeYear=year;musicSource=source;musicGain=gain;nextPulse=ctx.currentTime+.1;pulseCount=0;
  }catch(error){if(token===themeToken&&enabled){themeYear=null;loadingYear=null;loading=null;throw error;}}
}
function noise(at,duration,frequency,gain,kind='bandpass'){
  if(!ctx||ctx.state!=='running')return;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),envelope=ctx.createGain();
  source.buffer=noiseBuffer;source.loop=true;filter.type=kind;filter.frequency.value=frequency;filter.Q.value=.65;
  envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(gain,at+.004);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
  source.connect(filter);filter.connect(envelope);envelope.connect(effectsBus);
  source.onended=()=>{source.disconnect();filter.disconnect();envelope.disconnect();};
  source.start(at,Math.random()*.5);source.stop(at+duration+.01);
}
function resonance(frequency,at,duration,gain=.1){
  const oscillator=ctx.createOscillator(),envelope=ctx.createGain();
  oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,at);
  envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(gain,at+.006);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
  oscillator.connect(envelope);envelope.connect(effectsBus);
  oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
  oscillator.start(at);oscillator.stop(at+duration+.02);
}
function wood(at,gain=.16){
  noise(at,.085,680,gain,'lowpass');resonance(94,at,.1,gain*.45);
}
function bell(frequency,at,gain=.09){
  [1,2.76,5.4].forEach((partial,i)=>resonance(frequency*partial,at,.55/(1+i*.4),gain/(1+i*4)));
}
function deadlinePulse(){
  if(!ctx||!enabled||ctx.state!=='running'||mood.paused||mood.hidden||mood.ducked||mood.scene!=='editor'||mood.urgency<=0)return;
  const now=ctx.currentTime;
  if(nextPulse<now)nextPulse=now+.025;
  const interval=60/(tempos[themeYear]||96)/2;
  while(nextPulse<now+.13){
    const strong=pulseCount++%4===0,gain=clamp(mood.urgency)*.14;
    noise(nextPulse,.038,strong?490:1700,gain*(strong?1:.4));
    if(strong)resonance(74,nextPulse,.12,gain*.38);
    nextPulse+=interval;
  }
}
export function sound(kind){
  if(!ctx||!enabled||ctx.state!=='running'||mood.hidden||mood.paused)return;
  const t=ctx.currentTime;
  if(kind==='paper'){
    noise(t,.12,1700,.2);noise(t+.07,.11,2900,.12);noise(t+.145,.09,1100,.08);
  }else if(kind==='send'){
    wood(t,.22);noise(t+.09,.12,1100,.08,'highpass');
  }else if(kind==='print'){
    for(let i=0;i<14;i++){wood(t+i*.13,i%2?.12:.23);noise(t+i*.13+.045,.065,1400,.08);}
    noise(t+.05,1.8,170,.12,'lowpass');noise(t+1.82,.3,2400,.18);
  }else if(kind==='verify'){
    wood(t,.07);[660,880].forEach((f,i)=>bell(f,t+.05+i*.13,.07));
  }else if(kind==='success'){
    [523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(f,t+i*.1,.055));
  }else if(kind==='fail'){
    wood(t,.2);resonance(146.83,t+.06,.5,.09);resonance(138.59,t+.1,.4,.05);
  }else{
    wood(t,.11);
  }
}
