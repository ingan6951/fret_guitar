'use client';
// 지판 그림 하나: 줄(1~6번)×프렛 칸. 코드·스케일·멜로디 고르기가 모두 이 컴포넌트를 쓴다.
// cell(si,f,pc) 가 칸마다 {cls,text,aria,onClick,pressed,disabled,sup} 를 돌려주면 그대로 그린다.
// onClick 이 있으면 누를 수 있는 버튼, 없으면 그냥 표시다. zoom 은 프렛 몇 개만 크게 보여 줄 때.
import {pcOfNote,MAX_FRET} from '../lib/fretlogic.js';

export default function Fretboard({lo=0,hi=MAX_FRET,zoom=false,cell}){
  const cols=hi-lo+1;
  return (
    <div className="nscroll">
      <div className={'ngrid'+(zoom?' zoom':'')} style={{gridTemplateColumns:`34px repeat(${cols},minmax(${zoom?44:34}px,1fr))`,minWidth:zoom?0:620}}>
        <span className="nh"></span>
        {Array.from({length:cols},(_,k)=><span key={k} className="nh">{lo+k}</span>)}
        {[5,4,3,2,1,0].map(si=>[
          <span key={'l'+si} className="nl">{6-si}</span>,
          ...Array.from({length:cols},(_,k)=>{
            const f=lo+k,c=cell(si,f,pcOfNote(si,f));
            const cls='ncell'+(f===0?' open':'')+(c.cls?' '+c.cls:'');
            return c.onClick
              ?<button key={si+'.'+f} type="button" data-k="nnote" data-v={si+'.'+f} className={cls} aria-pressed={c.pressed===undefined?undefined:String(c.pressed)}
                  disabled={c.disabled} aria-label={c.aria} onClick={c.onClick}>{c.text}{c.sup}</button>
              :<span key={si+'.'+f} className={cls+' st'} aria-label={c.aria}>{c.text}</span>;
          })
        ])}
      </div>
    </div>
  );
}
