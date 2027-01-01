const products = [
  {name:'Agarwood Bead Bracelet', category:'Bracelets', image:1, description:'Rounded wooden beads reveal natural grain for everyday wear.'},
  {name:'Agarwood Chips', category:'Incense Wood', image:2, description:'Examine the natural grain of these incense wood chips.'},
  {name:'Incense & Bronze Holder', category:'Accessories', image:3, description:'A simple bronze-toned holder for quiet incense rituals.'},
  {name:'Carved Agarwood Pendant', category:'Pendants', image:4, description:'Detailed carving brings the wood grain to life.'},
  {name:'Agarwood Fragrance Oil', category:'Fragrance Oil', image:5, description:'A fragrance oil presented in an amber glass bottle.'},
  {name:'Raw Agarwood Display Piece', category:'Incense Wood', image:6, description:'An irregular raw piece showcasing naturally formed textures.'}
];
const slides = [
  {title:'The scent of<br><em>agarwood</em>', sub:'From a strand of beads to a curl of incense, explore the many forms of one fragrant wood.', label:'AGILA WOOD STUDIO', image:'hero.jpg', target:'#about'},
  {title:'Grain by <em>grain</em>', sub:'Explore the grain and warm texture of agarwood beads.', label:'WOOD BEADS', image:'product-1.jpg', target:'#shop', filter:'Bracelets'},
  {title:'A daily <em>ritual</em>', sub:'Discover your own ritual through incense and its accessories.', label:'DAILY INCENSE', image:'product-3.jpg', target:'#shop', filter:'Accessories'},
  {title:'Raw <em>agarwood</em>', sub:'Explore the distinctive forms of raw agarwood.', label:'AGARWOOD MATERIALS', image:'product-6.jpg', target:'#shop', filter:'Incense Wood'},
  {title:'Carved in <em>wood</em>', sub:'Explore carved agarwood and wearable pieces.', label:'CRAFTED IN WOOD', image:'product-4.jpg', target:'#shop', filter:'Pendants'}
];
const $ = id => document.getElementById(id);
let slide = 0, filter = 'all', bag = [];
try { bag = JSON.parse(localStorage.getItem('agila-bag') || '[]').filter(i => Number.isInteger(i) && products[i]); } catch {}
function showSlide(i) {
  slide = (i + slides.length) % slides.length;
  const s = slides[slide];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelector('.scene').animate([{opacity:.12,clipPath:'inset(0 0 0 42%)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:950,easing:'cubic-bezier(.2,.7,.2,1)'});
    document.querySelector('.hero-copy').animate([{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:800});
  }
  document.querySelector('.scene').classList.toggle('opening',slide===0);
  $('heroLink').innerHTML=slide?'View Collection →':'Our Story ↓';
  document.querySelector('.browse').hidden=slide!==0;
  document.querySelector('.scene').style.backgroundImage = 'url("assets/' + s.image + '")';
  $('heroTitle').innerHTML = s.title;
  $('heroSub').textContent = s.sub;
  $('eyebrow').textContent = s.label;
  $('heroLink').href = s.target;
  $('heroLink').dataset.filter = s.filter || 'all';
  [...$('dots').children].forEach((b,n) => { b.classList.toggle('active',n===slide); b.setAttribute('aria-current',n===slide?'true':'false'); });
}
slides.forEach((s,i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label','Slide '+(i+1)+'');
  b.onclick = () => showSlide(i);
  $('dots').append(b);
});
showSlide(0);
function card(i) {
  const p=products[i];
  return '<article class="product"><button data-product="'+i+'"><div class="image"><img src="assets/product-'+p.image+'.jpg" alt="'+p.name+'" loading="lazy"></div><h3>'+p.name+'</h3><p>View piece ↗</p></button></article>';
}
function renderShop(){
  $('shopGrid').innerHTML=products.map((p,i)=>filter==='all'||p.category===filter?card(i):'').join('');
  $('filters').innerHTML=['all','Bracelets','Incense Wood','Accessories','Pendants','Fragrance Oil'].map(f=>'<button data-filter="'+f+'" class="'+(f===filter?'active':'')+'">'+(f==='all'?'All':f)+'</button>').join('');
}

renderShop();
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
    return `<div class="panel-row"><img src="assets/product-${item.image}.jpg" alt=""><div>${item.name}</div><button aria-label="Decrease ${item.name}" data-remove="${bag.indexOf(i)}">−</button>${count}<button aria-label="Increase ${item.name}" data-add="${i}">+</button></div>`;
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
  if(p){showPiece(Number(p.dataset.product));return;}
  const add=e.target.closest('[data-add]');
  if(add){bag.push(Number(add.dataset.add));updateBag();showBag();return;}
  const remove=e.target.closest('[data-remove]');
  if(remove){bag.splice(Number(remove.dataset.remove),1);updateBag();showBag();return;}
  if(e.target.id==='continueShop'){$('panel').close();location.hash='shop';return;}
  const f=e.target.closest('[data-filter]');
  if(f){filter=f.dataset.filter;renderShop();}
  if(e.target.closest('nav a'))setMenu(false);
});

let origin;
$('hero').addEventListener('touchstart',e=>{origin=e.touches[0];},{passive:true});
$('hero').addEventListener('touchend',e=>{
  if(!origin)return;
  const end=e.changedTouches[0],dx=end.clientX-origin.clientX;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-origin.clientY)*1.5)showSlide(slide-Math.sign(dx));
  origin=null;
},{passive:true});

const saved=new Set();
try{for(const i of JSON.parse(localStorage.getItem('agila-saved')||'[]'))if(Number.isInteger(i)&&products[i])saved.add(i)}catch{}
function renderSaved(){
  $('savedList').innerHTML=saved.size?[...saved].map(card).join(''):'<p>Select Save on any piece to keep it here on this device. <a href="#shop" data-filter="all">Browse the collection →</a></p>';
}
renderSaved();
const notes=[
  'Turn each bead to see how the bands of grain change around its curve.',
  'Look along the thin edges for the contrast between pale fibres and darker streaks.',
  'Pair the holder with a heat-resistant tray to catch falling ash. Never leave burning incense unattended.',
  'Side lighting brings out the contrast between raised details and recessed lines.',
  'Keep the bottle upright, tightly closed and away from direct sunlight.',
  'Try a low shelf with a plain background to bring the irregular outline into focus.'
];
const slug=i=>products[i].name.toLowerCase().replace(/ & /g,' and ').replaceAll(' ','-');
function showPiece(i){
  const p=products[i];
  openPanel(p.name,`<img src="assets/product-${p.image}.jpg" alt="${p.name}"><p>${p.category}</p><p>${p.description} ${notes[i]}</p><button class="action" data-add="${i}">Add to Bag</button><button id="savePiece" class="secondary">${saved.has(i)?'Unsave':'Save'}</button><button class="secondary" id="sharePiece">Copy Link</button><p id="feedback" role="status"></p>`);
  $('savePiece').onclick=e=>{
    if(saved.has(i))saved.delete(i);else saved.add(i);
    e.currentTarget.textContent=saved.has(i)?'Unsave':'Save';
    renderSaved();
    $('feedback').textContent=saved.has(i)?'Added to Saved Pieces.':'Removed from Saved Pieces.';
    try{localStorage.setItem('agila-saved',JSON.stringify([...saved]))}catch{$('feedback').textContent='Changes only last until you reload.'}
  };
  $('sharePiece').onclick=async()=>{
    const url='https://agilawoodstudio.com/#piece/'+slug(i), feedback=$('feedback');
    try{await navigator.clipboard.writeText(url);feedback.textContent='Link copied.'}catch{feedback.textContent=url}
  };
}
function openShared(){
  const i=products.findIndex((_,n)=>location.hash==='#piece/'+slug(n));
  if(i>=0)showPiece(i);
}
window.addEventListener('hashchange',openShared);
openShared();
$('panel').addEventListener('close',()=>{if(location.hash.startsWith('#piece/'))history.replaceState(null,'','#shop')});

const entries=[
  [0,'The first turn',$('passage').textContent,'View the bracelet'],
  [5,'A shadow on the shelf','Move a piece of raw wood from the centre of a shelf to the edge of a window. As the sun moves, the hollows deepen and a second silhouette stretches out behind the first. Leave a little space around it.','Study the raw wood'],
  [2,'After the smoke','An empty holder sits beside a book. The last thread of smoke has gone, but a faint trace of the incense hangs in the room. Step outside for a minute. What do you notice when you come back?','Explore the incense holder']
];
const times=document.querySelectorAll('.times button');
times.forEach((button,n)=>button.onclick=()=>{
  const [i,title,copy,link]=entries[n];
  times.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('plate').src='assets/product-'+products[i].image+'.jpg';
  $('plate').alt=products[i].name;
  $('chapter').textContent=title;
  $('passage').textContent=copy;
  $('encounter').dataset.product=i;
  $('encounter').textContent=link+' ↗';
});

const film=document.querySelector('video'),play=$('playFilm'),statusLine=document.querySelector('figcaption');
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
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(target===film){if(!isIntersecting)film.pause();return}
    if(isIntersecting){
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target.animate([{opacity:0.25,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:750,easing:'ease-out'});
      observer.unobserve(target)
    }
  }));
  document.querySelectorAll('video,.letter,.forest,.section-head,.collection-grid,.journal>div').forEach(el=>observer.observe(el));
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
  new MutationObserver(()=>burst=performance.now()).observe($('heroTitle'),{childList:true});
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
drawIncense();
