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
function updateBag(){try{localStorage.setItem('agila-bag',JSON.stringify(bag));}catch{}$('bagCount').textContent=bag.length;}
function showBag(){
  const rows=[...new Set(bag)].map(i=>{
    const item=products[i], count=bag.filter(id=>id===i).length;
    return `<div class="panel-row"><div>${item.name}</div><button aria-label="Decrease ${item.name}" data-remove="${bag.indexOf(i)}">−</button>${count}<button aria-label="Increase ${item.name}" data-add="${i}">+</button></div>`;
  });
  openPanel('Shopping Bag',(bag.length?rows.join('')+'<p>Your selection stays in this browser.</p>':'<p>Your shopping bag is empty.</p>')+'<button class="action" id="continueShop">Browse Pieces</button>');
}
updateBag();
$('bagOpen').onclick=showBag;
$('searchOpen').onclick=()=>{
  openPanel('Search Agarwood','<input id="searchInput" placeholder="Search bracelets, incense and more" aria-label="Search keywords"><div id="searchResults"></div>');
  $('searchInput').oninput=e=>{
    const q=e.target.value.trim().toLowerCase();
    $('searchResults').innerHTML=q?products.map((p,i)=>q.split(/\s+/).every(word=>[p.name,p.category,p.description].join(' ').toLowerCase().includes(word))?'<div class="panel-row"><button data-product="'+i+'">'+p.name+' →</button></div>':'').join('')||'<p>No matching products found.</p>':'';
  };
  $('searchInput').focus();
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
window.addEventListener('pageshow',()=>{try{bag=JSON.parse(localStorage.getItem('agila-bag')||'[]').filter(i=>Number.isInteger(i)&&products[i]);saved.clear();JSON.parse(localStorage.getItem('agila-saved')||'[]').forEach(i=>{if(Number.isInteger(i)&&products[i])saved.add(i)})}catch{}updateBag();reflect();renderSaved()});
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
 await Promise.all(images.map(i=>i.decode()));
 const grid=document.createElement('canvas');grid.width=540;grid.height=360;
 const gc=grid.getContext('2d',{willReadFrequently:true});
 function isolate(image){
   const sprite=document.createElement('canvas');sprite.width=540;sprite.height=360;
   const ctx=sprite.getContext('2d');ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,540,360);
   for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]=(pixels.data[i]-181)*5.6;
   ctx.putImageData(pixels,0,0);
   return sprite;
 }
 images[0]=isolate(images[0]);images[1]=isolate(images[1]);
 const count=innerWidth<700?6000:12400;
 function sample(image){
   gc.clearRect(0,0,540,360);gc.drawImage(image,0,0);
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
   const p=a[i],q=b[i],r=Math.random(),angle=p.angle+.65+Math.random()*1.8;
   groups[Math.min(11,Math.floor((p.l+q.l)/42))].push({p,q,dx:Math.cos(angle)*r*155,dy:Math.sin(angle)*r*126,size:1.25+Math.random()*2.25,delay:Math.random()*.16});
 }
 return groups;
 }
 let groups=prepare(images[1]);
 const original=images[1],cache=[{image:original,groups}];
 let ticket=0;
 document.querySelectorAll('[data-form]').forEach(button=>button.onclick=async()=>{
   const index=Number(button.dataset.form),id=++ticket;
   set(0);
   const start=performance.now();
   if(!cache[index]){
     const image=new Image();
     image.src='assets/form-'+index+'.svg';
     await image.decode();
     const sprite=isolate(image);cache[index]={image:sprite,groups:prepare(sprite)};
   }
   if(!reduced.matches)await new Promise(done=>setTimeout(done,Math.max(0,680-performance.now()+start)));
   if(ticket!==id)return;
   document.querySelectorAll('[data-form]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   const label=button.textContent;
   $('destination').href=routes[index]+'.html';
   $('destination').textContent='View '+label.toLowerCase()+' ↗';
   $('formLabel').textContent=label;
   surface.setAttribute('aria-label','Transform agarwood into '+label.toLowerCase());
   images[1]=cache[index].image;groups=cache[index].groups;
   set(1);
 });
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
   if(fade<1){g.globalAlpha=1-fade;g.drawImage(images[t<.5?0:1],-270,-180,540,360)}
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
if($('matter'))transformWood();
