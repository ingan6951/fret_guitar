// 스케일 데이터와 계산: 코드·진행과는 따로 쓰는 순수 함수들
import {OPEN} from './fretlogic.js';

// iv: 근음에서의 반음 거리, deg: 그 음의 도수 이름
export const SCALES=[
  {id:'major',name:'메이저',iv:[0,2,4,5,7,9,11],deg:['1','2','3','4','5','6','7']},
  {id:'minor',name:'내추럴 마이너',iv:[0,2,3,5,7,8,10],deg:['1','2','♭3','4','5','♭6','♭7']},
  {id:'pmaj',name:'메이저 펜타토닉',iv:[0,2,4,7,9],deg:['1','2','3','5','6']},
  {id:'pmin',name:'마이너 펜타토닉',iv:[0,3,5,7,10],deg:['1','♭3','4','5','♭7']},
  {id:'blues',name:'블루스',iv:[0,3,5,6,7,10],deg:['1','♭3','4','♭5','5','♭7']},
];
export const DEFAULT_SCALE='major';
export const scaleById=id=>SCALES.find(s=>s.id===id)||SCALES[0];

const mod12=n=>((n%12)+12)%12;

// 스케일을 이루는 음(0~11)을 근음부터 차례로
export const scaleTones=(root,sc)=>sc.iv.map(i=>mod12(root+i));

// 음(pc)이 스케일의 몇 도인지 (스케일 밖이면 빈 문자열)
export function degreeIn(root,sc,pc){
  const i=sc.iv.indexOf(mod12(pc-root));
  return i<0?'':sc.deg[i];
}

// 포지션: 6번 줄에서 스케일 음마다 하나씩, 그 음에서 시작하는 5프렛 폭의 자리.
// 시작 프렛이 낮은 순으로 번호를 매긴다. 펜타토닉은 5개, 7음 스케일은 7개, 블루스는 6개.
export const POS_SPAN=5;
export function positions(root,sc,span=POS_SPAN){
  const starts=[...new Set(sc.iv.map(i=>mod12(root+i-OPEN[0])))].sort((a,b)=>a-b);
  return starts.map((lo,k)=>({n:k+1,lo,hi:lo+span-1}));
}

// 스케일을 들어 볼 때 칠 음(MIDI): 6번 줄 개방(E2) 위에서 가장 낮은 근음부터 한 옥타브 위 근음까지
export function scaleMidis(root,sc){
  let base=40; while(base%12!==root) base++;
  return [...sc.iv.map(i=>base+i),base+12];
}
