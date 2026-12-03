export function celebrate(reduced){
 if(reduced)return;
 const layer=document.createElement('div');layer.className='confetti';layer.setAttribute('aria-hidden','true');document.body.append(layer);
 for(let i=0;i<42;i++){const piece=document.createElement('i');piece.style.left=`${Math.random()*100}%`;piece.style.background=['#C59C51','#FAF2DF','#963F42'][i%3];piece.style.animationDelay=`${Math.random()*.8}s`;layer.append(piece);}setTimeout(()=>layer.remove(),4500);
}
export function chime(){const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;const ctx=new Context();[523,659,784].forEach((frequency,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=frequency;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.035,ctx.currentTime+i*.15);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+i*.15+.5);o.start(ctx.currentTime+i*.15);o.stop(ctx.currentTime+i*.15+.6);});setTimeout(()=>ctx.close(),1300);}
