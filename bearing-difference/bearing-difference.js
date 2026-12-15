const tag='lapis-bearing-difference';
const wrap=n=>(Math.round(n)%360+360)%360;
const diff=(a,b)=>{const q=(b-a+540)%360-180;return q===-180?180:q;};
const point=(a,r=83)=>{const m=a*Math.PI/180;return [320+Math.sin(m)*r,112-Math.cos(m)*r];};
export class LapisBearingDifference extends HTMLElement{
 #a=315;#b=30;#out;#frame;#inputs;
 constructor(){
  super();const rt=this.attachShadow({mode:'open'});
  const ticks=Array.from({length:48},(_,i)=>'<path d="M320 '+(i%4?29:25)+'v'+(i%4?4:7)+'" transform="rotate('+i*7.5+' 320 112)" opacity="'+(i%4?.35:.81)+'"/>').join('');
  rt.innerHTML=`<style>
   :host{display:block;color:#f3ecdb;font:15px/1.5 system-ui,sans-serif}section{padding:clamp(13px,4vw,26px);border:1px solid #a1a8b4;border-radius:17px;background:linear-gradient(151deg,#47516b,#273b54 68%);box-shadow:inset 0 0 0 4px #abb3ce22,0 10px 30px #22344c7f}header{display:flex;justify-content:space-between;gap:.4rem;flex-wrap:wrap;color:#e3d5ba;font:750 .73rem/1.55 ui-monospace,monospace;letter-spacing:.075em}output{color:#ffdfa0}
   svg{display:block;width:100%;background:#243960;border:1px solid #a3a8bd;border-radius:10px;margin:13px 0}.point-a,.point-b{transition:transform 430ms cubic-bezier(.17,.67,.24,1.16)}.point-a{transform-origin:320px 112px;transform:rotate(calc(var(--a,315)*1deg))}.point-b{transform-origin:320px 112px;transform:rotate(calc(var(--b,30)*1deg))}
   .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr));gap:.4em .75em}label{font-weight:680}input{width:100%;height:44px;margin:0;accent-color:#e1c293}input:focus-visible{outline:2px solid white;outline-offset:3px}small{color:#cdd9dc}@media(prefers-reduced-motion:reduce){.point-a,.point-b{transition:none}}
   </style><section><header><span>LO / 02 · BEARING DIFFERENCE</span><output aria-live="polite"></output></header><svg viewBox="0 0 640 220" aria-hidden="true"><defs><radialGradient id="field"><stop stop-color="#5779ab"/><stop offset="1" stop-color="#283960"/></radialGradient><linearGradient id="frame"><stop stop-color="#dbbe8f"/><stop offset=".38" stop-color="#8f8d9b"/><stop offset="1" stop-color="#6c718e"/></linearGradient><pattern id="etch" width="17" height="14" patternUnits="userSpaceOnUse"><path d="m3 2 5 9m-4-5h7" stroke="#b7cee0" opacity=".23" stroke-width=".62" fill="none"/></pattern></defs><rect width="640" height="220" fill="url(#field)"/><rect x="18" y="16" width="605" height="188" rx="18" fill="url(#etch)" stroke="#a5acc0"/><g fill="none" stroke="#b0c0d7" stroke-opacity=".43"><ellipse cx="320" cy="112" rx="239" ry="70"/><ellipse cx="320" cy="112" rx="267" ry="84"/></g><circle cx="320" cy="112" r="92" fill="url(#frame)" stroke="#d8bd96"/><circle cx="320" cy="112" r="86" fill="#385487" stroke="#e0cea7"/><circle cx="320" cy="112" r="74" fill="url(#field)" stroke="#a4b9c893"/><g fill="none" stroke="#dbe3ce">${ticks}</g><path class="arc" fill="none" stroke="#f5da94" stroke-width="5" stroke-linecap="round"/><g class="point-a"><path d="M320 55 326 120h-12Z" fill="#b7d0bc" stroke="#dfefc4"/></g><g class="point-b"><path d="M320 55 326 120h-12Z" fill="#d9ad88" stroke="#fce1a6"/></g><circle cx="320" cy="112" r="5.5" fill="#e9d4a1" stroke="#5f6a89"/></svg>
   <div class="fields"><label>First bearing<input type="range" data-axis="a" min="0" max="359" value="315"></label><label>Second bearing<input type="range" data-axis="b" min="0" max="359" value="30"></label></div><small>Compare two entered angles. This is not a navigational sensor.</small></section>`;
  this.#frame=rt.querySelector('section');this.#inputs=[...rt.querySelectorAll('input')];this.#out=rt.querySelector('output');
  for(const i of this.#inputs)i.addEventListener('input',()=>this.#update({...this.value,[i.dataset.axis]:+i.value},true));
 }
 connectedCallback(){this.#update({a:this.hasAttribute('first')?+this.getAttribute('first'):this.#a,b:this.hasAttribute('second')?+this.getAttribute('second'):this.#b});}
 get value(){const turn=diff(this.#a,this.#b);return {a:this.#a,b:this.#b,degrees:Math.abs(turn),direction:turn===0?'none':turn>0?'clockwise':'counterclockwise'};}
 set value(v){if(v&&typeof v==='object')this.#update(v);}
 #update(v,user=false){
  const a=Number.isFinite(v.a)?wrap(v.a):this.#a,b=Number.isFinite(v.b)?wrap(v.b):this.#b,changed=a!==this.#a||b!==this.#b;
  this.#a=a;this.#b=b;
  for(const input of this.#inputs){const n=this.value[input.dataset.axis];input.value=String(n);input.setAttribute('aria-valuetext',n+' degrees');}
  this.#frame.style.setProperty('--a',String(a));this.#frame.style.setProperty('--b',String(b));
  const delta=diff(a,b),s=point(a),end=point(b);
  this.#frame.querySelector('.arc').setAttribute('d',delta===0?'':('M'+s.join(' ')+' A83 83 0 0 '+(delta>0?1:0)+' '+end.join(' ')));
  this.#out.value=delta===0?'Same bearing':this.value.degrees+'° '+this.value.direction;
  if(user&&changed)this.dispatchEvent(new CustomEvent('lapis-change',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,LapisBearingDifference);
