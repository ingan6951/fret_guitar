'use client';
// 진행을 오선 악보(높은음자리표)로 보여 준다: 탭 악보와 같은 마디·칸 구성.
// 마디 안은 코드(그 폼에서 친 줄의 음을 쌓은 화음, 위에 코드 이름) 다음에 멜로디 음이 순서대로 놓인다.
// 이 앱은 박자·길이를 적지 않으므로 음표는 길이 없이 음높이만 나타낸다(속이 찬 음표머리).
// 마디를 누르면 onPick(마디 번호). 기타 악보의 관례대로 실제 소리보다 한 옥타브 높게 적는다(lib/staff.js).
import {barIsEmpty} from '../lib/settings.js';
import {pitchOf,ledgers,stack,BOTTOM_LINE} from '../lib/staff.js';
import {useGuide} from './GuideProvider.jsx';
import {BARS_PER_LINE,barColumns,barLabel} from './TabStaff.jsx';

const HS=5;            // 한 칸(선↔간)의 높이(px). 선 사이는 2칸
const NAMES=20;        // 위쪽 코드 이름 칸
const LABELS=16;       // 아래쪽 멜로디 음 이름 칸
const TOP_LINE=BOTTOM_LINE+8;

// 마디 하나의 칸 목록: [{kind:'c'|'n', name, notes:[{step,acc,shift}]}]
function columns(b,g){
  const flat=g.flat;
  const cols=b.chords.map(c=>({kind:'c',name:g.chordName(c),
    notes:stack(c.frets.map((f,s)=>f===null?null:pitchOf(s,f,flat)).filter(Boolean))}));
  for(const x of b.notes){ const p=pitchOf(x.s,x.f,flat); cols.push({kind:'n',name:p.name,notes:[{...p,shift:false}]}); }
  return cols;
}

export default function StaffView({onPick,picked=-1}){
  const g=useGuide();
  const {bars}=g;
  const lines=[];
  for(let i=0;i<bars.length;i+=BARS_PER_LINE) lines.push(bars.slice(i,i+BARS_PER_LINE).map((b,k)=>({b,bi:i+k,cols:columns(b,g)})));

  return (
    <div className="staff" role="group" aria-label="오선 악보">
      {lines.map((line,li)=>{
        // 줄 안의 모든 마디가 같은 높이를 쓰도록, 가장 낮은·높은 음에 맞춰 위아래를 늘린다
        const steps=line.flatMap(x=>x.cols.flatMap(c=>c.notes.map(n=>n.step)));
        const hi=Math.max(TOP_LINE+2,...steps.map(s=>s+1)),lo=Math.min(BOTTOM_LINE-2,...steps.map(s=>s-1));
        const y=s=>NAMES+(hi-s)*HS;
        const H=NAMES+(hi-lo)*HS+LABELS;
        const lines5=[0,1,2,3,4].map(k=>y(BOTTOM_LINE+k*2));
        const Lines=()=>lines5.map((yy,k)=><line key={k} x1="0" x2="100%" y1={yy} y2={yy} className="sl"/>);
        return (
          <div key={li} className="tabscroll">
            <div className="staffline" style={{height:H}}>
              <svg className="sclef" width="34" height={H} aria-hidden="true">
                <g><line x1="0" x2="34" y1={lines5[0]} y2={lines5[0]} className="sl"/>{lines5.slice(1).map((yy,k)=><line key={k} x1="0" x2="34" y1={yy} y2={yy} className="sl"/>)}</g>
                <text x="3" y={y(BOTTOM_LINE+1)+HS*2.2} className="clef" fontSize={HS*9}>𝄞</text>
                <line x1="33" x2="33" y1={lines5[4]} y2={lines5[0]} className="sl bar2"/>
              </svg>
              {line.map(({b,bi,cols})=>{
                const n=Math.max(cols.length,2);
                const cb=barColumns(b,g.chordName,g.noteName);
                return (
                  <button key={bi} type="button" data-k="bar" data-v={String(bi)} data-bar={bi}
                    className={'sbar'+(barIsEmpty(b)?' empty':'')+(bi===picked?' picked':'')}
                    style={{flexGrow:n,minWidth:`${34+cols.length*34}px`}} aria-label={barLabel(bi,cb)} onClick={()=>onPick(bi)}>
                    <svg width="100%" height={H} aria-hidden="true">
                      <Lines/>
                      <line x1="100%" x2="100%" y1={lines5[4]} y2={lines5[0]} className="sl bar1"/>
                      <text x="4" y="11" className="snum">{bi+1}</text>
                      {cols.map((c,ci)=>(
                        <svg key={ci} x={`${(ci+0.5)/n*100}%`} y="0" width="1" height={H} overflow="visible" className={'scol '+c.kind} data-name={c.name}>
                          {c.kind==='c'&&<text x="0" y={NAMES-6} textAnchor="middle" className="schord">{c.name}</text>}
                          {c.notes.map((p,pi)=>(
                            <g key={pi} className="snote" data-step={p.step}>
                              {ledgers(p.step).map(ls=><line key={ls} x1={-9+(p.shift?11:0)} x2={9+(p.shift?11:0)} y1={y(ls)} y2={y(ls)} className="sl led"/>)}
                              {p.acc&&<text x={-17+(p.shift?11:0)} y={y(p.step)+4.5} textAnchor="middle" className="sacc">{p.acc}</text>}
                              <ellipse cx={p.shift?11:0} cy={y(p.step)} rx="6.4" ry={HS-.4} transform={`rotate(-18 ${p.shift?11:0} ${y(p.step)})`} className="head"/>
                            </g>
                          ))}
                          {c.kind==='n'&&<text x="0" y={H-3} textAnchor="middle" className="sname">{c.name}</text>}
                        </svg>
                      ))}
                      {!cols.length&&<text x="50%" y={y(BOTTOM_LINE+4)+6} textAnchor="middle" className="splus">＋</text>}
                    </svg>
                  </button>
                );
              })}
              {Array.from({length:BARS_PER_LINE-line.length},(_,k)=><span key={'gap'+k} className="tgap" aria-hidden="true"/>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
