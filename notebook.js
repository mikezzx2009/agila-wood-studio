(()=>{
const get=id=>document.getElementById(id),names=['Woody','Earthy','Smoky','Spicy','Sweet','Floral','Green','Resinous'];
const hints=['Pencil shavings, cedar','Damp soil, moss','Charcoal, cooled ash','Pepper, clove','Honey, dried dates','Petals, jasmine','Cut stems, tea leaves','Balsam, warm amber'];
const svg=get('wheel'),NS='http://www.w3.org/2000/svg',empty=()=>names.map(()=>0);
let scores=[empty(),empty()],phase=0,editing=-1,entries=[];
try{const data=JSON.parse(localStorage.getItem('agila-notes')||'[]');if(Array.isArray(data))entries=data.filter(x=>x&&typeof x.batch==='string')}catch{}
function put(tag,attrs,text){
 const node=document.createElementNS(NS,tag);
 for(const key in attrs)node.setAttribute(key,attrs[key]);
 if(text)node.textContent=text;
 svg.append(node);return node;
}
function at(i,r){return [250+r*Math.sin(i*Math.PI/4),250-r*Math.cos(i*Math.PI/4)]}
function poly(values){return values.map((v,i)=>at(i,v*31).join(',')).join(' ')}
for(let j=1;j<=5;j++)put('polygon',{points:poly(names.map(()=>j)),fill:'none',stroke:'#dcc197',opacity:.3});
names.forEach((name,i)=>{
 const [x,y]=at(i,155),[a,b]=at(i,199);
 put('line',{x1:250,y1:250,x2:x,y2:y,stroke:'#d9c49c',opacity:.36});
 put('text',{x:a,y:b+6,'text-anchor':'middle',fill:'#f9e9cb','font-size':18},name);
});
const layers=['#f6bc69','#a7dfd1'].map((colour,k)=>{
 const shape=put('polygon',{fill:colour,'fill-opacity':.19,stroke:colour,'stroke-width':3,'stroke-dasharray':k?'7 5':'none'});
 const dots=names.map(()=>put('circle',{r:4,fill:colour}));return {shape,dots}
});
function draw(){
 layers.forEach(({shape,dots},i)=>{
 shape.setAttribute('points',poly(scores[i]));
 dots.forEach((dot,n)=>{const [x,y]=at(n,31*scores[i][n]);dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('opacity',scores[i][n]?1:0)})
 });
 const best=scores[phase].map((v,i)=>[v,names[i]]).filter(d=>d[0]).sort((a,b)=>b[0]-a[0]);
 get('readingSummary').textContent=best.length?best.map(([v,n])=>n+' '+v+'/5').join(' · '):'Adjust the scales to draw your impression.';
}
const inputs=names.map((name,i)=>{
 const label=document.createElement('label'),value=document.createElement('b'),slider=document.createElement('input'),hint=document.createElement('span');
 label.append(name,value);hint.textContent=hints[i];slider.type='range';slider.min=0;slider.max=5;slider.step=1;slider.value=0;slider.setAttribute('aria-label',name);
 slider.oninput=()=>{scores[phase][i]=+slider.value;value.textContent=slider.value;draw()};
 label.append(slider,hint);get('scaleSet').append(label);return {slider,value}
});
function switchTo(k){
 phase=k;
 inputs.forEach(({slider,value},i)=>{slider.value=scores[k][i];value.textContent=scores[k][i]});
 document.querySelectorAll('[data-phase]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
 draw()
}
document.querySelectorAll('[data-phase]').forEach((b,i)=>b.onclick=()=>switchTo(i));
function reset(){
 editing=-1;scores=[empty(),empty()];switchTo(0);
 ['batch','first','later'].forEach(id=>get(id).value='');get('record').textContent='Save entry';get('cancelEdit').hidden=true;
}
function button(text,action){const b=document.createElement('button');b.textContent=text;b.onclick=action;return b}
function entryText(entry){
 return [entry.batch,'First impression',entry.first,format(entry,0),'On returning',entry.later,format(entry,1)].filter(Boolean).join('\n')
}
function format(entry,k){return entry.scores?.[k]?.map((v,i)=>v?names[i]+' '+v+'/5':'').filter(Boolean).join(' · ')||''}
function refresh(){
 const container=get('historyList');container.replaceChildren();
 entries.forEach((entry,i)=>{
 const block=document.createElement('details'),head=document.createElement('summary'),copy=document.createElement('p');
 head.textContent=entry.batch;copy.textContent=entryText(entry).split('\n').slice(1).join('\n');copy.style.whiteSpace='pre-line';
 const open=button('Review & edit',()=>{
   if(editing!==i&&(get('batch').value||get('first').value||get('later').value||scores.flat().some(Boolean))&&!confirm('Replace the unsaved form with this entry?'))return;
   editing=i;get('batch').value=entry.batch;get('first').value=entry.first||'';get('later').value=entry.later||'';
   scores=[0,1].map(k=>names.map((_,j)=>Math.min(5,Math.max(0,Number(entry.scores?.[k]?.[j])||0))));switchTo(0);
   get('record').textContent='Update entry';get('cancelEdit').hidden=false;get('notebook').scrollIntoView()
 });
 const remove=button('Remove entry',()=>{
    if(!confirm('Remove this saved entry from this browser?'))return;
    entries.splice(i,1);if(i===editing)reset();else if(editing>i)editing--;save()
 });
 block.append(head,copy,open,remove);container.append(block)
 });
 get('exportNotes').hidden=!entries.length;
}
function save(){
 try{localStorage.setItem('agila-notes',JSON.stringify(entries));get('message').textContent='Notebook saved on this device.'}catch{get('message').textContent='Storage unavailable. Download your notes before leaving.'}
 refresh()
}
get('record').onclick=()=>{
 const batch=get('batch').value.trim(),first=get('first').value.trim(),later=get('later').value.trim();
 if(!batch||!(first||later||scores.flat().some(Boolean))){get('message').textContent='Enter a sample name and an observation or score.';return}
 const entry={batch,first,later,scores};
 if(editing===-1)entries.unshift(entry);else entries[editing]=entry;
 save();reset()
};
get('cancelEdit').onclick=reset;
get('exportNotes').onclick=()=>{
 const a=document.createElement('a');a.download='agila-scent-notebook.txt';
 a.href=URL.createObjectURL(new Blob(['Agila Wood Studio · Scent notebook\n\n'+entries.map(entryText).join('\n\n— — —\n\n')],{type:'text/plain;charset=utf-8'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
switchTo(0);refresh()
})();