{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let data=JSON.parse($('data').textContent);
const albums=()=>[...data.albums].sort((a,b)=>b.date.localeCompare(a.date)).filter(a=>data.photos.some(p=>p.a===a.id));
const of=id=>data.photos.filter(p=>p.a===id);
const month=d=>{const [y,m]=(d||'').split('-');return !m?y:new Date(+y,m-1,1).toLocaleDateString('en-IE',{month:'long',year:'numeric'})};
const count=n=>n+(n===1?' photo':' photos');

/* aperture: six blades whose opening follows load and scroll */
const N=6,blades=[];for(let i=0;i<N;i++){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('fill',['#131313','#0c0c0c','#181818'][i%3]);p.setAttribute('stroke','#262626');p.setAttribute('stroke-width','.6');$('iris').append(p);blades.push(p)}
const iris=(r,turn)=>{const R=1100,v=i=>[r*Math.cos(turn+i*Math.PI*2/N),r*Math.sin(turn+i*Math.PI*2/N)],far=i=>{const a=v(i),b=v(i+1),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[b[0]+dx/l*R,b[1]+dy/l*R]};
 blades.forEach((p,i)=>{const a=v(i+1),b=far(i),c=far(i+1),m=[(b[0]+c[0])*1.2,(b[1]+c[1])*1.2],d=v(i+2);p.setAttribute('d',`M${a}L${b}L${m}L${c}L${d}Z`)})};
const wide=400,draw=r=>iris(r,-.35+r*.0016);draw(wide);
/* opening slideshow: the shutter closes, the photo changes, the shutter opens */
const slides=[...$('reelp').children];let at=0,paused=still,busyS=false,timer=0;
const ramp=(a,b,ms)=>new Promise(ok=>{const t0=performance.now(),f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=b>a?1-Math.pow(1-k,3):k*k;draw(a+(b-a)*e);k<1?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});
const mark=()=>{[...$('dots').children].forEach((d,i)=>{if(i<slides.length)d.setAttribute('aria-pressed',i===at)});$('home').classList.toggle('paused',paused);$('pp').setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')};
const go=async i=>{if(busyS||i===at)return;busyS=true;const n=slides[i];try{await n.decode()}catch{}
 if(!still)await ramp(wide,3,420);slides[at].classList.remove('on');n.classList.add('on');at=i;mark();if(!still)await ramp(3,wide,900);busyS=false};
const loop=()=>{clearInterval(timer);if(!paused)timer=setInterval(()=>{if(!document.hidden&&!$('v-home').hidden&&scrollY<innerHeight)go((at+1)%slides.length)},6000)};
$('dots').append(...slides.map((m,i)=>el('button',{type:'button',ariaLabel:`Photo ${i+1} of ${slides.length}`,onclick:()=>{go(i);loop()}})),el('button',{type:'button',id:'pp',className:'pp',onclick:()=>{paused=!paused;mark();loop()}}));
mark();loop();if(!still)ramp(3,wide,1200);
let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;$('bar').classList.toggle('on',scrollY>40)})},{passive:true});

/* home cards */
/* home page: the four latest albums, with the Harp Bowl shoot in place of the Doire Colmcille match */
const front=()=>{const all=albums(),h=all.find(a=>a.id==='harp');return all.slice(0,4).map(a=>a.id==='nov28'&&h?h:a)};
const cards=()=>$('cards').replaceChildren(...front().map(a=>{const p=of(a.id)[0];return el('a',{href:'#album-'+a.id},el('div',{},el('img',{src:p.s,alt:p.alt||a.title,loading:'lazy'})),el('b',{textContent:a.title}),el('span',{textContent:[a.sport,month(a.date)].filter(Boolean).join(', ')}))}));

/* photos page */
let sport='All',shown=[],seq=[],cur=0,last=null,here='',max=60;
const cover=a=>of(a.id)[0];
/* filters: these sports get their own button, everything else goes under Other */
const own=['American football','GAA','Basketball','Rugby','Boxing and MMA'],kind=a=>own.includes(a.sport)?a.sport:'Other';
const grid=()=>{const all=albums(),a=all.find(x=>x.id===here),head=document.querySelector('.phead');head.classList.toggle('in',!!a);$('back').hidden=!a;$('pick').hidden=!!a;
 if(!a){here='';const sports=['All',...new Set(all.map(kind).filter(k=>k!=='Other')),...(all.some(x=>kind(x)==='Other')?['Other']:[])];if(!sports.includes(sport))sport='All';
  $('ptitle').textContent='Photos';const list=all.filter(x=>sport==='All'||kind(x)===sport);$('psub').textContent=`${list.length} galleries, ${count(list.reduce((n,x)=>n+of(x.id).length,0))}`;
  $('pick').replaceChildren(...sports.map(t=>{const b=el('button',{type:'button',textContent:t,onclick:()=>{sport=t;grid()}});b.setAttribute('aria-pressed',t===sport);return b}));
  $('albums').replaceChildren(el('div',{className:'gals'},...list.map(x=>{const p=cover(x);return el('a',{href:'#album-'+x.id},el('img',{src:p.s,alt:p.alt||'',loading:'lazy'}),el('b',{textContent:x.title}),el('span',{textContent:[x.sport,month(x.date),x.link?'full album inside':count(of(x.id).length)].filter(Boolean).join(', ')}))})));return}
 const ps=of(a.id);shown=ps.map(p=>({p,a}));$('ptitle').textContent=a.title;$('psub').textContent=[a.sport,month(a.date),count(ps.length)].filter(Boolean).join(', ');
 const g=el('div',{className:'grid'},...ps.slice(0,max).map((p,i)=>{const b=el('button',{type:'button',onclick:()=>pop(shown,i,b)},el('img',{src:p.s,alt:p.alt||`${a.title}, photo ${i+1}`,loading:'lazy'})),d=el('div',{className:'ph'},b);d.style.setProperty('--r',(p.w/p.h).toFixed(3));
  return d}));
 const box=el('section',{className:'album'},g);if(ps.length>max)box.append(el('button',{type:'button',className:'more',textContent:`Show more (${ps.length-max} left)`,onclick:()=>{max+=60;grid()}}));
 if(a.link&&a.link.startsWith('https://'))box.append(el('p',{className:'ext'},el('a',{className:'go',href:a.link,target:'_blank',rel:'noopener',textContent:'Open the full album'})));$('albums').replaceChildren(box)};
const pop=(list,i,from)=>{seq=list;last=from;show(i);$('box').showModal()};
const show=i=>{cur=(i+seq.length)%seq.length;const {p,a}=seq[cur];$('big').src=p.s;$('big').alt=p.alt||a.title;$('cap').textContent=a.date?`${a.title}, ${month(a.date)}`:a.title};
$('prev').onclick=()=>show(cur-1);$('next').onclick=()=>show(cur+1);$('shut').onclick=()=>$('box').close();
$('box').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
let tx=0;$('big').addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});$('big').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(cur+(d<0?1:-1))});
$('box').addEventListener('close',()=>last?.focus());

/* design rail */
const works=[["a26.webp",1080,1350,"Senior Irish Wolfhounds v Scotland, game week",1],["b117.webp",1080,1350,"Glas Bowl Playoffs 2026, game week",0],["b181.webp",1080,1350,"Make an impact, senior kitted recruitment",0],["a28.webp",1080,1350,"Senior Irish Wolfhounds v Scotland, gameday",1],["b2.webp",1080,1350,"Vipers Christmas snow globe",0],["b96.webp",1080,1350,"2026 senior kitted overall MVP, Mike Mallon",0],["a12.webp",1080,1350,"U19 Irish Wolfhounds v Scotland, game week",1],["b62.webp",1080,1350,"Rookie Camps",0],["b68.webp",1080,1350,"This is the ship you want to be on",0],["b119.webp",1080,1350,"Glas Bowl Playoffs 2026, gameday",0],["b177.webp",1080,1350,"Make a mark that lasts, coach recruitment",0],["b178.webp",1080,1350,"Big lad? We want you, linemen recruitment",0],["b179.webp",1080,1350,"Can you make the throw? Quarterback recruitment",0],["b176.webp",1080,1350,"Your route starts here, receiver recruitment",0],["b182.webp",1080,1350,"Here comes the boom, linebacker recruitment",0],["b183.webp",1080,1350,"Catch me if you can, running back recruitment",0],["b173.webp",1080,1350,"We are recruiting, 2027 senior kitted team",0],["b42.webp",1080,1350,"There's no place like home, City of Derry RFC",0],["b56.webp",1080,1350,"A brand new chapter awaits, City of Derry RFC",0],["b134.webp",1080,1350,"U19 Irish Wolfhounds from the Vipers",0],["b50.webp",1080,1350,"Irish Wolfhounds captain, Rachel Reed",0],["d-sponsor.jpg",1080,1080,"Athlete sponsor card, Tia Sadlon",0],["b61.webp",1080,1350,"Welcome coach Lochlann Nash",0],["b174.webp",1080,1350,"I'm back, coach Paul O'Donnell returns",0],["b175.webp",1080,1350,"Family for life, recruitment post",0],["b43.webp",1080,1350,"American football in Donegal, open session",0],["b45.webp",1080,1350,"American football in Derry, open session",0],["b40.webp",1080,1350,"Training camp continues",0],["b200.webp",1080,1350,"Glas Bowl Playoffs live stream",0],["b220.webp",1080,1350,"Final score post",0],["b141.webp",1080,1350,"Flag football main sponsor",0],["b9.webp",1080,1350,"Player music wrap, Darren Quinn",0],["a29.webp",1080,1350,"Hounds win, 54-0 over Scotland",1],["a41.webp",1080,1350,"U19 Irish Wolfhounds, game week",1],["a36.webp",1080,1350,"Irish Wolfhounds squad announcement",1],["a55.webp",1080,1350,"Women's Flag Championship tickets, Dublin 2026",1],["a56.webp",1080,1350,"Women's Flag Championship media accreditation, Dublin 2026",1],["a3.webp",1080,1350,"Irish Wolfhounds partner thank you",1],["d-wolf.jpg",1080,1350,"Irish Wolfhounds v Scotland fixture",1]].map(([n,w,h,t,g])=>({g,p:{s:'img/'+n,w,h,alt:t},a:{title:t}}));
const groups=['Northwest Vipers','Irish Wolfhounds and AFI'];let dg=-1;
const rail=()=>{const l=works.filter(x=>dg<0||x.g===dg);$('rail').replaceChildren(...l.map((x,i)=>{const b=el('button',{type:'button',onclick:()=>pop(l,i,b)},el('img',{src:x.p.s,alt:x.p.alt,loading:'lazy'}));b.style.setProperty('--r',(x.p.w/x.p.h).toFixed(3));return b}));$('rail').scrollLeft=0;
 $('dpick')?.replaceChildren(...['All',...groups].map((t,i)=>{const b=el('button',{type:'button',textContent:t,onclick:()=>{dg=i-1;rail();$('dpick').children[i].focus()}});b.setAttribute('aria-pressed',dg===i-1);return b}))};rail();
/* logo belt: two extra copies make the loop seamless */
{const u=document.querySelector('.logos');if(u){const belt=el('div',{className:'belt'});
 u.querySelectorAll('img').forEach(i=>i.loading='eager');const own=[...u.children];for(let n=0;n<2;n++)for(const li of own){const c=li.cloneNode(true);c.setAttribute('aria-hidden','true');u.append(c)}
 u.before(belt);belt.append(u)}}
/* programme pages */
const pages=[["prog1.webp",900,1279,"Cover, senior kitted championship double header, Athlone 2026"],["prog6.webp",900,1279,"Harp Bowl XI preview"],["prog7.webp",900,1279,"Kitted officials"],["prog8.webp",900,1279,"Northwest Vipers roster"],["prog9.webp",900,1279,"Northwest Vipers team testimonial"],["prog13.webp",900,1279,"Shamrock Bowl preview"],["prog14.webp",900,1279,"Louth Mavericks roster"],["prog16.webp",900,1279,"Belfast Trojans team testimonial"],["prog19.webp",900,1279,"Claddagh and Fianna Bowls preview"],["prog20.webp",900,1279,"University College Dublin women's flag team"],["prog22.webp",900,1279,"Belfast Knights women's flag team"],["prog25.webp",900,1279,"Northwest Vipers women's flag team"],["prog35.webp",900,1279,"New York Jets sponsor page"],["prog36.webp",900,1279,"Back cover, women's flag championship double header, Dublin 2026"]].map(([n,w,h,t])=>({p:{s:'img/'+n,w,h,alt:t},a:{title:t}}));
$('prail')?.append(...pages.map((x,i)=>{const b=el('button',{type:'button',onclick:()=>pop(pages,i,b)},el('img',{src:x.p.s,alt:x.p.alt,loading:'lazy'}));b.style.setProperty('--r',(x.p.w/x.p.h).toFixed(3));return b}));
if($('dall'))$('dall').onclick=()=>{const all=$('design').classList.toggle('all');$('dall').textContent=all?'Show fewer':'See all designs';if(!all)$('design').scrollIntoView()};
for(const[i,d]of[['dl',-1],['dr',1]])$(i).onclick=()=>$('rail').scrollBy({left:d*$('rail').clientWidth*.7,behavior:still?'auto':'smooth'});

/* views */
const route=first=>{const h=location.hash.slice(1),alb=h.startsWith('album-'),ph=h==='photos'||alb,swap=()=>{$('v-home').hidden=ph;$('v-photos').hidden=!ph;document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#photos'&&ph?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const t=ph?null:h&&$(h);if(t)t.scrollIntoView({behavior:'instant'});else if(ph||!first)scrollTo({top:0,behavior:'instant'})};
 const change=$('v-photos').hidden===ph,want=alb?h.slice(6):'';if(ph&&want!==here){here=want;max=60;grid()}
 if(change&&!first&&!still&&document.startViewTransition)document.startViewTransition(swap);else if(change||alb||ph)swap();else if(h&&$(h))$(h).scrollIntoView()};
addEventListener('hashchange',()=>route(false));

/* brief */
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const write=()=>{const v=i=>$(i).value.trim();$('l-need').hidden=!$('n-other').checked;$('l-sport').hidden=$('sport').value!=='Other';
 const n=[...document.querySelectorAll('#brief input:checked')].map(x=>x.id==='n-other'?v('otherneed')||'something else':x.value),sp=v('sport'),w=v('when'),who=v('who'),more=v('more');
 const s={Other:v('othersport')?` for ${v('othersport')}`:'',GAA:' for GAA',Rugby:' for rugby',Basketball:' for basketball','Boxing or MMA':' for boxing or MMA'}[sp]??` for ${sp}`;
 $('out').textContent=`Hi Dylan,\n\nI'm looking for ${n.length?list(n):'some help'}${s}.${w?`\nWhen: ${w}`:''}${more?`\n\n${more}`:''}\n\nThanks${who?`,\n${who}`:''}`;
 $('mailme').href=`mailto:coyledylan71@gmail.com?subject=${encodeURIComponent('Sports media enquiry'+(who?' from '+who:''))}&body=${encodeURIComponent($('out').textContent)}`};
for(const t of['input','change'])$('brief').addEventListener(t,write);$('brief').addEventListener('submit',e=>e.preventDefault());write();
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('out').textContent);$('said').textContent='Copied. Paste it into an email, Instagram or Facebook message.'}catch{const r=document.createRange();r.selectNodeContents($('out'));getSelection().removeAllRanges();getSelection().addRange(r);$('said').textContent='Your browser blocked copying. The message is selected, so copy it yourself.'}});
cards();grid();route(true);
}

/* age in About me */
{const n=new Date(),a=document.getElementById('age');if(a)a.textContent=n.getFullYear()-2006-(n.getMonth()<6||n.getMonth()===6&&n.getDate()<8?1:0)}
