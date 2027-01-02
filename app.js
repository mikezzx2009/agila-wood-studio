const products=[{"name":"Agarwood Bead Bracelet","category":"Bracelets","image":1,"description":"Rounded wooden beads reveal natural grain for everyday wear."},{"name":"Agarwood Chips","category":"Incense Wood","image":2,"description":"Examine the natural grain of these incense wood chips."},{"name":"Incense & Bronze Holder","category":"Accessories","image":3,"description":"A simple bronze-toned holder for quiet incense rituals."},{"name":"Carved Agarwood Pendant","category":"Pendants","image":4,"description":"Detailed carving brings the wood grain to life."},{"name":"Agarwood Fragrance Oil","category":"Fragrance Oil","image":5,"description":"A fragrance oil presented in an amber glass bottle."},{"name":"Raw Agarwood Display Piece","category":"Incense Wood","image":6,"description":"An irregular raw piece showcasing naturally formed textures."}];
const routes=["agarwood-bead-bracelet","agarwood-chips","incense-and-bronze-holder","carved-agarwood-pendant","agarwood-fragrance-oil","raw-agarwood-display-piece"];
const $=id=>document.getElementById(id);
let bag=[];
try { bag = JSON.parse(localStorage.getItem('agila-bag') || '[]').filter(i => Number.isInteger(i) && products[i]); } catch {}

function openPanel(title,html){
  $('panelTitle').textContent=title;
  $('panelBody').innerHTML=html;
  $('panel').scrollTop=0;
  if (!$('panel').open) $('panel').showModal();
}
function updateBag(write=true){try{if(write)localStorage.setItem('agila-bag',JSON.stringify(bag));}catch{}$('bagCount').textContent=bag.length;}
function showBag(){
  const rows=[...new Set(bag)].map(i=>{
    const item=products[i], count=bag.filter(id=>id===i).length;
    return `<div class="panel-row"><a href="${routes[i]}.html">${item.name}</a><button aria-label="Decrease ${item.name}" data-remove="${bag.indexOf(i)}">−</button>${count}<button aria-label="Increase ${item.name}" data-add="${i}">+</button></div>`;
  });
  openPanel('Shopping Bag',(bag.length?rows.join('')+'<p>Your selection stays in this browser.</p>':'<p>Your shopping bag is empty.</p>')+'<button class="action" id="continueShop">Browse Pieces</button>');
}
updateBag(false);
$('bagOpen').onclick=showBag;
let searchIndex;
function simplify(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[–—-]/g,' ')}
$('searchOpen').onclick=async()=>{
 setMenu(false);
 openPanel('Search the studio','<input type="search" id="searchInput" placeholder="Try bracelet, resin or distillation" aria-label="Search all pages" autocomplete="off"><div class="suggestions"><button>Bracelet</button><button>Kyara</button><button>Distillation</button><button>Incense</button></div><p id="resultCount" role="status"></p><div id="searchResults"></div>');
 const field=$('searchInput'),results=$('searchResults'),status=$('resultCount');
 const panel=$('panel'), viewport=window.visualViewport;
 function fitSearch(){
   panel.style.setProperty('--visible-height',(viewport?.height || innerHeight)+'px');
   panel.style.setProperty('--visible-top',(viewport?.offsetTop || 0)+'px');
   panel.classList.toggle('compactSearch',(viewport?.height || innerHeight)<490);
 }
 panel.classList.add('studioSearch');
 fitSearch();
 viewport?.addEventListener('scroll',fitSearch);
 viewport?.addEventListener('resize',fitSearch);
 window.addEventListener('resize',fitSearch);
 panel.addEventListener('close',()=>{
   viewport?.removeEventListener('scroll',fitSearch);
   viewport?.removeEventListener('resize',fitSearch);
   window.removeEventListener('resize',fitSearch);
   panel.classList.remove('studioSearch','compactSearch');
   panel.style.removeProperty('--visible-height');
   panel.style.removeProperty('--visible-top');
 },{once:true});
 field.enterKeyHint='search';
 field.focus({preventScroll:true});
 let corpus=products.map((p,i)=>[routes[i],p.name,'Object',p.description+' '+p.category]);
 function render(){
   const term=simplify(field.value).trim(),words=term.split(/\s+/);
   const scores=corpus.map(([url,name,tag,text])=>{
      const heading=simplify(name),body=simplify(text),meta=simplify(tag+' '+url);
      const matches=words.every(w=>heading.includes(w)||body.includes(w)||meta.includes(w));
      const score=(heading===term?200:heading.includes(term)?65:0)+(body.includes(term)?10:0)+(tag==='Object'?4:0)+words.reduce((n,w)=>n+(heading.includes(w)?18:meta.includes(w)?8:0),0);
      return {url,name,tag,text,score,matches,at:body.indexOf(words[0])}
   }).filter(r=>term?r.matches:['collection','our-studio','film','library','field-notes'].includes(r.url)).sort((a,b)=>b.score-a.score);
   status.textContent=term?(scores.length?scores.length+(scores.length===1?' result':' results'):'No results. Try a shorter phrase.'):'Start exploring';
   results.replaceChildren();
   results.scrollTop=0;
   for(const hit of scores){
     const a=document.createElement('a'),label=document.createElement('small'),title=document.createElement('strong');
     a.href=hit.url+'.html';label.textContent=hit.tag;title.textContent=hit.name+' ↗︎';a.append(label,title);
     if(term&&hit.at>=0){
       const preview=document.createElement('span');let start=Math.max(0,hit.at-32);
       if(start>0)start=hit.text.lastIndexOf(' ',start)+1;
       preview.textContent=(start?'…':'')+hit.text.slice(start,start+108)+(hit.text.length>start+108?'…':'');a.append(preview)
     }
     results.append(a)
   }
 }
 field.oninput=render;
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.querySelector('a')?.click()};
 document.querySelectorAll('.suggestions button').forEach(b=>b.onclick=()=>{field.value=b.textContent;render();field.focus()});
 status.textContent='Loading the index…';
 try{
   searchIndex??=fetch('catalogue.json?v=14').then(r=>{if(!r.ok)throw Error();return r.json()});
   corpus=await searchIndex;render();
 }catch{searchIndex=null;render();status.textContent='Showing objects only. The full index is unavailable.'}
};
$('panelClose').onclick=()=>$('panel').close();
$('panel').addEventListener('click',e=>{if(e.target===$('panel') && !document.elementFromPoint(e.clientX,e.clientY)?.closest('#panelBody,.panel-head') && (e.clientX<e.target.getBoundingClientRect().left || e.clientX>e.target.getBoundingClientRect().right || e.clientY<e.target.getBoundingClientRect().top || e.clientY>e.target.getBoundingClientRect().bottom))$('panel').close();});
function setMenu(open){
  $('nav').classList.toggle('open',open);
  $('menuOpen').setAttribute('aria-expanded',String(open));
  $('menuOpen').setAttribute('aria-label',open?'Close menu':'Open menu');
  $('menuOpen').textContent=open?'×':'☰';
  if(!open){
    document.querySelector('.submenu-toggle').setAttribute('aria-expanded','false');
    $('shopDropdown').classList.remove('expanded');
  }
}
$('menuOpen').onclick=()=>setMenu(!$('nav').classList.contains('open'));
document.querySelector('.submenu-toggle').onclick=e=>{
  const open=$('shopDropdown').classList.toggle('expanded');
  e.currentTarget.setAttribute('aria-expanded',String(open));
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('nav').classList.contains('open')){
    setMenu(false);
    $('menuOpen').focus();
  }
});
matchMedia('(min-width: 1101px)').addEventListener('change',e=>{if(e.matches)setMenu(false);});
document.addEventListener('click',e=>{
  if(!e.target.closest('nav') && !e.target.closest('#menuOpen') && $('nav').classList.contains('open'))setMenu(false);
  const p=e.target.closest('[data-product]');
  if(p){location.href=routes[Number(p.dataset.product)]+'.html';return;}
  const add=e.target.closest('[data-add]');
  if(add){bag.push(Number(add.dataset.add));updateBag();showBag();return;}
  const remove=e.target.closest('[data-remove]');
  if(remove){bag.splice(Number(remove.dataset.remove),1);updateBag();showBag();return;}
  if(e.target.id==='continueShop'){$('panel').close();location.href='collection.html';return;}
  if(e.target.closest('nav a'))setMenu(false);
});


const saved=new Set();
try{for(const i of JSON.parse(localStorage.getItem('agila-saved')||'[]'))if(Number.isInteger(i)&&products[i])saved.add(i)}catch{}

function renderSaved(){
  if($('savedList'))$('savedList').innerHTML=[...saved].map(i=>'<div class="panel-row"><a href="'+routes[i]+'.html">'+products[i].name+' ↗</a><button data-unsave="'+i+'">Remove</button></div>').join('')||'<p>Save a piece from its detail page to keep it here. <a href="collection.html">Browse pieces →</a></p>';
}
function persist(){try{localStorage.setItem('agila-saved',JSON.stringify([...saved]))}catch{}renderSaved()}
document.addEventListener('click',e=>{if(e.target.hasAttribute('data-unsave')){saved.delete(+e.target.dataset.unsave);persist()}});
const save=$('savePiece');
function reflect(){if(save){save.textContent=saved.has(+save.dataset.index)?'Unsave':'Save';save.setAttribute('aria-pressed',String(saved.has(+save.dataset.index)))}}
if(save){
 const i=+save.dataset.index;
 save.onclick=()=>{if(saved.has(i))saved.delete(i);else saved.add(i);persist();reflect()};
 $('sharePiece').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('feedback').textContent='Link copied.'}catch{$('feedback').textContent=location.href}};
}
window.addEventListener('pageshow',()=>{try{bag=JSON.parse(localStorage.getItem('agila-bag')||'[]').filter(i=>Number.isInteger(i)&&products[i]);saved.clear();JSON.parse(localStorage.getItem('agila-saved')||'[]').forEach(i=>{if(Number.isInteger(i)&&products[i])saved.add(i)})}catch{}updateBag(false);reflect();renderSaved()});
if(location.hash.startsWith('#piece/')&&routes.includes(location.hash.slice(7)))location.replace(location.hash.slice(7)+'.html');
const film=document.querySelector('video'),play=$('playFilm'),statusLine=document.querySelector('figcaption');

if(film){
film.addEventListener('play',()=>play.hidden=true);
play.onclick=async()=>{
  play.disabled=true;
  play.textContent='Loading…';
  try{
    if(!film.src){
      const response=await fetch('film.txt');
      if(!response.ok)throw Error();
      film.src=(await response.text()).trim();
    }
    play.hidden=true;
    film.controls=true;
    await film.play();
    statusLine.textContent='';
  }catch{
    play.hidden=false;
    play.textContent='Try again';
    statusLine.textContent='Playback unavailable.';
    film.removeAttribute('src');
  }finally{play.disabled=false}
};

}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(target===film){if(!isIntersecting)film.pause();return}
 if(isIntersecting){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{opacity:.18,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:1000,easing:'ease-out'});observer.unobserve(target)}
 }));
 document.querySelectorAll('video,.spread,.folio,.linkline,.prose').forEach(el=>observer.observe(el));
}
function drawIncense(){
  const canvas=$('incense'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,active=true,raf=0,last=0,x=0,y=0,dx=0,dy=0,burst=performance.now();
  function size(){
    const scale=Math.min(devicePixelRatio,1.5);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);
  }
  size();window.addEventListener('resize',size);
  $('hero').addEventListener('pointermove',e=>{
    const r=canvas.getBoundingClientRect();
    dx=(e.clientX-r.left)/w-.5;dy=(e.clientY-r.top)/h-.5;
  });
  $('hero').addEventListener('pointerleave',()=>{dx=dy=0});
  
  function frame(now){
    raf=0;
    if(!active||reduced.matches||document.hidden)return;
    raf=requestAnimationFrame(frame);
    if(now-last<32)return;
    last=now;
    const t=now*.00065,m=w<760,count=m?17:32;
    x+=(dx-x)*.06;y+=(dy-y)*.06;
    ctx.clearRect(0,0,w,h);
    const glow=ctx.createLinearGradient(0,0,0,h);
    glow.addColorStop(0,'#ffe3ae00');glow.addColorStop(.28,'#f6daaa55');glow.addColorStop(.56,'#d49b5444');glow.addColorStop(.87,'#f6bc6800');
    ctx.strokeStyle=glow;ctx.lineWidth=.75;
    const flare=Math.exp(-(now-burst)/1000);
    for(let n=0;n<count;n++){
      const k=n/count-.5;
      ctx.beginPath();
      for(let j=0;j<=85;j++){
        const a=j/85,b=a*8-t;
        const sway=Math.sin(b+k*2)*.07+Math.sin(b*1.62+t*.45)*.04;
        const px=w*((m?.72:.73)+a*(sway+x*.29+k*(.20+.16*Math.cos(b)+flare*.95)));
        const py=h*(.88-a+a*(.06*Math.sin(6*a+t+k*3)+y*.13));
        ctx.lineTo(px,py);
      }
      ctx.stroke();
    }
    for(let i=0;i<(m?27:55);i++){
      const a=(i*.618+t*.055)%1;
      ctx.fillStyle='rgba(255,211,135,'+Math.sin(a*Math.PI)*.7+')';
      ctx.beginPath();ctx.arc(w*(.72+.22*Math.sin(i*48)+.06*Math.sin(t+i+a*4)+x*.15),h*(.9-a),.55+i%4*.25,0,Math.PI*2);ctx.fill();
    }
  }
  function resume(){if(!raf)raf=requestAnimationFrame(frame)}
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;resume()}).observe(canvas);
  document.addEventListener('visibilitychange',resume);reduced.addEventListener('change',resume);resume();
}

if($('incense'))drawIncense();

async function transformWood(){
 const surface=$('matter'),g=surface.getContext('2d'),images=[$('timber'),$('strand')];
 for(const img of images)img.src=img.dataset.src;
 for(let i=1;i<=5;i++){
   const img=new Image();img.src='assets/web-edge-'+i+'.svg';images.push(img);
 }
 await Promise.all(images.map(i=>i.decode()));
 const grid=document.createElement('canvas');grid.width=540;grid.height=360;
 const gc=grid.getContext('2d',{willReadFrequently:true});
 function isolate(image){
   const sprite=document.createElement('canvas');sprite.width=540;sprite.height=360;
   const ctx=sprite.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,540,360);
   const pixels=ctx.getImageData(0,0,540,360);
   const edge=image.id?128:144;
   for(let i=3;i<pixels.data.length;i+=4){
     const t=Math.max(0,Math.min(1,(pixels.data[i]-edge)/(246-edge)));
     pixels.data[i]=255*t*t*(3-2*t);
   }
   ctx.putImageData(pixels,0,0);
   return sprite;
 }
 images[0]=isolate(images[0]);
 const arrangement=document.createElement('canvas');
 arrangement.width=960;arrangement.height=640;
 const scene=arrangement.getContext('2d');scene.imageSmoothingQuality='high';
 images.slice(1).forEach((img,i)=>{
   const x=160+320*(i%3),y=160+320*Math.floor(i/3);
   const width=[292,464,470,448,464,422][i],height=width*2/3;
   scene.drawImage(isolate(img),x-width/2,y-height/2,width,height);
 });
 images[1]=arrangement;
 const count=innerWidth<700?6000:12400;
 function sample(image){
   gc.clearRect(0,0,540,360);gc.drawImage(image,0,0,540,360);
   const data=gc.getImageData(0,0,540,360).data, points=[];
   for(let n=0;n<data.length;n+=4)if(data[n+3]>160){
     const x=n/4%540-270,y=Math.floor(n/2160)-180;
     points.push({x,y,l:data[n],angle:Math.atan2(y,x)});
   }
   points.sort((a,b)=>a.angle-b.angle);
   return Array.from({length:count},(_,i)=>points[Math.floor(points.length*i/count)]);
 }
 const a=sample(images[0]);function prepare(image){const b=sample(image);
 const groups=Array.from({length:12},()=>[]);
 for(let i=0;i<count;i++){
   const p=a[i],q={...b[i],x:b[i].x*1.4,y:b[i].y*1.4},r=Math.random(),angle=p.angle+.65+Math.random()*1.8;
   groups[Math.min(11,Math.floor((p.l+q.l)/42))].push({p,q,dx:Math.cos(angle)*r*155,dy:Math.sin(angle)*r*126,size:1.25+Math.random()*2.25,delay:Math.random()*.16});
 }
 return groups;
 }
 const groups=prepare(images[1]);
 const colors=['#623b28','#78432a','#925436','#aa683b','#bc7742','#cb8b50','#de9e56','#eab673','#f3c284','#ffce89','#ffdfa4','#fff1cb'];
 let current=0,target=0,request=0,last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=v=>Math.max(0,Math.min(1,v));
 function paint(now){
   request=0;
   const step=Math.min(36,now-last||16);last=now;
   current+=(target-current)*(reduced.matches?1:1-Math.exp(-step/195));
   if(Math.abs(current-target)<.001)current=target;
   const t=current,fade=clamp(Math.min(t,1-t)*5);
   g.clearRect(0,0,960,640);g.save();g.translate(480,320);g.scale(1.25,1.25);
   if(fade<1){g.globalAlpha=1-fade;if(t<.5)g.drawImage(images[0],-270,-180,540,360);else g.drawImage(arrangement,-378,-252,756,504)}
   if(fade>0){
     g.globalAlpha=fade*.9;
     groups.forEach((group,index)=>{
       g.fillStyle=colors[index];
       for(const {p,q,dx,dy,size,delay} of group){
         const u=clamp((t-delay)/.84),v=u*u*(3-2*u),wave=4*v*(1-v);
         const x=p.x+(q.x-p.x)*v+dx*wave,y=p.y+(q.y-p.y)*v+dy*wave;
         g.fillRect(x,y,size*(1.35-wave*.55),size);
       }
     });
   }
   g.restore();
   if(target!==current)request=requestAnimationFrame(paint)
 }
 function set(v){target=clamp(v);surface.setAttribute('aria-valuenow',Math.round(target*100));if(!request)request=requestAnimationFrame(paint)}
 function move(e){const r=surface.getBoundingClientRect();set(((e.clientX-r.left)/r.width-.19)/.62)}
 surface.onpointermove=move;surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);move(e)};
 surface.onkeydown=e=>{const values={ArrowLeft:target-.08,ArrowRight:target+.08,Home:0,End:1};if(e.key in values){e.preventDefault();set(values[e.key])}};
 paint(performance.now());
}
if($('matter')){
 const begin=()=>transformWood().catch(()=>{
 const timber=$('timber');$('matter').replaceWith(timber);timber.hidden=false;timber.style.width='100%';
 });
 if('IntersectionObserver' in window){
 const ready=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){ready.disconnect();begin()}},{rootMargin:'320px'});
 ready.observe($('matter'));
 }else begin();
}

const readBar=document.createElement('div');
readBar.className='read-progress';document.body.append(readBar);
const traces=[...document.querySelectorAll('.trace')];
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let pending=false;
function followReading(){
 pending=false;
 readBar.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')';
 for(const svg of traces){
   const rect=svg.closest('section').getBoundingClientRect();
   if(rect.bottom<0||rect.top>innerHeight)continue;
   const progress=calm.matches?1:Math.max(.08,Math.min(1,(innerHeight-rect.top)/(innerHeight*.85+rect.height*.46)));
   svg.style.strokeDashoffset=String(1-progress);
 }
}
function enqueueReading(){if(!pending){pending=true;requestAnimationFrame(followReading)}}
addEventListener('scroll',enqueueReading,{passive:true});addEventListener('resize',enqueueReading);addEventListener('pageshow',enqueueReading);calm.addEventListener('change',enqueueReading);followReading();
const frame=document.querySelector('.optic');
if(frame){
 const img=frame.querySelector('img'),lens=document.createElement('canvas'),ctx=lens.getContext('2d');
 lens.width=lens.height=480;lens.setAttribute('aria-hidden','true');frame.append(lens);
 const clampUnit=x=>Math.max(0,Math.min(1,x));
 let x=.5,y=.5;
 function drawLens(){
   if(!img.naturalWidth)return;
   const radius=lens.offsetWidth/2,rect=frame.getBoundingClientRect();
   lens.style.transform='translate('+(x*(rect.width-2*radius))+'px,'+(y*(rect.height-2*radius))+'px)';
   ctx.drawImage(img,x*img.naturalWidth*.78,y*img.naturalHeight*.78,img.naturalWidth*.22,img.naturalHeight*.22,0,0,480,480);
   frame.classList.add('active')
 }
 function inspect(e){const r=frame.getBoundingClientRect();x=clampUnit((e.clientX-r.left)/r.width);y=clampUnit((e.clientY-r.top)/r.height);drawLens()}
 frame.onpointermove=inspect;frame.onpointerdown=inspect;
 frame.onpointerleave=frame.onpointercancel=frame.onblur=()=>frame.classList.remove('active');
 frame.onkeydown=e=>{
  if(e.key==='Escape'){frame.classList.remove('active');return}
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.key))return;
  e.preventDefault();x=clampUnit(x+(e.key==='ArrowRight'?.08:e.key==='ArrowLeft'?-.08:0));y=clampUnit(y+(e.key==='ArrowDown'?.08:e.key==='ArrowUp'?-.08:0));drawLens()
 };
}

if('IntersectionObserver' in window&&!calm.matches){
 const arrival=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.remove('arriving');arrival.unobserve(e.target)}
 }),{rootMargin:'0px 0px 3% 0px'});
 document.querySelectorAll('.objectGuide article').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('arriving');arrival.observe(el)}})
}

const menu=$('nav');
document.addEventListener('focusin',e=>{if(menu.classList.contains('open')&&!menu.contains(e.target)&&e.target!==$('menuOpen'))setMenu(false)});
$('menuOpen').addEventListener('click',()=>{if(menu.classList.contains('open'))menu.querySelector('a')?.focus({preventScroll:true})});
const up=document.createElement('a');
up.href='#home';up.className='returnTop';up.setAttribute('aria-label','Back to top');up.textContent='↑';document.body.append(up);
function visibility(){up.hidden=scrollY<innerHeight*1.3||menu.classList.contains('open')}
visibility();addEventListener('scroll',visibility,{passive:true});
if(!calm.matches){
 const productId=url=>routes.indexOf(new URL(url).pathname.split('/').pop().replace('.html',''));
 function nameFrame(url,transition){
   const own=productId(location.href),other=productId(url);
   const target=own!==-1?document.querySelector('.optic'):other!==-1?document.querySelector('.plate a[href="'+routes[other]+'.html"]'):null;
   if(!target)return;
   const rect=target.getBoundingClientRect();
   if(rect.bottom<0||rect.top>innerHeight)return;
   target.style.viewTransitionName='object-portrait';
   transition.finished.finally(()=>target.style.removeProperty('view-transition-name'));
 }
 addEventListener('pageswap',e=>{if(e.viewTransition&&e.activation?.entry)nameFrame(e.activation.entry.url,e.viewTransition)});
 addEventListener('pagereveal',e=>{if(e.viewTransition&&window.navigation?.activation?.from)nameFrame(navigation.activation.from.url,e.viewTransition)});
}

