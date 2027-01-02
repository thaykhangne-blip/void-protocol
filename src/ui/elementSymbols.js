import {lumineColor,spectrumColor} from '../data/elementColors.js?v=2';
// Angular silhouettes with one light facet. All paths share a 24-unit grid
// so the small stat labels and the larger guide headings use the same art.
const symbols={
  FIRE:['#ff9c65','M10 1L17 9L19 6L22 15L18 21L12 23L5 20L2 14L6 6L7 12L11 8Z','M12 10L16 16L15 20L12 22L8 18Z'],
  FROST:['#7be8ff','M11 0H13V5L17 3L18 5L14 8V10L22 6L23 9L16 12L23 15L22 18L14 14V16L18 19L17 21L13 19V24H11V19L7 21L6 19L10 16V14L2 18L1 15L8 12L1 9L2 6L10 10V8L6 5L7 3L11 5Z','M12 7L16 12L12 17L8 12Z'],
  LIGHTNING:['#ffe875','M13 1H21L14 10H21L5 24L10 14H3Z','M14 3L8 12H12L18 3Z'],
  NATURE:['#70e58a','M2 23L6 16L5 9L11 4L23 1L20 13L15 18L9 19ZM8 17L17 7L10 12Z','M5 14L1 10V4L6 7L4 10Z'],
  SPECTRUM:[spectrumColor,'M12 1L24 21H0ZM12 7L5 18H19Z','M12 10L16 17H8Z'],
  BLOOD:['#ff5369','M12 0L21 13L20 18L16 22H8L4 18L3 13Z','M7 12L9 17L14 20H9L6 17Z'],
  LUMINE:[lumineColor,'M0 3L9 7L10 12L2 9ZM3 12L9 14L11 19L6 17ZM24 3L15 7L14 12L22 9ZM21 12L15 14L13 19L18 17Z','M12 2L14 12L12 23L10 12Z'],
  SHADOW:['#c794ff','M16 1L10 6L8 12L11 17L17 19L23 16L19 21L12 23L5 20L1 13L3 6L9 2Z','M17 3L19 8L23 10L19 11L17 16L15 11L11 10L15 8Z'],
  AETHER:['#fff0a6','M12 0L21 12L12 24L3 12ZM12 5L7 12L12 19L17 12ZM0 10L3 12L0 14ZM24 10V14L21 12Z','M12 7L14 12L12 17L10 12Z']
};

export function elementLabel(name){
  const label=String(name).toUpperCase();
  // Prism's runtime tag and its Spectrum label describe one element.
  const key=label==='PRISM'?'SPECTRUM':label;
  if(!Object.hasOwn(symbols,key))return 'None';
  const [color,body,facet]=symbols[key];
  const prism=key==='SPECTRUM';
  const accent=prism||key==='LUMINE'?` style="color:${color}"`:'';
  const refraction=prism?'<path fill="#58ecff" d="M12 1V7L5 18H2Z"/><path fill="#f478ed" d="M12 1L22 18H19L12 7Z"/>':'';
  return `<span class="element-label"${accent}><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" style="color:${color}"><path fill="currentColor" fill-rule="evenodd" d="${body}"/>${refraction}<path fill="white" d="${facet}"/></svg>${key}</span>`;
}
