const products = [
  {name:'沉香木珠手串', category:'手串', image:1, price:680, description:'圆润木珠呈现自然木纹，适合日常佩戴。'},
  {name:'沉香香材片', category:'香材', image:2, price:320, description:'细看片状香材的天然纹理，适合香事品鉴。'},
  {name:'线香与铜香座', category:'香具', image:3, price:168, description:'简洁的铜色香座，陪伴安静的日常香事。'},
  {name:'沉香雕刻挂件', category:'挂件', image:4, price:520, description:'以木纹为底，呈现细致的雕刻纹样。'},
  {name:'沉香香油', category:'香油', image:5, price:260, description:'琥珀色玻璃瓶中的香油展示样品。'},
  {name:'沉香原材摆件', category:'香材', image:6, price:980, description:'保留原材不规则的轮廓，欣赏自然形成的纹理。'}
];
const slides = [
  {title:'山林有香<br>静候时光', sub:'从自然纹理到日常香事，探索沉香之美。', label:'AGILA WOOD STUDIO', image:'hero.jpg', target:'#collections'},
  {title:'木珠成串<br>香随身行', sub:'探索沉香手串的纹理与温润质感。', label:'WOOD BEADS', image:'product-1.jpg', target:'#shop', filter:'手串'},
  {title:'一缕清香<br>静享日常', sub:'从香材到香具，发现自己的香事。', label:'DAILY INCENSE', image:'product-3.jpg', target:'#shop', filter:'香具'},
  {title:'循纹而观<br>品味沉香', sub:'走近沉香原材，欣赏自然的独特形态。', label:'AGARWOOD MATERIALS', image:'product-6.jpg', target:'#shop', filter:'香材'},
  {title:'香藏于木<br>艺见匠心', sub:'探索沉香雕刻与随身饰物。', label:'CRAFTED IN WOOD', image:'product-4.jpg', target:'#shop', filter:'挂件'}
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
  b.setAttribute('aria-label','轮播第 '+(i+1)+' 页');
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
const notices = ['AGILA WOOD STUDIO　探索沉香的自然之美','沉香新品　探索手串、香材与日常香具','沉香工作室　记录木纹与香气'];
let notice = 0;
function changeNotice(d){notice=(notice+d+notices.length)%notices.length;$('notice').textContent=notices[notice];}
$('prevNotice').onclick=()=>changeNotice(-1);
$('nextNotice').onclick=()=>changeNotice(1);
function card(i) {
  const p=products[i];
  return '<article class="product"><button data-product="'+i+'"><div class="image"><img src="assets/product-'+p.image+'.jpg" alt="'+p.name+'" loading="lazy"></div><h3>'+p.name+'</h3><p>¥'+p.price+' · 展示价格</p></button></article>';
}
function renderShop(){
  $('shopGrid').innerHTML=products.map((p,i)=>filter==='all'||p.category===filter?card(i):'').join('');
  $('filters').innerHTML=['all','手串','香材','香具','挂件','香油'].map(f=>'<button data-filter="'+f+'" class="'+(f===filter?'active':'')+'">'+(f==='all'?'全部':f)+'</button>').join('');
}
$('newGrid').innerHTML=products.map((_,i)=>card(i)).join('');
renderShop();
function openPanel(title,html){
  $('panelTitle').textContent=title;
  $('panelBody').innerHTML=html;
  if (!$('panel').open) $('panel').showModal();
}
function updateBag(){localStorage.setItem('agila-bag',JSON.stringify(bag));$('bagCount').textContent=bag.length;}
function showBag(){
  openPanel('购物袋',bag.length?bag.map((i,n)=>'<div class="panel-row"><span>'+products[i].name+' · ¥'+products[i].price+'</span><button data-remove="'+n+'">移除</button></div>').join('')+'<p>展示合计 ¥'+bag.reduce((a,i)=>a+products[i].price,0)+'</p><p>当前为网站演示，暂未开放支付。</p>':'<p>购物袋为空。</p><button class="action" id="continueShop">继续浏览</button>');
}
updateBag();
$('bagOpen').onclick=showBag;
$('searchOpen').onclick=()=>{
  openPanel('搜索沉香','<input id="searchInput" placeholder="输入手串、香材等关键词" aria-label="搜索关键词"><div id="searchResults"></div>');
  $('searchInput').oninput=e=>{
    const q=e.target.value.trim();
    $('searchResults').innerHTML=q?products.map((p,i)=>(p.name+p.category).includes(q)?'<div class="panel-row"><button data-product="'+i+'">'+p.name+' →</button></div>':'').join('')||'<p>没有找到相关产品。</p>':'';
  };
  $('searchInput').focus();
};
$('panelClose').onclick=()=>$('panel').close();
$('panel').addEventListener('click',e=>{if(e.target===$('panel'))$('panel').close();});
$('menuOpen').onclick=()=>{const open=$('nav').classList.toggle('open');$('menuOpen').setAttribute('aria-expanded',open);};
document.addEventListener('click',e=>{
  const p=e.target.closest('[data-product]');
  if(p){const i=Number(p.dataset.product), item=products[i];openPanel(item.name,'<img src="assets/product-'+item.image+'.jpg" alt="'+item.name+'"><p>'+item.description+'</p><p>¥'+item.price+' · 展示价格</p><button class="action" data-add="'+i+'">加入购物袋</button>');return;}
  const add=e.target.closest('[data-add]');
  if(add){bag.push(Number(add.dataset.add));updateBag();showBag();return;}
  const remove=e.target.closest('[data-remove]');
  if(remove){bag.splice(Number(remove.dataset.remove),1);updateBag();showBag();return;}
  if(e.target.id==='continueShop'){$('panel').close();location.hash='shop';return;}
  const f=e.target.closest('[data-filter]');
  if(f){filter=f.dataset.filter;renderShop();}
  if(e.target.closest('nav a')){$('nav').classList.remove('open');$('menuOpen').setAttribute('aria-expanded','false');}
});
