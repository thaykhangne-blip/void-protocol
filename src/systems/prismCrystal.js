// One upright, double-terminated crystal. The diagonal band of refracted
// light stays inside the facets, even at the 24px combat size.
const colors={
 k:'#281554', d:'#4d2da1', v:'#8152e7', b:'#387aff', a:'#27cfff',
 c:'#80faff', i:'#cdfdff', w:'#fffefa', l:'#d7c5ff', p:'#ff9bf8',
 m:'#ee49d0', r:'#ff817c', o:'#ffc366', y:'#fff990', g:'#71ffa2'
};

const rows=[
       'kk',
      'kiwk',
     'kcwwlk',
    'kcwiwplk',
   'kawciwlppk',
  'kawcciwvlppk',
 'kawcaiiwvvplmk',
'kawcaciwwwlvvpmk',
'kbciwiiwlppwwlmk',
'kbcawccwlpmvplmk',
'kbcawccwlmvvrork',
'kbcaicawvpoyylmk',
'kacaiwwyggcbplmk',
'kacwyggwibbdppvk',
'kcwggcbwibvdpmdk',
'kcciaabwlvdvpmvk',
 'kbiabcwlvdvpmk',
  'kbacbwlvdpmk',
   'kacbwlvmvk',
    'kcbwlmvk',
     'kawlvk',
      'kclk',
       'kk'
];

export function buildPrismCrystal(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=24;
 const g=canvas.getContext('2d');
 for(const [y,row] of rows.entries()){
  const left=(canvas.width-row.length)/2;
  for(let x=0;x<row.length;x++){
   g.fillStyle=colors[row[x]];
   g.fillRect(left+x,y,1,1);
  }
 }
 return canvas;
}
