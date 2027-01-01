const products = [
  {name:'Agarwood Bead Bracelet', category:'Bracelets', image:1, price:680, description:'Rounded wooden beads reveal natural grain for everyday wear.'},
  {name:'Agarwood Chips', category:'Incense Wood', image:2, price:320, description:'Examine the natural grain of these incense wood chips.'},
  {name:'Incense & Bronze Holder', category:'Accessories', image:3, price:168, description:'A simple bronze-toned holder for quiet incense rituals.'},
  {name:'Carved Agarwood Pendant', category:'Pendants', image:4, price:520, description:'Detailed carving brings the wood grain to life.'},
  {name:'Agarwood Fragrance Oil', category:'Fragrance Oil', image:5, price:260, description:'A sample fragrance oil presented in an amber glass bottle.'},
  {name:'Raw Agarwood Display Piece', category:'Incense Wood', image:6, price:980, description:'An irregular raw piece showcasing naturally formed textures.'}
];
const slides = [
  {title:'The scent of<br><em>agarwood</em>', sub:'From a strand of beads to a curl of incense, explore the many forms of one fragrant wood.', label:'AGILA WOOD STUDIO', image:'hero.jpg', target:'#collections'},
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
  $('hero').style.backgroundImage = 'url("assets/' + s.image + '")';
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
let timer;
function startSlides(){ clearInterval(timer); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer=setInterval(()=>showSlide(slide+1),8000); }
function stopSlides(){clearInterval(timer);}
startSlides();
$('hero').addEventListener('mouseenter',stopSlides);
$('hero').addEventListener('mouseleave',startSlides);
$('hero').addEventListener('focusin',stopSlides);
$('hero').addEventListener('focusout',startSlides);
const notices = ['AGILA WOOD STUDIO　Discover the Natural Beauty of Agarwood','New Arrivals · Bracelets, Incense Wood and Accessories','Agila Wood Studio · Notes on Wood and Fragrance'];
let notice = 0;
function changeNotice(d){notice=(notice+d+notices.length)%notices.length;$('notice').textContent=notices[notice];}
$('prevNotice').onclick=()=>changeNotice(-1);
$('nextNotice').onclick=()=>changeNotice(1);
function card(i) {
  const p=products[i];
  return '<article class="product"><button data-product="'+i+'"><div class="image"><img src="assets/product-'+p.image+'.jpg" alt="'+p.name+'" loading="lazy"></div><h3>'+p.name+'</h3><p>¥'+p.price+' · Sample price</p></button></article>';
}
function renderShop(){
  $('shopGrid').innerHTML=products.map((p,i)=>filter==='all'||p.category===filter?card(i):'').join('');
  $('filters').innerHTML=['all','Bracelets','Incense Wood','Accessories','Pendants','Fragrance Oil'].map(f=>'<button data-filter="'+f+'" class="'+(f===filter?'active':'')+'">'+(f==='all'?'All':f)+'</button>').join('');
}
$('newGrid').innerHTML=[4,3,5].map(card).join('');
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
    return `<div class="panel-row"><img src="assets/product-${item.image}.jpg" alt=""><div>${item.name}<br>¥${item.price*count}</div><button aria-label="Decrease ${item.name}" data-remove="${bag.indexOf(i)}">−</button>${count}<button aria-label="Increase ${item.name}" data-add="${i}">+</button></div>`;
  });
  openPanel('Shopping Bag',(bag.length?rows.join('')+'<p>Subtotal · ¥'+bag.reduce((a,i)=>a+products[i].price,0)+'</p><p>Sample prices in CNY. Checkout is not available yet.</p>':'<p>Your shopping bag is empty.</p>')+'<button class="action" id="continueShop">Continue Shopping</button>');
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
  if(p){const i=Number(p.dataset.product), item=products[i];openPanel(item.name,'<img src="assets/product-'+item.image+'.jpg" alt="'+item.name+'"><p>'+item.description+'</p><p>¥'+item.price+' · Sample price</p><button class="action" data-add="'+i+'">Add to Bag</button>');return;}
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
$('hero').addEventListener('touchstart',e=>{origin=e.touches[0];stopSlides()},{passive:true});
$('hero').addEventListener('touchend',e=>{
  if(!origin)return;
  const end=e.changedTouches[0],dx=end.clientX-origin.clientX;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-origin.clientY)*1.5)showSlide(slide-Math.sign(dx));
  origin=null;startSlides();
},{passive:true});
