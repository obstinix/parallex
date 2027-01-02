export const GROUND_KEY = 'tuggernaut-ground';

export const groundScript = `(()=>{let g;try{g=localStorage.getItem('${GROUND_KEY}')}catch{}
if(g!=='day'&&g!=='night')g=matchMedia('(prefers-color-scheme: dark)').matches?'night':'day';
document.documentElement.dataset.ground=g})()`;
