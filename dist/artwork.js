// Original, code-drawn artwork. No audio, external assets, or animation libraries.
const canvas = document.querySelector('.artwork canvas');
const ctx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const W = 1000, H = 380;
canvas.width = W; canvas.height = H;
let seed = 7823;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const p = {sky:['#e2e8ed','#d4dfe7','#e8ecee','#d2dfe3'], far:['#a3b7c6','#afc0cc','#91aabd'], mid:['#637f9a','#6f8ba1','#8199a8'], front:['#334f6b','#3c5c73','#4b6c83'], water:['#91acbe','#a9bec9','#c0cfd3'], sun:'#e1b787'};
const choose = arr => arr[Math.floor(rand()*arr.length)];
function region(x,y) {
 if(y>H*.76+Math.sin(x*.008)*9) return 'water';
 if(y>H*.65-Math.sin(x*.006+1)*37-Math.cos(x*.013)*13) return 'front';
 if(y>H*.49-Math.sin(x*.005-1)*45-Math.cos(x*.012)*14) return 'mid';
 if(y>H*.37-Math.sin(x*.007+2)*33-Math.cos(x*.021)*11) return 'far';
 return 'sky';
}
const strokes = [];
for(let i=0;i<10200;i++) {
 const x=rand()*W, y=rand()*H, area=region(x,y);
 const angle=area==='water' ? -.05+(rand()-.5)*.12 : area==='sky' ? -.2+(rand()-.5)*.5 : -.5+Math.sin(x*.009)*.45+(rand()-.5)*.8;
 strokes.push({x,y,ox:x,oy:y,vx:0,vy:0,angle,length:7+rand()*(area==='water'?32:17),width:1.5+rand()*4,color:choose(p[area]),alpha:.35+rand()*.6});
}
// Cache static strokes below a smaller set of movable paint flecks.
const base = document.createElement('canvas'); base.width=W; base.height=H;
const bctx=base.getContext('2d');
bctx.fillStyle=p.sky[0]; bctx.fillRect(0,0,W,H);
for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){bctx.fillStyle=p[region(x,y)][0];bctx.fillRect(x,y,3,3);}
bctx.fillStyle=p.sun;bctx.beginPath();bctx.arc(W*.73,H*.23,29,0,Math.PI*2);bctx.fill();
function stroke(context,s) {context.globalAlpha=s.alpha;context.strokeStyle=s.color;context.lineWidth=s.width;context.lineCap='round';context.beginPath();context.moveTo(s.x,s.y);context.lineTo(s.x+Math.cos(s.angle)*s.length,s.y+Math.sin(s.angle)*s.length);context.stroke();}
for(const s of strokes) stroke(bctx,s);
bctx.save();
bctx.globalAlpha=.76;
bctx.fillStyle=p.sun;
bctx.beginPath();bctx.arc(W*.73,H*.23,26,0,Math.PI*2);bctx.fill();bctx.clip();
for(let i=0;i<80;i++){
 bctx.globalAlpha=.12+rand()*.15;bctx.strokeStyle=i%2?p.sky[0]:p.sun;
 bctx.lineWidth=1+rand()*3;bctx.beginPath();
 const x=W*.73-30+rand()*60,y=H*.23-27+rand()*54;
 bctx.moveTo(x,y);bctx.lineTo(x+8+rand()*15,y-2-rand()*3);bctx.stroke();
}
bctx.restore();
bctx.globalAlpha=1;
const movable=strokes.filter((_,i)=>i%3===0);
let pointer=null, previous=null, frame=0, ticks=0, visible=true;
function draw() {ctx.globalAlpha=1;ctx.drawImage(base,0,0);for(const s of movable)stroke(ctx,s);ctx.globalAlpha=1;}
function animate() {
 frame=0; if(!visible||document.hidden) return;
 let moving=false;
 for(const s of movable) {
  if(pointer){const dx=s.x-pointer.x,dy=s.y-pointer.y,d=Math.hypot(dx,dy);if(d<80){const force=(1-d/80)*2.9;s.vx+=(dx/(d||1))*force+pointer.vx*.055;s.vy+=(dy/(d||1))*force+pointer.vy*.055;}}
  s.vx=(s.vx+(s.ox-s.x)*.045)*.79;s.vy=(s.vy+(s.oy-s.y)*.045)*.79;s.x+=s.vx;s.y+=s.vy;
  if(Math.abs(s.x-s.ox)+Math.abs(s.y-s.oy)>.1)moving=true;
 }
 draw();ticks++;
 if((pointer||moving)&&ticks<220) frame=requestAnimationFrame(animate);
}
function start(){ticks=0;if(!frame&&visible&&!document.hidden&&!reducedMotion.matches) frame=requestAnimationFrame(animate);}
canvas.addEventListener('pointermove',e=>{if(reducedMotion.matches)return;const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;pointer={x,y,vx:previous?x-previous.x:0,vy:previous?y-previous.y:0};previous={x,y};start();},{passive:true});
for(const event of ['pointerleave','pointercancel','pointerup']) canvas.addEventListener(event,()=>{pointer=null;previous=null;start();});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){pointer=null;previous=null;if(frame)cancelAnimationFrame(frame);frame=0;}else start();}).observe(canvas);
document.addEventListener('visibilitychange',()=>{pointer=null;previous=null;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}else start();});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){if(frame)cancelAnimationFrame(frame);frame=0;pointer=null;for(const s of movable){s.x=s.ox;s.y=s.oy;s.vx=s.vy=0;}draw();}});
draw();
