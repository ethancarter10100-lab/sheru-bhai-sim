
// Procedural Web Audio SFX — no downloads.
let ctx=null, engineOsc=null, engineGain=null, ambGain=null;
function ensure(){
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
}
function noiseBuffer(){
  const len=ctx.sampleRate*0.6,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  return buf;
}
export function sfxCash(){
  try{ensure();const t=ctx.currentTime;
    for(let i=0;i<7;i++){
      const src=ctx.createBufferSource();src.buffer=noiseBuffer();
      const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=3800;
      const g=ctx.createGain();const at=t+i*0.09;
      g.gain.setValueAtTime(0.16,at);g.gain.exponentialRampToValueAtTime(0.001,at+0.16);
      src.connect(f).connect(g).connect(ctx.destination);src.start(at);src.stop(at+0.2);
    }}catch(e){}
}
export function sfxCoin(){
  try{ensure();const t=ctx.currentTime;
    [1318,1760].forEach((fr,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.value=fr;
      g.gain.setValueAtTime(0.12,t+i*0.07);
      g.gain.exponentialRampToValueAtTime(0.001,t+i*0.07+0.28);
      o.connect(g).connect(ctx.destination);o.start(t+i*0.07);o.stop(t+i*0.07+0.3);
    });}catch(e){}
}
export function sfxGate(){
  try{ensure();const t=ctx.currentTime;
    const src=ctx.createBufferSource();src.buffer=noiseBuffer();src.loop=true;
    const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=2;
    const g=ctx.createGain();
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.10,t+0.25);
    g.gain.exponentialRampToValueAtTime(0.001,t+1.5);
    src.connect(f).connect(g).connect(ctx.destination);src.start(t);src.stop(t+1.6);
  }catch(e){}
}
export function setEngine(on,speedRatio){
  try{
    if(on){
      ensure();
      if(!engineOsc){
        engineOsc=ctx.createOscillator();engineOsc.type='sawtooth';
        const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=520;
        engineGain=ctx.createGain();engineGain.gain.value=0;
        engineOsc.connect(f).connect(engineGain).connect(ctx.destination);
        engineOsc.start();
      }
      engineOsc.frequency.value=52+Math.abs(speedRatio)*165;
      engineGain.gain.value=0.028+Math.abs(speedRatio)*0.05;
    }else if(engineGain)engineGain.gain.value=0;
  }catch(e){}
}
export function startAmbience(){
  try{ensure();if(ambGain)return;
    const src=ctx.createBufferSource();src.buffer=noiseBuffer();src.loop=true;
    const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=900;
    ambGain=ctx.createGain();ambGain.gain.value=0.012; // fountain hush
    src.connect(f).connect(ambGain).connect(ctx.destination);src.start();
  }catch(e){}
}
