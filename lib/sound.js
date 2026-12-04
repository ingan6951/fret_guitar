// 소리: 외부 음원 없이 Web Audio 로 줄을 튕기는 소리(Karplus-Strong)를 만들어 낸다.
// 순수 계산(freqOf·strumPlan)과 재생(playNote·strum·playMidis)을 같이 둔다. 소리가 꺼져 있거나
// 브라우저에 Web Audio 가 없으면 아무 일도 하지 않는다. 박자에 맞춘 자동 재생은 하지 않는다.
import {midiOf} from './staff.js';

export const freqOfMidi=m=>440*Math.pow(2,(m-69)/12);
// 실제로 나는 음높이(악보에 쓰는 것보다 한 옥타브 낮다)
export const freqOf=(s,f)=>freqOfMidi(midiOf(s,f));

export const STRUM_GAP=0.045; // 줄과 줄 사이 시간(초)
// 코드 폼(줄별 프렛, null=안 침) → 6번 줄부터 1번 줄 순서로 칠 음과 시작 시각
export function strumPlan(frets){
  const out=[];
  frets.forEach((f,s)=>{ if(f!==null&&f!==undefined) out.push({s,f,at:out.length*STRUM_GAP}); });
  return out;
}

// ----- 켜고 끄기 (이 기기에서만 기억) -----
const KEY='fretguide.sound';
let on=true;
try{ if(typeof localStorage!=='undefined'&&localStorage.getItem(KEY)==='off') on=false; }catch{}
export const isSoundOn=()=>on;
export function setSoundOn(v){ on=!!v; try{ localStorage.setItem(KEY,on?'on':'off'); }catch{} }

// 테스트에서 실제 소리 대신 어떤 소리가 요청됐는지 받아 보는 자리
export const sink={fn:null};

let ctx=null;
const cache=new Map();
function audio(){
  if(typeof window==='undefined') return null;
  if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return null;
    try{ ctx=new AC(); }catch{ return null; }
  }
  if(ctx.state==='suspended'&&ctx.resume) ctx.resume();
  return ctx;
}

// 줄 하나의 파형: 짧은 잡음을 지연선에 돌려 가며 평균을 내면 튕긴 줄처럼 울리다 사라진다
export function pluck(sr,freq,secs){
  const key=`${sr}:${freq.toFixed(2)}`;
  if(cache.has(key)) return cache.get(key);
  const N=Math.max(2,Math.round(sr/freq)),len=Math.floor(sr*secs),y=new Float32Array(len);
  let seed=1234567; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff*2-1; };
  let prev=0;
  for(let i=0;i<N;i++){ prev=0.5*prev+0.5*rnd(); y[i]=prev; } // 살짝 부드럽게 한 잡음
  for(let i=N;i<len;i++) y[i]=0.996*0.5*(y[i-N]+y[i-N+1<i?i-N+1:i-N]);
  const fade=Math.floor(sr*0.2);
  for(let i=0;i<fade;i++) y[len-1-i]*=i/fade;
  cache.set(key,y);
  return y;
}

function ring(c,freq,when,gain){
  const secs=1.8,data=pluck(c.sampleRate,freq,secs);
  const buf=c.createBuffer(1,data.length,c.sampleRate); buf.copyToChannel(data,0);
  const src=c.createBufferSource(); src.buffer=buf;
  const g=c.createGain(); g.gain.value=gain;
  src.connect(g); g.connect(c.destination); src.start(when);
}

function emit(ev,freqs,gap=0){
  if(!on) return;
  if(sink.fn){ sink.fn(ev); return; }
  const c=audio(); if(!c) return;
  const t=c.currentTime+0.01;
  freqs.forEach((fr,i)=>ring(c,fr,t+i*gap,0.5/Math.sqrt(Math.max(1,freqs.length))));
}

export const playNote=(s,f)=>emit({kind:'note',s,f},[freqOf(s,f)]);
export const strum=frets=>{ const p=strumPlan(frets); emit({kind:'strum',notes:p.map(x=>[x.s,x.f])},p.map(x=>freqOf(x.s,x.f)),STRUM_GAP); };
// 음 높이(MIDI) 여러 개를 차례로 (스케일 들어 보기)
export const playMidis=(ms,gap=0.33)=>emit({kind:'run',midis:ms},ms.map(freqOfMidi),gap);
