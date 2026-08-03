const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer:fine)').matches;
const cursor = document.querySelector('.mega-cursor');
const currentYear = document.querySelector('#currentYear');
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

// Large cursor.
if (finePointer) {
  document.documentElement.classList.add('custom-cursor');
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
  const draw = () => { x += (tx - x) * .3; y += (ty - y) * .3; cursor.style.left = `${x}px`; cursor.style.top = `${y}px`; requestAnimationFrame(draw); };
  draw();
  document.addEventListener('pointermove', (event) => {
    tx = event.clientX; ty = event.clientY; cursor.classList.add('is-visible');
    const target = event.target.closest?.('a,button,.tech-badge,.trusted-card,.site-card,#jumpGame');
    cursor.classList.toggle('is-action', Boolean(target));
    cursor.querySelector('span').textContent = event.target.closest?.('.tech-badge') ? 'DRAG' : 'VIEW';
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
}

// Draggable web badges.
document.querySelectorAll('.tech-badge').forEach((badge) => {
  let drag = null;
  badge.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const rect = badge.getBoundingClientRect();
    if (!badge.classList.contains('is-free')) {
      document.body.appendChild(badge); badge.classList.add('is-free');
      Object.assign(badge.style, { left: `${rect.left + scrollX}px`, top: `${rect.top + scrollY}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    }
    drag = { id:event.pointerId, dx:event.pageX - parseFloat(badge.style.left), dy:event.pageY - parseFloat(badge.style.top) };
    badge.setPointerCapture(event.pointerId); badge.classList.add('dragging'); cursor.classList.add('is-dragging');
  });
  badge.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const viewportLeft = scrollX + 4;
    const viewportRight = scrollX + document.documentElement.clientWidth - badge.offsetWidth - 4;
    badge.style.left = `${Math.max(viewportLeft, Math.min(viewportRight, event.pageX - drag.dx))}px`;
    badge.style.top = `${Math.max(4, Math.min(document.documentElement.scrollHeight - badge.offsetHeight - 4, event.pageY - drag.dy))}px`;
  });
  const drop = (event) => { if (!drag || event.pointerId !== drag.id) return; drag = null; badge.classList.remove('dragging'); badge.classList.add('just-dropped'); cursor.classList.remove('is-dragging'); setTimeout(() => badge.classList.remove('just-dropped'), 420); };
  badge.addEventListener('pointerup', drop); badge.addEventListener('pointercancel', drop);
});

// Header and mobile menu.
const header = document.querySelector('.site-header');
const nav = document.querySelector('.main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const themeToggle = document.querySelector('.theme-toggle');
const applyColorMode = (mode) => {
  const dark = mode === 'dark';
  if (dark) document.documentElement.dataset.colorMode = 'dark';
  else delete document.documentElement.dataset.colorMode;
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
  themeToggle.title = `Switch to ${dark ? 'light' : 'dark'} mode`;
};
applyColorMode(document.documentElement.dataset.colorMode === 'dark' ? 'dark' : 'light');
themeToggle.addEventListener('click', () => {
  const nextMode = document.documentElement.dataset.colorMode === 'dark' ? 'light' : 'dark';
  applyColorMode(nextMode);
  try { localStorage.setItem('ogColorMode', nextMode); } catch (_) {}
});
let lastScroll = 0;
addEventListener('scroll', () => { const y = scrollY; header.classList.toggle('hidden', y > lastScroll && y > 180 && !nav.classList.contains('mobile-open')); lastScroll = Math.max(0, y); }, { passive:true });
menuToggle.addEventListener('click', () => { const open = nav.classList.toggle('mobile-open'); menuToggle.setAttribute('aria-expanded', String(open)); });
document.querySelectorAll('.main-nav a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('mobile-open')));

// Scroll reveals.
const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } }), { threshold:.12 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// Keep hero tower labels and dots synchronized with the CSS 30-second animation.
const tower = document.querySelector('.hero-tower');
const slides = [...document.querySelectorAll('.creator-slide:not(.tower-duplicate)')];
const dots = [...document.querySelectorAll('.hero-dots button')];
const creatorName = document.querySelector('.creator-name');
const creatorRole = document.querySelector('.creator-role');
const slideMeta = [
  ['Web design','Creative, responsive and strategic'],['WordPress','Fast, flexible and easy to manage'],['SEO','Found by the right audience'],['CRM','Every lead in the right place'],['GoHighLevel','Automated follow-up that works']
];
let towerIndex = 0;
const getTowerAnimation = () => tower.getAnimations().find((item) => item.animationName === 'home-hero-tower-up') || tower.getAnimations()[0];
function updateTower(index) { towerIndex = index; dots.forEach((dot,i) => dot.classList.toggle('active',i === index)); creatorName.textContent = slideMeta[index][0]; creatorRole.textContent = slideMeta[index][1]; creatorName.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350}); }
function syncTower() { if (!reducedMotion) { const animation = getTowerAnimation(); const index = animation ? Math.floor(((Number(animation.currentTime)||0)%30000)/6000) : 0; if (index !== towerIndex) updateTower(index); requestAnimationFrame(syncTower); } }
dots.forEach((dot,index) => dot.addEventListener('click', () => { const animation = getTowerAnimation(); if (animation) animation.currentTime = index * 6000; updateTower(index); }));
syncTower();

// Interactive second section.
const builder = document.querySelector('.interactive-builder');
const phone = document.querySelector('.preview-phone');
const stylePanel = document.querySelector('.style-panel');
const floatingCursor = document.querySelector('.floating-cursor');
const themeColors = {gold:'#ffc857',peach:'#f6c1a7',sky:'#65c7e8',orange:'#f45d2d'};
document.querySelectorAll('.swatches button').forEach((button,index) => { if (!index) button.classList.add('active'); const apply = () => { document.documentElement.style.setProperty('--theme',themeColors[button.dataset.theme]); document.querySelectorAll('.swatches button').forEach((item) => item.classList.toggle('active',item === button)); }; button.addEventListener('mouseenter',apply); button.addEventListener('click',apply); });
document.querySelectorAll('.layout-options button').forEach((button) => button.addEventListener('mouseenter', () => document.querySelectorAll('.preview-inner>a').forEach((link) => link.style.borderRadius = button.dataset.shape === 'square' ? '7px' : '25px')));
function ratios(scene,event,callback){if(reducedMotion||!finePointer)return;const r=scene.getBoundingClientRect();callback((event.clientX-r.left)/r.width-.5,(event.clientY-r.top)/r.height-.5)}
builder.addEventListener('pointermove',(event)=>ratios(builder,event,(x,y)=>{phone.style.transform=`translate(-42%,-50%) rotate(${3+x*7}deg) rotateX(${-y*7}deg)`;stylePanel.style.transform=`translate(${x*-15}px,${y*-10}px)`;floatingCursor.style.transform=`translate(${x*80}px,${y*60}px) rotate(${-25+x*12}deg)`}));
builder.addEventListener('pointerleave',()=>{phone.style.transform='translate(-42%,-50%) rotate(3deg)';stylePanel.style.transform='';floatingCursor.style.transform=''});

// Later-section depth effects.
const shareScene=document.querySelector('.share-scene');
shareScene.addEventListener('pointermove',(event)=>ratios(shareScene,event,(x,y)=>{shareScene.querySelector('.share-sheet').style.transform=`rotateX(${-y*5}deg) rotateY(${x*7}deg) translate(${x*12}px,${y*8}px)`;shareScene.querySelector('.wordpress-seal').style.transform=`rotate(${8+x*7}deg) translate(${x*-16}px,${y*-12}px)`}));
shareScene.addEventListener('pointerleave',()=>shareScene.querySelectorAll('.share-sheet,.wordpress-seal').forEach((item)=>item.style.transform=''));
const analytics=document.querySelector('.analytics-scene');
analytics.addEventListener('pointermove',(event)=>ratios(analytics,event,(x,y)=>{analytics.querySelector('img').style.transform=`translate(${x*13}px,${y*9}px) scale(1.02)`;analytics.querySelector('.metric').style.transform=`translate(${x*-25}px,${y*-20}px)`}));
analytics.addEventListener('pointerleave',()=>analytics.querySelectorAll('img,.metric').forEach((item)=>item.style.transform=''));

// Infinite creator rail and rotating specialty word.
const trustedRail=document.querySelector('.trusted-rail');const trustedSet=document.querySelector('.trusted-set');if(trustedRail&&trustedSet){const clone=trustedSet.cloneNode(true);clone.setAttribute('aria-hidden','true');trustedRail.appendChild(clone)}
const words=['web design','graphic design','WordPress','SEO strategy','CRM systems','GoHighLevel','Odoo solutions'];const changingWord=document.querySelector('.changing-word');let wordIndex=0;if(!reducedMotion)setInterval(()=>{wordIndex=(wordIndex+1)%words.length;changingWord.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-25px)'}],{duration:220}).finished.then(()=>{changingWord.textContent=words[wordIndex];changingWord.animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:300})})},2400);

// Selected portfolio filters.
document.querySelectorAll('.work-filters button').forEach((button)=>button.addEventListener('click',()=>{
  document.querySelectorAll('.work-filters button').forEach((item)=>item.classList.toggle('active',item===button));
  document.querySelectorAll('.selected-project').forEach((project)=>project.classList.toggle('hidden-project',button.dataset.filter!=='all'&&!project.dataset.category.split(' ').includes(button.dataset.filter)));
}));

// FAQ accordion.
document.querySelectorAll('.accordion details').forEach((detail)=>detail.addEventListener('toggle',()=>{if(detail.open)document.querySelectorAll('.accordion details').forEach((other)=>other!==detail&&other.removeAttribute('open'))}));

// OG Jump — a lightweight canvas runner with keyboard, click and touch controls.
const gameCanvas=document.querySelector('#jumpGame');
const gameContext=gameCanvas.getContext('2d');
const gameOverlay=document.querySelector('.game-overlay');
const gameStart=document.querySelector('#gameStart');
const gameScore=document.querySelector('#gameScore');
const gameBest=document.querySelector('#gameBest');
const gameSound=document.querySelector('#gameSound');
const groundY=272;
let gameRunning=false,gameEnded=false,lastFrame=0,spawnClock=0,score=0,soundOn=false,gameFrame=0;
let obstacles=[];
const player={x:92,y:groundY-54,w:50,h:54,vy:0,grounded:true};
let bestScore=0;
try{bestScore=Number(localStorage.getItem('ogJumpBest')||0)}catch(_){bestScore=0}
gameBest.textContent=String(bestScore).padStart(3,'0');

function roundedRect(context,x,y,w,h,r){context.beginPath();context.roundRect(x,y,w,h,r);context.fill();context.stroke()}
function beep(frequency,duration){if(!soundOn)return;const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;const audio=new AudioCtx();const oscillator=audio.createOscillator();const gain=audio.createGain();oscillator.frequency.value=frequency;gain.gain.setValueAtTime(.06,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();oscillator.stop(audio.currentTime+duration)}
function drawGame(){
  const ctx=gameContext;ctx.clearRect(0,0,900,320);ctx.fillStyle='#fff7e8';ctx.fillRect(0,0,900,320);
  ctx.strokeStyle='#d9d6cc';ctx.lineWidth=1;for(let x=20;x<900;x+=44){ctx.beginPath();ctx.moveTo(x,55);ctx.lineTo(x,260);ctx.stroke()}
  ctx.fillStyle='#ffc857';ctx.beginPath();ctx.arc(770,92,44,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#172a3a';ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#172a3a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,groundY);ctx.lineTo(900,groundY);ctx.stroke();
  ctx.fillStyle='#4a4e9b';ctx.strokeStyle='#172a3a';ctx.lineWidth=3;roundedRect(ctx,player.x,player.y,player.w,player.h,12);ctx.fillStyle='#fff';ctx.font='700 17px Inter';ctx.textAlign='center';ctx.fillText('OG',player.x+player.w/2,player.y+33);
  ctx.strokeStyle='#172a3a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(player.x+12,player.y+player.h);ctx.lineTo(player.x+8,player.y+player.h+9);ctx.moveTo(player.x+38,player.y+player.h);ctx.lineTo(player.x+43,player.y+player.h+9);ctx.stroke();
  obstacles.forEach((bug)=>{ctx.fillStyle=bug.color;ctx.strokeStyle='#172a3a';ctx.lineWidth=3;roundedRect(ctx,bug.x,groundY-bug.h,bug.w,bug.h,8);ctx.strokeStyle='#172a3a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bug.x+7,groundY-bug.h);ctx.lineTo(bug.x+2,groundY-bug.h-8);ctx.moveTo(bug.x+bug.w-7,groundY-bug.h);ctx.lineTo(bug.x+bug.w+2,groundY-bug.h-8);ctx.stroke();ctx.fillStyle='#172a3a';ctx.beginPath();ctx.arc(bug.x+bug.w*.35,groundY-bug.h+12,2.5,0,Math.PI*2);ctx.arc(bug.x+bug.w*.68,groundY-bug.h+12,2.5,0,Math.PI*2);ctx.fill()});
}
function resetGame(){player.y=groundY-player.h;player.vy=0;player.grounded=true;obstacles=[];score=0;spawnClock=0;lastFrame=0;gameScore.textContent='000';gameEnded=false;drawGame()}
function startGame(){if(gameFrame)cancelAnimationFrame(gameFrame);resetGame();gameRunning=true;gameOverlay.classList.add('hidden');gameFrame=requestAnimationFrame(gameLoop)}
function endGame(){gameRunning=false;gameEnded=true;gameFrame=0;beep(110,.22);const finalScore=Math.floor(score);if(finalScore>bestScore){bestScore=finalScore;try{localStorage.setItem('ogJumpBest',String(bestScore))}catch(_){}gameBest.textContent=String(bestScore).padStart(3,'0')}gameOverlay.querySelector('b').textContent='GAME OVER';gameOverlay.querySelector('p').textContent=`Score ${finalScore} — press R or try again`;gameStart.textContent='Play again';gameOverlay.classList.remove('hidden')}
function jump(){if(!gameRunning){startGame();return}if(player.grounded){player.vy=-15.2;player.grounded=false;beep(410,.08)}}
function gameLoop(timestamp){
  if(!gameRunning)return;const dt=Math.min(1.8,(timestamp-(lastFrame||timestamp))/16.67);lastFrame=timestamp;score+=.22*dt;spawnClock+=16.67*dt;
  player.vy+=.82*dt;player.y+=player.vy*dt;if(player.y>=groundY-player.h){player.y=groundY-player.h;player.vy=0;player.grounded=true}
  const spawnEvery=Math.max(830,1450-score*2.2);if(spawnClock>spawnEvery){spawnClock=0;const tall=Math.random()>.72;obstacles.push({x:930,w:tall?34:42,h:tall?65:42,color:Math.random()>.5?'#f45d2d':'#65c7e8'})}
  const speed=7.3+Math.min(7,score/70);obstacles.forEach((bug)=>bug.x-=speed*dt);obstacles=obstacles.filter((bug)=>bug.x+bug.w>0);
  const hit=obstacles.some((bug)=>player.x+player.w-8>bug.x&&player.x+8<bug.x+bug.w&&player.y+player.h-5>groundY-bug.h);
  gameScore.textContent=String(Math.floor(score)).padStart(3,'0');drawGame();if(hit){endGame();return}gameFrame=requestAnimationFrame(gameLoop)
}
gameStart.addEventListener('click',startGame);gameCanvas.addEventListener('pointerdown',jump);gameSound.addEventListener('click',()=>{soundOn=!soundOn;gameSound.textContent=`Sound: ${soundOn?'on':'off'}`;if(soundOn)beep(520,.06)});
document.addEventListener('keydown',(event)=>{const rect=gameCanvas.getBoundingClientRect();const visible=rect.top<innerHeight&&rect.bottom>0;if((event.code==='Space'||event.code==='ArrowUp')&&visible){event.preventDefault();jump()}if(event.key.toLowerCase()==='r'&&visible)startGame()});
resetGame();

// Submit enquiries to the configured email delivery service.
document.querySelector('.contact-form').addEventListener('submit',(event)=>{const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Sending enquiry…';document.querySelector('.form-message').textContent='Sending securely to tommygogd@gmail.com…'});

// Keep freely dragged badges inside the visible screen after rotation or resize.
addEventListener('resize',()=>document.querySelectorAll('.tech-badge.is-free').forEach((badge)=>{const min=scrollX+4;const max=scrollX+document.documentElement.clientWidth-badge.offsetWidth-4;badge.style.left=`${Math.max(min,Math.min(max,parseFloat(badge.style.left)||min))}px`}),{passive:true});
