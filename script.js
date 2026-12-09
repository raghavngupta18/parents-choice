'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='tpc_save_v1',ST=['happiness','confidence','education','finances','stress','relationship'];
const IC={happiness:'😊',confidence:'💪',education:'📚',finances:'💰',stress:'🔥',relationship:'❤️'};
const KS={h:'happiness',c:'confidence',e:'education',f:'finances',s:'stress',r:'relationship'};
const CHN=['Dream','Discussion','Finance','College','Career','Future'];
const AGE=['Age 12','Age 15','Age 17','Age 19 – 22','Age 26','Twenty years later'];
let S=null,snd=true,AC,amb,typing=null,mood=0,moodT=9,talkWho=null,shown=-1,boy=true,introTimer;
const cl=v=>Math.max(0,Math.min(100,Math.round(v))),ok=p=>Math.random()<p,MK=()=>[.35,.6,.9][S.cat];

/* ---------- audio ---------- */
function au(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();amb=AC.createGain();amb.gain.value=snd?.04:0;amb.connect(AC.destination);
[110,164.8,220,277].forEach((f,i)=>{const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.frequency.value=f;padO.push(o);l.frequency.value=.05+i*.03;lg.gain.value=.3;g.gain.value=.5;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(amb);o.start();l.start()})}
if(AC.state=='suspended')AC.resume()}
function bp(f,d=.06,v=.05){if(!snd||!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}
function setSnd(v){snd=v;if(amb)amb.gain.value=v?.04:0;$$('.snd').forEach(b=>b.textContent=v?'🔊 Sound on':'🔇 Sound off')}

/* ---------- story ---------- */
const cat=c=>{c=c.toLowerCase();return/medic|doctor|surg|nurs|pharm|engineer|law|legal|comput|software|coding|data|robot|financ|account|bank|business|mba|teach|architect|dent|science/.test(c)?2:/art|music|film|cinema|design|writ|poet|danc|act|theat|fashion|game|anim|photo|sing|paint|comic|sport|chef|cook|youtube|stream|drama/.test(c)?0:1};
const N=[[
{w:'c',t:`{n} bursts into the living room, eyes shining. "I want to study {c}. Please — just hear me out."`,o:[
{l:`Sit down and listen openly`,d:{r:8,c:6,h:4},f:'listen',a:`{n} talks for an hour. You have never seen {him} so alive.`},
{l:`Ask: "Why does {c} matter to you?"`,d:{r:3,e:3,c:3},a:`{n} pauses. Nobody has ever asked {him} that before.`},
{l:`"Be practical. Dreams don't pay bills."`,d:{r:-10,c:-8,s:6},f:'dismissed',a:`{n}'s shoulders drop. "Right. Forget I asked."`}]},
{w:'c',t:()=>S.cat==0?`"I know it's risky. Most people never make a living from {c}. But I can't imagine doing anything else."`:S.cat==2?`"{c} is a solid path, I know. But I want to be great at it, not just employed."`:`"Hardly anyone studies {c}. That's what excites me — nobody has mapped this road yet."`,o:[
{l:`Ask {him} to prove it with a small project`,d:{e:5,c:4},f:'proof',a:`{n} lights up. "Give me a month. I'll show you."`},
{l:`Share a dream you gave up yourself`,d:{r:7,h:4,s:2},a:`{n} hugs you tightly. "I didn't know that. Thank you for telling me."`},
{l:`Lay out every risk, bluntly`,d:{s:8,c:-5,e:2},f:'blunt',a:`{n} goes quiet. "I'll think about it," {he} whispers, not meeting your eyes.`}]},
{w:'n',t:`Night. You lie awake. Your phone buzzes — the family has heard the news, and they have opinions.`,o:[
{l:`Stand with {n} no matter what`,d:{r:7,c:6,s:6},f:'stand',a:`You decide: this is {his} life, and you'll walk beside {him}.`},
{l:`Side with the family's caution`,d:{r:-7,c:-6,s:-3},f:'pressure',a:`It feels safer. It also feels like a small betrayal.`},
{l:`Propose a six-month trial`,d:{e:4,c:2,s:2,h:2},f:'trial',a:`A compromise. Everyone is a little unhappy, and a little hopeful.`}]}],[
{w:'o',who:'Grandpa',t:()=>S.cat==2?`At dinner Grandpa nods slowly: "{c}? A respectable path. But does {n} have the grit?"`:S.cat==0?`At dinner Grandpa slams down his cup: "{c}? That's a hobby, not a career!"`:`At dinner Grandpa frowns: "{c}? What kind of job is that, exactly?"`,o:[
{l:`Defend {n} firmly`,d:{r:6,c:4,s:6},f:'stand',a:`Silence. Then {n} squeezes your hand under the table.`},
{l:`Agree with Grandpa`,d:{r:-7,c:-6,s:-2},f:'pressure',a:`Grandpa smiles. {n} stares at {his} plate.`},
{l:`Suggest a trial period`,d:{e:4,c:2,s:2},f:'trial',a:`Grandpa grunts. "Fine. We'll see."`}]},
{w:'o',who:'Ms. Rao, teacher',t:`"{n} has real talent. With guidance, {he} could go far in {c}. Without it... hard to say."`,o:[
{l:`Hire a mentor (costly)`,d:{f:-8,e:9,c:3},f:'mentor',a:`The first session leaves {n} buzzing with ideas.`},
{l:`Fill the house with library books and self-study`,d:{e:4,s:3},a:`Slow, steady, tiring — but {n} learns how to learn.`},
{l:`"Let {him} figure it out"`,d:{e:-3,h:3,c:2},a:`{n} enjoys the freedom, but drifts a little.`}]},
{w:'n',t:`Time to set the ground rules for {n}'s journey.`,o:[
{l:`"Keep your grades up, or we reconsider."`,d:{s:6,e:5,c:-2},f:'rules',a:`{n} nods seriously. The pressure is real, but so is the focus.`},
{l:`"You're free to explore. I trust you."`,d:{h:6,e:-2,c:4},f:'freedom',a:`{n}'s whole face relaxes. "I won't let you down."`},
{l:`"Pair it with a backup plan."`,d:{e:5,s:8},f:'backup',a:`Double the workload, double the safety net.`}]}],[
{w:'n',t:`The fee schedule arrives. Tuition for {c}, plus living costs, is staggering.`,o:[
{l:`Pay from family savings`,d:{f:-25,s:-2},a:`The savings account looks painfully thin.`},
{l:`Take a student loan`,d:{f:-8,s:9},f:'loan',a:`Signing the papers feels heavier than it should.`},
{l:`Help {n} chase scholarships`,x:()=>ok(.25+S.st.education/200+(S.fl.mentor?.15:0)+(S.fl.proof?.08:0))?{d:{f:14,h:6,e:3},f:'scholar',a:`A letter arrives: SCHOLARSHIP AWARDED. {n} screams with joy.`}:{d:{s:8,h:-3,f:-6},a:`The rejection email stings. Weeks lost, money still owed.`}}]},
{w:'c',t:`"I could work part-time to help with costs. But it might hurt my studies."`,o:[
{l:`Let {him} work`,d:{f:8,e:-4,c:4,s:4},f:'job',a:`{n} comes home tired but proud of the first pay slip.`},
{l:`"Focus on your studies."`,d:{e:4,s:-2,r:-3},a:`{n} sighs, but the textbooks get opened.`},
{l:`"We'll cut costs together."`,d:{f:4,r:6,h:-2,s:2},a:`Dinner is simpler. Laughter is louder.`}]},
{w:'n',t:`Money is tight. Something at home has to give.`,o:[
{l:`Take extra shifts`,d:{f:10,r:-6,s:8},f:'overtime',a:`You are rarely home. The paycheck helps, the absence hurts.`},
{l:`Cut every non-essential expense`,d:{s:4,h:-3,f:4,r:2},a:`Fewer treats, more togetherness.`},
{l:`Ask relatives for help`,d:{f:12,c:-3,r:-2,s:-2},a:`Help arrives — with a few strings attached.`}]}],[
{w:'c',t:`"It's so different here. I barely know anyone. I miss home."`,o:[
{l:`Drive out and visit`,d:{r:6,f:-4,h:4},a:`{n} hugs you in the car park, no words needed.`},
{l:`"You'll find your feet. I believe in you."`,d:{c:6,r:-2,e:2},a:`A long pause. "Okay. I'll try."`},
{l:`Send a care package`,d:{r:4,h:3,f:-2},a:`{n} sends a photo of the snacks. And a smile.`}]},
{w:'c',t:`"I'm failing my midterm in {c}. I don't think I'm cut out for this."`,o:[
{l:`Pay for a tutor`,d:{f:-6,e:6,c:2},a:`The tutor turns confusion into clarity.`},
{l:`Tough love: "Quitting isn't an option."`,d:{e:4,r:-6,s:6},f:'tough',a:`{n} studies all night. The call that follows is short.`},
{l:`Trust {him} to find a way`,x:()=>ok(.2+(S.st.confidence+S.st.education)/220)?{d:{e:8,c:8,h:4},a:`{n} rebuilds from scratch and passes. "Thank you for trusting me."`}:{d:{e:-8,s:8,c:-3},a:`{n} struggles alone. The grade is bad, and so is the mood.`}}]},
{w:'c',t:`"There's an internship in {c}. It's unpaid, but it could open doors."`,o:[
{l:`Back it fully`,d:{c:6,e:6,f:-5},f:'intern',a:`{n} impresses everyone and comes back with real contacts.`},
{l:`"Find paid work instead."`,d:{f:6,h:-4,e:-1},a:`{n} takes a job unrelated to {c}. The bills ease.`},
{l:`Let {him} decide`,d:{c:5,r:4},f:'intern',a:`{n} grins. "I'm taking it."`}]}],[
{w:'n',t:()=>`Graduation day. {n} holds ${S.cat==2?'two strong job offers':S.cat==0?'one steady offer and one risky dream':'one steady offer and one wild idea'}.`,o:[
{l:`Advise the safe, stable job`,d:{f:14,h:-6,s:4},f:'safe',a:`Stable pay. {n} smiles — but not quite with {his} eyes.`},
{l:`Encourage the dream role`,d:{h:8,f:-4,c:5},f:'dreamjob',a:`{n} walks into work every morning lit up inside.`},
{l:`Back {his} own venture in {c}`,x:()=>ok(.2+(S.st.confidence+S.st.education)/250+MK()*.2)?{d:{f:20,h:10,c:8},f:'vwin',a:`Against the odds, {n}'s venture takes off!`}:{d:{f:-18,s:10,c:-4},f:'vfail',a:`The venture collapses. {n} sits in the dark, ashamed.`}}]},
{w:'c',t:`"My industry just went through layoffs. My team is gone. I don't know what to do."`,o:[
{l:`Help financially`,d:{f:-10,r:8,s:-4},a:`"I'll pay you back," {n} whispers. You say it's not a loan.`},
{l:`Advise retraining`,d:{e:6,s:4,c:2},a:`{n} signs up for a course the next morning.`},
{l:`"That's your problem now."`,d:{r:-12,c:-6},f:'cold',a:`The line goes dead. It stays quiet for weeks.`}]},
{w:'c',t:()=>S.fl.dismissed||S.fl.pressure?`"Be honest. Did you ever wish I'd chosen differently?"`:`"I never asked... did you ever doubt me?"`,o:[
{l:`Honestly apologise for your doubts`,d:{r:10,h:4},f:'apology',a:`Tears. A long hug. Something heals.`},
{l:`Reassure {him} warmly`,d:{r:4,c:4},a:`"Thank you," {n} says. It sounds half-believed.`},
{l:`Deflect with a joke`,d:{r:-4,s:2},a:`{n} laughs, but the question hangs in the air.`}]}],[
{w:'c',t:`Twenty years on, {n} visits with a family of {his} own and shows you something {he} made in {c}.`,o:[
{l:`Ask {him} to teach you`,d:{r:8,h:6,c:3},f:'teach',a:`The child becomes the teacher. You have never been prouder.`},
{l:`Tell every neighbour about it`,d:{h:3,r:2},a:`{n} blushes, secretly delighted.`},
{l:`Offer a little gentle advice`,d:{r:2,e:2},a:`{n} listens politely, as parents' children do.`}]},
{w:'c',t:`On the porch at sunset, {n} asks: "What does success really mean?"`,o:[
{l:`"Being happy."`,d:{h:8,r:4},a:`{n} nods. "That's what I've been trying to learn."`},
{l:`"Being secure and safe."`,d:{f:6,s:-4},a:`"Maybe," {n} says, watching the horizon.`},
{l:`"Becoming who you truly are."`,d:{c:8,e:3},f:'selfhood',a:`{n} takes your hand. "Then you helped me succeed."`}]}]];
const EV=[
{t:`A sudden medical bill arrives for the family.`,o:[{l:`Pay it from savings`,d:{f:-14,s:4},a:`Painful, but done.`},{l:`Set up a payment plan`,d:{f:-5,s:8},a:`The worry follows you home each month.`}]},
{t:`A teacher nominates {n} for an award in {c}.`,o:[{l:`Throw a family celebration`,d:{h:8,r:5,f:-2,c:4},a:`The house glows with pride.`},{l:`Keep {him} focused on work`,d:{c:3,e:3},a:`{n} accepts the award quietly.`}]},
{t:`Grandpa falls ill and asks to see you both.`,o:[{l:`Travel to be with him`,d:{r:6,f:-4,s:4},a:`His last stories become family treasure.`},{l:`Call and send flowers`,d:{r:-4,h:-2},a:`The distance feels longer than the miles.`}]},
{t:`The economy dips and your working hours are cut.`,o:[{l:`Take a second job`,d:{f:8,s:9,r:-3},a:`You are exhausted, but afloat.`},{l:`Tighten the family budget`,d:{f:-3,s:4,h:-2},a:`You all learn what really matters.`}]},
{t:`{n} calls, exhausted: "I think I'm burning out."`,o:[{l:`"Rest. Nothing matters more than you."`,d:{h:8,e:-4,s:-8},a:`Two weeks of rest bring {him} back to life.`},{l:`"Push through. It's almost over."`,d:{e:5,s:10,h:-6},a:`{n} pushes on. The cracks show.`}]},
{t:`A neighbour boasts loudly about their child's glittering career.`,o:[{l:`Stay proud of {n}`,d:{c:4,r:4,h:2},a:`You smile: "We're proud of {n}."`},{l:`Quietly compare the two`,d:{c:-5,r:-4,s:4},a:`{n} overhears — and notices.`}]}];
const FL={listen:`You listened openly when {n} first shared the dream.`,dismissed:`You dismissed the dream at the very start.`,proof:`You asked {n} to prove it — and {he} did.`,blunt:`You laid out every risk, bluntly.`,stand:`You stood with {n} against the family.`,pressure:`You sided with the family's caution.`,trial:`You agreed to a trial period.`,mentor:`You paid for a mentor.`,backup:`You insisted on a backup plan.`,loan:`You took out a loan.`,scholar:`{n} won a scholarship.`,job:`You let {n} work part-time.`,overtime:`You worked overtime for the family.`,safe:`{n} took the safe job.`,dreamjob:`{n} chased the dream role.`,vwin:`{n}'s own venture succeeded.`,vfail:`{n}'s venture failed.`,intern:`You backed the internship.`,tough:`You used tough love.`,cold:`You turned {n} away in a crisis.`,apology:`You apologised for doubting {him}.`,teach:`You asked {n} to teach you.`,selfhood:`You told {n} success is becoming yourself.`};
const E={
estr:{i:'💔',t:'Broken Bridges',x:`The distance between you and {n} grew until neither knew how to cross it. {n} built a life around {c}, but the holidays are quiet. Some doors close softly.`},
burn:{i:'🕯️',t:'Burned Out',x:`The pressure on the whole family became unbearable. {n} finished the path in {c}, but at a cost — exhaustion, regret, and years spent learning to rest again.`},
gold:{i:'🏆',t:'Golden Success',x:`{n} became a leading name in {c}: respected, secure, and well educated. The family lacks for nothing — and you made it happen with wise choices along the way.`},
love:{i:'💞',t:'A Legacy of Love',x:`{n} may not be the richest in {c}, but home is where the warmth lives. Your bond is the foundation of {his} happiness — and a family tradition.`},
artist:{i:'🎨',t:"The Artist's Triumph",x:`Money was never plentiful, but {n} lives a life in {c} that feels like a song. Happiness has a price, and {he} chose to pay it gladly.`},
safe:{i:'🗄️',t:'Safe but Silent',x:`{n} has security, a steady pay-cheque, and a quiet question: "What if I had tried {c}?" Some dreams were postponed so long they never came back.`},
self:{i:'🌟',t:'Becoming Themselves',x:`{n} carved a path through {c} that no one else could have drawn. Confident, self-made, unapologetic. You gave {him} the room to become.`},
bloom:{i:'🌱',t:'A Late Bloomer',x:`{n}'s road through {c} was winding — detours, doubts, second starts. But at last {he} blooms, and you are there to see it.`}};

/* ---------- state + flow ---------- */
const fill=t=>t.replace(/\{c\}/g,S.course).replace(/\{n\}/g,S.name).replace(/\{he\}/g,S.boy?'he':'she').replace(/\{his\}/g,S.boy?'his':'her').replace(/\{him\}/g,S.boy?'him':'her');
const fresh=(name,b,course)=>({v:2,name,boy:b,course,cat:cat(course),st:{happiness:60,confidence:50,education:40,finances:55,stress:25,relationship:60},fl:{},p:0,evs:[0,1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5).slice(0,5)});
const SQ=()=>{const a=[];N.forEach((ns,ci)=>{ns.forEach(n=>{if(!n.if||n.if())a.push({ch:ci,n})});if(ci<=4)a.push({ch:ci,n:Object.assign({w:'n',ev:1},EV[S.evs[ci]])})});return a};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const show=(id,v=true)=>$(id).classList.toggle('hide',!v);
function fade(cb){$('#fade').classList.add('on');setTimeout(()=>{cb();setTimeout(()=>$('#fade').classList.remove('on'),150)},550)}
function startGame(){show('#menu',0);show('#setup',0);show('#end',0);show('#pause',0);show('#game');shown=-1;mood=0;
$('#stats').innerHTML=statsHTML();
$('#dots').innerHTML=CHN.map(()=>'<span></span>').join('');setSnd(snd);step()}
function hud(d){ST.forEach(k=>{const e=$('#s_'+k);e.querySelector('i').style.width=S.st[k]+'%';e.querySelector('b').textContent=S.st[k]});
if(d)for(const k in d){const e=$('#s_'+KS[k]),good=KS[k]=='stress'?d[k]<0:d[k]>0,f=document.createElement('span');f.className='fl';f.style.color=good?'#7dff9a':'#ff7a7a';f.textContent=(d[k]>0?'+':'')+d[k];e.appendChild(f);e.classList.remove('up','dn');void e.offsetWidth;e.classList.add(good?'up':'dn');setTimeout(()=>f.remove(),1400)}
const q=SQ(),c=q[Math.min(S.p,q.length-1)].ch;$('#chap').textContent=`Ch ${c+1} · ${CHN[c]}`;
$$('#dots span').forEach((s,i)=>s.className=i<c?'d':i==c?'cur':'');$('#prog i').style.width=(S.p/q.length*100)+'%'}
function step(){save();const r=S.st;if(r.relationship<=0)return ending('e');if(r.stress>=100)return ending('b');const q=SQ();if(S.p>=q.length)return ending();
const s=q[S.p];if(s.ch!==shown){shown=s.ch;fade(()=>{sfx('whoosh');tz=9.5;tx=0;setCh(s.ch);hud();const c=$('#card');c.innerHTML=`<small>Chapter ${s.ch+1}</small><h2>${[...CHN[s.ch]].map((x,i)=>`<span style="animation-delay:${i*.08}s">${x}</span>`).join('')}</h2><small>${AGE[s.ch]}</small>`;c.classList.add('on');bp(220,.8,.06);
setTimeout(()=>{c.classList.remove('on');setTimeout(()=>render(s.n),500)},2300)})}else render(s.n)}
function typeTxt(t,who,done){clearInterval(typing);const el=$('#txt');el.textContent='';let i=0;talkWho=who;
const fin=()=>{clearInterval(typing);typing=null;lip='';el.textContent=t;talkWho=null;done()};
typing=setInterval(()=>{el.textContent+=t[i++];lip=t[i-1];if(i%3==0)bp(280+Math.random()*120,.03,.02);if(i>=t.length)fin()},20);el.onclick=()=>{if(typing)fin()}}
function render(n){hud();$('#ch').innerHTML='';$('#who').textContent=n.ev?'⚡ Life Event':n.w=='c'?S.name:n.w=='o'?n.who:'Narrator';
camSet(n.w);scene(n);if(n.echo)toast(n.echo);if(S.st.stress>75)sfx('beat');typeTxt(fill(stage(n)+(typeof n.t=='function'?n.t():n.t)),n.w=='c'?Ch:n.w=='o'?P:null,()=>{
$('#ch').innerHTML='';n.o.forEach((o,i)=>{const b=document.createElement('button');b.textContent=`${i+1}. `+fill(o.l);b.style.animationDelay=i*.12+'s';b.onclick=()=>pick(o);$('#ch').appendChild(b)});busy=false;fitDlg()})}
function pick(o){if(!$('#ch').children.length||$('#ch').dataset.l)return;curOpt=o;bp(520,.1,.06);const r=o.x?o.x():o,d=r.d||{};
for(const k in d)S.st[KS[k]]=cl(S.st[KS[k]]+d[k]);if(r.f)S.fl[r.f]=1;
const g=(d.h||0)+(d.r||0)+(d.c||0)-(d.s||0)/2;if(Math.abs(g)>=3){mood=g>0?1:-1;moodT=0}
react(d,g,r);hud(d);$('#ch').innerHTML='';typeTxt(fill(r.a),Ch,()=>{const b=document.createElement('button');b.textContent='Continue ▸';b.id='nxt';b.onclick=()=>{S.p++;step()};$('#ch').appendChild(b)})}
function ending(f){localStorage.removeItem(KEY);const s=S.st,fl=S.fl;
const e=f=='e'||s.relationship<=10?E.estr:f=='b'||s.stress>=92?E.burn:fl.vwin&&s.finances>=60?E.dyn:fl.vfail&&s.relationship>=60&&s.confidence>=50?E.comeback:(fl.dismissed||fl.cold||fl.tough)&&fl.apology&&s.relationship>=55?E.mend:s.finances>=65&&s.education>=65&&s.stress<70?E.gold:s.education>=70&&s.relationship>=55&&(fl.teach||fl.mentor)?E.teachr:s.relationship>=70&&s.happiness>=65?E.love:S.cat==0&&s.happiness>=55&&s.finances<50?E.artist:fl.safe&&s.happiness<48?E.safe:s.confidence>=65&&s.relationship<40?E.lone:s.confidence>=65?E.self:E.bloom;
fade(()=>{show('#game',0);setCh(5);camSet('n');$('#end').innerHTML=`<div style="font-size:3rem">${e.i}</div><small style="letter-spacing:.3em;color:#ffb35c">ENDING</small><h2>${e.t}</h2><p>${fill(e.x)}</p>
<div class="stats">${ST.map(k=>`<div class="st"><span>${IC[k]}</span><div class="bar"><i style="width:${s[k]}%"></i></div><b>${s[k]}</b></div>`).join('')}</div>
<p style="opacity:.7;margin-top:.5rem">Your choices</p><ul>${Object.keys(fl).filter(k=>FL[k]).map(k=>`<li>• ${fill(FL[k])}</li>`).join('')||'<li>You let life decide.</li>'}</ul>
<div class="row" style="gap:.6rem"><button id="eA">↻ Play Again</button><button id="eM">Main Menu</button></div>`;show('#end');
$('#eA').onclick=()=>{S=fresh(S.name,S.boy,S.course);startGame()};$('#eM').onclick=()=>{show('#end',0);toMenu()}})}
function toMenu(){clearTimeout(introTimer);show('#intro',0);show('#game',0);show('#end',0);show('#pause',0);show('#setup',0);show('#menu');tz=6.6;S&&setCh(0);let sv=null;try{sv=localStorage.getItem(KEY)}catch(e){}$('#bCont').disabled=!sv;setSnd(snd)}

/* ---------- 3D scene ---------- */
let R,SC,CAM,P,Ch,lamp,wallM,skyM,rows=[],pr={},tz=7.5,cz=12,tx=0,cx=0,dust,last=0;
const T={wall:new THREE.Color(0x8a5a3c),sky:new THREE.Color(0x7aa0c8),bg:new THREE.Color(0x1a110c),lamp:new THREE.Color(0xffc27a),s:.62};
const WC=[0x8a5a3c,0x7a4f45,0x6a5a4a,0x5a6070,0x4f5f66,0xa87a4a],SKY=[0x7aa0c8,0x5a6a90,0x4a5060,0x9ab8d8,0x6a8aa8,0xffc27a],CS=[.62,.7,.78,.95,1,1];
const Mt=(c,r=.8,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r,emissive:e||0,emissiveIntensity:e?.8:0});
const mk=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cy=(a,b,h,s=14)=>new THREE.CylinderGeometry(a,b,h,s),sp=(r,w=24,h=16)=>new THREE.SphereGeometry(r,w,h);
function person(skin,cloth,hair,girl){const g=new THREE.Group(),sk=Mt(skin,.7),cc=Mt(cloth,.6),hm=Mt(hair,.9),pn=Mt(0x2b2f45);
const lgf=x=>{const q=new THREE.Group();q.position.set(x,.8,0);g.add(q);mk(cy(.13,.11,.8),pn,0,-.4,0,q);mk(bx(.2,.1,.32),Mt(0x1a1a1a),0,-.82,.07,q);return q},lgL=lgf(-.13),lgR=lgf(.13);mk(cy(.07,.08,.16),sk,0,1.66,0,g);const body=mk(cy(.24,.3,.8,16),cc,0,1.2,0,g);
const head=new THREE.Group();head.position.y=1.82;g.add(head);mk(sp(.24),sk,0,0,0,head);mk(new THREE.SphereGeometry(.26,24,12,0,Math.PI*2,0,Math.PI*.46),hm,0,.03,-.04,head);
if(girl)mk(bx(.5,.7,.14),hm,0,-.25,-.16,head);const ey=Mt(0x111111),wh=Mt(0xffffff,.3),fc={},eye=x=>{const e=new THREE.Group();e.position.set(x,.04,.205);head.add(e);mk(sp(.05,14,10),wh,0,0,0,e);return{e,pu:mk(sp(.03,10,8),ey,0,0,.035,e)}};fc.L=eye(-.095);fc.R=eye(.095);
const br=x=>mk(bx(.1,.018,.025),hm,x,.13,.19,head);fc.bL=br(-.095);fc.bR=br(.095);mk(sp(.032,10,8),sk,0,-.03,.245,head);[-1,1].forEach(q=>mk(sp(.05,10,8),sk,q*.245,-.01,0,head));
const lp=Mt(0xb86a6a);fc.m=mk(sp(.05,14,10),Mt(0x6a1f24,.5),0,-.105,.215,head);fc.cL=mk(sp(.014,8,6),lp,-.05,-.105,.225,head);fc.cR=mk(sp(.014,8,6),lp,.05,-.105,.225,head);
const tm=Mt(0x9fd8ff,.1);fc.tL=mk(sp(.018,8,6),tm,-.105,-.03,.235,head);fc.tR=mk(sp(.018,8,6),tm,.105,-.03,.235,head);fc.tL.visible=fc.tR.visible=false;
fc.bm=new THREE.MeshStandardMaterial({color:0xff7a7a,transparent:true,opacity:0,roughness:1});[-1,1].forEach(q=>{mk(sp(.045,10,8),fc.bm,q*.14,-.05,.185,head).scale.z=.3});
fc.cur=Object.assign({},EM.neutral);fc.tgt=EM.neutral;fc.bt=2+Math.random()*3;fc.gz={x:0,y:0,tx:0,ty:0,n:0};fc.lo=0;
const arm=x=>{const a=new THREE.Group();a.position.set(x,1.55,0);g.add(a);mk(cy(.07,.07,.65),cc,0,-.3,0,a);mk(sp(.08,10,8),sk,0,-.66,0,a);return a};
g.userData={fc,lgL,lgR,sitK:0,sit:false,walk:0,emo:'neutral',body,head,aL:arm(-.32),aR:arm(.32),hm,ph:Math.random()*6};return g}
function init3(){R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});R.shadowMap.enabled=true;R.setPixelRatio(Math.min(devicePixelRatio,2));
SC=new THREE.Scene();SC.background=new THREE.Color(0x1a110c);SC.fog=new THREE.Fog(0x1a110c,9,24);CAM=new THREE.PerspectiveCamera(50,1,.1,60);
hemi=new THREE.HemisphereLight(0xffe6c8,0x3a2418,.55);SC.add(hemi);SC.add(new THREE.AmbientLight(0xffffff,.22));sun=new THREE.DirectionalLight(0xffe0b0,.8);sun.position.set(2,6,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:6,bottom:-6});SC.add(sun);
wallM=Mt(0x8a5a3c,.95);skyM=new THREE.MeshBasicMaterial({color:0x7aa0c8});
mk(bx(12,.2,10),Mt(0x6b4a32,.6),0,-.1,0,SC);mk(bx(12,5,.2),wallM,0,2.5,-4,SC);mk(bx(.2,5,10),wallM,-6,2.5,0,SC);mk(bx(.2,5,10),wallM,6,2.5,0,SC);
mk(bx(5,.03,3.4),Mt(0x7a2e2e,1),0,.01,.6,SC);const win=new THREE.Mesh(bx(3,2,.05),skyM);win.position.set(0,2.6,-3.88);SC.add(win);
[[0,3.64,3.2,.1],[0,1.56,3.2,.1],[-1.55,2.6,.1,2.2],[1.55,2.6,.1,2.2],[0,2.6,.06,2]].forEach(a=>mk(bx(a[2],a[3]||.1,.12),Mt(0x4a2e1a),a[0],a[1],-3.84,SC));
mk(bx(1.5,.08,.9),Mt(0x5a3a20,.5),0,.7,.2,SC);[[-.65,-.38],[.65,-.38],[-.65,.38],[.65,.38]].forEach(a=>mk(bx(.08,.7,.08),Mt(0x3a2414),a[0],.35,.2+a[1],SC));
mk(bx(2.2,.5,.9),Mt(0x3d4a5a),3.6,.3,-3,SC);mk(bx(2.2,.9,.25),Mt(0x3d4a5a),3.6,.75,-3.4,SC);
mk(cy(.04,.04,2),Mt(0x222222),-4.2,1,-2.5,SC);mk(cy(.2,.4,.5,16),Mt(0xffd9a0,.5,0xffa84c),-4.2,2.1,-2.5,SC);
lamp=new THREE.PointLight(0xffc27a,1.2,14);lamp.position.set(-4.2,2.1,-2.3);SC.add(lamp);
mk(bx(.5,3.2,2.6),Mt(0x3a2414),-5.7,1.6,-1,SC);
for(let r=0;r<5;r++){const g=new THREE.Group();g.position.y=.35+r*.6;SC.add(g);for(let i=0;i<9;i++){const h=.35+Math.random()*.15;mk(bx(.3,h,.14),Mt(new THREE.Color().setHSL(Math.random(),.5,.4)),-5.4,h/2,-2.1+i*.28,g)}rows.push(g)}
homeObjs=SC.children.filter(o=>o.isMesh).slice(4);buildEnv();extras();P=person(0xe0b08c,0x5a4a7a,0x2a1a10,false);P.position.set(-1.4,0,0);P.rotation.y=.9;SC.add(P);
Ch=person(0xe8bd98,boy?0x2f6aa8:0xb04a82,0x3a2414,!boy);Ch.position.set(1.4,0,0);Ch.rotation.y=-.9;Ch.scale.setScalar(.62);SC.add(Ch);
const hd=Ch.userData.head;pr.cap=new THREE.Group();mk(bx(.55,.04,.55),Mt(0x111111),0,.3,0,pr.cap);mk(bx(.3,.1,.3),Mt(0x111111),0,.24,0,pr.cap);hd.add(pr.cap);
pr.case=mk(bx(.4,.3,.12),Mt(0x5a3a1e),.55,.15,.35,Ch);pr.books=new THREE.Group();SC.add(pr.books);[0x8a2e2e,0x2e5a8a,0x2e8a5a].forEach((c,i)=>mk(bx(.4,.07,.3),Mt(c),-.3+i*.05,.78+i*.07,.2,pr.books));
pr.bills=new THREE.Group();SC.add(pr.bills);for(let i=0;i<3;i++)mk(bx(.3,.01,.4),Mt(0xf4f0e6),.2+i*.12,.75+i*.011,.1+i*.05,pr.bills).rotation.y=i*.4;for(let i=0;i<4;i++)mk(cy(.07,.07,.02,16),Mt(0xe0b030,.3),.45,.75+i*.02,.4,pr.bills);
pr.fr=new THREE.Group();SC.add(pr.fr);[-4.5,-3.6,3.6,4.5].forEach((x,i)=>mk(bx(.6,.45,.05),Mt(0xffd9a0,.4,0xffa84c),x,2.6+(i%2)*.3,-3.88,pr.fr));
const n=150,pos=new Float32Array(n*3);for(let i=0;i<n*3;i+=3){pos[i]=Math.random()*10-5;pos[i+1]=Math.random()*4;pos[i+2]=Math.random()*6-3}
const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(pos,3));dust=new THREE.Points(gm,new THREE.PointsMaterial({color:0xffd9a0,size:.035,transparent:true,opacity:.6}));SC.add(dust);
addEventListener('resize',rs);rs();setCh(0);requestAnimationFrame(loop)}
function rs(){R.setSize(innerWidth,innerHeight);CAM.aspect=innerWidth/innerHeight;CAM.fov=CAM.aspect<1?78:50;CAM.updateProjectionMatrix()}
function setCh(i){T.wall.set(WC[i]);T.sky.set(SKY[i]);T.lamp.set(i==5?0xffa84c:0xffc27a);T.s=CS[i];rows.forEach((g,k)=>g.visible=k<=i);pr.cap.visible=i>=3;pr.case.visible=i>=4;pr.books.visible=i>=1;pr.bills.visible=i==2;pr.fr.visible=i==5;P.userData.hm.color.set(i>=4?0x9a9a9a:0x2a1a10)}
function camSet(w){tz=w=='c'?4.9:w=='o'?5.3:5.7;tx=w=='c'?.8:w=='o'?-.6:0}
function anim(g,talk,t){const u=g.userData;u.body.scale.y=1+Math.sin(t*2+u.ph)*.012;u.head.rotation.x=talk?Math.sin(t*13)*.07:0;u.head.rotation.y=Math.sin(t*.7+u.ph)*.08;
u.aR.rotation.z=talk?-.7+Math.sin(t*6)*.3:-.1;u.aL.rotation.z=talk?.4+Math.sin(t*5)*.2:.1;u.aL.rotation.x=u.aR.rotation.x=hug>0?-1.2:0;if(!talk&&talkWho&&g===P)u.head.rotation.x=Math.sin(t*2.5)*.06}
function loop(ms){requestAnimationFrame(loop);if(document.hidden||(Q==0&&ms-lastF<32))return;lastF=ms;const t=ms/1000,dt=Math.min(.05,t-last);last=t;DT=dt;
cz+=(tz*(CAM.aspect<1?1.45:1)*zf-cz)*.03;cx+=(tx-cx)*.03;cyy+=(ty-cyy)*.03;shake*=.92;CAM.position.set(cx+Math.sin(t*.25)*.5+(Math.random()-.5)*shake,cyy+Math.sin(t*.2)*.1+(Math.random()-.5)*shake,cz);lx+=(lxT-lx)*.04;ly+=(lyT-ly)*.04;const vh=2*cz*Math.tan(CAM.fov*Math.PI/360);ox+=(offX*vh/innerHeight-ox)*.1;oy+=(offY*vh/innerHeight-oy)*.1;CAM.lookAt(lx+ox,ly-oy,0);fz+=(fzT-fz)*.05;const bf=CAM.aspect<1?78:50;if(Math.abs(CAM.fov-bf*fz)>.05){CAM.fov=bf*fz;CAM.updateProjectionMatrix()};
wallM.color.lerp(T.wall,.04);skyM.color.lerp(T.sky,.04);lamp.color.lerp(T.lamp,.04);dayNight(t);
const s=Ch.scale.x+(T.s-Ch.scale.x)*.05;Ch.scale.setScalar(s);anim(P,talkWho===P,t);anim(Ch,talkWho===Ch,t);
relGap(dt);moodT+=dt;Ch.position.y=-.38*Ch.scale.x*Ch.userData.sitK;if(mood>0&&moodT<1.2)Ch.position.y=Math.abs(Math.sin(moodT*9))*.3*(1-moodT/1.2);
const a=dust.geometry.attributes.position;for(let i=1;i<a.count*3;i+=3){a.array[i]+=dt*.08;if(a.array[i]>4)a.array[i]=0}a.needsUpdate=true;R.render(SC,CAM)}

/* ---------- UI wiring ---------- */
function intro(){const L=['Every parent remembers the day their child asked the question.',"Not 'what's for dinner?' Not 'can I stay up late?'",'But: "Can I become who I want to be?"','And you had to answer.'];
$('#introTxt').innerHTML=L.map((l,i)=>`<div class="line" style="animation-delay:${i*2.4}s">${l}</div>`).join('');tz=7;introTimer=setTimeout(toMenu,L.length*2400+1800)}
$('#skip').onclick=()=>{au();toMenu()};
$('#bNew').onclick=()=>{au();bp(500);show('#menu',0);show('#setup')};
$('#bBack').onclick=()=>{show('#setup',0);show('#menu')};
$('#bCont').onclick=()=>{au();try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}if(!S)return;boy=S.boy;migrate();rebuild();startGame()};
$$('.snd').forEach(b=>b.onclick=()=>{au();setSnd(!snd)});
$$('.opt').forEach(b=>b.onclick=()=>{$$('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');boy=b.dataset.g=='boy';bp(440)});
$('#bGo').onclick=()=>{au();const n=$('#nm').value.replace(/[<>&"]/g,'').trim(),c=$('#co').value.replace(/[<>&"]/g,'').trim();if(n.length<1)return $('#err').textContent='Please give your child a name.';if(c.length<2)return $('#err').textContent='Enter any course — Marine Biology, Stand-up Comedy, Quantum Physics...';
$('#err').textContent='';S=fresh(n,boy,c);rebuild();startGame()};
function rebuild(){const sk=S.boy?0x2f6aa8:0xb04a82;SC.remove(Ch);const sc=Ch.scale.x;Ch=person(0xe8bd98,sk,0x3a2414,!S.boy);Ch.position.set(1.4,0,0);Ch.rotation.y=-.9;Ch.scale.setScalar(sc);SC.add(Ch);
const hd=Ch.userData.head;hd.add(pr.cap);Ch.add(pr.case)}
$('#bPause').onclick=()=>show('#pause');$('#pRes').onclick=()=>show('#pause',0);
$('#pSave').onclick=()=>{save();toMenu()};
$('#pRe').onclick=()=>{S=fresh(S.name,S.boy,S.course);startGame()};
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'){if(e.key=='Enter')$('#bGo').click();return}
const b=$$('#ch button');if(/^[1-9]$/.test(e.key)&&b[e.key-1])b[e.key-1].click();if((e.key=='Enter'||e.key==' ')&&typing)$('#txt').click();else if((e.key=='Enter'||e.key==' ')&&$('#nxt'))$('#nxt').click()});

/* ===== v2 upgrade ===== */
let env={},homeObjs=[],hug=0,shake=0,ty=1.8,cyy=1.8,padO=[];
Object.assign(FL,{opened:`You reached out when {n} hid the dream.`,confiscate:`You took {n}'s work away.`,bribed:`You let relatives' money steer {n}'s choices.`,independent:`You refused relatives' strings.`,abroad:`You encouraged {n} to study abroad.`,network:`The internship you backed became a career network.`,mended:`You celebrated {n} after being too hard on {him}.`,repaid:`The loan was dealt with.`,lostsch:`{n} lost the scholarship under pressure.`});
Object.assign(E,{
dyn:{i:'🏛️',t:'Dynasty Founder',x:`{n} built something in {c} that outgrew the kitchen table — a company, a name, a legacy. You were the first believer.`},
comeback:{i:'🔥',t:'The Comeback',x:`{n} failed spectacularly at first. With your steady belief, {he} rebuilt — smarter, humbler, unstoppable. {c} will remember the second act.`},
mend:{i:'🕊️',t:'Reconciled Hearts',x:`There were years of hard words. But an honest apology rewrote the story. You and {n} now share something rarer than success: forgiveness.`},
lone:{i:'🏔️',t:'Self-Made, Distant',x:`{n} climbed to the top of {c} alone. Admired by many, close to few. Perhaps one day the phone will ring for no reason at all.`},
teachr:{i:'📖',t:'The Teacher',x:`{n} became a guide for the next generation in {c}, lifting others as you once lifted {him}. Success, it turns out, can be passed on.`}});
EV.push(
{t:`{n} is shortlisted for a merit grant in {c}. The essay decides everything.`,o:[{l:`Help polish the essay`,x:()=>ok(.55+S.st.education/250)?{d:{f:12,r:5,c:3},a:`Grant awarded! {n} credits "our" essay.`}:{d:{r:3,s:5},a:`Not selected — but you wrote it together, and that counts.`}},{l:`Let {him} write it alone`,x:()=>ok(.35+S.st.confidence/200)?{d:{f:12,c:8},a:`Grant awarded — entirely {his} own words.`}:{d:{c:-3,s:6},a:`Rejected. {n} wonders if you should have helped.`}}]},
{t:`At the family reunion a cousin, newly a doctor, is toasted. Relatives press {n}: "Still on {c}?"`,o:[{l:`Defend {n} loudly`,d:{r:6,s:5,c:3},a:`The room goes quiet. {n} stands taller.`},{l:`Stay silent`,d:{c:-6,r:-3},a:`{n} leaves early. You feel it.`},{l:`Laugh it off`,d:{h:2,c:2},a:`The tension fades, unresolved.`}]},
{t:`A project {n} made in {c} goes viral overnight.`,o:[{l:`Help {him} leverage the fame`,d:{f:10,s:6,c:5},a:`Offers pour in. So does pressure.`},{l:`Protect {his} privacy`,d:{h:4,s:-3,r:3},a:`{n} breathes out. The spotlight moves on.`}]},
{t:`{n}'s closest friend moves away. Loneliness settles in.`,o:[{l:`Plan a visit together`,d:{r:5,h:4,f:-3},a:`A weekend away works small miracles.`},{l:`Encourage new friendships`,d:{c:4,h:1},a:`Slowly, a new circle forms.`}]});
N[1].push({if:()=>S.fl.dismissed,echo:'🔔 Your dismissal at the start still echoes…',w:'c',t:`{n} has stopped mentioning {c}. Then you find notes and sketches hidden in a drawer.`,o:[{l:`Gently confront — then listen`,d:{r:6,s:3,c:3},f:'opened',a:`Tears first, then relief. {n} finally shows you everything.`},{l:`Leave a note: "I'm in your corner."`,d:{r:8,c:5},f:'opened',a:`The next morning, a hug and no words.`},{l:`Take it away to "refocus" {him}`,d:{r:-12,c:-8,e:-3},f:'confiscate',a:`The door slams. The silence is loud.`}]});
N[2].push({if:()=>S.fl.pressure,echo:'🔔 The family pressure you accepted returns…',w:'o',who:'Aunt Meera',t:`"I'll pay the fees if {n} switches to something safer. Think about it."`,o:[{l:`Accept her money`,d:{f:16,c:-8,h:-6,r:-6},f:'bribed',a:`The fees vanish. So does a little of {n}'s spark.`},{l:`Refuse politely`,d:{r:5,c:5,s:5},f:'independent',a:`Aunt Meera purses her lips. {n} squeezes your arm.`},{l:`Negotiate: first year only`,d:{f:8,s:4,c:-2},a:`A compromise nobody loves.`}]});
N[3].push({if:()=>S.fl.mentor,echo:'🔔 Your mentor investment pays off…',w:'o',who:'Your mentor',t:`"{n} has earned a research place — abroad. It would change everything."`,o:[{l:`Encourage the leap`,d:{c:7,e:8,r:-4,s:3},f:'abroad',a:`{n} packs with shaking hands and shining eyes.`},{l:`Ask {him} to stay near home`,d:{r:7,e:-3,c:-3},a:`{n} agrees. A door closes quietly.`},{l:`Let {him} decide`,d:{c:5,r:3},a:`"Thank you for trusting me," {n} says.`}]},{if:()=>S.fl.scholar,echo:'🔔 The scholarship has strings attached…',w:'c',t:`"The scholarship needs top grades every term. I'm exhausted."`,o:[{l:`"Keep going — don't lose it."`,x:()=>ok(.45+S.st.education/200)?{d:{e:4,s:7,c:3},a:`{n} holds on by a thread.`}:{d:{f:-14,s:12,h:-6,c:-4},f:'lostsch',a:`The scholarship is lost. {n} blames {him}self.`}},{l:`"Your health matters more."`,d:{h:7,s:-6,e:-3,f:-6},a:`{n} sleeps for the first time in weeks.`},{l:`Meet the dean together`,d:{e:3,s:-2,r:3,c:3},a:`The dean offers extra support. A small win.`}]});
N[4].push({if:()=>S.fl.loan,echo:'🔔 The student loan comes due…',w:'n',t:`The first loan repayment letter arrives — bigger than {n} expected.`,o:[{l:`Pay it off for {him}`,d:{f:-14,r:6},f:'repaid',a:`{n} protests, then cries gratefully.`},{l:`Let {him} repay from salary`,d:{c:5,s:5},f:'repaid',a:`Slow and steady. {n} feels the weight — and the pride.`},{l:`Refinance together`,d:{f:-3,s:-2,r:3},f:'repaid',a:`Spreadsheets and tea. Teamwork.`}]},{if:()=>S.fl.intern,echo:'🔔 Your internship choice opens a door…',w:'o',who:'Internship contact',t:`"We remember {n}. Fast-track interview next week."`,o:[{l:`Encourage {him} to go all in`,d:{f:8,c:6,h:4},f:'network',a:`{n} lands it. Contacts become friends.`},{l:`Remind {him} to protect {his} health`,d:{s:-3,h:3,f:2},a:`A calmer path, a steady start.`}]},{if:()=>S.fl.tough,echo:'🔔 Old tough love resurfaces…',w:'c',t:`"I got promoted. I almost didn't tell you. You were always so hard on me."`,o:[{l:`Apologise, then celebrate`,d:{r:10,h:5},f:'mended',a:`The hug lasts a long time.`},{l:`"Hard work pays off."`,d:{r:-5,c:3},a:`{n} nods. The warmth doesn't return.`}]});
N[5].splice(1,0,{if:()=>S.fl.cold,echo:'🔔 The silence you caused has lasted years…',w:'n',t:`{n} hasn't called in months. A birthday invitation for your grandchild arrives anyway.`,o:[{l:`Go — and apologise`,d:{r:14,h:8},f:'apology',a:`The door opens before you knock.`},{l:`Send a gift only`,d:{r:2},a:`A polite thank-you card arrives.`},{l:`Ignore it`,d:{r:-10,h:-4},a:`Another year of silence.`}]},{if:()=>S.fl.vwin||S.fl.vfail,w:'c',t:()=>S.fl.vwin?`"The company's growing. I'd love your advice — maybe your name on the board."`:`"I want to try again. I need a small loan, and your faith."`,o:[{l:`Invest and believe`,d:{f:-12,r:8,c:6},a:`{n} promises you won't regret it.`},{l:`Advise caution`,d:{c:-2,s:-2},a:`{n} writes down every word.`},{l:`Step back`,d:{r:-3,c:2},a:`{n} understands. Mostly.`}]});
function sfx(k){if(!snd||!AC)return;if(k=='good')[523,659,784].forEach((f,i)=>setTimeout(()=>bp(f,.35,.05),i*90));else if(k=='bad')[196,147].forEach((f,i)=>setTimeout(()=>bp(f,.5,.07),i*140));
else if(k=='beat')[0,260].forEach(d=>setTimeout(()=>bp(55,.25,.12),d));else{const b=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length);
const so=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();so.buffer=b;f.type='bandpass';f.frequency.value=k=='page'?3000:500;g.gain.value=.14;so.connect(f);f.connect(g);g.connect(AC.destination);so.start()}}
function setChord(i){if(!AC)return;const r=[110,98,92.5,123.5,130.8,146.8][i];padO.forEach((o,k)=>o.frequency.setTargetAtTime(r*[1,1.5,2,i==2?2.4:2.5][k],AC.currentTime,2))}
const toast=m=>{const e=document.createElement('div');e.className='toast glass';e.textContent=m;$('#toast').appendChild(e);setTimeout(()=>e.remove(),4200)};
const popE=m=>{const e=document.createElement('span');e.className='pop';e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),1700)};
function react(d,g){if(Math.abs(g)>=2){sfx(g>0?'good':'bad');popE(g>=8?'💖':g>0?'😊':g<=-8?'😠':'😔')}if(d.r>=6)hug=2.4;if(g<=-6)shake=.14;if(S.fl.loan&&!S.fl.repaid&&shown>=3)S.st.finances=cl(S.st.finances-1)}
function relGap(dt){const rel=S?S.st.relationship:60,g=hug>0?.9:2.3-1.3*rel/100;hug=Math.max(0,hug-dt);P.position.x+=(-g-P.position.x)*.04;Ch.position.x+=(g-Ch.position.x)*.04}
function migrate(){if(!S.v){S.v=2;S.evs.unshift([0,1,2,3,4,5,6,7,8,9].find(x=>!S.evs.includes(x)));if(S.p>=3)S.p++}S.p=Math.min(S.p,SQ().length-1)}
function buildEnv(){env.col=new THREE.Group();env.off=new THREE.Group();SC.add(env.col,env.off);const wd=Mt(0x6a4a2a,.6),A=mk;
A(bx(5.4,2.2,.08),Mt(0x1d3a2f,.9),0,2.3,-3.85,env.col);for(let i=0;i<4;i++)A(bx(1+i*.3,.03,.02),Mt(0xeeeeee,1,0xbbbbbb),-1.5+i*.2,3-i*.35,-3.8,env.col);
A(bx(2.6,.6,.04),Mt(0x8a1f2d,.6,0x3a0a10),0,4.4,-3.85,env.col);[-4.5,4.5].forEach(x=>A(bx(1,2,.05),new THREE.MeshBasicMaterial({color:0xaed0f0}),x,2.6,-3.88,env.col));
for(let r=0;r<2;r++)for(let c=-2;c<=2;c++){if(c==0&&r==1)continue;A(bx(.9,.05,.5),wd,c*1.4,.72,-2.9+r*1.2,env.col);A(bx(.06,.7,.06),wd,c*1.4,.35,-2.9+r*1.2,env.col)}
A(bx(12,3.4,.02),new THREE.MeshBasicMaterial({color:0x0b1428}),0,3.1,-3.86,env.off);for(let i=0;i<12;i++){const h=1+Math.random()*2.6;A(bx(.7,h,.3),Mt(0x141c2a,.5,i%3?0x0a1020:0x6a5a2a),-6+i*1.1,h/2+.4,-3.7,env.off)}
A(bx(2.6,.08,1),Mt(0x2a2a30,.4),0,.8,-1.4,env.off);[-1.2,1.2].forEach(x=>A(bx(.08,.8,.9),Mt(0x2a2a30),x,.4,-1.4,env.off));A(bx(.95,.55,.04),Mt(0x66aaff,.3,0x3366aa),0,1.3,-1.7,env.off);
A(bx(.6,.1,.6),Mt(0x111111),0,.55,-.7,env.off);A(bx(.6,.7,.1),Mt(0x111111),0,.95,-.4,env.off);A(sp(.35),Mt(0x2e6a3a),-3.2,.9,-2,env.off);A(cy(.2,.15,.5),Mt(0x6a4a2a),-3.2,.25,-2,env.off);env.col.visible=env.off.visible=false}
const _sc=setCh;setCh=i=>{_sc(i);const h=i<3||i==5;homeObjs.forEach(o=>o.visible=h);env.col.visible=i==3;env.off.visible=i==4;rows.forEach((g,k)=>g.visible=i!=4&&k<=i);pr.books.visible=h&&i>=1;pr.fr.visible=i==5;
Ch.userData.body.material.color.set([S&&!S.boy?0xb04a82:0x2f6aa8,S&&!S.boy?0xb04a82:0x2f6aa8,S&&!S.boy?0xb04a82:0x2f6aa8,0x5a2e8a,0x22262e,0x8a6a3a][i]);setChord(i)};
const _cs=camSet;camSet=w=>{_cs(w);ty=w=='c'?1.55:w=='o'?1.7:1.9};
const _hud=hud;hud=d=>{_hud(d);const r=S.st.relationship;$('#rel').textContent='❤ '+(r<20?'Estranged':r<40?'Distant':r<60?'Warm':r<80?'Close':'Unbreakable')};
const _tm=toMenu;toMenu=()=>{document.body.classList.remove('cine');_tm()};

$('#bJr').onclick=()=>{sfx('page');$('#jr').innerHTML=`<div class="glass col"><h2>📖 Life Journal</h2><p>Bond with ${S.name}: <b>${$('#rel').textContent}</b></p><ul style="text-align:left;list-style:none;line-height:1.7;font-size:.9rem">${Object.keys(S.fl).filter(k=>FL[k]).map(k=>`<li>• ${fill(FL[k])}</li>`).join('')||'<li>Nothing decided yet.</li>'}</ul><button id="jc">Close</button></div>`;show('#jr');$('#jc').onclick=()=>show('#jr',0)};

/* ===== v3: emotions, face rig, cinematography ===== */
let curt=[],plant,clk,hand,chairs=[],tod=.25,todT=.25,sun,hemi,lx=0,ly=1.25,lxT=0,lyT=1.25,fz=1,fzT=1,DT=.016,lip='',Q=1,lastF=0,cRoot=110,cRat=[1,1.5,2,2.5];
const EM0={bt:0,by:0,ba:0,mc:.004,mw:.7,mo:.1,eo:1,hd:0,tz:0,ar:0,al:0,tears:0,sob:0},ex=o=>Object.assign({},EM0,o);
const EM={neutral:ex({}),joy:ex({bt:-.05,by:.02,mc:.03,mw:1,mo:.45,eo:.9,hd:-.05,ar:-.5,al:-.4}),excited:ex({bt:-.1,by:.05,mc:.04,mw:1.1,mo:.85,eo:1.2,hd:-.12,ar:-1.7,al:-1.7}),
sad:ex({bt:.4,by:-.01,mc:-.03,mw:.55,mo:.08,eo:.65,hd:.32,tz:.05}),angry:ex({bt:-.5,by:-.02,mc:-.02,mw:.85,mo:.25,eo:.8,hd:.05,ar:-.7,al:-.7}),
fear:ex({bt:.32,by:.06,mc:-.012,mw:.7,mo:.5,eo:1.3,hd:.08,ar:-1.1,al:-1.1}),confused:ex({bt:.08,ba:.04,mc:-.006,mw:.55,mo:.12,hd:0,tz:.16,ar:-2.2}),
cry:ex({bt:.5,by:-.01,mc:-.035,mw:.7,mo:.35,eo:.5,hd:.38,ar:-2.3,al:-2.3,tears:1,sob:1}),hope:ex({bt:.16,by:.04,mc:.02,mw:.8,mo:.18,eo:1.05,hd:-.14,ar:-1,al:-1}),
surprise:ex({by:.07,mc:0,mw:.4,mo:.9,eo:1.4,hd:-.04,ar:-1.3,al:-1.3}),curious:ex({bt:-.05,by:.03,ba:.04,mc:.01,mw:.65,mo:.15,eo:1.1,tz:.12,ar:-1.9}),
relief:ex({bt:.2,by:.03,mc:.03,mw:.9,mo:.25,eo:.8,hd:-.05,ar:-1,tears:1})};
const EMO_I={neutral:'😐',joy:'😊',excited:'🤩',sad:'😢',angry:'😠',fear:'😨',confused:'😕',cry:'😭',hope:'🙂',surprise:'😮',curious:'🤔',relief:'🥹'};
const PE={joy:'joy',excited:'joy',hope:'hope',sad:'sad',cry:'sad',angry:'fear',fear:'sad',confused:'curious',relief:'joy'},pEmo=e=>PE[e]||'neutral';
const setEmo=(g,e)=>{g.userData.fc.tgt=EM[e]||EM.neutral;g.userData.emo=e};
function base(){const s=S.st;if(s.relationship<25)return(S.rej|0)>=2?'angry':'sad';if((S.rej|0)>=3&&s.relationship<50)return'angry';if(s.stress>70)return'fear';if(s.happiness>72&&s.confidence>60)return'joy';if(s.confidence>60||s.happiness>60&&s.relationship>60)return'hope';return'neutral'}
function emoFor(d,g){const s=d.s||0;if(g<=-9)return(S.rej|0)>=2?'angry':'cry';if(g<=-4)return(S.rej|0)>=2?'angry':'sad';if(s>=7)return'fear';if(g>=10)return'excited';if(g>=5)return'joy';if(g>=2)return'hope';return g<0?'confused':'neutral'}
const stage=n=>{if(n.w!='c'||n.ev)return'';const r=S.rej|0,u=S.sup|0;return r>=2&&S.st.relationship<55?'({n} avoids your eyes.) ':u>=3&&S.st.relationship>65?'({n} smiles warmly at you.) ':''};
['excited','hope','curious'].forEach((e,i)=>N[0][i].em=e);[N[1][0],N[1][1]].forEach((n,i)=>n.em=['fear','curious'][i]);N[1][3].em='sad';N[2][0].em='fear';N[2][1].em='hope';N[3][0].em='sad';N[3][1].em='cry';N[3][2].em='excited';N[4][0].em='hope';N[4][1].em='fear';N[4][2].em='sad';N[5][0].em='joy';N[5][1].em='curious';
function face(g,t,dt,talk){const u=g.userData,f=u.fc,c=f.cur,tg=f.tgt,k=Math.min(1,dt*6);for(const x in tg)c[x]+=(tg[x]-c[x])*k;
let bl=1;f.bt-=dt;if(f.bt<0){f.bk=(f.bk||0)+dt;bl=1-Math.sin(Math.min(1,f.bk/.16)*Math.PI);if(f.bk>.16){f.bk=0;f.bt=2+Math.random()*3.5}}
const z=f.gz;if(t>z.n){z.n=t+1+Math.random()*2.5;const low=c.hd>.2;z.tx=low?(Math.random()-.5)*.4:Math.random()<.75?0:(Math.random()-.5)*.8;z.ty=low?-.7:Math.random()<.75?0:(Math.random()-.3)*.5}
z.x+=(z.tx-z.x)*Math.min(1,dt*8);z.y+=(z.ty-z.y)*Math.min(1,dt*8);
[f.L,f.R].forEach(e=>{e.e.scale.y=Math.max(.06,c.eo*bl);e.e.scale.x=c.eo>1?1+(c.eo-1)*.3:1;e.pu.position.x=z.x*.02;e.pu.position.y=z.y*.02;e.pu.scale.setScalar(c.eo>1.2?.8:1)});
f.bL.position.y=.13+c.by+c.ba;f.bR.position.y=.13+c.by-c.ba*.4;f.bL.rotation.z=c.bt;f.bR.rotation.z=-c.bt;
let o=c.mo;if(talk){const ch=(lip||'').toLowerCase(),v=!ch?0:'aeiou'.includes(ch)?(/[ao]/.test(ch)?.85:.55):/[a-z]/.test(ch)?.22:0;f.lo+=(v-f.lo)*Math.min(1,dt*18);o=Math.max(c.mo*.4,f.lo)}else f.lo*=.8;
f.m.scale.set(c.mw*(1+(talk?f.lo*.15:0)),Math.max(.12,o*.9)+.05,.35);f.cL.position.set(-c.mw*.055,-.105+c.mc,.225);f.cR.position.set(c.mw*.055,-.105+c.mc,.225);
const tr=c.tears>.5;f.tL.visible=f.tR.visible=tr;if(tr)[f.tL,f.tR].forEach((m,i)=>{const q=(t*.8+i*.5)%1;m.position.y=-.03-q*.12;m.scale.setScalar(1-q*.6)});
f.bm.opacity+=((c.mc>.02||c.tears>.5?.4:0)-f.bm.opacity)*Math.min(1,dt*3);
u.head.rotation.x=c.hd+(talk?Math.sin(t*11+u.ph)*.04:Math.sin(t*.8+u.ph)*.02)+(c.sob>.5?Math.sin(t*9)*.03:0);u.head.rotation.z=c.tz+Math.sin(t*.5+u.ph)*.02;u.head.rotation.y=Math.sin(t*.6+u.ph)*.07+z.x*.15;
const br=Math.sin(t*1.9+u.ph);u.body.scale.y=1+br*.015+(c.sob>.5?Math.abs(Math.sin(t*5))*.02:0);u.body.scale.x=1+br*.01;
const gs=talk?Math.sin(t*5+u.ph)*.25+Math.sin(t*2.3)*.2:0,idl=Math.sin(t*1.3+u.ph)*.03,sh=c.bt<-.4?Math.sin(t*28)*.04:0,bn=c.eo>1.15&&c.mc>.03?Math.sin(t*10)*.12:0,a=Math.min(1,dt*8);
const rx=hug>0?-1.2:c.ar+(talk?gs-.25:idl)+bn,lx2=hug>0?-1.2:c.al+(talk?-gs*.7:idl)+bn;u.aR.rotation.x+=(rx-u.aR.rotation.x)*a;u.aL.rotation.x+=(lx2-u.aL.rotation.x)*a;
u.aR.rotation.z=-.1-(c.ar<-1?.25:0)+sh;u.aL.rotation.z=.1+(c.al<-1?.25:0)-sh;
u.sitK+=((u.sit?1:0)-u.sitK)*Math.min(1,dt*3);const w=u.walk*(1-u.sitK),sw=Math.sin(t*9)*.5*w;u.lgL.rotation.x=-1.4*u.sitK+sw;u.lgR.rotation.x=-1.4*u.sitK-sw;
if(g===P)g.position.y=-.38*u.sitK;const cr=chairs[g===P?0:1];if(cr){cr.visible=u.sitK>.05;cr.position.set(g.position.x,0,g.position.z);cr.rotation.y=g.rotation.y;cr.scale.setScalar(g===P?1:g.scale.x)}}
anim=(g,talk,t)=>face(g,t,DT,talk);
relGap=dt=>{const rel=S?S.st.relationship:60,gp=hug>0?.9:2.3-1.3*rel/100;hug=Math.max(0,hug-dt);[[P,-gp],[Ch,gp]].forEach(([g,x])=>{const o=g.position.x;g.position.x+=(x-o)*.04;g.userData.walk+=(Math.min(1,Math.abs(g.position.x-o)/Math.max(dt,.001)*.8)-g.userData.walk)*.2})};
function mkChair(){const g=new THREE.Group(),m=Mt(0x5a3a20,.6);mk(bx(.55,.06,.5),m,0,.37,0,g);mk(bx(.55,.6,.06),m,0,.7,-.25,g);[[-.24,-.2],[.24,-.2],[-.24,.2],[.24,.2]].forEach(a=>mk(bx(.05,.36,.05),m,a[0],.18,a[1],g));g.visible=false;SC.add(g);return g}
function extras(){const A=(g,m,x,y,z)=>{const o=mk(g,m,x,y,z,SC);homeObjs.push(o);return o},cm=Mt(0xe8d8bc,.95);curt=[A(bx(.7,2.8,.08),cm,-1.95,2.6,-3.7),A(bx(.7,2.8,.08),cm,1.95,2.6,-3.7)];
plant=new THREE.Group();plant.position.set(4.9,.5,-3);SC.add(plant);homeObjs.push(plant);A(cy(.28,.2,.5),Mt(0x8a4a2a),4.9,.25,-3);for(let i=0;i<5;i++){const l=mk(sp(.28,10,8),Mt(0x2f7a3e,.8),Math.cos(i*1.3)*.2,.4+i*.12,Math.sin(i*1.3)*.2,plant);l.scale.y=1.4}
clk=A(cy(.3,.3,.04,24),Mt(0xf5efe0,.5),-3.2,3.5,-3.88);clk.rotation.x=Math.PI/2;hand=new THREE.Group();hand.position.set(-3.2,3.5,-3.84);SC.add(hand);homeObjs.push(hand);mk(bx(.015,.22,.01),Mt(0x222222),0,.1,0,hand);
A(bx(.9,.6,.05),Mt(0xd7b98a,.6),3.6,3.1,-3.88);A(bx(.75,.45,.06),Mt(0x3a6a8a),3.6,3.1,-3.86);A(bx(.5,.35,.15),Mt(0xc47a3a),3.2,.65,-2.8);chairs=[mkChair(),mkChair()]}
const TD=[.25,.8,.55,.35,.5,.9],DUSK=new THREE.Color(0xff8a5c),NIGHT=new THREE.Color(0x101a38);
function dayNight(t){tod+=(todT-tod)*.015;const c=Math.max(0,shown),k=tod;T.sky.set(SKY[c]);k<.5?T.sky.lerp(DUSK,Math.min(1,k*2)*.9):T.sky.lerp(NIGHT,(k-.5)*2);
sun.intensity=.9-.6*k;sun.color.set(0xffe0b0).lerp(DUSK,Math.min(1,k*1.5));hemi.intensity=.6-.35*k;lamp.intensity=1.1+1.4*k+Math.sin(t*9)*.04;T.bg.set(0x1a110c).lerp(NIGHT,k*.7);SC.background.copy(T.bg);SC.fog.color.copy(T.bg);
curt.forEach((q,i)=>q.rotation.z=Math.sin(t*.6+i*2)*.04);if(plant)plant.rotation.z=Math.sin(t*.8)*.03;if(hand)hand.rotation.z=-t*.105}
function close(g){const sc=g===Ch?T.s:1,hy=1.82*sc;tz=3.3;tx=g.position.x*.9;ty=hy+.05;lxT=g.position.x;lyT=hy;fzT=.85}
function shot(){lxT=tx*.5;lyT=1.25;fzT=1}
function scene(n){const ce=n.em||base(),pe=n.w=='c'?pEmo(ce):'neutral';setEmo(Ch,ce);setEmo(P,pe);const sit=(shown==1||shown==2)&&!/angry|excited|cry|surprise/.test(ce);P.userData.sit=Ch.userData.sit=sit;
shot();if(n.w=='c'&&/cry|sad|angry|excited|fear|hope/.test(ce))close(Ch);else if(n.w=='o')close(P);
todT=Math.max(0,Math.min(.6,TD[Math.max(0,shown)]+(/sad|cry|angry|fear/.test(ce)?.15:/joy|excited|hope/.test(ce)?-.12:0)));moodMusic(ce);
$('#port').textContent=n.w=='c'?EMO_I[ce]:n.w=='o'?'🗣️':'🎬';const d=$('#dlg');d.classList.remove('in');void d.offsetWidth;d.classList.add('in')}
const _rc=react;react=(d,g)=>{_rc(d,g);const r=d.r||0;if(r<=-6||(d.c||0)<=-6)S.rej=(S.rej|0)+1;if(r>=6||((d.c||0)>=6&&g>0))S.sup=(S.sup|0)+1;
let e=emoFor(d,g);const pv=Ch.userData.emo;if(/sad|cry|fear/.test(pv)&&r>=4){e='relief';hug=3}setEmo(Ch,e);setEmo(P,g<=-4?'sad':pEmo(e));if(/cry|sad|angry|excited|relief|fear/.test(e))close(Ch);moodMusic(e);emoSfx(e);$('#port').textContent=EMO_I[e]};
function emoSfx(e){if(!snd||!AC)return;if(e=='cry'||e=='sad')[0,320].forEach((d,i)=>setTimeout(()=>bp(240-i*40,.5,.05),d));else if(e=='angry')bp(70,.4,.12);else if(e=='fear'||e=='surprise')sfx('page');else if(e=='joy'||e=='excited'||e=='relief')[660,830,990].forEach((f,i)=>setTimeout(()=>bp(f,.18,.04),i*70))}
const RT={major:[1,1.5,2,2.5],minor:[1,1.5,2,2.4],dark:[1,1.2,1.5,2.4],tense:[1,1.06,1.41,2],fear:[1,1.12,1.33,1.78],bright:[1,1.5,2,3]};
function chord(){if(AC)padO.forEach((o,k)=>o.frequency.setTargetAtTime(cRoot*cRat[k],AC.currentTime,1.5))}
setChord=i=>{cRoot=[110,98,92.5,123.5,130.8,146.8][i];cRat=RT[i==2?'minor':'major'];chord()};
function moodMusic(e){cRat=RT[{joy:'bright',excited:'bright',relief:'bright',hope:'major',sad:'dark',cry:'dark',angry:'tense',fear:'fear',confused:'fear'}[e]||'major'];chord()}
const QN=['⚡ Low','◐ Medium','✦ High'];
function applyQ(){try{const s=localStorage.getItem('tpc_q');Q=s!==null?+s:(matchMedia('(prefers-reduced-motion:reduce)').matches?0:(innerWidth<800||matchMedia('(pointer:coarse)').matches)?1:2)}catch(e){Q=1}
R.setPixelRatio([1,Math.min(devicePixelRatio,1.5),Math.min(devicePixelRatio,2)][Q]);R.shadowMap.enabled=Q>0;sun.castShadow=Q>0;SC.traverse(o=>{if(o.material)o.material.needsUpdate=true});dust.visible=Q>0;rs();$$('.qb').forEach(b=>b.textContent=QN[Q])}
function cycleQ(){Q=(Q+1)%3;try{localStorage.setItem('tpc_q',Q)}catch(e){}applyQ()}
$('#menu .glass').insertAdjacentHTML('beforeend','<button class="qb"></button>');$('#meta').insertAdjacentHTML('afterbegin','<button class="qb"></button>');$$('.qb').forEach(b=>b.onclick=cycleQ);
$('#dlg').insertAdjacentHTML('afterbegin','<div id="port">🎬</div>');

/* ===== v4: parent dashboard, black-screen + layout fixes ===== */
let busy=false,bT,curOpt=null,fadeT=0,errN=0,offX=0,offY=0,ox=0,oy=0,zf=1;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),F=t=>esc(fill(t));
const STG=['The Big Dream','Talking It Through','Money Matters','College Life','First Career','Looking Back'];
const SL={happiness:'Happy',confidence:'Confident',education:'Learning',finances:'Money',stress:'Stress',relationship:'Close'};
const LV=v=>v>=75?'Great':v>=55?'Good':v>=35?'Okay':v>=18?'Low':'Very low',SW=v=>v<20?'Calm':v<40?'Mild':v<60?'Some':v<80?'High':'Very high';
const lvl=(k,v)=>k=='stress'?(v<=35?'good':v<=60?'ok':'bad'):(v>=60?'good':v>=35?'ok':'bad');
const DD=[['happiness','😊','Happiness','How your child feels day to day',v=>v>=75?'Your child is feeling very happy.':v>=55?'Your child is feeling happy.':v>=35?'Your child is feeling a bit down.':'Your child is feeling unhappy.','Spend relaxed time on something {he} enjoys.'],
['confidence','💪','Confidence','How much your child believes in themselves',v=>v>=75?'Your child strongly believes in themselves.':v>=55?'Your child believes in themselves.':v>=35?'Your child is unsure of themselves.':'Your child doubts themselves.','Praise effort, not just results.'],
['education','📚','Education','How well your child is progressing in {c}',v=>v>=75?'Your child is learning very well.':v>=55?'Your child is progressing well.':v>=35?'Your child is progressing slowly.':'Your child is falling behind.','Offer a mentor, a tutor or quiet study time.'],
['relationship','❤️','Closeness to you','How close your child feels to you',v=>v>=75?'Your child feels very close to you.':v>=55?'Your child feels close to you.':v>=35?'Your child feels a little distant.':'Your child feels far from you.','Listen first, advise second.'],
['finances','💰','Family money','How comfortable the family finances are',v=>v>=75?'Money is comfortable.':v>=55?'Money is manageable.':v>=35?'Money is tight.':'Money is a serious worry.','Plan together so money stress does not fall on {him}.'],
['stress','😰','Stress','How pressured or worried your child feels',v=>v>=75?'Your child feels very stressed.':v>=50?'Your child feels quite pressured.':v>=30?'Your child feels a little pressure.':'Your child feels calm.','Make room for rest and reassure {him}.']];
Object.assign(FL,{rules:`You set clear ground rules.`,freedom:`You gave {n} freedom to explore.`});
const FX={listen:'{n} felt heard, so trust grew.',dismissed:'{n} felt brushed aside, which can leave doubt.',proof:'{n} learned to back dreams with effort.',blunt:'{n} understood the risks but felt pressure.',stand:'{n} knows you are on {his} side.',pressure:'{n} felt the family\'s doubts.',trial:'A trial period kept the door open.',mentor:'Expert guidance boosted learning.',backup:'A backup plan adds safety and extra workload.',loan:'Borrowed money adds worry later.',scholar:'The scholarship eased money pressure.',job:'Working taught responsibility but cost study time.',overtime:'More income, but less time together.',safe:'Stability, though {n} may wonder "what if".',dreamjob:'{n} found meaning in work.',vwin:'A bold bet paid off.',vfail:'A bold bet failed, but {n} learned from it.',intern:'Real experience opened doors.',tough:'Strictness can feel like pressure.',cold:'Turning away in a crisis hurt trust.',apology:'Saying sorry mended trust.',teach:'Learning from {n} deepened your bond.',selfhood:'You encouraged {n} to be {him}self.',opened:'Reaching out kept communication open.',confiscate:'Taking things away damaged trust.',bribed:'Other people\'s money steered {n}\'s choices.',independent:'Independence built pride.',abroad:'Studying abroad broadened {his} world.',network:'Connections helped {his} career.',mended:'You repaired old hurts.',repaid:'The loan was dealt with.',lostsch:'Losing the scholarship was a setback.',rules:'Clear rules gave structure (and some pressure).',freedom:'Freedom built confidence, with less structure.'};
const CP={h:['😊 Happier','😢 Less happy'],c:['💪 More confident','💪 Less confident'],e:['📚 Learning more','📚 Falling behind'],f:['💰 More money','💰 Less money'],s:['😰 More stress','😌 Less stress'],r:['❤️ Closer to you','💔 More distant']};
const chips=d=>Object.keys(d||{}).filter(k=>CP[k]&&d[k]).map(k=>{const p=d[k]>0,g=k=='s'?!p:p,m=Math.abs(d[k]);return `<span class="chip ${g?'g':'b'}">${CP[k][p?0:1]}${m>=9?' (a lot)':m<=4?' (a little)':''}</span>`}).join('');
function statsHTML(){return ST.map(k=>`<div class="st" id="s_${k}" role="button" tabindex="0" aria-label="${SL[k]} - open dashboard" title="${SL[k]}"><span>${IC[k]}</span><div class="bar"><i></i></div><b></b><small>${SL[k]}</small></div>`).join('')}
const _hud2=hud;hud=d=>{_hud2(d);const q=SQ(),c=q[Math.min(S.p,q.length-1)].ch;$('#chap').textContent=`Stage ${c+1} of 6 · ${STG[c]}`;ST.forEach(k=>{const e=$('#s_'+k),v=S.st[k];e.dataset.l=lvl(k,v);e.querySelector('b').textContent=k=='stress'?SW(v):LV(v)})};
const _rc2=react;react=(d,g,r)=>{_rc2(d,g);r=r||{};(S.log=S.log||[]).push({c:Math.max(0,shown),l:fill(curOpt?curOpt.l:'').slice(0,150),a:fill(r.a||'').slice(0,170),d:Object.assign({},d)});if(S.log.length>40)S.log.shift();S.last=Object.assign({},d)};
function openDash(){if(!S||$('#game').classList.contains('hide'))return;const s=S.st,q=SQ(),c=q[Math.min(S.p,q.length-1)].ch,L=S.last||{},KL={happiness:'h',confidence:'c',education:'e',finances:'f',stress:'s',relationship:'r'};
const cards=DD.map(([k,ic,t,sub,w,tip])=>{const v=s[k],l=lvl(k,v),dv=L[KL[k]],g=k=='stress'?dv<0:dv>0;return `<div class="dc" data-l="${l}"><div class="dh"><span class="di">${ic}</span><div><b>${t}</b><small>${F(sub)}</small></div>${dv?`<em class="dt ${g?'g':'b'}" title="Changed after your last decision">${dv>0?'▲':'▼'}</em>`:''}</div><div class="bar big"><i style="width:${v}%"></i></div><div class="dw"><strong>${k=='stress'?SW(v):LV(v)}</strong> · ${F(w(v))}</div>${l=='bad'?`<div class="tip">💡 ${F(tip)}</div>`:''}</div>`}).join('');
const vals=DD.map(d=>[d,d[0]=='stress'?100-s.stress:s[d[0]]]),avg=vals.reduce((a,b)=>a+b[1],0)/6,best=vals.reduce((a,b)=>b[1]>a[1]?b:a),worst=vals.reduce((a,b)=>b[1]<a[1]?b:a);
const sum=`${S.name} is ${avg>=62?'doing well':avg>=45?'managing, with some worries':'struggling and needs your support'}. Going best: ${best[0][2]}. Needs most care: ${worst[0][2]}.`;
const stg=STG.map((n,i)=>`<li class="${i<c?'done':i==c?'cur':''}"><b>${i<c?'✓':i==c?'●':i+1}</b>${n}<small>${AGE[i]}</small></li>`).join('');
const lg=(S.log||[]).slice().reverse(),li=e=>`<li><span class="stg">${STG[e.c]||''}</span><div class="you">You chose: “${F(e.l)}”</div>${e.a?`<div class="res">${F(e.a)}</div>`:''}<div class="chips">${chips(e.d)}</div></li>`;
const rec=lg.length?`<ul class="decs">${lg.slice(0,4).map(li).join('')}</ul>${lg.length>4?`<details><summary>Earlier decisions (${lg.length-4})</summary><ul class="decs">${lg.slice(4).map(li).join('')}</ul></details>`:''}`:`<p class="hint">Your first decision will appear here.</p>`;
const fx=Object.keys(S.fl).filter(k=>FL[k]).map(k=>`<li><b>${F(FL[k])}</b><small>${F(FX[k]||'')}</small></li>`).join('');
$('#dash').innerHTML=`<div class="glass dashp"><div class="dtop"><div><h2>${esc(S.name)}'s Dashboard</h2><p>${AGE[c]} · Stage ${c+1} of 6: ${STG[c]}</p></div><button id="dx" aria-label="Close dashboard">✕ Close</button></div><p class="sum">${esc(sum)}</p><div class="cards">${cards}</div><h3>Life stages</h3><ol class="stages">${stg}</ol><h3>Your Decisions Matter</h3><p class="hint">${F('Every choice changes how {n} feels now and what happens later. Here is what your choices have done so far.')}</p>${rec}<h3>Lasting effects</h3><ul class="fx">${fx||'<li>No lasting effects yet.</li>'}</ul></div>`;
show('#dash');$('#dash').scrollTop=0;sfx('page');$('#dx').onclick=closeDash;$('#dx').focus&&$('#dx').focus()}
function closeDash(){show('#dash',0)}
$('#dash').onclick=e=>{if(e.target&&e.target.id=='dash')closeDash()};$('#bJr').onclick=openDash;$('#stats').onclick=openDash;$('#stats').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();openDash()}};
addEventListener('keydown',e=>{const open=!$('#dash').classList.contains('hide')||!$('#pause').classList.contains('hide');if(open&&e.key!='Escape'){e.stopImmediatePropagation();return}if(e.key=='Escape'){closeDash();show('#pause',0)}else if((e.key=='d'||e.key=='D')&&e.target.tagName!='INPUT')openDash()},true);
fade=cb=>{const f=$('#fade');fadeT=Date.now();f.classList.add('on');setTimeout(()=>{try{cb()}catch(e){console.error(e);busy=false}finally{setTimeout(()=>f.classList.remove('on'),150)}},350)};
const _stepRaw=function(){save();const r=S.st;if(r.relationship<=0)return ending('e');if(r.stress>=100)return ending('b');const q=SQ();if(S.p>=q.length)return ending();const s=q[S.p];
if(s.ch!==shown){shown=s.ch;fade(()=>{sfx('whoosh');tz=9.5;tx=0;setCh(s.ch);hud();const c=$('#card');c.innerHTML=`<small>Stage ${s.ch+1} of 6</small><h2>${[...STG[s.ch]].map((x,i)=>`<span style="animation-delay:${i*.05}s">${x==' '?'&nbsp;':x}</span>`).join('')}</h2><small>${AGE[s.ch]}</small><small class="tap">Tap to continue</small>`;c.classList.add('on');bp(220,.8,.06);
let dn=false;const go=()=>{if(dn)return;dn=true;c.classList.remove('on');setTimeout(()=>render(s.n),350)};c.onclick=go;setTimeout(go,1900)})}else render(s.n)};
step=()=>{if(busy)return;busy=true;clearTimeout(bT);bT=setTimeout(()=>{busy=false},7000);_stepRaw()};
const _sg4=startGame;startGame=()=>{busy=false;_sg4();setTimeout(fitDlg,60)};const _tm4=toMenu;toMenu=()=>{busy=false;_tm4()};
NIGHT.set(0x2a3a6a);
dayNight=function(t){tod+=(todT-tod)*.015;const c=Math.max(0,shown),k=tod;T.sky.set(SKY[c]);k<.5?T.sky.lerp(DUSK,Math.min(1,k*2)*.9):T.sky.lerp(NIGHT,(k-.5)*2);
sun.intensity=.95-.4*k;sun.color.set(0xffe0b0).lerp(DUSK,Math.min(1,k*1.5));hemi.intensity=.7-.2*k;lamp.intensity=1.1+1*k+Math.sin(t*9)*.04;T.bg.set(0x2a1a12).lerp(NIGHT,k*.5);SC.background.copy(T.bg);SC.fog.color.copy(T.bg);
curt.forEach((q,i)=>q.rotation.z=Math.sin(t*.6+i*2)*.04);if(plant)plant.rotation.z=Math.sin(t*.8)*.03;if(hand)hand.rotation.z=-t*.105};
setSnd=v=>{snd=v;if(amb)amb.gain.value=v?.04:0;const a=$('#bSnd'),b=$('#bSnd2');if(a)a.textContent=v?'🔊 Sound on':'🔇 Sound off';if(b){b.textContent=v?'🔊':'🔇';b.setAttribute&&b.setAttribute('aria-label',v?'Sound on':'Sound off')}};
const _rs4=rs;rs=()=>{_rs4();try{R.render(SC,CAM)}catch(e){}};
const _aq4=applyQ;applyQ=()=>{_aq4();document.body.classList.toggle('lowfx',Q<2);SC.fog.near=12;SC.fog.far=40};
const _lp=loop;loop=ms=>{try{_lp(ms);if(!isFinite(CAM.position.x+CAM.position.y+CAM.position.z+CAM.fov)){cx=0;cyy=1.8;cz=6;tz=5.7;tx=0;lx=0;ly=1.25;fz=1;CAM.fov=50;shot()}}catch(e){if(errN++<3)console.error(e);try{R.render(SC,CAM)}catch(_){}}};
function fitDlg(){const d=$('#dlg'),t=$('#top'),H=innerHeight,W=innerWidth;document.documentElement.style.setProperty('--top',(t.offsetHeight||90)+'px');
if($('#game').classList.contains('hide')){offX=offY=0;zf=1;return}
const side=matchMedia('(orientation:landscape) and (max-height:560px)').matches,tb=t.getBoundingClientRect().bottom,x1=side?d.offsetLeft:W,y1=side?H:d.offsetTop;
offX=W/2-x1/2;offY=H/2-(tb+y1)/2;zf=side?Math.min(1.45,Math.max(1,W*.5/Math.max(160,x1))):Math.min(1.5,Math.max(1,H*.5/Math.max(120,y1-tb)))}
function recover(){if(!S||$('#game').classList.contains('hide'))return;const f=$('#fade'),c=$('#card'),n=Date.now();if(f.classList.contains('on')&&n-fadeT>3000)f.classList.remove('on');
if(c.classList.contains('on')&&n-fadeT>6000)c.classList.remove('on');const q=SQ();if(!typing&&!busy&&!f.classList.contains('on')&&!c.classList.contains('on')&&!$('#ch').children.length&&S.p<q.length)render(q[S.p].n)}
{const m=document.createElement('div');m.id='msg';$('#dlg').insertBefore(m,$('#ch'));m.append($('#port'),$('#who'),$('#txt'));if(window.MutationObserver)new MutationObserver(()=>{m.scrollTop=m.scrollHeight}).observe($('#txt'),{childList:true,characterData:true,subtree:true})}
if(window.ResizeObserver){const ro=new ResizeObserver(fitDlg);ro.observe($('#dlg'));ro.observe($('#top'))}
addEventListener('resize',fitDlg);addEventListener('orientationchange',()=>setTimeout(fitDlg,250));setInterval(recover,1500);
$('#c').addEventListener?.('webglcontextlost',e=>{e.preventDefault();toast('Graphics paused - restoring...')});
init3();applyQ();intro();fitDlg();
