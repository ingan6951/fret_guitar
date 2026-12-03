'use client';
// 확인 팝업: 지우기처럼 되돌릴 수 없는 동작을 하기 전에 한 번 더 묻는다.
// GuideProvider 의 `ask({title,body,ok,run})` 으로 띄운다. Esc·바깥 영역·취소는 아무 일도 하지 않는다.
import {useEffect,useRef} from 'react';

export default function ConfirmDialog({title,body,ok='확인',danger=true,onOk,onCancel}){
  const cancelRef=useRef(null);
  useEffect(()=>{
    const prev=document.activeElement;
    if(cancelRef.current) cancelRef.current.focus(); // 실수로 엔터를 눌러도 취소가 되도록 취소에 초점
    const key=e=>{ if(e.key==='Escape'){ e.stopPropagation(); onCancel(); } };
    document.addEventListener('keydown',key);
    return ()=>{ document.removeEventListener('keydown',key); if(prev&&prev.focus&&document.contains(prev)) prev.focus(); };
  },[onCancel]);
  return (
    <div className="dlg" role="presentation" data-k="dlg" onMouseDown={e=>{ if(e.target===e.currentTarget) onCancel(); }}>
      <div className="dlgbox" role="alertdialog" aria-modal="true" aria-labelledby="dlg-h" aria-describedby={body?'dlg-b':undefined}>
        <h2 id="dlg-h">{title}</h2>
        {body&&<p id="dlg-b">{body}</p>}
        <div className="dlgrow">
          <button type="button" className="chip" data-k="dlgcancel" data-v="" ref={cancelRef} onClick={onCancel}>취소</button>
          <button type="button" className={'chip'+(danger?' danger':' go')} data-k="dlgok" data-v="" onClick={onOk}>{ok}</button>
        </div>
      </div>
    </div>
  );
}
