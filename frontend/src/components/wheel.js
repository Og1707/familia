const NS='http://www.w3.org/2000/svg';
export function createWheel(participants){
 const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 400 400');svg.setAttribute('aria-hidden','true');svg.classList.add('wheel');
 const colors=['#245B46','#963F42','#466353','#765338','#36514b','#713b40'];
 const count=participants.length,step=360/count;
 participants.forEach((p,i)=>{
 const start=(i*step-90)*Math.PI/180,end=((i+1)*step-90)*Math.PI/180;
 const path=document.createElementNS(NS,'path');path.setAttribute('d',count===1?'M200 8 A192 192 0 1 1 199.99 8 Z':`M200 200 L${200+192*Math.cos(start)} ${200+192*Math.sin(start)} A192 192 0 ${step>180?1:0} 1 ${200+192*Math.cos(end)} ${200+192*Math.sin(end)} Z`);path.setAttribute('fill',colors[i%colors.length]);path.setAttribute('stroke','#c59c51');path.setAttribute('stroke-width','1');svg.append(path);
 const label=document.createElementNS(NS,'text');const angle=(i+.5)*step-90;label.setAttribute('x','320');label.setAttribute('y','205');label.setAttribute('text-anchor','middle');label.setAttribute('transform',`rotate(${angle} 200 200)`);label.textContent=p.display_name.length>15?p.display_name.slice(0,14)+'…':p.display_name;svg.append(label);
 });return svg;
}
export async function spinWheel(svg,index,count,reduced){
 const end=1800+360-(index+.5)*360/count;
 const animation=svg.animate([{transform:'rotate(0deg)'},{transform:`rotate(${end}deg)`}],{duration:reduced?1:5000,easing:'cubic-bezier(.12,.72,.12,1)',fill:'forwards'});await animation.finished;
}
