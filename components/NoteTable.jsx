'use client';
// 마디 창의 멜로디 음 고르기: 누른 음을 진행의 고른 마디 멜로디에 넣는다(음을 고른 상태면 그 음을 바꾼다).
import {MAX_NOTES} from '../lib/settings.js';
import {useGuide} from './GuideProvider.jsx';
import Fretboard from './Fretboard.jsx';

export default function NoteTable(){
  const g=useGuide();
  const {nm,sel,selBar,selNote}=g;
  const full=sel.i<0&&selBar.notes.length>=MAX_NOTES;
  // 이 마디 멜로디에서 그 자리의 음이 몇 번째인지 (같은 자리를 여러 번 쓰면 모두)
  const orders=(s,f)=>selBar.notes.map((x,i)=>x.s===s&&x.f===f?i+1:0).filter(Boolean);
  const cell=(si,f,pc)=>{
    const on=!!selNote&&selNote.s===si&&selNote.f===f,ord=orders(si,f);
    return {
      cls:(on?'on':'')+(ord.length&&!on?' used':''),text:nm[pc],pressed:on,disabled:full,onClick:()=>g.putNote(si,f),
      sup:ord.length>0&&<sup className="ord">{ord.join(',')}</sup>,
      aria:`${nm[pc]}, ${6-si}번 줄 ${f===0?'개방현':f+'프렛'}, ${sel.bar+1}마디 멜로디${selNote?'에서 바꾸기':'에 더하기'}${ord.length?`, 지금 ${ord.join('·')}번째 음`:''}`,
    };
  };
  return (
    <div className="notetable" role="group" aria-label="멜로디 음 고르기">
      <Fretboard cell={cell}/>
    </div>
  );
}
