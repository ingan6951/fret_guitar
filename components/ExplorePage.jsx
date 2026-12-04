'use client';
// 코드·스케일 페이지: 지판 하나 위에 코드(구성음) 또는 스케일을 올려 본다 (보기 전용, 진행은 진행 페이지에서).
// 코드 모드: 코드 폼 카드 + 지판에 구성음, 원하면 스케일을 겹쳐 본다.
// 스케일 모드: 지판에 스케일 음 + 포지션(5프렛 폭) 보기, 원하면 코드 구성음을 겹쳐 본다.
import {useMemo,useState} from 'react';
import {NOTE_SHARP,NOTE_FLAT,QUALITIES,MAX_FRET} from '../lib/fretlogic.js';
import {SCALES,scaleById,DEFAULT_SCALE,positions,scaleMidis} from '../lib/scales.js';
import {playNote,playMidis} from '../lib/sound.js';
import {useGuide} from './GuideProvider.jsx';
import {Chip} from './ui.jsx';
import ChordFinder from './ChordFinder.jsx';
import Fretboard from './Fretboard.jsx';

// 층: 근음과 {음(0~11): 도수 이름}
const chordLayer=(root,q)=>({root,deg:new Map(q.tones.map((iv,i)=>[(root+iv)%12,q.deg[i]]))});
const scaleLayer=(root,sc)=>({root,deg:new Map(sc.iv.map((iv,i)=>[(root+iv)%12,sc.deg[i]]))});

const rootName=(nm,flat,i)=>NOTE_SHARP[i]!==NOTE_FLAT[i]?`${nm[i]} (${flat?NOTE_SHARP[i]:NOTE_FLAT[i]})`:nm[i];

export default function ExplorePage(){
  const g=useGuide();
  const {nm,label,flat,root,q}=g;
  const [mode,setMode]=useState('chord');   // 'chord' | 'scale'
  const [sid,setSid]=useState(DEFAULT_SCALE); // 스케일 모드의 스케일
  const [ovScale,setOvScale]=useState('');    // 코드 모드에서 겹칠 스케일 ('' = 끔)
  const [ovChord,setOvChord]=useState('');    // 스케일 모드에서 겹칠 코드 ('' = 끔)
  const [ovRoot,setOvRoot]=useState('same');  // 겹치는 층의 근음 ('same' = 위와 같은 근음)
  const [posKey,setPosKey]=useState(null);    // {k:'근음-스케일', n}: 근음·스케일이 바뀌면 전체 보기로
  const [focus,setFocus]=useState(null);      // 눌러 본 음(pc): 같은 음을 모두 밝힌다

  const sc=scaleById(sid);
  const ps=useMemo(()=>positions(root,sc),[root,sc]);
  const pk=`${root}-${sid}`;
  const cur=mode==='scale'&&posKey&&posKey.k===pk?ps.find(p=>p.n===posKey.n)||null:null;

  const ovR=ovRoot==='same'?root:Number(ovRoot);
  const primary=mode==='chord'?chordLayer(root,q):scaleLayer(root,sc);
  const overlay=mode==='chord'
    ?(ovScale?scaleLayer(ovR,scaleById(ovScale)):null)
    :(ovChord?chordLayer(ovR,QUALITIES.find(x=>x.id===ovChord)):null);

  const text=(layer,pc)=>label==='degree'?layer.deg.get(pc):nm[pc];
  const cell=(si,f,pc)=>{
    let cls='',t=nm[pc],aria=`${nm[pc]}, ${6-si}번 줄 ${f===0?'개방현':f+'프렛'}`;
    if(primary.deg.has(pc)){ cls=pc===primary.root?'rt':'ct'; t=text(primary,pc); }
    else if(overlay&&overlay.deg.has(pc)){ cls=pc===overlay.root?'ovr':'ov'; t=text(overlay,pc); }
    else cls='out';
    if(focus===pc) cls+=' pf';
    return {cls,text:t,aria,pressed:focus===pc,onClick:()=>{ playNote(si,f); setFocus(v=>v===pc?null:pc); }};
  };

  const where=cur?` · 포지션 ${cur.n} (${cur.lo===0?'개방':cur.lo+'프렛'}~${cur.hi}프렛)`:'';
  const overlayControls=(
    <div className="controls two ovr">
      {mode==='chord'
        ?<label className="field"><span id="h-ov">스케일 겹치기</span>
            <select className="sel" data-k="ovscale" aria-labelledby="h-ov" value={ovScale} onChange={e=>setOvScale(e.target.value)}>
              <option value="">끔</option>{SCALES.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
            </select></label>
        :<label className="field"><span id="h-ov">코드 겹치기</span>
            <select className="sel" data-k="ovchord" aria-labelledby="h-ov" value={ovChord} onChange={e=>setOvChord(e.target.value)}>
              <option value="">끔</option>{QUALITIES.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}
            </select></label>}
      <label className="field"><span id="h-ovr">겹치는 층의 근음</span>
        <select className="sel" data-k="ovroot" aria-labelledby="h-ovr" value={ovRoot} onChange={e=>setOvRoot(e.target.value)} disabled={mode==='chord'?!ovScale:!ovChord}>
          <option value="same">같은 근음</option>{nm.map((nn,i)=><option key={i} value={String(i)}>{rootName(nm,flat,i)}</option>)}
        </select></label>
    </div>
  );

  const board=(
    <section className="panel" aria-label="지판">
      <h2>지판{mode==='scale'?where||' 전체':''}</h2>
      {mode==='scale'&&(
        <div className="seg compact" role="group" aria-label="보기 범위">
          <Chip k="spos" v="all" on={!cur} onPick={()=>setPosKey(null)}>전체</Chip>
          {ps.map(p=><Chip key={p.n} k="spos" v={String(p.n)} on={!!cur&&cur.n===p.n} onPick={()=>setPosKey({k:pk,n:p.n})} aria-label={`포지션 ${p.n}, ${p.lo}프렛부터`}>{p.n}</Chip>)}
        </div>
      )}
      {mode==='scale'&&<button type="button" className="chip hearscale" data-k="splay" onClick={()=>playMidis(scaleMidis(root,sc))}>♪ 스케일 들어 보기</button>}
      <div className="notetable" role="group" aria-label="지판 음계">
        <Fretboard lo={cur?cur.lo:0} hi={cur?cur.hi:MAX_FRET} zoom={!!cur} cell={cell}/>
        <div className="nlegend">
          <span><i className="lg rt"></i>근음</span>
          <span><i className="lg ct"></i>{mode==='chord'?'구성음':'스케일 음'}</span>
          {overlay&&<span><i className="lg ov"></i>{mode==='chord'?'겹친 스케일 음':'겹친 코드 구성음'}</span>}
          <span><i className="lg pf"></i>{focus===null?'음을 누르면 같은 음을 모두 표시':`누른 음 ${nm[focus]} (같은 음 모두)`}</span>
        </div>
      </div>
      {overlayControls}
    </section>
  );

  return (
    <main className="stage">
      <div className="seg compact modes" role="group" aria-label="보기 모드">
        <Chip k="mode2" v="chord" on={mode==='chord'} onPick={()=>setMode('chord')}>코드</Chip>
        <Chip k="mode2" v="scale" on={mode==='scale'} onPick={()=>setMode('scale')}>스케일</Chip>
      </div>
      {mode==='chord'
        ?<ChordFinder below={board}/>
        :<>
          <section className="finder" aria-label="스케일">
            <div className="controls two">
              <label className="field"><span id="h-sroot">근음</span>
                <select className="sel" data-k="sroot" aria-labelledby="h-sroot" value={String(root)} onChange={e=>g.pick('root',e.target.value)}>
                  {nm.map((nn,i)=><option key={i} value={String(i)}>{rootName(nm,flat,i)}</option>)}
                </select></label>
              <label className="field"><span id="h-sscale">스케일</span>
                <select className="sel" data-k="sscale" aria-labelledby="h-sscale" value={sid} onChange={e=>setSid(e.target.value)}>
                  {SCALES.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
                </select></label>
            </div>
            <div className="result">
              <div className="sym">{nm[root]} {sc.name}</div>
              <div className="tones" aria-label="스케일 음">
                {sc.iv.map((iv,i)=><span key={iv} className={i===0?'r':''}>{nm[(root+iv)%12]}<sub>{sc.deg[i]}</sub></span>)}
              </div>
            </div>
          </section>
          {board}
        </>}
    </main>
  );
}
