'use client';
// 진행 페이지: 곡(진행) 이름·목록, 탭 악보(한 줄 4마디), 공유.
// 탭 악보의 마디를 누르면 마디 창(BarSheet)이 떠서 그 마디의 코드·멜로디를 고른다. 탭 악보가 곧 연주용 화면이다.
import {useCallback,useEffect,useState} from 'react';
import {MAX_LISTS,MAX_PROG,MAX_TITLE,barIsEmpty} from '../lib/settings.js';
import {useGuide} from './GuideProvider.jsx';
import {Chip} from './ui.jsx';
import TabStaff from './TabStaff.jsx';
import StaffView from './StaffView.jsx';
import BarSheet from './BarSheet.jsx';

const NOTATION_KEY='fretguide.notation'; // 'tab' | 'staff': 이 기기에서 마지막에 고른 악보 종류

export default function ProgressionPage(){
  const g=useGuide();
  const [notation,setNotationState]=useState('tab');
  useEffect(()=>{ try{ if(localStorage.getItem(NOTATION_KEY)==='staff') setNotationState('staff'); }catch{} },[]);
  const setNotation=(k,v)=>{ setNotationState(v); try{ localStorage.setItem(NOTATION_KEY,v); }catch{} };
  const [sheet,setSheet]=useState(false); // 마디 창이 열려 있나 (어느 마디인지는 g.sel.bar)
  const {bars,lists,cur,sel,filledSlots,selectBar}=g;
  const hasAny=bars.some(b=>!barIsEmpty(b));

  useEffect(()=>{ setSheet(false); },[cur]); // 다른 곡으로 바꾸면 마디 창을 닫는다
  const openBar=useCallback(bi=>{ selectBar(bi); setSheet(true); },[selectBar]);
  const closeSheet=useCallback(()=>setSheet(false),[]);

  return (
    <main className="stage">
      <section className="plist" aria-label="진행">
        <input className="titlein" type="text" data-k="ptitle" value={lists[cur].title} maxLength={MAX_TITLE} placeholder={`진행 ${cur+1} 제목`}
          aria-label="진행 제목" onChange={e=>g.pick('ptitle',e.target.value)}/>
        <select className="sel" data-k="pswitch" aria-label="진행 선택" value={String(cur)} onChange={e=>g.switchList(e.target.value)}>
          {lists.map((l,i)=><option key={i} value={String(i)}>{l.title||`진행 ${i+1}`}</option>)}
        </select>
        <Chip k="pnew" v="" disabled={lists.length>=MAX_LISTS} onPick={g.newProg}>＋ 새 진행</Chip>
        <Chip k="plistdel" v="" className="chip danger" onPick={g.deleteProg}>진행 삭제</Chip>
      </section>

      <section className="chart" aria-label="악보">
        <div className="chartbar">
          <p className="count">{filledSlots.length>1?`코드 ${filledSlots.length}개 · 총 손 이동 ${g.moved}프렛 · `:''}마디를 누르면 코드·멜로디를 넣어요</p>
          <div className="seg compact" role="group" aria-label="악보 종류">
            <Chip k="notation" v="tab" on={notation==='tab'} onPick={setNotation}>탭</Chip>
            <Chip k="notation" v="staff" on={notation==='staff'} onPick={setNotation}>오선</Chip>
          </div>
        </div>
        {notation==='staff'?<StaffView onPick={openBar} picked={sheet?sel.bar:-1}/>:<TabStaff onPick={openBar} picked={sheet?sel.bar:-1}/>}
        {bars.length<MAX_PROG&&<button type="button" className="chip addbar" data-k="padd" onClick={g.addBar} aria-label="다음 마디 추가">＋ 마디 추가</button>}
      </section>
      {sheet&&<BarSheet onClose={closeSheet}/>}

      <section className="foot" aria-label="진행 도구">
        {hasAny&&<Chip k="pshare" v="" onPick={g.shareProg}>{g.shareNote||'링크 복사'}</Chip>}
        {hasAny&&<Chip k="pclear" v="" onPick={g.clearAll}>전체 비우기</Chip>}
        {g.shareUrl&&<input className="shareurl" readOnly value={g.shareUrl} aria-label="공유 링크" onFocus={e=>e.target.select()}/>}
      </section>
    </main>
  );
}
