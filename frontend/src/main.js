import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import './styles/main.css';
import {createIcons,Gift,LockKeyhole,Volume2,Heart,Sparkles} from 'lucide';
import {api,setToken} from './services/api.js';
import {createWheel,spinWheel} from './components/wheel.js';
import {celebrate,chime} from './animations/celebrate.js';
const app=document.querySelector('#app');let participant,photoUrl;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(content){if(photoUrl){URL.revokeObjectURL(photoUrl);photoUrl=null;}app.innerHTML=content;createIcons({icons:{Gift,LockKeyhole,Volume2,Heart,Sparkles}});app.focus({preventScroll:true});}
function error(message){const el=document.querySelector('#error');if(el)el.textContent=message;}
const errorBox='<p id="error" role="alert" class="error"></p>';
function home(){render(`<section class="welcome"><div class="intro"><p class="eyebrow"><span></span> NUESTRA TRADICIÓN MÁS BONITA</p><h1>Qué linda es<br>la <em>Navidad</em><br>en familia<span class="title-dot">.</span></h1><p class="subtitle">Una sorpresa, un regalo, un recuerdo.</p><p class="description">La magia está en compartir. Descubre a quién<br class="desktop"> llenarás de alegría esta Navidad.</p><button id="start" class="primary">Comenzar <i data-lucide="sparkles"></i></button><p class="quiet"><i data-lucide="lock-keyhole"></i> Un pequeño secreto. Una gran ilusión.</p></div><div class="art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><span class="art-star star-one">✧</span><span class="art-star star-two">✦</span><div class="ornament ornament-small"></div><div class="ornament ornament-big"><span>con<br><em>cariño</em></span></div><div class="gift-box"><div class="bow bow-left"></div><div class="bow bow-right"></div><div class="gift-lid"></div><div class="ribbon"></div><div class="gift-tag">para ti</div></div><p class="art-caption">Lo más bonito de la Navidad<br><em>siempre eres tú.</em></p></div></section><div class="welcome-note"><span>✧</span> EL MEJOR REGALO ES TENERNOS <span>✧</span></div>`);document.querySelector('#start').onclick=identify;}
async function identify(){
 render(`<section class="center narrow"><p class="eyebrow">CADA SORPRESA EMPIEZA CONTIGO</p><h1>¿Quién eres?</h1><p class="description">Busca tu nombre y abre la puerta a la ilusión.</p><div class="skeleton" aria-label="Cargando participantes"></div>${errorBox}</section>`);
 try{const data=await api('/participants');
 if(!data.ready){render(`<section class="center narrow"><i data-lucide="gift" class="section-icon"></i><h1>La magia se está preparando</h1><p class="description">El organizador está dando los últimos detalles al sorteo. Vuelve pronto.</p><button id="back" class="primary">Volver al inicio</button></section>`);document.querySelector('#back').onclick=home;return;}
 render(`<section class="center narrow"><p class="eyebrow">CADA SORPRESA EMPIEZA CONTIGO</p><h1>¿Quién eres?</h1><p class="description">Tu nombre, tu código y un poquito de magia.</p><form id="login"><fieldset><legend class="sr-only">Selecciona tu nombre</legend><div class="participants">${data.participants.map(p=>`<label class="person"><input type="radio" name="participant" value="${escape(p.id)}" required><span class="initial">${escape(p.display_name[0])}</span><span>${escape(p.full_name)}</span><span class="selection-dot"></span></label>`).join('')}</div></fieldset><label class="code-label" for="code">Tu código privado</label><input id="code" type="password" autocomplete="current-password" maxlength="100" required placeholder="El código que te entregó el organizador"><p class="hint"><i data-lucide="lock-keyhole"></i> Solo tú puedes abrir tu sorpresa.</p>${errorBox}<button class="primary full" type="submit">Continuar</button></form><button class="text-button" id="back">Volver al inicio</button></section>`);
 document.querySelector('#back').onclick=home;document.querySelector('#login').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;error('');try{const data=await api('/auth/login',{method:'POST',body:JSON.stringify({participantId:new FormData(e.target).get('participant'),code:document.querySelector('#code').value})});setToken(data.token);participant=data.participant;await resume();}catch(err){error(err.message);button.disabled=false;}};
 }catch(err){error(err.message);const retry=document.createElement('button');retry.className='primary';retry.textContent='Volver a intentar';retry.onclick=identify;app.querySelector('section').append(retry);}
}
async function resume(){const status=await api('/draw/status');if(status.revealed)await showResult(await api('/draw/result'));else await wheelPage();}
async function logout(){try{await api('/auth/logout',{method:'POST'});}catch(err){if(err.status!==401){error('No se pudo cerrar la sesión. Inténtalo de nuevo.');return;}}setToken(null);participant=null;home();}
async function wheelPage(){
 const {participants}=await api('/draw/eligible');
 render(`<section class="center wheel-page"><p class="eyebrow">QUE EMPIECE LA ILUSIÓN</p><h1>Hola, <em>${escape(participant.display_name)}</em></h1><p class="description">Alguien especial espera un regalo tuyo.<br>Un giro, y empieza tu misión navideña.</p><div class="wheel-wrap"><span class="pointer" aria-hidden="true"></span><div id="wheel-holder"></div><span class="wheel-center" aria-hidden="true">✧</span></div><details class="eligible-list"><summary>Personas en la ruleta</summary><ul>${participants.map(p=>`<li>${escape(p.full_name)}</li>`).join('')}</ul></details><label class="sound"><input type="checkbox" id="sound"><i data-lucide="volume-2"></i> Sonido de celebración</label><p id="spin-status" role="status" class="hint">Tu sorpresa está a un giro de distancia.</p>${errorBox}<button class="primary" id="spin"><i data-lucide="gift"></i> Girar la ruleta</button><button class="text-button" id="logout">Volver al inicio</button></section>`);
 const svg=createWheel(participants);document.querySelector('#wheel-holder').append(svg);document.querySelector('#logout').onclick=logout;
 let busy=false,uncertain=false;
 document.querySelector('#spin').onclick=async()=>{
 if(busy)return;busy=true;const button=document.querySelector('#spin'),exit=document.querySelector('#logout');button.disabled=true;exit.disabled=true;error('');
 try{
 if(uncertain){const state=await api('/draw/status');if(state.revealed){await showResult(await api('/draw/result'));return;}uncertain=false;document.querySelector('#spin-status').textContent='Conexión recuperada. Puedes girar.';return;}
 if(document.querySelector('#sound').checked)chime();document.querySelector('#spin-status').textContent='Preparando tu sorpresa…';
 const result=await api('/draw/spin',{method:'POST'});const index=participants.findIndex(p=>p.id===result.id);if(index<0)throw new Error('Vamos a recuperar tu resultado.');
 await spinWheel(svg,index,participants.length,reduced);await showResult(result,true);
 }catch(err){
 uncertain=true;
 if(err.status===401){setToken(null);await identify();return;}
 try{const status=await api('/draw/status');if(status.revealed){await showResult(await api('/draw/result'));return;}uncertain=false;}catch{}
 error(uncertain?'Se perdió la conexión. Verifica tu estado antes de continuar.':err.message);
 }finally{busy=false;if(button.isConnected){button.disabled=false;exit.disabled=false;button.textContent=uncertain?'Comprobar mi resultado':'Girar la ruleta';}}
 };
}
async function showResult(result,fresh=false){
 render(`<section class="center result"><p class="eyebrow">UN SECRETO PARA GUARDAR CON CARIÑO</p><h1>¡Ya tienes tu<br><em>amigo secreto!</em></h1><p class="description">Esta Navidad tienes la misión de sorprender a:</p><div class="portrait ${fresh?'opening':''}"><div class="portrait-placeholder" role="img" aria-label="Fotografía pendiente de ${escape(result.full_name)}"><span>${escape(result.display_name[0])}</span><i data-lucide="sparkles"></i></div></div><h2>${escape(result.full_name)}</h2><div class="gift-amount"><span>VALOR MÍNIMO DEL REGALO</span><strong>${new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(result.minimum_gift_amount)}</strong></div><blockquote>“El mejor regalo no siempre es el más costoso,<br class="desktop"> sino aquel que se entrega con cariño”.</blockquote><p class="hint">${escape(participant.display_name)}, tu detalle puede convertirse en un recuerdo inolvidable.</p>${errorBox}<button class="primary" id="logout">Volver al inicio</button><p class="quiet"><i data-lucide="heart"></i> Tu sorpresa queda guardada para cuando vuelvas.</p></section>`);
 document.querySelector('#logout').onclick=logout;if(fresh)celebrate(reduced);
 const portrait=document.querySelector('.portrait');
 try{const blob=await api('/draw/result/photo');if(!portrait.isConnected)return;photoUrl=URL.createObjectURL(blob);const img=new Image();img.alt=result.full_name;img.src=photoUrl;portrait.replaceChildren(img);}catch{/* Intentional elegant placeholder when no photograph exists. */}
}
home();
