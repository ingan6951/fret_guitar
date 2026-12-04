'use client';
// 스케일 페이지: 근음·스케일을 고르면 지판 전체(0~24프렛)에 스케일 음을 표시하고,
// 포지션(5프렛 폭)을 고르면 그 자리만 크게 보여 준다. 코드·진행과는 상관없이 이 페이지 안에서만 동작한다.
import {useMemo,useState} from 'react';
import {NOTE_SHARP,NOTE_FLAT,pcOfNote,MAX_FRET} from '../lib/fretlogic.js';
import {SCALES,scaleById,DEFAULT_SCALE,scaleTones,degreeIn,positions} from '../lib/scales.js';
import {useGuide} from './GuideProvider.jsx';
import {Chip} from './ui.jsx';

function Board({root,sc,lo,hi,label,nm,zoom}){
  const cols=hi-lo+1;
  const text=pc=>label==='degree'?degreeIn(root,sc,pc):nm[pc];
  return (
    <div className="nscroll">
      <div className={'sgrid'+(zoom?' zoom':'')} style={{gridTemplateColumns:`34px repeat(${cols},minmax(${zoom?44:34}px,1fr))`,minWidth:zoom?0:620}} role="img"
        aria-label={`${sc.name} 스케일, ${lo}~${hi}프렛`}>
        <span className="nh"></span>
        {Array.from({length:cols},(_,k)=><span key={k} className="nh">{lo+k}</span>)}
        {[5,4,3,2,1,0].map(si=>[
          <span key={'l'+si} className="nl">{6-si}</span>,
          ...Array.from({length:cols},(_,k)=>{
            const f=lo+k,pc=pcOfNote(si,f),d=degreeIn(root,sc,pc);
            const cls='scell'+(f===0?' open':'')+(d?(pc===root?' rt':' sc'):' out');
            return <span key={si+'.'+f} className={cls} data-k={d?'snote':undefined} data-v={d?si+'.'+f:undefined} aria-hidden={d?undefined:'true'}>{d?text(pc):''}</span>;
          })
        ])}
      </div>
    </div>
  );
}

export default function ScalePage(){
  const g=useGuide();
  const {nm,label,flat}=g;
  const [root,setRoot]=useState(0);
  const [sid,setSid]=useState(DEFAULT_SCALE);
  const [pos,setPos]=useState('all'); // 'all' 또는 포지션 번호
  const sc=scaleById(sid);
  const ps=useMemo(()=>positions(root,sc),[root,sc]);
  const cur=pos==='all'?null:ps.find(p=>String(p.n)===pos)||null;
  const tones=scaleTones(root,sc);
  const choose=(k,v)=>{
    if(k==='spos') setPos(v);
    else if(k==='sroot'){ setRoot(Number(v)); setPos('all'); }
    else { setSid(v); setPos('all'); }
  };
  return (
    <main className="stage">
      <section className="finder" aria-label="스케일">
        <div className="controls two">
          <label className="field"><span id="h-sroot">근음</span>
            <select className="sel" data-k="sroot" aria-labelledby="h-sroot" value={String(root)} onChange={e=>choose('sroot',e.target.value)}>
              {nm.map((nn,i)=><option key={i} value={String(i)}>{NOTE_SHARP[i]!==NOTE_FLAT[i]?`${nn} (${flat?NOTE_SHARP[i]:NOTE_FLAT[i]})`:nn}</option>)}
            </select></label>
          <label className="field"><span id="h-sscale">스케일</span>
            <select className="sel" data-k="sscale" aria-labelledby="h-sscale" value={sid} onChange={e=>choose('sscale',e.target.value)}>
              {SCALES.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
            </select></label>
        </div>
        <div className="result">
          <div className="sym">{nm[root]} {sc.name}</div>
          <div className="tones" aria-label="스케일 음">
            {tones.map((pc,i)=><span key={pc} className={i===0?'r':''}>{nm[pc]}<sub>{sc.deg[i]}</sub></span>)}
          </div>
        </div>
      </section>
      <section className="panel" aria-label="지판">
        <h2>지판{cur?` · 포지션 ${cur.n} (${cur.lo===0?'개방':cur.lo+'프렛'}~${cur.hi}프렛)`:' 전체'}</h2>
        <div className="seg compact" role="group" aria-label="보기 범위">
          <Chip k="spos" v="all" on={!cur} onPick={choose}>전체</Chip>
          {ps.map(p=><Chip key={p.n} k="spos" v={String(p.n)} on={!!cur&&cur.n===p.n} onPick={choose} aria-label={`포지션 ${p.n}, ${p.lo}프렛부터`}>{p.n}</Chip>)}
        </div>
        <Board root={root} sc={sc} lo={cur?cur.lo:0} hi={cur?cur.hi:MAX_FRET} label={label} nm={nm} zoom={!!cur}/>
        <div className="nlegend">
          <span><i className="lg rt"></i>근음</span>
          <span><i className="lg ct"></i>스케일 음</span>
          <span>{label==='degree'?'도수로 표시 중 (⚙에서 음이름으로 바꿀 수 있어요)':'음이름으로 표시 중 (⚙에서 도수로 바꿀 수 있어요)'}</span>
        </div>
      </section>
    </main>
  );
}
