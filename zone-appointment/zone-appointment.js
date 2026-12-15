const tag='lapis-zone-appointment';
const zones=Object.freeze({'UTC':'UTC','America/New_York':'New York','America/Los_Angeles':'Los Angeles','Europe/London':'London','Europe/Paris':'Paris','Asia/Kolkata':'Kolkata','Asia/Tokyo':'Tokyo','Australia/Sydney':'Sydney','Pacific/Auckland':'Auckland'});
const initial='2026-11-01T05:30';
const formatters=new Map();
const lerp=(a,b,t)=>a+(b-a)*t;
const mod=(x,n)=>(x%n+n)%n;
const ease=(t,a,b)=>{const z=Math.min(1,Math.max(0,(t-a)/(b-a)));return z*z*(3-2*z);};
const parse=s=>{
 if(typeof s!=='string')return null;
 const matched=/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::00(?:\.000)?)?Z?$/.exec(s);
 if(!matched)return null;
 const clean=matched[1];
 const year=+clean.slice(0,4);if(year<1970||year>2099)return null;
 const d=new Date(clean+':00Z');
 return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,16)===clean?clean:null;
};
const good=z=>typeof z==='string'&&Object.hasOwn(zones,z);
function local(utc,zone){
 let f=formatters.get(zone);
 if(!f){f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});formatters.set(zone,f);}
 const d=new Date(utc+':00Z'),p=Object.fromEntries(f.formatToParts(d).filter(a=>a.type!=='literal').map(a=>[a.type,a.value]));
 const dayShift=(Date.UTC(+p.year,+p.month-1,+p.day)-Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))/86400000;
 return {zone,date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute,offset:p.timeZoneName,dayShift};
}
const tickAngle=l=>Number(l.time.slice(0,2))*15+Number(l.time.slice(3))*.25;
const shortest=(a,b)=>mod(b-a+180,360)-180;
const dayLabel=(d)=>d===0?'Same UTC date':d>0?'Next UTC date':'Previous UTC date';

export class LapisZoneAppointment extends HTMLElement{
 #utc=initial;#pair=['America/New_York','Asia/Kolkata'];#separators=true;#display;#motion;#root;#local;#visual;#time;#choices;#days;#frame=0;
 constructor(){
  super();
  const r=this.attachShadow({mode:'open'});
  const options=Object.entries(zones).map(([key,name])=>'<option value="'+key+'">'+name+' · '+key+'</option>').join('');
  const ticks=Array.from({length:48},(_,i)=>{const a=i*7.5;return '<path d="M0 -76v'+(i%4?4:9)+'" transform="rotate('+a+')" opacity="'+(i%4?.42:.92)+'"/>';}).join('');
  const inlays=Array.from({length:55},(_,i)=>'<circle cx="'+(43+i*389%562)+'" cy="'+(38+(i*i*43+i*29)%222)+'" r="'+(.43+i%4*.29)+'" opacity="'+(.2+i%6*.12)+'"/>').join('');
  const ring=(n,x)=>'<g transform="translate('+x+' 126)"><circle r="87" fill="url(#rim)" stroke="#d6ba8e" stroke-width="1.7"/><circle r="80" fill="url(#blue)" stroke="#98aac3"/><circle r="61" fill="none" stroke="#899fca" stroke-opacity=".39"/><g stroke="#dfd8aa" fill="none">'+ticks+'</g><g class="pointer'+n+'"><path d="M-6 16 0-68 6 16Z" fill="url(#rim)" stroke="#f4daa5" stroke-width="1.15"/><circle r="9" fill="#446090" stroke="#d3b988"/></g><g fill="#d3dcee" font-family="ui-monospace,monospace" font-size="9" text-anchor="middle"><text x="0" y="-51">00</text><text x="51" y="4">06</text><text x="0" y="55">12</text><text x="-52" y="4">18</text></g></g>';
  const socket=(n,x)=>'<g transform="translate('+x+' 0)"><rect x="-115" y="229" width="230" height="58" rx="10" fill="#25345f" stroke="#b0a99a"/><text class="name'+n+'" x="0" y="248" fill="#cbd0da" text-anchor="middle" font-size="9" letter-spacing="1.4"></text><text class="time'+n+'" x="0" y="270" fill="#fcdf9e" text-anchor="middle" font-size="16" font-weight="750"></text><g class="shutter'+n+'"><path d="M-115 230h230v27h-230z" fill="url(#plate)" stroke="#a09fbc"/><path d="M-108 233h214m-207 20h202" stroke="#ded2a3" opacity=".59"/></g><g class="flash'+n+'" opacity="0"><ellipse cy="258" rx="83" ry="8" fill="url(#glow)"/><path d="M-62 258h124" stroke="#ffeca8" stroke-width="1.4"/></g></g>';
  r.innerHTML=`<style>
    :host{display:block;color:#f2ead9;font:15px/1.5 system-ui,sans-serif}.unit{border:1px solid #9298a2;border-radius:19px;background:linear-gradient(151deg,#414960,#293953 56%,#28354d);padding:clamp(13px,4vw,27px);box-shadow:inset 0 0 0 4px #a5adca20,inset 0 0 0 5px #e3c89e57,0 15px 42px #202d547b}
    header{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.35rem .7rem;color:#e9d3ae;font:750 .74rem/1.5 ui-monospace,monospace;letter-spacing:.1em}.unit time{color:#f6de9e}
    svg{display:block;width:100%;margin:13px 0;border:1px solid #a1aabb;border-radius:12px;background:#263b64}
    .choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr));gap:.5rem .65rem}label{display:block;font-weight:680}select,input[type=datetime-local]{display:block;max-width:100%;width:100%;font:inherit;color:#f9eed5;background:#394a65;border:1px solid #a6acc0;min-height:44px;margin-top:3px;padding:0 .48em;box-sizing:border-box;border-radius:7px;color-scheme:dark}input:focus-visible,select:focus-visible{outline:2px solid white;outline-offset:3px}.day-choice{display:inline-flex;gap:.46em;align-items:center;min-height:44px;margin-top:.35em}input[type=checkbox]{accent-color:#decd9d}
    .results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:.44rem;margin:0}.result{padding:.46em .6em;border:1px solid #aab5bc78;border-radius:6px;background:#313e58}.result dt{font-weight:720}.result dd{margin:0;color:#e4dfc9}.badge{color:#f4d497;font-size:.83rem}.help{color:#d0dbdf;font-size:.83rem;margin:.63em 0 0}
  </style><section class="unit"><header><span>LO / 01 · APPOINTMENT ORRERY</span><time></time></header>
  <svg viewBox="0 0 650 309" aria-hidden="true" focusable="false"><defs>
   <linearGradient id="ground" x2=".76" y2="1"><stop stop-color="#647ba2"/><stop offset=".43" stop-color="#34487a"/><stop offset="1" stop-color="#263351"/></linearGradient>
   <radialGradient id="blue" cx=".4" cy=".23" r=".85"><stop stop-color="#647eb3"/><stop offset=".48" stop-color="#3a548d"/><stop offset=".86" stop-color="#2a3964"/><stop offset="1" stop-color="#243354"/></radialGradient>
   <linearGradient id="rim" x2=".72" y2="1"><stop stop-color="#f2d5a3"/><stop offset=".26" stop-color="#b6a18a"/><stop offset=".43" stop-color="#696980"/><stop offset=".71" stop-color="#a58f82"/><stop offset="1" stop-color="#564d62"/></linearGradient>
   <linearGradient id="plate" x2=".41" y2="1"><stop stop-color="#9eacbf"/><stop offset=".34" stop-color="#68789f"/><stop offset="1" stop-color="#404f79"/></linearGradient>
   <radialGradient id="glow"><stop stop-color="#fff5c1"/><stop offset="1" stop-color="#f6d18c" stop-opacity="0"/></radialGradient>
   <pattern id="fine" width="17" height="14" patternUnits="userSpaceOnUse"><path d="m0 12 17-11m-8 13 7-5" stroke="#b7c8e6" stroke-opacity=".16" stroke-width=".58"/></pattern>
  </defs>
   <rect width="650" height="309" fill="url(#ground)"/><rect x="14" y="14" width="622" height="281" rx="15" fill="url(#fine)" stroke="#adb6c1"/>
   <path d="M31 52V34h43m545 18V34h-43M31 264v18h43m545-18v18h-43" fill="none" stroke="#ead2a3" stroke-opacity=".8"/>
   <g fill="#dae3d0">${inlays}</g><g fill="none" stroke="#a1b4d49e" stroke-width=".85"><ellipse cx="325" cy="122" rx="280" ry="73"/><ellipse cx="325" cy="122" rx="294" ry="87"/><path d="M67 122h515m-258-95v191" opacity=".61"/></g>
   ${ring(0,186)}${ring(1,465)}
   <g transform="translate(325 126)"><path d="M0-28 19 0 0 28-19 0Z" fill="#b39486" stroke="#f2d3a0"/><circle r="11" fill="#435e8c" stroke="#f5dea6"/><path d="M-5 0h10m-5-5v10" stroke="#f4d3a3"/></g>
   <g font-family="ui-monospace,monospace">${socket(0,186)}${socket(1,465)}</g>
  </svg>
  <div class="choices"><label>UTC appointment<input type="datetime-local" class="instant" min="1970-01-01T00:00" max="2099-12-31T23:59" step="60"></label><label>First time zone<select aria-label="First time zone">${options}</select></label><label>Second time zone<select aria-label="Second time zone">${options}</select></label></div>
  <label class="day-choice"><input type="checkbox" checked>Show day separators</label>
  <dl class="results" aria-live="polite"><div class="result"><dt></dt><dd></dd><dd class="badge"></dd></div><div class="result"><dt></dt><dd></dd><dd class="badge"></dd></div></dl><p class="help">The appointment entry is explicitly UTC. Local time and offsets use the browser’s IANA time-zone database; the displayed date always stays visible.</p></section>`;
  this.#root=r;this.#time=r.querySelector('.instant');this.#choices=[...r.querySelectorAll('select')];this.#days=r.querySelector('input[type=checkbox]');this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.#local=[local(this.#utc,this.#pair[0]),local(this.#utc,this.#pair[1])];
  this.#display=this.#local;this.#visual=this.#local.map(tickAngle);
  this.#time.addEventListener('change',()=>{const utc=parse(this.#time.value);if(utc)this.#apply({utc},true);else this.#sync();});
  for(let i=0;i<2;i++)this.#choices[i].addEventListener('change',()=>{const pair=[...this.#pair];pair[i]=this.#choices[i].value;this.#apply({zones:pair},true);});
  this.#days.addEventListener('input',()=>this.#apply({separators:this.#days.checked},true));
 }
 connectedCallback(){this.#apply({utc:this.getAttribute('utc'),zones:[this.getAttribute('first-zone'),this.getAttribute('second-zone')],separators:!this.hasAttribute('hide-separators')},false);}
 disconnectedCallback(){cancelAnimationFrame(this.#frame);this.#frame=0;}
 get value(){return {utc:this.#utc+':00Z',zones:[...this.#pair],separators:this.#separators,local:this.#local.map(v=>({...v}))};}
 set value(v){if(v&&typeof v==='object')this.#apply(v,false);}
 #apply(v,user){
  const utc=parse(v.utc)??this.#utc,pair=Array.isArray(v.zones)?this.#pair.map((old,i)=>good(v.zones[i])?v.zones[i]:old):this.#pair,sep=typeof v.separators==='boolean'?v.separators:this.#separators;
  const instrument=utc!==this.#utc||this.#pair.some((p,i)=>pair[i]!==p),changed=instrument||sep!==this.#separators;
  this.#utc=utc;this.#pair=pair;this.#separators=sep;
  this.#local=pair.map(z=>local(utc,z));this.#sync();
  if(instrument&&user)this.#animate();
  else if(!user)this.#rest();
  if(user&&changed)this.dispatchEvent(new CustomEvent('lapis-change',{detail:this.value,bubbles:true,composed:true}));
 }
 #sync(){
  this.#time.value=this.#utc;const time=this.#root.querySelector('time');time.textContent=this.#utc.replace('T',' ')+' UTC';time.dateTime=this.#utc+':00Z';
  this.#days.checked=this.#separators;const outputs=this.#root.querySelectorAll('.result');
  for(let i=0;i<2;i++){
   this.#choices[i].value=this.#pair[i];const a=this.#local[i],[date,badge]=outputs[i].querySelectorAll('dd');
   outputs[i].querySelector('dt').textContent=zones[a.zone];date.textContent=a.date+' · '+a.time+' '+a.offset;
   badge.textContent=dayLabel(a.dayShift);badge.hidden=!this.#separators;
  }
 }
 #rest(){cancelAnimationFrame(this.#frame);this.#frame=0;this.#paint(this.#local.map(tickAngle),this.#local,0,0);}
 #animate(){
  cancelAnimationFrame(this.#frame);this.#frame=0;
  if(this.#motion.matches||!this.isConnected){this.#rest();return;}
  const from=[...this.#visual],prior=this.#display,target=this.#local,next=target.map(tickAngle),start=performance.now();
  const draw=now=>{
   const t=(now-start)/740;if(!this.isConnected)return;
   if(t>=1||this.#motion.matches){this.#rest();return;}
   const take=.061*(ease(t,0,.12)-ease(t,.12,.28)),back=.049*(ease(t,.65,.78)-ease(t,.78,.98));
   const v=ease(t,.16,.71)-take+back,close=ease(t,.03,.42)*(1-ease(t,.52,.92)),flash=ease(t,.45,.53)-ease(t,.55,.81);
   this.#paint(from.map((a,i)=>a+shortest(a,next[i])*v),t<.51?prior:target,close,flash);
   this.#frame=requestAnimationFrame(draw);
  };
  this.#frame=requestAnimationFrame(draw);
 }
 #paint(angles,visible,shut,flash){
  this.#visual=angles;this.#display=visible;
  for(let i=0;i<2;i++){
   const q=(prefix)=>this.#root.querySelector('.'+prefix+i);
   q('pointer').setAttribute('transform','rotate('+angles[i]+')');
   q('name').textContent=zones[visible[i].zone].toUpperCase();q('time').textContent=visible[i].time+' '+visible[i].offset;
   q('shutter').setAttribute('transform','translate(0 '+(-29*(1-shut))+') scale(1 '+(shut===0?.01:1)+')');
   q('shutter').setAttribute('opacity',String(shut));q('flash').setAttribute('opacity',String(flash));
  }
 }
}
if(!customElements.get(tag))customElements.define(tag,LapisZoneAppointment);
