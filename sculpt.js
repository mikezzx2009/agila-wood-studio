(()=>{
const canvas=document.getElementById('sculpt'),ctx=canvas.getContext('2d'),kind=Number(canvas.dataset.kind);
const steps=[...document.querySelectorAll('.reading article section[id^=part]')],panel=canvas.parentElement;
const motion=matchMedia('(prefers-reduced-motion: reduce)'),{sin,cos,sqrt,pow,PI}=Math,tau=2*PI;
let seed=319;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const points=Array.from({length:innerWidth<700?5100:8800},()=>[rand(),rand(),rand(),rand()]);
const frames=Array.from({length:5},(_,stage)=>points.map(([u,v,w,r])=>{
 const a=tau*u,b=tau*v,k=stage/4,s=2*v-1,f=sqrt(1-s*s),j=Math.floor(16*w),arc=j*tau/16;
 let x,y,z;
 if(kind===0){
   if(stage<2){const radius=stage?.58:.59/Math.max(Math.abs(sin(a)),Math.abs(cos(a)));x=radius*cos(a);y=s*.75;z=radius*sin(a)}
   else if(stage<4){const radius=stage===2?.75*(.92+.08*f):.76*f;x=radius*cos(a);y=.76*s;z=radius*sin(a)}
   else{x=.81*cos(arc)+.155*f*cos(a);z=.81*sin(arc)+.155*f*sin(a);y=.155*s}
 }else if(kind===1){
   const i=Math.floor(w*7)-3,angle=i*k*.29+.23,len=(.7+.19*sin(i*11))*(1-k*.24);
   const h=s*len,wide=(.12+.035*sin(v*24+i)+.017*sin(40*v))*sqrt(1-s*s);
   x=h*sin(angle)+wide*cos(a)+i*(.086+k*.1);y=h*cos(angle)+.08*cos(3*i);z=wide*sin(a)+i*.04
 }else if(kind===2){
   if(stage<3){x=(Math.floor(w*9)-4)*(.12-.035*k)+.023*cos(a);y=s*.82;z=.023*sin(a)+.26*(r-.5)*(2-stage);if(stage===0){x+=.4*(r-.5);z*=1.7}}
   else if(w<.78){x=.74*f*cos(a);y=.58-.53*Math.abs(s);z=.74*f*sin(a)}
   else{x=.018*cos(a)+.18*v;y=.1-1.08*v;z=.018*sin(a)}
 }else if(kind===3){
   const rim=w<.34,twist=4.8*v,theta=twist+Math.floor(w*5)*tau/5,R=.08+.57*v;
   if(stage<2||rim){x=.66*cos(a);y=.9*sin(a);z=.19*s;if(stage===0){let d=Math.max(Math.abs(cos(a)),Math.abs(sin(a)));x/=d;y/=d}}
   else{x=.86*R*cos(theta)+.064*cos(a);y=1.2*R*sin(theta)+.06*sin(a);z=.1*sin(a)+.08*sin(twist)}
 }else if(kind===4){
   if(stage<2){const rad=.64*(.84+.14*sin(4*a+6*v));x=rad*cos(a);y=s*.56;z=rad*sin(a)}
   else if(stage<4){const rad=.83*pow(v,.9)*sqrt(1-v)*2;x=rad*cos(a);z=rad*sin(a);y=1.78*v-.94}
   else{const lid=w<.22,rad=lid?.27:.58/pow(pow(cos(a),8)+pow(sin(a),8),.125);x=rad*cos(a);z=rad*sin(a);y=lid?-.72+.20*s:.24+.61*s}
 }else{
   const base=stage>=2&&w<.18,h=.88+.39*cos(3*a)+.13*cos(9*a)+.29*sin(a),rad=base?.81:(.64-.45*v)*(.89+.12*sin(11*a+v*4)+.08*sin(28*a+v*6));
   x=rad*cos(a)+.24*v*(base?0:1);z=rad*sin(a);y=base?.78+.08*s:.68-v*h*1.24
 }
 return [x,y,z,Math.floor(r*3)];
}));
const jump=document.createElement('select');
jump.className='jumpSteps';jump.setAttribute('aria-label','Workshop step');
const anchors=[...panel.parentElement.querySelectorAll('a[href^="#"]')];
anchors.forEach(a=>jump.add(new Option(a.textContent,a.hash)));
panel.after(jump);
jump.onchange=()=>{location.hash=jump.value;document.querySelector(jump.value).scrollIntoView();jump.blur()};
const stop=document.createElement('button');
stop.className='spinPause';panel.append(stop);
let paused=motion.matches;
function pauseLabel(){
 stop.textContent=paused?'▷':'Ⅱ';
 stop.setAttribute('aria-label',paused?'Resume rotation':'Pause rotation');
 stop.title=stop.getAttribute('aria-label');
}
pauseLabel();
let spin=0,prevTime=0;
stop.onclick=()=>{paused=!paused;pauseLabel();wake()};
motion.addEventListener('change',()=>{paused=motion.matches;pauseLabel();wake()});
function highlight(){
 let index=-1;anchors.forEach((a,i)=>{if(document.querySelector(a.hash).getBoundingClientRect().top<=innerHeight*.49)index=i});
 index=Math.max(0,index);
 if(document.activeElement!==jump)jump.selectedIndex=index;
 anchors.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
jump.onblur=highlight;
let active=true,raf=0,pointer=0,drag=0,target=0,value=0,last=-1;
function update(){
 highlight();const mid=innerHeight*.49;
 let p=0;
 steps.slice(1).forEach((el,i)=>{const top=el.getBoundingClientRect().top;if(top<mid+160)p=i+Math.min(1,(mid+160-top)/270)});
 target=p;
 const n=Math.round(p);
 if(last!==n){last=n;document.getElementById('caption').textContent='0'+(n+1)+' / '+steps[n].querySelector('h2').textContent;document.querySelectorAll('aside a').forEach((el,i)=>el.classList.toggle('here',i===n))}
 wake()
}
function wake(){if(active&&!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
function draw(ms){
 raf=0;if(!active)return;
 if(!paused)spin+=Math.min(40,ms-prevTime)*.00022;prevTime=ms;const t=spin;
 value+=(target-value)*(motion.matches?1:.105);pointer+=(drag-pointer)*.06;
 const n=Math.min(3,Math.floor(value)),q=value-n,h=q*q*(3-2*q),wave=sin(h*PI);
 const rot=.3+.37*sin(t)+pointer+value*.36,tilt=(kind===0?.29+.43*h*(n===3):.18)+.09*cos(t);
 const c=cos(rot),d=sin(rot),e=cos(tilt),l=sin(tilt);
 ctx.clearRect(0,0,720,600);const buckets=Array.from({length:9},()=>[]);
 for(let i=0;i<points.length;i++){
   const from=frames[n][i],to=frames[n+1][i],drift=wave*.28;
   const x=from[0]*(1-h)+to[0]*h+drift*(points[i][0]-.5),y=from[1]*(1-h)+to[1]*h+drift*(points[i][1]-.5),z=from[2]*(1-h)+to[2]*h+drift*(points[i][2]-.5);
   const depth=z*c-x*d,front=depth*e+y*l,scale=224/(1-front*.17);
   buckets[Math.max(0,Math.min(8,Math.floor(3+front*4)+from[3]))].push(360+(x*c+z*d)*scale,300+(y*e-depth*l)*scale)
 }
 buckets.forEach((arr,i)=>{ctx.fillStyle='rgba(255,'+(154+11*i)+','+(69+15*i)+','+(.15+i*.094)+')';const s=1.3+i*.23;for(let j=0;j<arr.length;j+=2)ctx.fillRect(arr[j],arr[j+1],s,s)});
 if(!paused||Math.abs(target-value)>.002||Math.abs(drag-pointer)>.005)wake()
}
canvas.onpointermove=e=>{const r=canvas.getBoundingClientRect();drag=((e.clientX-r.left)/r.width-.5)*2.6;wake()};
canvas.onpointerleave=()=>{drag=0;wake()};
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)update()}).observe(panel);
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);document.addEventListener('visibilitychange',wake);motion.addEventListener('change',update);update();
})();