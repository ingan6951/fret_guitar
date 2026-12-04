// 오선 악보 계산: 기타의 (줄, 프렛)을 높은음자리표 오선 위의 자리로 바꾼다.
// 기타는 쓰인 음보다 한 옥타브 낮게 울리므로, 악보에는 실제 음높이보다 한 옥타브 높게 쓴다(관례).
import {NOTE_SHARP,NOTE_FLAT} from './fretlogic.js';

const OPEN_MIDI=[40,45,50,55,59,64]; // 6번 줄 E2 … 1번 줄 E4 (줄 번호 0=6번 줄)
const LETTER={C:0,D:1,E:2,F:3,G:4,A:5,B:6};
export const BOTTOM_LINE=30; // 높은음자리표 맨 아래 줄(미4)의 자리 번호. 한 칸(선↔간)이 1, 선은 30·32·34·36·38

export const midiOf=(s,f)=>OPEN_MIDI[s]+f;

// 자리 번호: 음 이름 글자(도레미…)와 옥타브로 정한다 (C4 = 28)
export function pitchOf(s,f,flat=false){
  const m=midiOf(s,f)+12; // 쓰는 음
  const pc=m%12, name=(flat?NOTE_FLAT:NOTE_SHARP)[pc];
  const oct=Math.floor(m/12)-1;
  const acc=name.includes('♯')?'♯':name.includes('♭')?'♭':'';
  return {step:oct*7+LETTER[name[0]],acc,name,midi:m};
}

// 보조선이 필요한 자리 번호들 (오선 밖, 선 위치만)
export function ledgers(step){
  const out=[];
  for(let s=BOTTOM_LINE-2;s>=step;s-=2) out.push(s);          // 아래: 28(가온 다) 26 24 …
  for(let s=BOTTOM_LINE+10;s<=step;s+=2) out.push(s);         // 위: 40 42 …
  return out;
}

// 코드 음을 쌓을 때 2도로 붙은 음은 오른쪽으로 비켜 그린다: 낮은 음부터 보며 바로 아래 음이 안 비켜 있으면 비킨다
export function stack(notes){
  const sorted=[...notes].sort((a,b)=>a.step-b.step);
  let prev=null;
  return sorted.map(n=>{
    const shift=prev&&n.step-prev.step===1&&!prev.shift;
    const r={...n,shift:!!shift}; prev=r; return r;
  });
}
