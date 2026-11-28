/* ---------- 3D-Bibliothek three.js: wird erst geladen, wenn ein Spiel sie braucht ---------- */
const Shell3D={p:null,
  /* true, wenn das Gerät kein WebGL kann */
  failed:!(()=>{try{const c=document.createElement('canvas');return c.getContext('webgl2')||c.getContext('webgl')}catch(e){return null}})(),
  load(){if(this.p)return this.p;this.p=new Promise((res,rej)=>{if(window.THREE)return res();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=()=>res();s.onerror=()=>rej(new Error('load'));document.head.append(s)}).catch(e=>{this.p=null;throw e});return this.p}};
