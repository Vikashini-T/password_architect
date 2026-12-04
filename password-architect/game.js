(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const W=900,H=500,keys={};let level=1,round=1,score=0,time=0,remaining=45,password='',player={x:90,y:250,r:15,speed:3.4},tokens=[],blockers=[],rules=[],rounds=3,playing=true,won=false,last=0,elapsed=0;
const pools={lower:'abcdefghjkmnpqrstuvwxyz',upper:'ABCDEFGHJKMNPQRSTUVWXYZ',number:'23456789',symbol:'!@#$%&*?'};
const ruleSets=[
 [{text:'Use at least 8 characters',test:p=>p.length>=8},{text:'Include an uppercase letter',test:p=>/[A-Z]/.test(p)},{text:'Include a number',test:p=>/[0-9]/.test(p)},{text:'Include a symbol',test:p=>/[!@#$%&*?]/.test(p)}],
 [{text:'Use at least 9 characters',test:p=>p.length>=9},{text:'Include 2 uppercase letters',test:p=>(p.match(/[A-Z]/g)||[]).length>=2},{text:'Include 2 numbers',test:p=>(p.match(/[0-9]/g)||[]).length>=2},{text:'Include a symbol (! @ # $ % & * ?)',test:p=>/[!@#$%&*?]/.test(p)}],
 [{text:'Use at least 10 characters',test:p=>p.length>=10},{text:'Include lowercase and uppercase',test:p=>/[a-z]/.test(p)&&/[A-Z]/.test(p)},{text:'Include 2 numbers',test:p=>(p.match(/[0-9]/g)||[]).length>=2},{text:'Include 2 symbols',test:p=>(p.match(/[!@#$%&*?]/g)||[]).length>=2}],
 [{text:'Use at least 10 characters',test:p=>p.length>=10},{text:'Include 3 uppercase letters',test:p=>(p.match(/[A-Z]/g)||[]).length>=3},{text:'Include 3 numbers',test:p=>(p.match(/[0-9]/g)||[]).length>=3},{text:'Include 2 symbols',test:p=>(p.match(/[!@#$%&*?]/g)||[]).length>=2}]
];
function rand(a){return a[Math.floor(Math.random()*a.length)]}
function currentRules(){return ruleSets[level===1?(round-1)%3:Math.min(round,3)]}
function spawn(){
 tokens=[];const types=Object.keys(pools);let count=level===1?27:34;
 for(let i=0;i<count;i++){let type=rand(types);tokens.push({x:35+Math.random()*830,y:35+Math.random()*430,r:13,type,char:rand(pools[type]),phase:Math.random()*6,active:true})}
 blockers=[];if(level===2){for(let i=0;i<4;i++)blockers.push({x:180+i*170,y:90+Math.random()*300,w:75,h:13,vx:(Math.random()>.5?1:-1)*(1.1+Math.random()),vy:(Math.random()>.5?1:-1)*(.6+Math.random())})}
 player={x:70,y:250,r:15,speed:level===1?3.6:3.8};password='';rules=currentRules();updateUI();playing=true;
}
function updateUI(){
 $('score').textContent=String(score).padStart(4,'0');$('round').textContent=String(round).padStart(2,'0')+' / '+String(rounds).padStart(2,'0');$('timer').textContent=level===1?'∞':Math.ceil(remaining)+'s';
 $('rating').textContent=password.length?'BUILDING':'UNTESTED';$('passwordText').textContent=password||'_ _ _ _ _ _ _ _';$('charCount').textContent=password.length+' / '+(rules[0]?.text.match(/\d+/)?.[0]||8);
 $('rules').innerHTML=rules.map(r=>`<li>${r.text}</li>`).join('');$('ruleCount').textContent=rules.length+' RULES';
 $('levelLabel').textContent='LEVEL 0'+level;$('blockerLabel').textContent='BLOCKERS: '+(level===2?'ACTIVE':'OFF');$('arenaHint').textContent=level===1?'MOVE: WASD / ARROW KEYS':'DODGE MOVING FIREWALLS';
}
function setFeedback(msg,type=''){ $('feedback').textContent=msg;$('feedback').className='feedback '+type}
function addChar(t){if(password.length>=16){setFeedback('Password buffer full. Verify or clear it.','bad');return}password+=t.char; t.active=false;score+=10;updateUI();setFeedback('Fragment captured: '+t.char,'good')}
function verify(){
 if(!playing)return;const failed=rules.filter(r=>!r.test(password));
 if(failed.length){setFeedback('Not secure yet: '+failed.map(x=>x.text).join(' · '),'bad');score=Math.max(0,score-5);$('score').textContent=String(score).padStart(4,'0');return}
 score+=100+password.length*5;playing=false;$('rating').textContent='SECURE';setFeedback('All security checks passed.','good');
 if(round<rounds){showModal('ROUND SECURED','Strong key created.','All active rules passed. Prepare for the next rule set.','Continue ↗',()=>{round++;remaining=45;spawn();hideModal()})}
 else if(level===1){showModal('LEVEL 01 COMPLETE','Training complete.','You have mastered the basic password rules. Ready for the firewall run?','Start Level 02 ↗',()=>{level=2;round=1;rounds=4;remaining=45;score+=100;spawn();hideModal()})}
 else {won=true;showModal('MISSION COMPLETE','Network secured!','You built strong passwords through every changing security protocol. Final score: '+score,'Play again ↻',()=>{level=1;round=1;rounds=3;score=0;remaining=45;spawn();hideModal()})}
}
function showModal(ey,title,txt,btn,fn){$('modalEyebrow').textContent=ey;$('modalTitle').textContent=title;$('modalText').textContent=txt;$('modalButton').textContent=btn;$('modal').classList.remove('hidden');$('modalButton').onclick=fn}
function hideModal(){$('modal').classList.add('hidden')}
function lose(reason){playing=false;showModal('SIMULATION FAILED','Password architect offline',reason,'Retry level ↻',()=>{remaining=45;spawn();hideModal()})}
function circleRect(c,r){let x=Math.max(r.x,Math.min(c.x,r.x+r.w)),y=Math.max(r.y,Math.min(c.y,r.y+r.h));return Math.hypot(c.x-x,c.y-y)<c.r}
function update(dt){
 if(!playing)return;elapsed+=dt;
 let dx=0,dy=0;if(keys.ArrowLeft||keys.a)dx--;if(keys.ArrowRight||keys.d)dx++;if(keys.ArrowUp||keys.w)dy--;if(keys.ArrowDown||keys.s)dy++;
 if(dx||dy){let m=Math.hypot(dx,dy);player.x+=dx/m*player.speed*dt*60;player.y+=dy/m*player.speed*dt*60}
 player.x=Math.max(18,Math.min(W-18,player.x));player.y=Math.max(18,Math.min(H-18,player.y));
 for(const t of tokens){if(t.active&&Math.hypot(player.x-t.x,player.y-t.y)<player.r+t.r+2)addChar(t)}
 if(level===2){remaining-=dt;if(remaining<=0){remaining=0;lose('The firewall timer expired. Try collecting fragments more efficiently.');return}
 for(const b of blockers){b.x+=b.vx*dt*60;b.y+=b.vy*dt*60;if(b.x<20||b.x+b.w>W-20)b.vx*=-1;if(b.y<20||b.y+b.h>H-20)b.vy*=-1;if(circleRect(player,b)){score=Math.max(0,score-1);player.x=70;player.y=250;setFeedback('Firewall hit! You lost 1 point.','bad')}}
 }
 $('timer').textContent=level===1?'∞':Math.ceil(remaining)+'s';$('score').textContent=String(score).padStart(4,'0');
}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#091523';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(75,143,174,.10)';ctx.lineWidth=1;for(let x=0;x<W;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.strokeStyle='rgba(72,228,220,.18)';ctx.strokeRect(12,12,W-24,H-24);
 tokens.forEach(t=>{if(!t.active)return;let c={lower:'#51d6e8',upper:'#b7f36b',number:'#ffbf69',symbol:'#ff6c9c'}[t.type];let pulse=Math.sin(elapsed*3+t.phase)*2;ctx.beginPath();ctx.arc(t.x,t.y,t.r+pulse,0,Math.PI*2);ctx.fillStyle=c+'22';ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=c;ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t.char,t.x,t.y)});
 blockers.forEach(b=>{ctx.fillStyle='#ff5c87';ctx.shadowColor='#ff5c87';ctx.shadowBlur=14;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.shadowBlur=0;ctx.fillStyle='#ffb2c7';ctx.fillRect(b.x+5,b.y+4,b.w-10,2)});
 // player
 ctx.save();ctx.shadowColor='#48e4dc';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(player.x,player.y,player.r,0,Math.PI*2);ctx.fillStyle='#48e4dc';ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(player.x,player.y,player.r-5,0,Math.PI*2);ctx.fillStyle='#0b2330';ctx.fill();ctx.fillStyle='#dfffff';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('A',player.x,player.y);ctx.restore();
 ctx.fillStyle='rgba(154,187,207,.65)';ctx.font='10px monospace';ctx.textAlign='left';ctx.fillText('FRAGMENTS: '+tokens.filter(t=>t.active).length,25,30);ctx.textAlign='right';ctx.fillText(level===1?'TRAINING MODE':'FIREWALL PROTOCOL',875,30);
 if(!playing&&!$('modal').classList.contains('hidden')){}
}
function loop(ts){let dt=Math.min((ts-last)/1000||0,0.04);last=ts;update(dt);draw();requestAnimationFrame(loop)}
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key==='Enter')verify();if(e.key==='Backspace'){password=password.slice(0,-1);updateUI();setFeedback('Last character removed.')}});window.addEventListener('keyup',e=>keys[e.key]=false);
$('undoBtn').onclick=()=>{password=password.slice(0,-1);updateUI();setFeedback('Last character removed.')};
$('clearBtn').onclick=()=>{password='';updateUI();setFeedback('Password buffer cleared.')};
$('submitBtn').onclick=verify;
$('restartBtn').onclick=()=>{level=1;round=1;rounds=3;score=0;remaining=45;spawn();hideModal();setFeedback('Fresh training session started.')};
document.querySelectorAll('.level-btn').forEach(b=>b.onclick=()=>{level=Number(b.dataset.level);round=1;rounds=level===1?3:4;remaining=45;score=0;spawn();hideModal();document.querySelectorAll('.level-btn').forEach(x=>x.classList.toggle('active',x===b));setFeedback(level===1?'Training mode: no time pressure.':'Firewall run: avoid blockers and beat the timer.')});
$('modalButton').onclick=()=>{};spawn();requestAnimationFrame(loop);
})();