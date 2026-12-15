const tag='lapis-session-slicer';
const limits={window:[15,240],block:[5,75],gap:[0,30]};
export class LapisSessionSlicer extends HTMLElement{
 #model={window:90,block:25,gap:5};#frame;#bars;#out;#inputs;
 constructor(){
  super();const r=this.attachShadow({mode:'open'});
  const columns=Array.from({length:48},(_,i)=>'<rect data-slot="'+i+'" x="'+(48+i*11)+'" y="62" width="9.5" height="39" rx="1.9"/>').join('');
  r.innerHTML=`<style>
   :host{display:block;color:#f2ebdf;font:15px/1.5 system-ui,sans-serif}section{padding:clamp(13px,4vw,26px);border-radius:17px;border:1px solid #a5a5b6;background:linear-gradient(147deg,#4c506b,#293c56 65%);box-shadow:inset 0 0 0 4px #b0b2ca20,0 10px 29px #27375278}header{display:flex;justify-content:space-between;gap:.4rem;flex-wrap:wrap;color:#e1d1b9;font:750 .73rem ui-monospace,monospace;letter-spacing:.08em}output{color:#f6d99b}svg{display:block;width:100%;margin:13px 0;border:1px solid #9ba9c0;border-radius:10px;background:#263d5e}
   [data-slot]{fill:#465875;transition:fill 365ms}.block{fill:#adc5b7}.gap{fill:#ad92a3}.spare{fill:#d9b77f}.inputs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(114px,100%),1fr));gap:.38rem .6rem}label{font-weight:690}input{width:100%;height:44px;margin:0;accent-color:#ddca99}input:focus-visible{outline:2px solid white;outline-offset:3px}small{color:#d2dbe4}@media(prefers-reduced-motion:reduce){[data-slot]{transition:none}}
   </style><section><header><span>LO / 03 · SESSION SLICER</span><output aria-live="polite"></output></header>
   <svg viewBox="0 0 620 158" aria-hidden="true"><defs><linearGradient id="frame" x2=".7" y2="1"><stop stop-color="#8e9cac"/><stop offset=".37" stop-color="#546c92"/><stop offset="1" stop-color="#3b506f"/></linearGradient><pattern id="paper" width="19" height="12" patternUnits="userSpaceOnUse"><path d="m0 10 17-9m-7 10 9-5" stroke="#a2bfdc" stroke-width=".65" opacity=".31"/></pattern></defs><rect x="22" y="21" width="576" height="114" rx="16" fill="url(#frame)" stroke="#caba9f"/><rect x="26" y="25" width="568" height="106" rx="13" fill="url(#paper)"/><rect x="41" y="56" width="538" height="51" rx="8" fill="#253b61" stroke="#a1b6c9"/>${columns}<text x="44" y="45" font-size="11" font-family="ui-monospace,monospace" fill="#d8e3db">0 MIN</text><text x="579" y="45" text-anchor="end" font-size="11" font-family="ui-monospace,monospace" fill="#d8e3db">240 MIN</text><path d="M49 115h523" stroke="#d9cea9" opacity=".56"/></svg>
   <div class="inputs"><label>Window minutes<input data-key="window" type="range" min="15" max="240" value="90"></label><label>Block minutes<input data-key="block" type="range" min="5" max="75" value="25"></label><label>Gap minutes<input data-key="gap" type="range" min="0" max="30" value="5"></label></div><small>Only full blocks count. Gaps are placed between blocks, never after the last one.</small></section>`;
  this.#frame=r.querySelector('section');this.#bars=[...r.querySelectorAll('[data-slot]')];this.#out=r.querySelector('output');this.#inputs=[...r.querySelectorAll('input')];
  for(const i of this.#inputs)i.addEventListener('input',()=>this.#update({...this.#model,[i.dataset.key]:+i.value},true));
 }
 connectedCallback(){const initial={...this.#model};for(const k in initial)if(this.hasAttribute(k))initial[k]=+this.getAttribute(k);this.#update(initial);}
 get value(){const d=this.#model,count=Math.floor((d.window+d.gap)/(d.block+d.gap)),used=count*d.block+Math.max(0,count-1)*d.gap;return {...d,count,used,spare:d.window-used};}
 set value(v){if(v&&typeof v==='object')this.#update({...this.#model,...v});}
 #update(v,user=false){
  const next={...this.#model};for(const k of Object.keys(limits))if(Number.isFinite(v[k])){const [a,b]=limits[k];next[k]=Math.max(a,Math.min(b,Math.round(v[k])));}
  const changed=Object.keys(next).some(k=>next[k]!==this.#model[k]);this.#model=next;const d=this.value;
  for(const i of this.#inputs){i.value=String(d[i.dataset.key]);i.setAttribute('aria-valuetext',i.value+' minutes');}
  for(let j=0;j<this.#bars.length;j++){const midpoint=j*5+2.5,label=midpoint>=d.window?'outside':midpoint>=d.used?'spare':midpoint%(d.block+d.gap)<d.block?'block':'gap';this.#bars[j].setAttribute('class',label);}
  this.#out.value=d.count+' full '+(d.count===1?'block':'blocks')+' · '+d.spare+' min spare';
  if(user&&changed)this.dispatchEvent(new CustomEvent('lapis-change',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(!customElements.get(tag))customElements.define(tag,LapisSessionSlicer);
