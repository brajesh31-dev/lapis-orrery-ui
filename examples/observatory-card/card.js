import '../../zone-appointment/zone-appointment.js';
import '../../session-slicer/session-slicer.js';

const appointment=document.querySelector('lapis-zone-appointment');
const session=document.querySelector('lapis-session-slicer');
const instant=document.querySelector('#instant');
const blocks=document.querySelector('#blocks-result');
const print=document.querySelector('#print');
function update(){
  const {local}=appointment.value;
  const {count,used,spare}=session.value;
  const timeSummary=local.map(({zone,date,time,offset})=>`${zone}: ${date} ${time} (${offset})`).join(' · ');
  const blockSummary=`${count} complete ${count===1?'block':'blocks'} · ${used} min used · ${spare} min spare`;
  if(instant.value!==timeSummary)instant.value=timeSummary;
  if(blocks.value!==blockSummary)blocks.value=blockSummary;
  print.disabled=false;
}
for(const el of [appointment,session])el.addEventListener('lapis-change',update);
print.addEventListener('click',()=>window.print());
update();
