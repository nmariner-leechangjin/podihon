/* ============================================================
   주차 목록 (Week index)
   ------------------------------------------------------------
   새 주차를 추가할 때:
     1) weeks/week{N}.js 를 만들어 window.PODI_WEEKS['week{N}'] = {...} 를 넣고
     2) 아래 배열 맨 앞에 { id:'week{N}', label:'{N}주차', file:'weeks/week{N}.js' } 를 추가하고
     3) index.html 에 <script src="weeks/week{N}.js"></script> 한 줄을 추가하면 끝.
   진행 기록(localStorage)은 주차별로 따로 저장되어 그대로 남습니다.
   ============================================================ */
window.PODI_WEEK_INDEX = [
  { id: 'week2', label: '2주차', file: 'weeks/week2.js' },
  { id: 'week1', label: '1주차', file: 'weeks/week1.js' }
];
