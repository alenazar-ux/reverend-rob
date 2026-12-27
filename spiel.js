'use strict';
{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),VH=720,GY=585,U=150,K=U/240;
let camKick=0,VW=1280,scale=1,A={},IM={},state='title',T=0,last=0,slow=1,hit=0,shake=0,flash=0;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.random()*a.length|0],lerp=(a,b,t)=>a+(b-a)*t;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Level 1: x in Metern ----------
const LEN=172;
const LEVEL={
 // Hindernisse: Art, x
 dinge:[['crate',12],['barrel',17],['car',24],['barrel2',29.5],['crate',33],['crate',34.02],['barrier',41],['barrel',47],['car',55],['crate',59.6],['barrier',68],['barrel',73],['barrel',74],['car',82],['crate',90],['crate',91.02],['crate',90.5,1],['barrel',98],['barrier',104],['car',115],['barrel',121],['crate',126],['barrel2',131],['barrel',137],['barrier',143],['barrel',156],['barrel',166]],
 loecher:[[37.2,38.6],[63.4,65.1],[95.2,96.9],[109.5,111.1],[112,113.2],[133.6,135.5]],
 feuer:[52,101,146],
 // Zombies: Auslöser x, [Typ, Abstand m, Art]; Art: r=rechts, l=von hinten, g=aus dem Boden
 wellen:[[5,['a',9,'r']],[11,['a',8,'r'],['a',11,'r']],[18,['b',9,'r']],[22,['a',8,'r'],['a',-6,'l']],[30,['g',5],['b',10,'r']],[36,['a',7,'r'],['a',9,'r'],['b',12,'r']],[43,['g',4],['g',-3],['a',9,'r']],[50,['c',10,'r']],[57,['b',9,'r'],['b',11,'r'],['a',-7,'l']],[66,['a',7,'r'],['a',8,'r'],['a',9.5,'r']],[71,['a',4.5,'r'],['a',6,'r'],['g',3]],[79,['b',9,'r'],['b',-7,'l'],['g',5]],[88,['c',8,'r'],['a',10,'r']],[99,['g',4],['g',6],['b',9,'r'],['a',-7,'l']],[106,['a',8,'r'],['b',10,'r']],[116,['a',7,'r'],['a',8,'r'],['c',11,'r']],[123,['g',3.5],['g',-3],['b',9,'r'],['b',11,'r']],[130,['a',9,'r'],['a',10,'r'],['a',11,'r'],['b',-7,'l']],[139,['c',8,'r'],['b',10,'r'],['g',-3]]],
 beute:[['ammo',34.5,1.1],['med',60.6,0],['ammo',92.2,0],['med',117,0],['ammo',144.5,0],['med',148,0]]
};
const DING={car:{b:[[-2.55,2.6,.97]],im:'p_car',w:5.8,zc:.72},crate:{b:[[-.5,.5,.96]],im:'p_crate',w:1.25,zc:.49,hp:2},barrel:{b:[[-.3,.3,.88]],im:'p_barrel',w:1.1,zc:.45,hp:1},barrel2:{b:[[-.3,.3,.88]],im:'p_barrel2',w:1.1,zc:.45},barrier:{b:[[-1,1,.82]],im:'p_barrier',w:2.2,zc:.42},feuer:{b:[],im:'p_barrel2',w:1.1,zc:.45}};
const ZT={a:{hp:4,v:78,r:.50,h:1.7,dmg:14,pts:50,rad:200},b:{hp:3,v:150,r:.5,h:1.75,dmg:10,pts:70,rad:215},c:{hp:17,v:52,r:.66,h:2.2,dmg:22,pts:250,rad:215}};

let p,Z,D,P,items,dec,shells,wave,cam,score,lives,cp,kills,shots,hits,t0,boss,arena,msgQ,combo,comboT;
const keys={l:0,r:0,j:0,f:0};

// ---------- Physik für Hülsen, Brocken und Splitter (Matter.js) ----------
const M=window.Matter;let eng,bod=[];
function phys(){if(!M)return;eng=M.Engine.create();eng.gravity.y=1.25;bod=[];M.Composite.add(eng.world,M.Bodies.rectangle(LEN*U/2,GY+66,LEN*U+4000,120,{isStatic:true,friction:.9}))}
function wurf(x,y,w,h,vx,vy,art,life=5){if(!eng)return;if(bod.length>70){M.Composite.remove(eng.world,bod.shift())}
 const b=M.Bodies.rectangle(x,y,w,h,{restitution:art=='huelse'?.45:.22,friction:.6,frictionAir:.012,angle:rnd(0,6),collisionFilter:{group:-1}});M.Body.setVelocity(b,{x:vx,y:vy});M.Body.setAngularVelocity(b,rnd(-.4,.4));b.art=art;b.t=life;b.w=w;b.h=h;b.s=Math.random();M.Composite.add(eng.world,b);bod.push(b)}

// ---------- Start ----------
function neu(){
 p={x:2.5*U,y:GY,vx:0,vy:0,d:1,on:true,ph:0,fire:9,cool:0,mag:6,rel:0,hp:100,inv:0,land:0,power:0,dead:0,coy:0,buf:0,ziel:0,hurt:0,hocke:0,flug:9,hart:0,kick:0,dreh:0,neig:0};
 Z=[];P=[];dec=[];wave=0;cam=0;boss=null;arena=0;combo=0;comboT=0;bod=[];phys();
 D=LEVEL.dinge.map(([k,x,lv])=>({k,x:x*U,y:GY-(lv||0)*.96*U,hp:DING[k].hp||0,s:Math.random()}));LEVEL.feuer.forEach(x=>D.push({k:'feuer',x:x*U,y:GY,an:0,s:Math.random()}));
 items=LEVEL.beute.map(([k,x,z])=>({k,x:x*U,y:GY-z*U,t:Math.random()*6}));
}
let level='stadt';
function spiel(plus){level='stadt';Ton.regen(0);if(window.Nacht)Nacht.stop();cv.classList.remove('hide');neu();score=plus>0?plus:0;lives=3;cp=0;kills=0;shots=0;hits=0;t0=T;state='play';$('title').classList.add('hide');$('end').classList.add('hide');$('hud').classList.remove('hide');$('pad').classList.remove('hide');$('boss').classList.add('hide');$('boss').firstChild.nodeValue='Der Brocken';hudOld='';hud();Ton.music(true);sag('Kämpf dich durch')}
function nacht(ab,plus){level='nacht';state='nacht';$('title').classList.add('hide');$('end').classList.add('hide');if(ab){$('hud').classList.remove('hide');$('pad').classList.remove('hide')}cv.classList.add('hide');hudOld='';Nacht.start(keys,plus||0,ab)}
function weiter(){const s=score,l=lives,c=cp,k=kills;neu();score=s;lives=l;cp=c;kills=k;if(c){p.x=c+60;wave=LEVEL.wellen.findIndex(w=>w[0]*U>c);if(wave<0)wave=LEVEL.wellen.length;D.forEach(d=>{if(d.k=='feuer'&&d.x<=c)d.an=1});items=items.filter(i=>i.x>c)}p.inv=2;cam=p.x-VW*.35;$('boss').classList.add('hide');hud()}
function sag(t){const m=$('msg');m.textContent=t;if(window.gsap){gsap.killTweensOf(m);gsap.fromTo(m,{opacity:0,y:14,scale:1},{opacity:1,y:0,scale:1,duration:.26,ease:'power2.out'});gsap.to(m,{opacity:0,duration:.5,delay:1.5})}else{m.style.opacity=1;setTimeout(()=>m.style.opacity=0,1500)}}
let hudOld='';
function hud(){const s=[p.hp|0,p.mag,p.power,score,lives].join();if(s===hudOld)return;hudOld=s;
 $('life').firstChild.style.transform=`scaleX(${clamp(p.hp/100,0,1)})`;const am=$('ammo');if(am.children.length!=6)am.innerHTML='<b></b>'.repeat(6);[...am.children].forEach((b,i)=>b.className=i<p.mag?'':'x');am.className=p.power>0?'p':'';
 $('score').textContent=score.toLocaleString('de-DE');$('lives').textContent=lives==1?'letztes Leben':`${lives} Leben`}

// ---------- Teilchen ----------
function blut(x,y,d,n,k=1){for(let i=0;i<n;i++)P.push({k:'b',x,y:y+rnd(-20,20),vx:d*rnd(40,520)*k+rnd(-70,70),vy:rnd(-420,120)*k,r:rnd(1.5,6.5),t:rnd(.5,1.2)});for(let i=0;i<n/5;i++)P.push({k:'n',x:x+rnd(-8,8),y:y+rnd(-20,20),vx:d*rnd(40,200),vy:rnd(-60,20),r:rnd(14,34),t:.38,l:.38})}
function rauch(x,y,n,c,vx=0,s=1){for(let i=0;i<n;i++){const l=rnd(.5,1.2);P.push({k:'s',x,y,vx:vx*rnd(.2,1)+rnd(-40,40)*s,vy:rnd(-90,-10)*s,r:rnd(10,26)*s,t:l,l,c})}}
function funken(x,y,n,d,s=1){for(let i=0;i<n;i++)P.push({k:'f',x,y,vx:d*rnd(60,900)*s+rnd(-140,140),vy:rnd(-330,220)*s,r:rnd(1,3),t:rnd(.12,.5)})}
function fleck(x,r){if(dec.length>90)dec.shift();dec.push({x,y:GY+rnd(-14,34),r,s:rnd(.28,.42),a:rnd(.5,.85),n:Math.random()*6|0})}

// ---------- Boden und Hindernisse ----------
const imLoch=x=>LEVEL.loecher.some(([a,b])=>x>a*U&&x<b*U);
function kisten(){const o=[];for(const d of D)for(const [a,b,h] of DING[d.k].b)o.push({x0:d.x+a*U,x1:d.x+b*U,top:d.y-h*U,bot:d.y,d});return o}

// ---------- Schießen ----------
function schuss(){
 if(p.cool>0||p.dead)return;if(p.mag<=0){p.voll=0;if(p.rel>.3)p.rel=.3;const tn=performance.now()/1000;if(!p.leerT||tn-p.leerT>.6){p.leerT=tn;Ton.play('leer')}return}
 p.mag--;p.fire=0;p.cool=.42;p.rel=.5;shots++;const pw=p.power>0;if(pw)p.power--;
 const mx=p.x+p.d*122,my=p.y-(p.on?184:190);flash=1.35;shake=Math.max(shake,pw?15:11);Ton.play('schuss',pw);Ton.play('wumms',pw?1.3:1);setTimeout(()=>Ton.play('pump'),150);
 P.push({k:'m',x:mx,y:my,d:p.d,t:.075,r:pw?1.45:1,a:rnd(-.2,.2)});rauch(mx+p.d*20,my,5,'#cbb9a2',p.d*190,.9);funken(mx,my,pw?22:13,p.d);
 for(let i=0;i<9;i++)P.push({k:'t',x:mx,y:my,vx:p.d*2900,vy:rnd(-190,190),t:rnd(.10,.18)});
 setTimeout(()=>{if(state=='play'){wurf(p.x+p.d*14,p.y-190,13,7,-p.d*rnd(2,4),-rnd(6,9),'huelse');setTimeout(()=>Ton.play('huelse'),420)}},230);
 p.vx-=p.d*(p.on?(Math.abs(p.vx)>150?150:260):p.ziel?0:120)*(pw?1.3:1);p.kick=pw?1.35:1;if(!p.on&&!p.ziel)p.vy-=70;camKick=-p.d*(pw?15:10);
 const reach=pw?900:680,ziel=[];
 for(const z of Z)if(!z.tot&&z.rise<=0){const dx=(z.x-p.x)*p.d;if(dx>-10&&dx<reach&&z.y-hoch(z)<my+14&&z.y>my-26)ziel.push({e:z,dx})}
 for(const d of D)if(d.hp>0){const dx=(d.x-p.x)*p.d,h=DING[d.k].b[0][2]*U;if(dx>0&&dx<reach&&d.y-h<my+62&&d.y>my)ziel.push({e:d,dx,o:1})}
 if(AZ&&!AZ.tot&&!AUTO.an&&!ziel.some(q=>q.e===AZ)){const dx=(AZ.x-p.x)*p.d;if(dx>-10&&dx<reach+60)ziel.push({e:AZ,dx})}ziel.sort((a,b)=>a.dx-b.dx);let pierce=pw?5:2,any=false;
 for(const q of ziel){if(pierce<=0)break;pierce--;any=true;if(q.o){dingTreffer(q.e,2);continue}treffer(q.e,(q.e==boss?(q.dx<175?5:q.dx<340?3:2):(q.dx<200?7:q.dx<420?5:3))*(pw?2:1),p.d,q.dx<200)}
 if(any)hits++;
}
function dingTreffer(d,n){d.hp-=n;if(d.hp>0)return;const i=D.indexOf(d);if(i<0)return;D.splice(i,1);
 if(d.k=='barrel')knall(d.x,d.y-60);else{Ton.play('treffer');for(let k=0;k<9;k++)wurf(d.x+rnd(-60,60),d.y-rnd(20,130),rnd(40,95),rnd(9,17),rnd(-7,7),rnd(-11,-3),'holz',4);rauch(d.x,d.y-60,6,'#8a7458',0,1.3);if(d.s<.55)items.push({k:d.s<.25?'med':'ammo',x:d.x,y:GY,t:0});for(const e of D)if(e.k=='crate'&&Math.abs(e.x-d.x)<90&&e.y<d.y-20)e.fall=1}}
function knall(x,y){Ton.play('bumm');shake=26;flash=1.6;hit=.07;P.push({k:'e',x,y,t:.42,l:.42,r:270});for(let i=0;i<26;i++){const a=rnd(0,6.28),v=rnd(80,620);P.push({k:'g',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,r:rnd(18,58),t:rnd(.3,.75),l:.75})}rauch(x,y,18,'#2a2320',0,2.6);funken(x,y,44,0,1.8);funken(x,y,20,1);funken(x,y,20,-1);for(let k=0;k<7;k++)wurf(x+rnd(-20,20),y,rnd(14,34),rnd(8,20),rnd(-14,14),rnd(-17,-6),'blech',4);
 for(const z of [...Z])if(!z.tot&&Math.abs(z.x-x)<285)treffer(z,9,Math.sign(z.x-x)||1,true);
 if(Math.abs(p.x-x)<150&&Math.abs(p.y-60-y)<170)aua(22,Math.sign(p.x-x)||1);
 for(const d of [...D])if(d.hp>0&&Math.abs(d.x-x)<235)setTimeout(()=>{if(D.includes(d))dingTreffer(d,9)},120+Math.abs(d.x-x))}
function treffer(z,n,d,nah){if(z!=boss&&n<90){z.tr_=(z.tr_||0)+1;n=(z.k=='c'&&z.tr_<2)?Math.max(.01,z.hp-.6):Math.max(n,z.hp+1)}z.hp-=n;z.hurt=.16;z.kx=d*(nah?330:180)/(z.k=='c'?3.2:1);const y=z.y-hoch(z)*.66;const dunst=z.m=='sumpf';if(dunst)rauch(z.x,y,5,'#33464a',d,1);else blut(z.x,y,d,nah?26:14,nah?1.2:.9);Ton.play(dunst?'zisch':'treffer');hit=Math.max(hit,nah?.055:.03);
 if(z.k!='c'&&z.st=='att')z.st='walk';if(z==boss)$('boss').querySelector('i').style.transform=`scaleX(${clamp(z.hp/z.max,0,1)})`;
 if(z.hp<=0){z.tot=1;z.t=0;z.kx=d*(nah?860:620)/(z.k=='c'?2.4:1);z.dd=d;if(z!=boss){z.lft=.55;z.vy=-(nah?760:620);z.y-=3}kills++;combo++;comboT=2.4;const pts=ZT[z.k].pts*Math.min(combo,5);score+=pts;P.push({k:'p',x:z.x,y:y-70,vx:0,vy:-70,t:.9,l:.9,s:'+'+pts});Ton.play(dunst?'zisch':'platsch');Ton.play('stoehn',z.k=='c'?.6:dunst?2:1.1,.5);if(!dunst)fleck(z.x+d*40,rnd(50,100));
  platzen(z,y,d,nah)
  if(z==boss)sieg();else if(Math.random()<.09)items.push({k:Math.random()<.45?'med':'ammo',x:z.x+d*50,y:GY,t:0})}}
// Zombie platzt: roter Schwall, Brocken und Knochen fliegen, bei Nahschüssen bleibt nur der Rest liegen
function platzen(z,y,d,nah){if(z.m=='sumpf'){rauch(z.x,y,22,'#2c3d42',0,1.7);z.matsch=1;return}const k=z.k=='c'?1.5:1,n=nah?62:30;blut(z.x,y,d,n*k,nah?1.7:1.2);blut(z.x,y,-d,n*.35,.8);for(let i=0;i<(nah?15:7)*k;i++)wurf(z.x+rnd(-14,14),y+rnd(-50,40),rnd(8,28),rnd(7,19),d*rnd(-1,11)+rnd(-5,5),rnd(-15,-3),i%4?'fleisch':'knochen',5);for(let i=0;i<9;i++)P.push({k:'n',x:z.x+rnd(-26,26),y:y+rnd(-50,40),vx:d*rnd(0,190)+rnd(-60,60),vy:rnd(-150,30),r:rnd(26,58),t:.5,l:.5});for(let i=0;i<3;i++)fleck(z.x+d*rnd(-20,150),rnd(34,96));shake=Math.max(shake,nah?15:9);if(nah&&z!=boss&&Math.abs(z.x-p.x)<140)z.matsch=1}
function aua(n,d){if(p.inv>0||p.dead||state!='play')return;if(AUTO.an)n=Math.min(n,Math.max(0,p.hp-22));p.hp-=n;p.inv=.95;p.hurt=.25;p.ziel=0;p.vx=d*300;if(p.on)p.vy=-230,p.on=false;shake=Math.max(shake,12);Ton.play('aua');blut(p.x,p.y-190,d,8,.6);combo=0;if(p.hp<=0)stirb()}
function stirb(loch){if(p.dead)return;p.dead=.001;p.loch=loch;p.hp=0;if(!AUTO.an)lives--;Ton.play('tot');slow=.45;if(p.on||!loch)p.vx*=.4;p.raus=setTimeout(nachTod,loch?1100:2100)}
function nachTod(){clearTimeout(p.raus);slow=1;if(lives>0)weiter();else ende(false)}
function sieg(){slow=.25;hit=.12;shake=26;Ton.heat(0);for(const z of Z)if(!z.tot){z.hp=0;treffer(z,1,1,false)}setTimeout(()=>slow=1,1300);setTimeout(()=>{Ton.music(false);Ton.play('sieg');ende(true)},2700)}
function ende(ok){state='end';Ton.music(false);const s=(T-t0)|0,q=shots?Math.round(hits/shots*100):0;let best=0;try{best=+localStorage.getItem('robbie-best')||0;if(score>best)localStorage.setItem('robbie-best',score)}catch(e){}
 $('endH').textContent=ok?'Straße frei':'Gefressen';$('endP').textContent=`${kills} Zombies erledigt, ${q} % Treffer, ${s/60|0}:${String(s%60).padStart(2,'0')} Minuten. ${score.toLocaleString('de-DE')} Punkte${score>best?', neuer Rekord!':`, Rekord ${best.toLocaleString('de-DE')}.`}`;$('weiter').textContent='Weiter zum Lindenweg 9';$('weiter').classList.toggle('hide',!ok||!nachtDa);$('end').classList.remove('hide');$('pad').classList.add('hide');if(window.gsap)gsap.from('#end>div',{scale:.8,opacity:0,duration:.35,ease:'back.out(1.6)'})}

// Dieselbe Truppe wie in Level 1; Doppelte stehen nicht nebeneinander und sehen etwas anders aus
const TRUPPE={a:['ruine','wander','gift','puppe','orakel'],b:['grab','sumpf','wald'],c:['flur','hexe']},GROSS={ruine:1.74,wander:1.82,gift:1.76,puppe:1.68,orakel:1.92,grab:1.70,sumpf:1.22,wald:1.72,flur:1.95,hexe:2.05};let zuletzt=[];
function modell(k,x){let b=null,bw=1e9;for(const m of TRUPPE[k]){let w=Math.random()*.9+(m=='sumpf'?.8:0);for(const z of Z)if(z.m==m&&!z.tot&&Math.abs(z.x-x)<1600)w+=1.6;const i=zuletzt.lastIndexOf(m);if(i>=0)w+=.5+i*.35;if(w<bw){bw=w;b=m}}zuletzt.push(b);if(zuletzt.length>4)zuletzt.shift();return b}
const hoch=z=>(GROSS[z.m]||1.75)*U*z.gr;
function zombie(k,x,art){const g_=k=='c'?1:rnd(.93,1.07);const z={k,m:modell(k,x),x,y:GY,vy:0,d:x<p.x?1:-1,hp:ZT[k].hp,ph:Math.random(),v:ZT[k].v*rnd(.85,1.25),st:'walk',t:0,kx:0,hurt:0,rise:art=='g'?1:0,gr:g_,snd:rnd(.5,4)};Z.push(z);if(art=='g'){rauch(x,GY,9,'#7d684f',0,1.1);Ton.play('stoehn',1,.4)}return z}

// ---------- Level 2: links oder rechts neben Rob tippen, dann dreht er sich dorthin und schießt einmal ----------
const TIP2={an:0,id:null,d:1,w:0,x:0,y:0,mt:0,fv:0};
let AZ=null;function naechster(){let b=null,bd=1e9;for(const z of Z){if(z.tot||z.rise>0)continue;const d=Math.abs(z.x-p.x);if(d<720&&d<bd){bd=d;b=z}}return b}
function tip2(art,cx,cy,id){if(state!='play'||!p||p.dead)return;if(art=='ab'){TIP2.w=.6;if(p.mag>0)p.voll=0}}
function tip2Malen(){if(state!='play'||!AZ||AZ.tot||window.AUTO&&AUTO.an)return;g.save();g.setTransform(scale,0,0,scale,0,0);VISIER(g,AZ.x-cam,AZ.y-hoch(AZ)*.62,18,1,1.3,.9);g.restore()}
function VISIER(g,X,Y,r,lock,c,a){g.save();g.globalAlpha=a;g.strokeStyle=lock?'#ff3a1e':'#fff1d6';g.lineWidth=Math.max(1.6,(lock?2.6:1.8)*c);g.shadowColor='#000';g.shadowBlur=4*c;g.beginPath();g.arc(X,Y,r,0,7);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(X+u*r*.45,Y+v*r*.45);g.lineTo(X+u*r*1.6,Y+v*r*1.6)}g.stroke();if(lock){g.shadowBlur=0;g.fillStyle='#ff3a1e';g.beginPath();g.arc(X,Y,2.6*c,0,7);g.fill()}g.restore()}

// ---------- Ablauf ----------
// Absprung im Lauf: Tempo in der Luft so wählen, dass Rob nicht in einem Loch landet. 0 = kein Loch im Weg, normaler Sprung
function sprungZiel(d){const t=(1075+Math.sqrt(1075*1075+4900*Math.max(0,GY-p.y)))/2450,frei=x=>!imLoch(x-24)&&!imLoch(x+24);
 if(!LEVEL.loecher.some(([a,b])=>d>0?p.x<b*U&&p.x+490*t>a*U:p.x>a*U&&p.x-490*t<b*U))return 0;
 for(let k=0;k<=230;k+=5)for(const v of[470+k,470-k])if(v<=650&&v>=240&&frei(p.x+d*v*t))return d*v;return d*470}
function schritt(dt){
 T+=dt;const inp=state=='play'&&!p.dead;
 // Robbie
 let mv=inp?(keys.r?1:0)-(keys.l?1:0):0;TIP2.w=Math.max(0,TIP2.w-dt);TIP2.mt=Math.max(0,TIP2.mt-dt);if(keys.f&&!TIP2.fv&&!AUTO.an)TIP2.w=.6;TIP2.fv=keys.f;AZ=p?naechster():null;if(inp&&TIP2.w>0&&AZ&&!AUTO.an)p.d=Math.sign(AZ.x-p.x)||p.d;else if(mv)p.d=mv;
 if(p.on&&!p.hocke||p.ziel*mv<0)p.ziel=0;if(p.ziel)p.vx=lerp(p.vx,p.ziel,1-Math.exp(-dt*18));else p.vx=lerp(p.vx,mv*470,1-Math.exp(-dt*(p.on?(mv?14:16):mv?7:2.2)));if(Math.abs(p.vx)<4)p.vx=0;
 p.buf-=dt;p.coy-=dt;if(p.buf>0&&p.coy>0&&inp&&!p.hocke){p.hocke=.001;p.buf=0}
 if(p.hocke){const lf=mv||(Math.abs(p.vx)>150?Math.sign(p.vx):0);p.hocke+=dt;if(!inp)p.hocke=0;else if(lf||p.hocke>.06){p.vy=-1075;p.on=false;p.imLauf=lf;p.ziel=lf?sprungZiel(lf):0;if(lf)p.vx=p.ziel||lf*Math.max(470,Math.abs(p.vx));p.coy=0;p.hocke=0;p.flug=0;Ton.play('sprung');rauch(p.x,p.y,6,'#8d7a62',0,.8)}else if(p.vy>0)p.vy=0}
 p.flug+=dt;
 if(!keys.j&&!keys.u&&!p.ziel&&p.flug>.10&&p.vy<-380&&!p.dead)p.vy=lerp(p.vy,-380,1-Math.exp(-dt*16));
 if(!p.hocke||p.on)p.vy=Math.min(p.vy+2450*dt,1300);let nx=clamp(p.x+p.vx*dt,arena?arena-VW*.5:40,arena?arena+VW*.46:LEN*U),ny=p.y+p.vy*dt;const was=p.on;p.on=false;
 for(const b of kisten()){if(ny>b.top+8&&ny-150<b.bot&&p.y>b.top+8){if(nx+26>b.x0&&p.x+26<=b.x0+2){nx=b.x0-26;p.vx=Math.min(0,p.vx)}else if(nx-26<b.x1&&p.x-26>=b.x1-2){nx=b.x1+26;p.vx=Math.max(0,p.vx)}}
  if(nx+20>b.x0&&nx-20<b.x1&&p.vy>=0&&p.y<=b.top+10&&ny>=b.top){ny=b.top;p.on=true}}
 if(p.vy>=0&&ny>GY&&ny<GY+58&&!p.dead&&imLoch(nx))for(const[a,b]of LEVEL.loecher){if(p.vx>60&&nx>b*U-34&&nx<b*U){nx=b*U+4;ny=GY;p.y=GY}else if(p.vx<-60&&nx<a*U+34&&nx>a*U){nx=a*U-4;ny=GY;p.y=GY}}
 if(!imLoch(nx)&&p.y<=GY+2&&ny>=GY){ny=GY;p.on=true}else if(ny>GY+4&&imLoch(p.x)){for(const [a,b] of LEVEL.loecher)if(nx>a*U-60&&nx<b*U+60)nx=clamp(nx,a*U+16,b*U-16)}
 if(p.on){if(!was&&p.vy>420){p.land=.24;p.hart=clamp(p.vy/1100,.4,1);Ton.play('land');rauch(nx,ny,5,'#8d7a62',0,.8)}p.vy=0;p.coy=.15}
 p.x=nx;p.y=ny;if(p.y>GY+430&&!p.dead)stirb(true);
 if(p.on){const o=p.ph;p.ph+=Math.abs(p.vx)*dt/340;if(Math.floor(o*2)!=Math.floor(p.ph*2)&&Math.abs(p.vx)>120)Ton.play('schritt')}
 for(const k of['cool','inv','land','hurt'])p[k]=Math.max(0,p[k]-dt);p.fire+=dt;if(p.dead)p.dead+=dt;
 if(inp){if(TIP2.w>0||(AUTO.an&&keys.f)){const s0=shots;schuss();if(shots>s0||p.voll)TIP2.w=0}if(p.mag<6){p.rel-=dt;if(p.rel<=0){p.mag++;p.rel=p.voll?.13:.20;Ton.play('laden');if(p.mag>=6){p.voll=0;Ton.play('pump')}}}}
 comboT-=dt;if(comboT<=0)combo=0;
 // Wellen
 while(wave<LEVEL.wellen.length&&p.x>LEVEL.wellen[wave][0]*U&&state=='play'){for(const w of LEVEL.wellen[wave].slice(1)){if(w[0]=='g')zombie(Math.random()<.7?'a':'b',p.x+w[1]*U,'g');else{const l=w[2]=='l',e=l?cam-90+rnd(-60,0):Math.max(cam+VW+90,p.x+w[1]*U);zombie(w[0],e+(l?0:rnd(0,80)))}}if(wave>5)zombie('a',cam+VW+rnd(180,420));wave++}
 if(!boss&&p.x>158*U&&state=='play'){arena=161*U;boss=zombie('c',cam+VW+160);boss.m='flur';boss.gr=1.28;boss.max=boss.hp=56;boss.v=70;boss.b=1;boss.next=3;boss.ruf=2;$('boss').classList.remove('hide');$('boss').querySelector('i').style.transform='';sag('Der Brocken');Ton.play('stoehn',.45,1);shake=14}
 Ton.heat(boss&&!boss.tot?1:clamp(Z.filter(z=>!z.tot).length/5,0,.8));
 // Zombies
 for(const z of Z){const t=ZT[z.k];z.t+=dt;z.hurt=Math.max(0,z.hurt-dt);z.x+=z.kx*dt;z.lft=(z.lft||0)-dt;z.kx*=Math.exp(-dt*(z.lft>0?1.5:6));
  let boden=imLoch(z.x)?1e4:GY;if(!z.tot||z.t<.3)for(const b of kisten())if(z.x>b.x0-10&&z.x<b.x1+10&&b.top<boden)boden=Math.min(boden,b.top);
  if(z.y>boden+2){z.y=Math.max(boden,z.y-190*dt);z.kl=1}else{z.kl=0;if(z.y<boden){z.vy+=2400*dt;z.y=Math.min(boden,z.y+z.vy*dt)}else z.vy=0}
  if(z.y>GY+420&&!z.tot){z.tot=1;z.t=9;score+=30;kills++;if(z==boss)sieg()}
  if(z.tot)continue;if(z.rise>0){z.rise-=dt*.95;if(Math.random()<.3)rauch(z.x+rnd(-30,30),GY,1,'#7d684f',0,.7);continue}
  const dx=p.x-z.x,ad=Math.abs(dx);z.snd-=dt;if(z.snd<0&&ad<VW*.7){z.snd=rnd(2.5,7);Ton.play('stoehn',z.k=='c'?.6:z.k=='b'?1.5:1,clamp(.55-ad/2600,.08,.5))}
  if(z.st=='walk'){z.d=dx>0?1:-1;let v=z.v*(z.kl?.45:1)*(z.hurt>0?.15:1);if(z.b){z.next-=dt;if(z.next<0&&z.next>-1.5)v*=4.6;else if(z.next<=-1.5)z.next=rnd(2.6,4.2);if(z.ruf>0&&z.hp<z.max*z.ruf/3){z.ruf--;zombie('a',cam-80);zombie('b',cam+VW+80);zombie('a',p.x+rnd(-300,300),'g')}}
   if(!p.dead||ad>140)z.x+=z.d*v*dt;z.ph+=v*dt/(z.k=='c'?265*z.gr:220);
   if(ad<(z.k=='c'?128*z.gr:104)&&Math.abs(p.y-z.y)<150&&!p.dead){z.st='att';z.t=0;z.hat=0}}
  else{const f=z.k=='c'?1.35:z.k=='b'?.8:1,q=z.t/f;if(q>.34&&!z.hat){z.hat=1;z.x+=z.d*16;if((p.x-z.x)*z.d<(z.k=='c'?165*z.gr:128)&&(p.x-z.x)*z.d>-34&&Math.abs(p.y-z.y)<120)aua(t.dmg,z.d)}if(q>.85)z.st='walk'}
  for(const o of Z)if(o!==z&&!o.tot&&Math.abs(o.x-z.x)<44){const s=(z.x-o.x||rnd(-1,1))>0?1:-1;z.x+=s*26*dt}}
 Z=Z.filter(z=>!(z.tot&&z.t>7)&&z.y<GY+600);
 // Gegenstände
 for(const d of D){if(d.fall){d.vy=(d.vy||0)+2000*dt;d.y+=d.vy*dt;if(d.y>=GY){d.y=GY;d.fall=0}}if(d.k=='feuer'){if(!d.an&&p.x>d.x-20&&!p.dead){d.an=1;cp=d.x;Ton.play('pling');sag('Speicherpunkt');p.hp=Math.min(100,p.hp+20);funken(d.x,d.y-130,22,0)}if(d.an&&Math.abs(d.x-p.x)<VW)for(let i=0;i<2;i++)if(Math.random()<dt*36)P.push({k:'g',x:d.x+rnd(-26,26),y:d.y-128,vx:rnd(-16,16),vy:rnd(-190,-80),r:rnd(12,27),t:rnd(.3,.65),l:.65})}}
 for(const i of items){i.t+=dt;if(!p.dead&&Math.abs(i.x-p.x)<56&&Math.abs(i.y-p.y)<150){i.weg=1;Ton.play('pling');if(i.k=='med'){p.hp=Math.min(100,p.hp+40);sag('Verbandskasten')}else{p.power=8;p.mag=6;sag('Brandmunition')}score+=25}}items=items.filter(i=>!i.weg);
 for(const q of P){q.t-=dt;q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt;if(q.k=='b'){q.vy+=1500*dt;if(q.y>GY+8&&!imLoch(q.x)){if(Math.random()<.16)fleck(q.x,rnd(7,20));q.t=0}}else if(q.k=='f')q.vy+=700*dt;else if(q.k=='s'||q.k=='n')q.vx*=Math.exp(-dt*2.5)}P=P.filter(q=>q.t>0);if(P.length>520)P.splice(0,P.length-520);
 if(eng){M.Engine.update(eng,Math.min(dt,.033)*1000);bod=bod.filter(b=>{b.t-=dt;if(b.t<0||b.position.y>GY+600){M.Composite.remove(eng.world,b);return false}return true})}
 const cx=arena?arena-VW*.5:clamp(p.x-VW*(p.d>0?.36:.60),0,LEN*U-VW);cam=lerp(cam,cx,1-Math.exp(-dt*(arena?2:3.6)));shake*=Math.exp(-dt*8);camKick*=Math.exp(-dt*11);p.kick*=Math.exp(-dt*9);p.neig=lerp(p.neig,clamp((p.vx-(p.vxA||0))/dt/5200,-1,1)*p.d,1-Math.exp(-dt*10));p.vxA=p.vx;flash*=Math.exp(-dt*17);hud();$('prog').firstElementChild.style.left=clamp(p.x/(161*U)*100,0,100)+'%';
}

// ---------- Zeichnen ----------
function spr(n,x,y,d,s=1,alpha=1){const f=A[n];if(!f)return;g.save();g.translate(x,y);g.scale(d*s*K,s*K);if(alpha<1)g.globalAlpha=alpha;g.drawImage(IM['a'+f[0]],f[1],f[2],f[3],f[4],f[5],f[6],f[3],f[4]);g.restore()}
function schatten(x,y,w,a=.5){g.save();g.translate(x,y+5);g.scale(w,w*.16);g.globalAlpha=a;g.drawImage(IM.sh,-1,-1,2,2);g.restore()}
let sky,far1,far2,fg,flk=[];
function malHimmel(){const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};let c,x;
 // Wolken aus Rauschen
 const nz=(W,H,sx,sy,oct,seed)=>{const G=256,r=new Float32Array(G*G);let s=seed;for(let i=0;i<G*G;i++){s=(s*16807)%2147483647;r[i]=s/2147483647}const f=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0,a=.5,fx=x*sx,fy=y*sy;for(let o=0;o<oct;o++){const xi=Math.floor(fx),yi=Math.floor(fy),u=fx-xi,w=fy-yi,uu=u*u*(3-2*u),ww=w*w*(3-2*w),q=(a_,b_)=>r[((b_&255)<<8)|(a_&255)];v+=a*lerp(lerp(q(xi,yi),q(xi+1,yi),uu),lerp(q(xi,yi+1),q(xi+1,yi+1),uu),ww);a*=.52;fx=fx*2.03+17;fy=fy*2.03+9}f[y*W+x]=v}return f};
 const W=960,H=360;[c,x]=mk(W,H);const l=x.createLinearGradient(0,0,0,H);[[0,'#2a2032'],[.28,'#5b2f38'],[.55,'#b14c2b'],[.78,'#ec8a37'],[1,'#ffcf79']].forEach(q=>l.addColorStop(...q));x.fillStyle=l;x.fillRect(0,0,W,H);
 const r=x.createRadialGradient(660,268,4,660,268,330);r.addColorStop(0,'#fff3c4');r.addColorStop(.07,'#ffe49a');r.addColorStop(.10,'#ffc25ecc');r.addColorStop(.4,'#ff8a3a55');r.addColorStop(1,'#ff6a2a00');x.fillStyle=r;x.fillRect(0,0,W,H);
 const im=x.getImageData(0,0,W,H),n=nz(W,H,.0085,.026,6,77),d=im.data;for(let i=0;i<W*H;i++){const y=(i/W|0)/H,px=i%W;let q=clamp((n[i]-.46)*4.2,0,1)*(1-y*.55);const near=clamp(1-Math.hypot((px-660)/420,((i/W|0)-268)/260),0,1),e=clamp((n[i]-.44)*9,0,1)*(1-clamp((n[i]-.52)*9,0,1));const cr=lerp(44,120,near)+e*150*near,cg=lerp(26,48,near)+e*92*near,cb=lerp(38,40,near)+e*40*near;d[i*4]=lerp(d[i*4],cr,q*.88);d[i*4+1]=lerp(d[i*4+1],cg,q*.88);d[i*4+2]=lerp(d[i*4+2],cb,q*.88)}x.putImageData(im,0,0);sky=c;
 // zerstörte Hochhäuser
 const sl=(col,rim,seed,hh,win)=>{const[c,x]=mk(2048,520);let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647;let X=0;while(X<2048){const w=60+R()*120,h=hh*(.45+R()*.75),y=520-h;if(X+w>2040)break;x.beginPath();x.moveTo(X,520);x.lineTo(X,y+R()*50);let q=X;while(q<X+w-8){q+=6+R()*18;x.lineTo(Math.min(q,X+w),y+(R()<.4?R()*70:R()*22))}x.lineTo(X+w,520);x.closePath();const gr=x.createLinearGradient(0,y,0,520);gr.addColorStop(0,col);gr.addColorStop(1,rim);x.fillStyle=gr;x.fill();
   x.save();x.clip();x.fillStyle='#ffd08a22';x.fillRect(X+w-5,y,5,h);for(let a=X+9;a<X+w-12;a+=15)for(let b=y+34;b<510;b+=21){const k=R();if(k<win){x.fillStyle=k<.012?'#ffb14dcc':'#00000038';x.fillRect(a,b,8,11)}else if(k>.965){x.fillStyle=rim;x.fillRect(a-3,b-3,16+R()*12,18+R()*16)}}x.restore();if(R()<.35){x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();x.moveTo(X+w*.4,y+30);x.lineTo(X+w*.4+R()*14-7,y-40-R()*30);x.stroke()}X+=w+(R()<.3?R()*46:-4)}return c};
 far1=sl('#6e3a37','#d1753f',91,330,.42);far2=sl('#3c2329','#7d4030',517,300,.5);
 // Schatten, Blutflecken
 [c,x]=mk(128,128);let q=x.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'#000');q.addColorStop(.5,'#0009');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,128,128);IM.sh=c;
 for(let k=0;k<6;k++){[c,x]=mk(160,160);x.fillStyle='#3a0503';for(let i=0;i<26;i++){const a=rnd(0,6.28),e=i<8?rnd(0,22):rnd(20,72);x.beginPath();x.ellipse(80+Math.cos(a)*e,80+Math.sin(a)*e,i<8?rnd(18,34):rnd(2,9),i<8?rnd(16,30):rnd(2,8),a,0,7);x.fill()}flk.push(c)}
 // unscharfer Vordergrund: Zaun und Trümmer
 [c,x]=mk(1500,300);x.filter='blur(5px)';x.strokeStyle='#0d0807';x.fillStyle='#0d0807';x.lineWidth=11;[90,430,1040].forEach((a,i)=>{x.beginPath();x.moveTo(a,320);x.lineTo(a+[8,-24,14][i],90);x.stroke()});x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.moveTo(93,120+i*45);x.quadraticCurveTo(260,170+i*46,415,130+i*45);x.stroke()}for(let i=0;i<46;i++){const a=rnd(560,1480),h=rnd(14,60);x.beginPath();x.moveTo(a,310);x.lineTo(a+rnd(5,20),300-h);x.lineTo(a+rnd(30,70),310);x.fill()}fg=c}
function kachel(im,par,y,s,h=im.height*s){const w=im.width*s;let x=-((cam*par)%w);while(x<VW){g.drawImage(im,x,y,w+1,h);x+=w}}
function loch(a,b){const x0=a*U-cam,x1=b*U-cam;if(x1<-60||x0>VW+60)return;let s=a*997;const R=()=>(s=(s*16807+11)%2147483647)/2147483647;const o=[],n=Math.ceil((x1-x0)/22);for(let i=0;i<=n;i++)o.push([lerp(x0,x1,i/n),GY-30+R()*9]);const u=[];for(let i=n;i>=0;i--)u.push([lerp(x0-46,x1+14,i/n)+R()*12,VH+20]);
 g.save();g.beginPath();[...o,[x1+R()*10,GY+40],[x1-6,GY+90],...u,[x0-14,GY+80],[x0-2-R()*9,GY+30]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();const l=g.createLinearGradient(0,GY-34,0,VH);l.addColorStop(0,'#2c1c14');l.addColorStop(.22,'#120b08');l.addColorStop(1,'#020101');g.fillStyle=l;g.fill();g.clip();
 for(let i=0;i<26;i++){g.fillStyle=pick2(R(),['#4a3426','#33241b','#5a4231','#241812']);const y=GY-26+R()*60;g.fillRect(lerp(x0-20,x1,R()),y,10+R()*40,4+R()*9)}g.strokeStyle='#6d3a20';g.lineWidth=3;for(let i=0;i<5;i++){const y=GY-14+R()*26,x=R()<.5?x0-6:x1+4,d=x<x1-9?1:-1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+d*16,y-4,x+d*(20+R()*22),y+8+R()*14);g.stroke()}g.restore();
 g.strokeStyle='#c79a6a66';g.lineWidth=2.5;g.beginPath();o.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}
const pick2=(r,a)=>a[r*a.length|0];
function malDing(d){const t=DING[d.k],im=IM[t.im],x=d.x-cam;if(x<-450||x>VW+450)return;const s=t.w*U/im.width;schatten(x,d.y,t.w*U*.46,.55);g.drawImage(im,x-im.width*s/2,d.y-im.height*s/2-t.zc*.9877*U,im.width*s,im.height*s)}
function malRob(){const x=p.x-cam,y=p.y;if(!p.loch)schatten(x,p.on?p.y:bodenUnter(p.x,p.y),p.on?76:52,.55);
 if(p.dead&&!p.loch){const i=clamp(p.dead/.13|0,0,4);spr('d'+i,x+p.d*40,y,p.d);return}
 
 // Unterkörper und Oberkörper sind zwei Ebenen. n = Pose, L = Beine, U = Oberkörper, F = Schuss
 const v=Math.abs(p.vx),lauf=v>38,rueck=p.vx*p.d<-30,f=p.fire;let n,ein=0;
 if(p.hocke)n=p.hocke<.035?'c0':'c1';
 else if(!p.on)n=p.imLauf&&p.flug<.03&&p.vy<0?'c0':p.vy<-760?'t':p.vy<-250?'j1':p.vy<260?'ja':'j2';
 else if(p.land>.17&&p.hart>.55&&!(lauf&&p.land<.19))n='c1';
 else if(p.land>(lauf?.13:.05))n='c0';
 else if(lauf){let i=(p.ph*16)|0;i=((rueck?15-i%16:i)%16+16)%16;n='r'+i}
 else{n=f<.30?'brace':'stand';ein=(1-Math.cos(T*2.3))*2.6+(p.land>0?p.land*60:0)}
 const m=(A.lo['L'+n]||0)*U*.9926,sch=f>=.025&&f<.46;
 // Beine: im Stand federt er leicht in den Knien
 g.save();g.translate(x,y);g.scale(1,1-ein/290);spr('L'+n,0,0,p.d);g.restore();
 // Oberkörper dreht um die Hüfte: Schwanken, Neigen beim Anlaufen, Rückstoß
 const hy=-148-m,stoss=p.kick*(f<.5?1:0),w=still?0:p.d*((lauf?Math.sin(p.ph*12.566+.5)*.016:Math.sin(T*1.15)*.022+Math.sin(T*2.3)*.007)+p.neig*.07-stoss*.115);
 g.save();g.translate(x-p.d*stoss*9,y+ein*.52+hy);g.rotate(w);const o=sch?(f<.085?'F0':f<.15?'F1':f<.22?'F2':f<.34?'F3':'F4'):'U'+n;spr(o,0,-hy-(sch?m:0),p.d);g.restore();g.globalAlpha=1}
function bodenUnter(x,y){let b=imLoch(x)?GY+300:GY;for(const k of kisten())if(x>k.x0&&x<k.x1&&k.top>=y-4&&k.top<b)b=k.top;return b}
function malZ(z){const x=z.x-cam;if(x<-260||x>VW+260)return;const s=z.gr,n='z'+z.m+'_';
 if(z.matsch&&z.t>.05)return;if(z.tot){const i=clamp(z.t/(z.k=='c'?.17:.10)|0,0,4),a=clamp((7-z.t)/1.2,0,1);if(z.y<GY+30)schatten(x,z.y,95*s,.45*a);spr(n+'d'+i,x,z.y,z.d,s,a);return}
 if(z.rise>0){g.save();g.beginPath();g.rect(x-200,0,400,GY+3);g.clip();spr(n+'w'+((T*7|0)%8),x,z.y+z.rise*285*s,z.d,s);g.restore();g.fillStyle='#241710';g.beginPath();g.ellipse(x,GY+3,64,10,0,0,7);g.fill();return}
 schatten(x,z.y,66*s,.55);let f;if(z.st=='att'){const q=z.t/(z.k=='c'?1.35:z.k=='b'?.8:1);f='a'+(q<.28?0:q<.44?1:q<.62?2:3)}else f='w'+(((z.ph*12)|0)%12+12)%12;
 spr(n+f,x+(z.hurt>0?rnd(-3,3):0),z.y,z.d,s);if(z.hurt>.09){g.save();g.globalCompositeOperation='lighter';spr(n+f,x,z.y,z.d,s,.55);g.restore()}}
function male(){
 g.setTransform(scale,0,0,scale,0,0);const sx=still?0:rnd(-1,1)*shake*.5,sy=still?0:rnd(-1,1)*shake*.5;const kx=still?0:camKick;
 g.drawImage(sky,-20+sx*.2,-10,VW+40,GY+20);kachel(far1,.07,GY-470,.92);kachel(far2,.17,GY-400,.92);
 let h=g.createLinearGradient(0,GY-260,0,GY-30);h.addColorStop(0,'#e8894400');h.addColorStop(1,'#f0a05a99');g.fillStyle=h;g.fillRect(0,GY-260,VW,240);
 g.translate(sx+kx,sy);const c=IM.bg_city,cs=1530/c.width;kachel(c,.52,GY-33-c.height*cs,cs);
 h=g.createLinearGradient(0,GY-190,0,GY-30);h.addColorStop(0,'#c9773c00');h.addColorStop(1,'#c9773c55');g.fillStyle=h;g.fillRect(-30,GY-190,VW+60,162);
 const r=IM.bg_road,rs=26*U/r.width;kachel(r,1,GY-37,rs);h=g.createLinearGradient(0,GY+40,0,VH);h.addColorStop(0,'#0000');h.addColorStop(1,'#0b0504cc');g.fillStyle=h;g.fillRect(-30,GY+40,VW+60,VH-GY);
 for(const q of LEVEL.loecher)loch(...q);
 for(const q of dec){const x=q.x-cam;if(x>-120&&x<VW+120&&!imLoch(q.x)){g.globalAlpha=q.a;g.drawImage(flk[q.n],x-q.r,q.y-q.r*q.s,q.r*2,q.r*2*q.s)}}g.globalAlpha=1;
 for(const d of D)malDing(d);
 for(const i of items){const x=i.x-cam;if(x<-80||x>VW+80)continue;const im=IM[i.k=='med'?'p_med':'p_ammo'],y=i.y-26-Math.sin(i.t*3)*5;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;gluehen(x,y-8,62,i.k=='med'?'#ff5a3c':'#ffb63c');g.restore();schatten(x,i.y,30,.5);g.drawImage(im,x-42,y-46,84,84)}
 for(const z of Z)if(z.tot)malZ(z);for(const z of Z)if(!z.tot)malZ(z);if(p&&state!='title')malRob();
 for(const b of bod){g.save();g.translate(b.position.x-cam,b.position.y);g.rotate(b.angle);g.globalAlpha=clamp(b.t*2,0,1);const w=b.w,k=b.h;if(b.art=='huelse'){g.fillStyle='#b8281a';g.fillRect(-w/2,-k/2,w*.66,k);g.fillStyle='#d9a54a';g.fillRect(w*.16,-k/2,w*.34,k)}else if(b.art=='holz'){g.fillStyle=b.s<.5?'#7a4a25':'#5a351a';g.fillRect(-w/2,-k/2,w,k);g.fillStyle='#0004';g.fillRect(-w/2,k/5,w,k/4)}else if(b.art=='blech'){g.fillStyle=b.s<.5?'#7d1d12':'#33211a';g.beginPath();g.moveTo(-w/2,-k/2);g.lineTo(w/2,-k/4);g.lineTo(w/3,k/2);g.lineTo(-w/3,k/3);g.fill()}else if(b.art=='knochen'){g.fillStyle='#cdb98f';g.fillRect(-w/2,-k/6,w,k/3);g.beginPath();g.arc(-w/2,0,k/3,0,7);g.arc(w/2,0,k/3,0,7);g.fill()}else{g.fillStyle='#5c0a06';g.beginPath();g.ellipse(0,0,w/2,k/2,0,0,7);g.fill();g.fillStyle='#a2281b';g.beginPath();g.ellipse(-w/8,-k/7,w/4,k/5,0,0,7);g.fill()}g.restore()}
 for(const q of P){const x=q.x-cam;if(x<-320||x>VW+320)continue;
  if(q.k=='b'){g.fillStyle=q.r>4?'#6b0906':'#8f120c';g.beginPath();const v=Math.atan2(q.vy,q.vx);g.ellipse(x,q.y,q.r*1.7,q.r*.75,v,0,7);g.fill()}
  else if(q.k=='n'){g.globalAlpha=q.t/q.l*.5;gluehen(x,q.y,q.r*(2.8-q.t/q.l),'#8a130c')}
  else if(q.k=='s'){const a=q.t/q.l;g.globalAlpha=a*.34;g.fillStyle=q.c;g.beginPath();g.arc(x,q.y,q.r*(2.1-a),0,7);g.fill()}
  else if(q.k=='p'){g.globalAlpha=clamp(q.t*2,0,1);g.font='34px Staatliches,sans-serif';g.textAlign='center';g.fillStyle='#000a';g.fillText(q.s,x+2,q.y+2);g.fillStyle='#ffe2a6';g.fillText(q.s,x,q.y)}g.globalAlpha=1}
 g.save();g.globalCompositeOperation='lighter';
 for(const q of P){const x=q.x-cam;if(q.k=='f'){g.strokeStyle='#ffc56b';g.lineWidth=q.r;g.beginPath();g.moveTo(x,q.y);g.lineTo(x-q.vx*.02,q.y-q.vy*.02);g.stroke()}else if(q.k=='t'){g.lineCap='round';g.globalAlpha=.3;g.strokeStyle='#ff9638';g.lineWidth=6.5;g.beginPath();g.moveTo(x,q.y);g.lineTo(x-q.vx*.03,q.y-q.vy*.03);g.stroke();g.globalAlpha=.9;g.strokeStyle='#fff0c4';g.lineWidth=2.6;g.beginPath();g.moveTo(x,q.y);g.lineTo(x-q.vx*.03,q.y-q.vy*.03);g.stroke();g.globalAlpha=1;g.lineCap='butt'}else if(q.k=='g'){const a=clamp(q.t/q.l,0,1);g.globalAlpha=a*.8;gluehen(x,q.y,q.r*(1.7-a*.6),a>.6?'#ffc054':a>.3?'#ff7a26':'#a8280e');g.globalAlpha=1}
  else if(q.k=='e'){const a=q.t/q.l;g.globalAlpha=a;gluehen(x,q.y,q.r*(1.55-a*.8),'#ffcf7a');g.globalAlpha=1}
  else if(q.k=='m'){g.save();g.translate(x,q.y);g.scale(q.d*q.r,q.r);gluehen(26,0,150,'#ff9a3a');g.rotate(q.a);for(const [c,m,o] of [['#ff7a1c',1,.75],['#ffd27a',.72,.9],['#fffbe6',.44,1]]){g.globalAlpha=o;g.fillStyle=c;g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(8*m,-20*m,52*m,-33*m);g.quadraticCurveTo(44*m,-13*m,74*m,-12*m);g.quadraticCurveTo(66*m,-4*m,132*m,1*m);g.quadraticCurveTo(66*m,7*m,80*m,17*m);g.quadraticCurveTo(44*m,14*m,46*m,36*m);g.quadraticCurveTo(10*m,20*m,-8,0);g.fill()}g.restore()}}
 for(const d of D)if(d.k=='feuer'&&d.an)gluehen(d.x-cam,d.y-140,210+Math.sin(T*13+d.x)*16,'#ff8a3055');
 for(let i=0;i<26;i++){const x=((i*173.3+T*(18+i%5*9)-cam*(.6+i%4*.16))%(VW+60)+VW+60)%(VW+60)-30,y=(i*97.7+T*-(12+i%7*6)+Math.sin(T+i)*18)%GY;const Y=y<0?y+GY:y;g.fillStyle=i%3?'#ff9a4a':'#ffd9a0';g.globalAlpha=.3+.3*Math.sin(T*3+i);g.fillRect(x,Y,i%4?2:3,i%4?2:3)}g.globalAlpha=1;
 if(flash>.05){g.globalAlpha=Math.min(flash,1)*.13;g.fillStyle='#ffb866';g.fillRect(-30,-30,VW+60,VH+60)}g.restore();g.globalAlpha=1;
 kachel(fg,1.42,VH-176,1);
 g.setTransform(scale,0,0,scale,0,0);h=g.createRadialGradient(VW/2,VH*.46,VH*.42,VW/2,VH*.5,VW*.66);h.addColorStop(0,'#1a060000');h.addColorStop(1,'#120503b8');g.fillStyle=h;g.fillRect(0,0,VW,VH);
 if(p&&(p.hurt>0||p.hp<30)&&state=='play'){const a=p.hurt>0?.5:.20+.12*Math.sin(T*6);h=g.createRadialGradient(VW/2,VH/2,VH*.38,VW/2,VH/2,VW*.6);h.addColorStop(0,'#a0000000');h.addColorStop(1,'#a00c06');g.globalAlpha=a;g.fillStyle=h;g.fillRect(0,0,VW,VH);g.globalAlpha=1}
}
const gl={};function gluehen(x,y,r,c){let q=gl[c];if(!q){q=gl[c]=document.createElement('canvas');q.width=q.height=128;const k=q.getContext('2d'),l=k.createRadialGradient(64,64,0,64,64,64);const b=c.slice(0,7),a=c.length>7?c.slice(7):'ff';l.addColorStop(0,b+a);l.addColorStop(.35,b+Math.round(parseInt(a,16)*.42).toString(16).padStart(2,'0'));l.addColorStop(1,b+'00');k.fillStyle=l;k.fillRect(0,0,128,128)}g.drawImage(q,x-r,y-r,r*2,r*2)}
function malFunken(){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const x=(i*137.3+T*(20+i%6*8))%VW,y=VH-((i*71.9+T*(26+i%5*11))%VH);g.globalAlpha=.35+.3*Math.sin(T*3+i);g.fillStyle='#ff9a4a';g.fillRect(x,y,3,3)}g.restore()}
function malTitel(){g.setTransform(scale,0,0,scale,0,0);
 // Startbild: Reverend Rob und Lena vor Kirche und Wald, links dunkler fuer Schrift und Knoepfe
 if(IM.r_start){const i=IM.r_start,z=still?1.02:1.03+.012*Math.sin(T*.22),s=Math.max(VW/i.width,VH/i.height)*z,w=i.width*s,h_=i.height*s;g.drawImage(i,VW-w+(w-VW)*.12,(VH-h_)*.5,w,h_);let v=g.createLinearGradient(0,0,VW*.62,0);v.addColorStop(0,'#07040be0');v.addColorStop(.55,'#07040b9c');v.addColorStop(1,'#07040b00');g.fillStyle=v;g.fillRect(0,0,VW*.62,VH);malFunken();return}
 cam=T*22;g.drawImage(sky,-20,-10,VW+40,GY+20);kachel(far1,.07,GY-470,.92);kachel(far2,.17,GY-400,.92);if(IM.bg_city){const c=IM.bg_city,cs=1530/c.width;kachel(c,.5,GY-33-c.height*cs,cs)}if(IM.bg_road)kachel(IM.bg_road,1,GY-37,26*U/IM.bg_road.width);
 let h=g.createLinearGradient(0,0,VW,0);h.addColorStop(0,'#120604e6');h.addColorStop(.5,'#1a090599');h.addColorStop(1,'#1a090522');g.fillStyle=h;g.fillRect(0,0,VW,VH);if(IM.hero){const s=VH*1.06/IM.hero.height,w=IM.hero.width*s;g.save();g.globalCompositeOperation='lighter';gluehen(VW*.76,VH*.45,VH*.62,'#ff8a3066');g.restore();g.drawImage(IM.hero,VW*.765-w/2,VH*.02+Math.sin(T*1.6)*2,w,VH*1.06)}
 h=g.createRadialGradient(VW/2,VH/2,VH*.4,VW/2,VH/2,VW*.7);h.addColorStop(0,'#0000');h.addColorStop(1,'#0a0302cc');g.fillStyle=h;g.fillRect(0,0,VW,VH);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const x=(i*137.3+T*(20+i%6*8))%VW,y=VH-((i*71.9+T*(26+i%5*11))%VH);g.globalAlpha=.35+.3*Math.sin(T*3+i);g.fillStyle='#ff9a4a';g.fillRect(x,y,3,3)}g.restore()}

function bild(t){requestAnimationFrame(bild);const d=Math.min((t-last)/1000,.05);if(AUTO.an)autoRahmen(d);freiTakt();if(state=='play')mess2(t-last);last=t;if(!sky)return;const quer=!$('turn').classList.contains('hide');
 if(state=='title'){T+=d;malTitel();return}if(state=='melo'||state=='nacht'||level=='nacht'){return}if(state=='pause'||quer)return;
 if(hit>0){hit-=d;male();return}if(state=='play'||state=='end'){const au=AUTO.an&&state=='play';let r=d*(state=='end'?1:slow)*(au?AUTO.tempo:1);while(r>0){const q=Math.min(r,1/60);if(au)auto2D(q);schritt(q);r-=q}male();tip2Malen()}}

// ---------- Bedienung ----------
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'j',KeyX:'f',ControlLeft:'f',KeyF:'f',Enter:'f'};
function dr(k,v){if((k=='j'||(k=='u'&&state=='play'))&&v&&!keys[k]&&p)p.buf=.2;if(k=='f'&&v&&!keys.f&&p&&p.mag>0)p.voll=0;keys[k]=v}
addEventListener('keydown',e=>{if(state=='nacht'){if(Nacht.phase=='story'&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();Nacht.skip();return}}if(e.code=='KeyP'||e.code=='Escape'){pause();return}const k=KM[e.code];if(!k||state=='title'||state=='end')return;e.preventDefault();if(state=='pause'){pause();return}if(!e.repeat)dr(k,1)});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)dr(k,0)});
const tipIds=new Set();function tipW(art,e){if(state=='nacht'){if(Nacht.tipp)Nacht.tipp(art,e.clientX,e.clientY,e.pointerId,e.pointerType)}else if(state=='play')tip2(art,e.clientX,e.clientY,e.pointerId)}
$('wrap').addEventListener('pointerdown',e=>{if(e.target.tagName!='CANVAS')return;if(state=='nacht'&&Nacht.pause)return pause();if(state=='pause')return pause();if((state=='play'||state=='nacht')&&!(window.AUTO&&AUTO.an)){e.preventDefault();if(state=='play'&&e.pointerType=='touch'){const k=wo(e);if(k){zeiger.set(e.pointerId,k);tasten();return}}tipIds.add(e.pointerId);try{e.target.setPointerCapture(e.pointerId)}catch(_){}tipW('ab',e)}});
addEventListener('pointermove',e=>{if(tipIds.has(e.pointerId))tipW('zieh',e);else if(e.pointerType=='mouse'&&state=='nacht'&&Nacht.tipp&&!(window.AUTO&&AUTO.an))Nacht.tipp('zeig',e.clientX,e.clientY,e.pointerId,'mouse')});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(tipIds.delete(e.pointerId))tipW('los',e)});
const zeiger=new Map(),knopf={bL:'l',bR:'r',bU:'u',bD:'d',bJ:'j',bF:'f'};
function tasten(){const an={};for(const v of zeiger.values())if(v)for(const c of v)an[c]=1;for(const i in knopf){const k=knopf[i],v=an[k]?1:0;if(v!=keys[k])dr(k,v);$(i).classList.toggle('on',!!v)}}
function wo(e){if(state=='play'){const L=$('bL').getBoundingClientRect(),R=$('bR').getBoundingClientRect(),cl=(R.left+R.right-L.left-L.right)/4,dx=(e.clientX-(L.left+L.right+R.left+R.right)/4)/cl,dy=((L.top+L.bottom)/2-e.clientY)/cl;
  if(cl>10&&Math.abs(dx)<1.95&&dy>-1.7&&dy<1.95){const alt=zeiger.get(e.pointerId)||'',hoch_=dy>.68;let h=dx>.3?'r':dx<-.3?'l':alt.includes('r')?'r':alt.includes('l')?'l':'';return h+(hoch_?'u':'')||null}
  let b=null,bd=1e9;for(const i of['bJ','bF']){const r=$(i).getBoundingClientRect(),q=Math.hypot(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2)-r.width/2;if(q<30&&q<bd){bd=q;b=knopf[i]}}return b}
 for(const i in knopf){const r=$(i).getBoundingClientRect(),m=16;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)return knopf[i]}return null}
$('pad').addEventListener('pointerdown',e=>{e.preventDefault();if(state=='pause'||state=='nacht'&&Nacht.pause){pause();return}zeiger.set(e.pointerId,wo(e));try{e.target.releasePointerCapture(e.pointerId)}catch(_){}tasten()});
addEventListener('pointermove',e=>{if(zeiger.has(e.pointerId)){zeiger.set(e.pointerId,wo(e));tasten()}});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(zeiger.delete(e.pointerId))tasten()});
addEventListener('contextmenu',e=>e.preventDefault());
function pause(){pause_();qualZeig()}
const QN={auto:'Auto',hoch:'Hoch',mittel:'Mittel',niedrig:'Niedrig'};function qualZeig(){const b=$('qual');if(!b)return;b.textContent='Qualität: '+QN[q2];b.classList.toggle('hide',!(state=='pause'||(state=='nacht'&&window.Nacht&&Nacht.pause)))}
function pause_(){if(state=='nacht'){if(Nacht.phase=='story')return;Nacht.pause=!Nacht.pause;const m=$('msg');window.gsap&&gsap.killTweensOf(m);if(Nacht.pause){Ton.stop();m.textContent='Pause'+(Nacht.fps&&Nacht.fps()?' · '+Nacht.fps():'');m.style.opacity=1;m.style.transform='none'}else{Ton.go();m.style.opacity=0}return}if(state=='play'){state='pause';Ton.stop();const m=$('msg');window.gsap&&gsap.killTweensOf(m);m.textContent='Pause';m.style.opacity=1;m.style.transform='none'}else if(state=='pause'){state='play';Ton.go();$('msg').style.opacity=0}}
$('pause').addEventListener('click',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state=='play'||state=='nacht'&&!Nacht.pause))pause()});

// ---------- Vollbild, Drehen, Größe ----------
async function vollbild(){const e=document.documentElement;try{if(!document.fullscreenElement)await (e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen&&e.webkitRequestFullscreen())}catch(_){}try{await screen.orientation.lock('landscape')}catch(_){}}
const vbE=document.documentElement,vbB=$('vb'),vbH=$('vbH');let vbT=0;const vbIst=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),vbKann=!!(vbE.requestFullscreen||vbE.webkitRequestFullscreen),vbApp=matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
function vbZeig(){const a=vbIst()||vbApp&&!vbKann;vbB.classList.toggle('an',a);vbB.setAttribute('aria-label',a?'Vollbild beenden':'Vollbild');vbB.title=a?'Vollbild beenden':'Vollbild';$('vbP').setAttribute('d',a?'M9 4v5H4M15 4v5h5M15 20v-5h5M9 20v-5H4':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}
function vbSag(t){vbH.textContent=t;vbH.classList.remove('hide');clearTimeout(vbT);vbT=setTimeout(()=>vbH.classList.add('hide'),7000)}
for(const ev of['pointerdown','pointerup','touchstart','touchend','mousedown'])vbB.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
vbB.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();vbB.blur();vbB.classList.remove('puls');vbH.classList.add('hide');if(vbIst()){try{await(document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen())}catch(_){}return}
 if(vbKann){await vollbild();setTimeout(()=>{if(!vbIst())vbSag(self!==top?'Hier im Vorschaufenster lässt der Browser kein Vollbild zu. Öffne das Spiel über den App-Link, dort klappt es.':'Das Vollbild hat nicht geklappt. Tippe bitte noch einmal.')},450)}
 else vbSag(/iPhone|iPod/.test(navigator.userAgent)?'Auf dem iPhone geht das so: Tippe unten auf Teilen und dann auf „Zum Home-Bildschirm“. Dann startet das Spiel als App im Vollbild.':'Dieser Browser kann kein Vollbild. Füge das Spiel zum Startbildschirm hinzu.')});
for(const ev of['fullscreenchange','webkitfullscreenchange','resize'])(ev=='resize'?window:document).addEventListener(ev,vbZeig);setInterval(vbZeig,1200);vbZeig();
try{if('serviceWorker'in navigator&&location.protocol=='https:'&&self===top&&!/claude/.test(location.hostname)){const hatte=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hatte&&!window.__neu&&(state=='title'||state=='melo')){window.__neu=1;location.reload()}});addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r&&r.update&&r.update()).catch(()=>{}))}}catch(_){}
let q2='auto';try{q2=localStorage.getItem('rr-qual')||'auto'}catch(e){}const HQ={hoch:0,mittel:2,niedrig:4};const HMAX=[1440,1080,900,740,600];let hs_=q2 in HQ?HQ[q2]:0,hT=0,hN=0;function mess2(ms){if(q2!='auto'||ms>250||hs_>3)return;hT+=ms;if(++hN<50)return;const m=hT/hN;hT=hN=0;if(m>20){hs_++;groesse()}}
function groesse(){const w=innerWidth,h=innerHeight,touch=matchMedia('(pointer:coarse)').matches;$('turn').classList.toggle('hide',!(h>w*1.05&&(touch||w<700)));const q=Math.min(devicePixelRatio||1,4),H=Math.min(h*q,HMAX[hs_]);scale=H/VH;VW=clamp(VH*w/h,960,1720);cv.width=Math.round(VW*scale);cv.height=Math.round(H);cv.style.objectFit='contain'}
addEventListener('resize',groesse);addEventListener('orientationchange',()=>setTimeout(groesse,250));groesse();
if(matchMedia('(pointer:coarse)').matches)$('keys').textContent='Links das Steuerkreuz zum Laufen. Rob zielt von selbst auf den nächsten Zombie, du drückst nur Schießen. Handy quer halten.';

function melo(fertig){state='melo';$('title').classList.add('hide');$('melo').classList.remove('hide');const f=['#ff4d4d','#ff9f1c','#ffe14d','#4ddb6e','#3ec6ff','#7a7bff','#d65cff','#ff5fa2','#ff4d4d','#ffb21c'];$('meloT').innerHTML=[...'Melo Games'].map((c,i)=>c==' '?'&nbsp;':`<span style="color:${f[i]}">${c}</span>`).join('');Ton.play('ping');const zu=()=>{$('melo').classList.add('hide');fertig()};
 if(window.gsap){gsap.timeline({onComplete:zu}).fromTo('#meloT span',{opacity:0,y:-60,scale:.4},{opacity:1,y:0,scale:1,duration:.5,stagger:.055,ease:'back.out(2.4)'}).to('#meloT',{opacity:0,duration:.35,delay:.75}).set('#meloT',{opacity:1})}else{document.querySelectorAll('#meloT span').forEach(s=>s.style.opacity=1);setTimeout(zu,1600)}}
// Nach einem Update der Seite geht es am letzten Speicherpunkt weiter.
let alt=null;const hot=window.claude&&window.claude.hot;try{hot&&hot.snapshot&&hot.snapshot(()=>state=='play'||state=='pause'?{cp,score,lives,kills}:null);hot&&hot.ready&&hot.ready(d=>{if(d&&d.cp)alt=d})}catch(e){}
function los(){if(!alt&&nachtDa){nacht();return}spiel();if(alt){({cp,score,lives,kills}=alt);alt=null;weiter()}}
$('start').addEventListener('click',()=>{const n=alt?1:stand();if(n<2)return vonVorne();Ton.init();vollbild();if(n>2)holLevel(n).catch(()=>{});setTimeout(()=>melo(()=>n==2?spiel():abLevel(n)),120)});$('neuB').addEventListener('click',vonVorne);$('again').addEventListener('click',()=>{Ton.init();vollbild();level=='nacht'?nacht(Nacht.wieder):spiel()});
$('stadt').addEventListener('click',()=>{Ton.init();vollbild();setTimeout(()=>melo(spiel),120)});$('weiter').addEventListener('click',()=>{Ton.init();level=='nacht'?spiel(Nacht.score):abLevel(3,score)});$('dreiB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(3).catch(()=>{});setTimeout(()=>melo(()=>abLevel(3)),120)});$('vierB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(4).catch(()=>{});setTimeout(()=>melo(()=>abLevel(4)),120)});$('fuenfB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(5).catch(()=>{});setTimeout(()=>melo(()=>abLevel(5)),120)});$('sechsB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(6).catch(()=>{});setTimeout(()=>melo(()=>abLevel(6)),120)});$('siebenB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(7).catch(()=>{});setTimeout(()=>melo(()=>abLevel(7)),120)});$('achtB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(8).catch(()=>{});setTimeout(()=>melo(()=>abLevel(8)),120)});$('neunB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(9).catch(()=>{});setTimeout(()=>melo(()=>abLevel(9)),120)});$('zehnB').addEventListener('click',()=>{Ton.init();vollbild();holLevel(10).catch(()=>{});setTimeout(()=>melo(()=>abLevel(10)),120)});
$('qual').addEventListener('click',e=>{e.stopPropagation();const L=['auto','hoch','mittel','niedrig'];q2=L[(L.indexOf(q2)+1)%4];try{localStorage.setItem('rr-qual',q2)}catch(_){}if(window.Nacht&&Nacht.qualitaet)Nacht.qualitaet(q2);hs_=q2 in HQ?HQ[q2]:0;hT=hN=0;groesse();qualZeig();if(state=='nacht'&&Nacht.pause){const m=$('msg');m.textContent='Pause'+(Nacht.fps&&Nacht.fps()?' · '+Nacht.fps():'')}});
$('skip').addEventListener('click',()=>Nacht.skip());addEventListener('nacht-ende',()=>{state='end';$('weiter').textContent='Weiter in die Stadt'});let nachtDa=false;

// ---------- Laden ----------
// Jedes Level holt seine Bilder erst, wenn es gebraucht wird: beim Antippen im Menü oder während des Levels davor.
// Früher wurden beim Start alle zehn auf einmal entpackt, das bremste schon die erste Szene.
const LEV={3:['dreiB','Ritt','drei'],4:['vierB','Schlucht','saal','vier'],5:['fuenfB','Massaker','strand','fuenf'],6:['sechsB','Küste','oben','sechs'],7:['siebenB','Fähre','boot','sieben'],8:['achtB','Laternenfest','insel','acht'],9:['neunB','Der Kreis','lager','neun'],10:['zehnB','Zimmer neun','zehn','zehn']};
const lade_={},da_={};let ladeQ={};
function holLevel(n){return lade_[n]||(lade_[n]=(async()=>{for(let k=3;k<=n;k++){if(da_[k])continue;if(k<n){await holLevel(k);continue}await Nacht['laden'+k](q=>{ladeQ[k]=q});if(LEV[k][3])Nacht[LEV[k][3]]=true;da_[k]=1}})().catch(e=>{delete lade_[n];throw e}))}
// Startet Level n; fehlen noch Bilder, steht so lange der Fortschritt da
let alleL=false;function alleHolen(){if(alleL)return;alleL=true;(async()=>{for(let n=3;n<=10;n++){try{await holLevel(n)}catch(e){}}})()}
function abLevel(n,plus){const go=()=>nacht(LEV[n][2],plus);if(da_[n])return go();state='melo';$('title').classList.add('hide');$('end').classList.add('hide');let L=$('ladeS');if(!L){L=document.createElement('div');L.id='ladeS';L.style.cssText='position:fixed;inset:0;z-index:20;background:#000;color:#efe3cc;display:grid;place-items:center;font:400 clamp(24px,8vh,44px)/1.2 Staatliches,sans-serif;letter-spacing:.04em';document.body.appendChild(L)}
 L.style.display='grid';Nacht.eilig=true;const zeig=()=>{let fertig_=0,k=n;for(let i=3;i<=10;i++){if(da_[i])fertig_++;else{k=i;break}}L.textContent='Level '+n+' lädt '+Math.round((fertig_+(ladeQ[k]||0))/8*100)+' %'};zeig();const uhr=setInterval(zeig,150),zu=()=>{clearInterval(uhr);Nacht.eilig=false;L.style.display='none'};
 holLevel(10).then(()=>{zu();go()}).catch(e=>{console.warn('Level '+n+' nicht geladen',e);zu();state='title';$('title').classList.remove('hide');const b=$(LEV[n][0]);b.textContent='Level '+n+': '+LEV[n][1];$('start').textContent='Noch mal versuchen'})}
// Für das Spielen ohne Internet: die übrigen Dateien nur in den Speicher der App legen, einzeln und ohne sie zu entpacken
async function vorab(){try{if(!('serviceWorker'in navigator)||!navigator.serviceWorker.controller)return;const L=await(await fetch('bilder/vorab.json')).json();for(const u of L){if(await caches.match(u))continue;await(await fetch(u,{priority:'low'})).blob();await new Promise(r=>setTimeout(r,120))}}catch(e){}}
const BILDER=['a0','a1','a2','a3','a4','bg_city','bg_road','p_car','p_crate','p_barrel','p_barrel2','p_barrier','p_med','p_ammo','hero','r_start'];
(async()=>{malHimmel();groesse();let n=0;const weiter_=()=>{$('load').firstChild.style.width=(++n/(BILDER.length+1)*100)+'%'};
 try{A=await (await fetch('bilder/atlas.json')).json();weiter_();await Promise.all(BILDER.map(b=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IM[b]=i;weiter_();ok()};i.onerror=()=>no(new Error(b));i.src='bilder/'+b+'.webp'})));
  $('stadt').disabled=false;const s=$('start'),fertig=()=>{$('load').classList.add('hide');s.disabled=false;menueKnoepfe();$('autoB').disabled=false};
  $('load').firstChild.style.width='0';Nacht.laden(q=>{$('load').firstChild.style.width=q*100+'%'}).then(()=>{nachtDa=true;fertig();for(const n in LEV){const b=$(LEV[n][0]);b.disabled=false;b.textContent='Level '+n+': '+LEV[n][1]}setTimeout(vorab,2500)}).catch(e=>{console.warn('Level 1 nicht geladen',e);fertig()});$('face').style.backgroundImage='url(bilder/face.webp)'}catch(e){$('start').textContent='Laden fehlgeschlagen, bitte neu öffnen'}})();
requestAnimationFrame(bild);

// ---------- Zuschau-Modus: der Computer spielt alles durch, Alen schaut zu und sieht Fehler im Protokoll
window.AUTO=(()=>{const A={an:false,tempo:1,zeit:0,log:[],fehler:0,haenger:0,lvl:'',karte:0,ks:-1,gesehen:new Set()};
 const fmt=v=>{v=Math.max(0,v|0);return String(v/60|0).padStart(2,'0')+':'+String(v%60).padStart(2,'0')};A.fmt=fmt;
 A.notiz=(t,art='i')=>{if(art=='f'){if(A.gesehen.has(t))return;A.gesehen.add(t);A.fehler++}if(art=='h')A.haenger++;const z=fmt(A.zeit);A.log.push(z+'  '+t);const L=$('autoLog');if(!L)return;const e=document.createElement('div');e.className=art;e.textContent=z+'  '+t;L.appendChild(e);while(L.children.length>7)L.firstChild.remove();if(art=='i')setTimeout(()=>e.remove(),12000)};
 A.tempoSetzen=v=>{A.tempo=v;for(const b of document.querySelectorAll('#auto button[data-t]'))b.classList.toggle('an',+b.dataset.t==v);try{window.gsap&&gsap.globalTimeline.timeScale(A.an?v:1)}catch(e){}};
 A.tasten=K=>{const v=(K.l?1:0)|(K.r?2:0)|(K.j?4:0)|(K.f?8:0);if(v===A.ks)return;A.ks=v;for(const[k,id]of[['l','bL'],['r','bR'],['j','bJ'],['f','bF']]){const b=$(id);if(b)b.classList.toggle('on',!!K[k]);const i=document.querySelector(`#auto i[data-k="${k}"]`);if(i)i.classList.toggle('an',!!K[k])}};
 A.starten=()=>{A.an=true;A.zeit=0;A.log=[];A.fehler=0;A.haenger=0;A.lvl='';A.karte=0;A.ende=0;A.gesehen.clear();$('autoLog').innerHTML='';$('auto').classList.remove('hide');$('autoLog').classList.remove('hide');document.body.classList.add('auto');A.tempoSetzen(A.tempo||1);A.notiz('Der Computer spielt jetzt alles durch. Mit 2× und 4× spulst du vor.')};
 A.aus=()=>{A.an=false;for(const k of'lrjf')keys[k]=0;A.ks=-1;A.tasten(keys);$('auto').classList.add('hide');document.body.classList.remove('auto');try{window.gsap&&gsap.globalTimeline.timeScale(1)}catch(e){}if(!A.ende)setTimeout(()=>{if(!A.an)$('autoLog').classList.add('hide')},10000)};
 addEventListener('error',e=>{if(A.an)A.notiz('Fehler: '+(e.message||'?')+' ('+String(e.filename||'').split('/').pop()+':'+(e.lineno||0)+')','f')});
 addEventListener('unhandledrejection',e=>{if(A.an)A.notiz('Fehler: '+String(e.reason&&e.reason.message||e.reason).slice(0,140),'f')});
 return A})();
// Es gibt keine Levelauswahl: gespielt wird Level für Level. Der Hauptknopf startet bei Level 1 oder geht im zuletzt erreichten Level weiter.
// Nur in der Testversion bei Claude öffnet fünfmal Tippen auf den Schriftzug die Levelliste zum Testen.
const TESTV=/claude/.test(location.hostname)||window!==top;document.body.classList.toggle('app',!TESTV);let lvlJetzt=0,standJetzt=0;
function stand(){try{const n=+localStorage.getItem('rr-stand');return n>1&&n<11?n:1}catch(e){return 1}}
function merkeStand(n){if(n==standJetzt||AUTO.an)return;standJetzt=n;try{localStorage.setItem('rr-stand',n)}catch(e){}}
function menueKnoepfe(){const n=stand();$('start').textContent=n>1?'Weiter: Level '+n:'Press Start';$('neuB').classList.toggle('hide',n<2)}
function vonVorne(){Ton.init();vollbild();setTimeout(()=>melo(los),120)}
if(TESTV){let z=0,zt=0;document.querySelector('#title h1').addEventListener('click',()=>{const t=Date.now();z=t-zt<700?z+1:1;zt=t;if(z>4)document.body.classList.add('liste')})}
function freiTakt(){const kap=level=='stadt'&&state=='play'?2:level=='nacht'&&window.Nacht&&Nacht.an?Nacht.kapitel:0;if(kap)merkeStand(kap);const n=level=='nacht'&&kap&&Nacht.phase=='story'?0:kap;if(n&&n!=lvlJetzt){lvlJetzt=n;if(window.Nacht)Nacht.eilig=false;setTimeout(alleHolen,n==1?3000:500)}}
function autoRahmen(d){const A=AUTO;A.zeit+=d;let L='';
 if(state=='title'){if(A.zeit>2.5){A.notiz('Zurück im Menü, der Computer hört auf.');A.aus()}return}
 if(state=='melo')L='Start';else if(level=='nacht'&&window.Nacht){const k=Nacht.kapitel,ph=Nacht.phase;L=(ph=='story'?'Film, ':'')+'Level '+k}else if(level=='stadt')L='Level 2';
 const ln=L.replace('Film, ','');if(ln&&ln!='Start'&&ln!=A.lvl){A.lvl=ln;A.notiz(ln+' beginnt')}
 const I=$('autoI');if(I)I.textContent=L+'  '+A.fmt(A.zeit);
 if(!$('end').classList.contains('hide')){A.karte+=d;if(A.karte>3.2){A.karte=-1e9;const w=$('weiter'),h=$('endH').textContent;
   if(!w.classList.contains('hide')){A.notiz(h+', weiter geht es');w.click()}
   else if(h=='Ende'||h.startsWith('Danke')){A.ende=1;A.notiz(`Durchgespielt in ${A.fmt(A.zeit)}: ${A.fehler} Fehler, ${A.haenger} Hänger.`,A.fehler||A.haenger?'h':'i');A.aus()}
   else{A.notiz(`Karte „${h}“, es geht vom letzten Punkt weiter`,'h');$('again').click()}}}else A.karte=0}
// Level 2 von der Seite: Löcher und Hindernisse überspringen, Zombies abschießen
const A2={stuck:0,lx:0,n:0,sx:0,st:0};
function auto2D(dt){A2.n++;const x=p.x/U;let j=0,go=1,f=0,back=0;
 let near=null,nd=1e9;for(const z of Z)if(!z.tot&&z.rise<=0){const d=z.x-p.x;if(Math.abs(d)<Math.abs(nd)){nd=d;near=z}}
 if(near){const a=Math.abs(nd);if(a<560){f=1;go=nd>0?(a>330?1:0):0;if(nd<0&&p.d>0)back=1;if(nd>0&&p.d<0)go=1;if(a<(near.k=='c'?270:105)&&nd>0)back=1}}
 if(go)for(const q of D){const b=DING[q.k].b[0];if(!b)continue;const a=(q.x+b[0]*U)/U;if(x>a-1.0&&x<a+.2)j=1}
 for(const[a,b]of LEVEL.loecher)if(x>a-1.6&&x<b){go=1;back=0;j=x>a-.55?1:j&&x<a-1.4?j:0}
 if(A2.stuck>40){j=1;go=1;back=0;f=A2.stuck%80<20?1:f}
 dr('r',go&&!back?1:0);dr('l',back?1:0);if(j&&p.on)dr('j',0);dr('j',j);dr('f',f);
 A2.stuck=Math.abs(p.x-A2.lx)<.5?A2.stuck+1:0;A2.lx=p.x;
 if(p.x>A2.sx+60){A2.sx=p.x;A2.st=0}else{A2.st+=dt;if(A2.st>60){A2.st=-1e9;AUTO.notiz(`Hängt fest: Level 2 bei Meter ${Math.round(x)}`,'h')}}
 AUTO.tasten(keys)}
$('autoB').addEventListener('click',()=>{Ton.init();vollbild();AUTO.starten();setTimeout(()=>melo(los),120)});
for(const b of document.querySelectorAll('#auto button[data-t]'))b.addEventListener('click',()=>AUTO.tempoSetzen(+b.dataset.t));
$('menuB').addEventListener('click',()=>{try{location.reload()}catch(e){}});
$('autoAus').addEventListener('click',()=>{AUTO.notiz('Du spielst jetzt selbst weiter.');AUTO.aus()});
}
