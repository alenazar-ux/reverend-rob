// Alle Geräusche und die Musik entstehen im Browser (WebAudio), es werden keine Tondateien geladen.
const Ton=(()=>{
 let ac,master,mus,fx,laut,rg,rl,noise,dist,next=0,step=0,on=false,heat=0,timer;
 function init(){
  if(ac){ac.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();
  master=ac.createDynamicsCompressor();master.threshold.value=-14;master.ratio.value=5;master.connect(ac.destination);
  mus=ac.createGain();mus.gain.value=.34;mus.connect(master);fx=ac.createGain();fx.gain.value=.9;fx.connect(master);laut=ac.createGain();laut.gain.value=1.25;const hart=ac.createWaveShaper(),k=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;k[i]=Math.tanh(x*2.1)}hart.curve=k;const lim=ac.createGain();lim.gain.value=.92;laut.connect(hart).connect(lim).connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  dist=ac.createWaveShaper();const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;c[i]=Math.tanh(x*9)}dist.curve=c;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;const g=ac.createGain();g.gain.value=.17;dist.connect(lp).connect(g).connect(mus);
 }
 const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 function osc(type,f,t,d,p,out=fx,f2,a=.004){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,a,p,d);o.connect(g).connect(out);o.start(t);o.stop(t+d+a+.05);return o}
 function nse(t,d,p,type,f,q=1,out=fx,f2,a=.002){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;env(g,t,a,p,d);s.connect(b).connect(g).connect(out);s.start(t,Math.random());s.stop(t+d+a+.05)}
 const duck=(t,d)=>{/*P30T*/const v=mus.gain,sp_=red&&red.buffer&&red.t0!==undefined&&red.t0+red.buffer.duration>t,b=sp_?.12:.34;v.cancelScheduledValues(t);v.setTargetAtTime(b*(1-.62*Math.min(1,d*2)),t,.012);v.setTargetAtTime(b,t+.10+d*.35,.12);if(sp_)v.setTargetAtTime(.34,red.t0+red.buffer.duration,.25)};
 const S={
  schuss(t,p){nse(t,.42,p?1.25:1.0,'lowpass',5200,.7,laut,180);osc('sine',150,t,.30,.85,laut,34);nse(t,.05,.6,'highpass',2500,1,laut);nse(t+.05,.9,.22,'lowpass',900,.6,laut,120,.03)},
  stufe(t,p){nse(t,.05,.42,'lowpass',420+(p||0)*900,1.2);osc('sine',96-(p||0)*80,t,.09,.30,fx,52);for(let i=1;i<4;i++){nse(t+i*.105,.05,.42*.34**i,'lowpass',520,1.2)}nse(t+.015,.05,.09,'bandpass',2100,2.5)},
  zisch(t){nse(t,.9,.55,'bandpass',900,1.1,laut,240,.03);nse(t,.35,.28,'highpass',3200,.8,fx);osc('sine',240,t,.7,.16,laut,60)},
  pump(t){nse(t,.05,.5,'bandpass',1500,3);osc('square',190,t,.03,.09,fx,120);nse(t+.13,.05,.6,'bandpass',2300,3);osc('square',260,t+.13,.03,.09,fx,150)},
  laden(t){nse(t,.04,.35,'bandpass',2600,5);osc('triangle',420,t,.04,.12,fx,240)},
  leer(t){nse(t,.02,.3,'highpass',3000)},
  sprung(t){osc('triangle',150,t,.16,.22,fx,310);nse(t,.12,.12,'bandpass',900,1)},
  land(t){nse(t,.09,.30,'lowpass',420)},
  schritt(t){nse(t,.05,.10,'lowpass',700+Math.random()*300)},
  // Matschen wie zerquetschte Trauben: k = Wucht
  matsch(t,k=1){const R=(a,b)=>a+Math.random()*(b-a);duck(t,.35*k);
   osc('sine',128,t,.20+.34*k,1.5*k,laut,27);osc('triangle',70,t,.22*k+.08,.8*k,laut,30);nse(t,.10+.26*k,2.1*k,'lowpass',3400,.7,laut,130);nse(t+.012,.30*k+.06,1.3*k,'bandpass',430,2.2,laut,120);
   for(let i=0,q=t+.004;i<5+9*k;i++){q+=R(.008,.034);const f=R(320,1500);nse(q,R(.035,.085),R(.7,1.4)*k,'bandpass',f,R(4,9),laut,f*R(.22,.45));if(i%2)osc('sine',R(190,520),q,.034,.55*k,laut,R(700,1500),.002)}
   for(let i=0;i<3*k;i++)nse(t+R(.01,.12),.014,R(.6,1)*k,'highpass',R(2200,4200),1,laut);
   for(let i=0;i<9*k;i++){const q=t+R(.22,.85);osc('sine',R(300,900),q,.028,R(.05,.16)*k,laut,R(900,1800),.002);nse(q,.03,R(.08,.2)*k,'bandpass',R(500,1600),5,laut)}},
  treffer(t){S.matsch(t,.5)},
  platsch(t){S.matsch(t,1.05)},
  glas(t){const R=(a,b)=>a+Math.random()*(b-a);duck(t,.5);nse(t,.28,1.7,'highpass',1700,.7,laut);nse(t,.10,1.2,'lowpass',900,.7,laut,120);for(let i=0;i<46;i++){const q=t+Math.pow(Math.random(),1.7)*1.25;osc('sine',R(2100,7600),q,R(.04,.20),R(.05,.24),laut);if(i%3==0)nse(q,.02,.3,'highpass',5000,1,laut)}},
  knack(t){for(let i=0;i<7;i++){const q=t+Math.random()*.12;nse(q,.02,.8,'highpass',2600,1,laut);osc('sine',2400+Math.random()*3000,q,.07,.2,laut)}osc('sine',150,t,.12,.7,laut,60)},
  klopf(t,k=1){osc('sine',118,t,.16,1.25*k,laut,52);nse(t,.07,.8*k,'lowpass',620,.8,laut,160);for(let i=0;i<4;i++)osc('triangle',900+Math.random()*1500,t+.02+Math.random()*.08,.05,.05*k,laut)},
  donner(t,k=1){nse(t,.25,1.0*k,'lowpass',1500,.5,laut,200);nse(t+.1,2.8,1.25*k,'lowpass',260,.6,laut,48,.12);nse(t+.7,2.2,.7*k,'lowpass',170,.8,laut,40,.3);osc('sine',52,t+.05,1.8,.7*k,laut,24,.05)},
  herz(t){osc('sine',62,t,.13,1.1,laut,40);osc('sine',56,t+.24,.12,.8,laut,36)},
  krach(t){nse(t,.5,1.6,'lowpass',1400,.7,laut,70);osc('sine',90,t,.4,1.3,laut,26);for(let i=0;i<9;i++)nse(t+Math.random()*.3,.05,.7,'bandpass',500+Math.random()*1800,2,laut)},
  // Pferd: Hufe, Schnauben, Wiehern, Sattelzeug
  huf(t,k=1){osc('sine',150+Math.random()*30,t,.07,.62*k,fx,58);nse(t,.045,.75*k,'bandpass',980+Math.random()*500,1.6);nse(t+.012,.06,.30*k,'lowpass',420,.8)},
  schussK(t){nse(t,.05,.9,'highpass',1500,.6,laut);nse(t,.42,.95,'lowpass',1500,.6,laut,160);osc('sine',130,t,.22,.8,laut,42)},
  schwert(t){nse(t,.20,.60,'bandpass',900,1.4,laut,4200,.02);nse(t+.10,.10,.28,'highpass',4200,.8,laut)},
  klang(t){for(const[f,g,d]of[[2130,.22,.55],[3370,.16,.42],[5210,.10,.30],[1290,.14,.35]])osc('triangle',f*(1+Math.random()*.02),t,d,g,laut,f*.985);nse(t,.05,.5,'highpass',3000,.8,laut)},
  surr(t){nse(t,.20,.26,'bandpass',520,2.2,laut,1300,.06)},
  wurf(t){nse(t,.34,.55,'bandpass',700,1.6,laut,2800,.05)},
  ruck(t){nse(t,.09,.55,'lowpass',900,.8,laut,240);osc('sine',150,t,.10,.35,laut,70)},
  raschel(t){for(let i=0;i<7;i++)nse(t+i*.045+Math.random()*.03,.09,.34*(1-i/9),'highpass',2300+Math.random()*1800,.7,laut)},
  funk(t){nse(t,.05,.55,'bandpass',2400,.8,laut);nse(t+.05,.42,.30,'bandpass',1700,.6,laut,2600,.02);nse(t+.50,.03,.5,'bandpass',2100,.9,laut);osc('square',1240,t+.02,.05,.10,laut)},
  schnauben(t){for(let i=0;i<16;i++)nse(t+i*.036,.032,.62*(1-i/20),'bandpass',620+Math.random()*260,1.1,laut);nse(t,.62,.55,'lowpass',900,.7,laut,280,.03)},
  wiehern(t,k=1){for(let i=0;i<24;i++){const u=i/24,f=(u<.18?760+u*3600:1410-(u-.18)*980)*(1+.07*Math.sin(i*2.3));osc('sawtooth',f*k,t+i*.052,.060,.20*(1-u*.65),laut,f*k*.90);osc('square',f*k*.5,t+i*.052,.055,.10*(1-u*.6),laut)}nse(t,1.25,.28,'bandpass',1900,1.2,laut,900,.05)},
  sattel(t){for(let i=0;i<5;i++)osc('sawtooth',210-i*22,t+i*.07,.06,.10,laut,150);nse(t,.3,.3,'bandpass',500,1.4,laut,260,.04)},
  // Motorrad: Kickstarter, Fehlzündung, Aufprall
  kick(t){nse(t,.16,.7,'bandpass',420,1.4,laut,180,.02);for(let i=0;i<7;i++)nse(t+.04+i*.028,.02,.35,'bandpass',1500-i*110,4,laut);for(let i=0;i<4;i++){osc('sawtooth',62-i*6,t+.10+i*.10,.09,.5-.09*i,laut,38);nse(t+.10+i*.10,.08,.6-.12*i,'lowpass',420,1,laut,120)}},
  knall(t,k=1){nse(t,.20,1.7*k,'lowpass',4200,.7,laut,160);osc('sine',170,t,.16,1.3*k,laut,40);nse(t+.03,.35,.35*k,'lowpass',700,.7,laut,120)},
  rumms(t,k=1){osc('sine',92,t,.26,1.7*k,laut,28);nse(t,.12,1.3*k,'lowpass',1300,.8,laut,140);for(let i=0;i<6;i++)nse(t+.02+Math.random()*.12,.03,.5*k,'bandpass',900+Math.random()*2200,3,laut)},
  blech(t){nse(t,.5,1.5,'bandpass',1500,.8,laut,320);osc('square',210,t,.22,.5,laut,70);for(let i=0;i<14;i++)osc('triangle',700+Math.random()*3200,t+Math.random()*.35,.09,.16,laut)},
  aua(t){const o=osc('sawtooth',165,t,.26,.0001,fx,105);const b=ac.createBiquadFilter(),g=ac.createGain();b.type='bandpass';b.frequency.value=720;b.Q.value=3;env(g,t,.01,.75,.24);o.disconnect();o.connect(b).connect(g).connect(fx);nse(t,.10,.4,'lowpass',900)},
  pling(t){osc('sine',1318,t,.16,.28);osc('sine',1976,t+.07,.30,.28)},
  bumm(t){nse(t,1.1,1.5,'lowpass',3200,.6,fx,70);osc('sine',95,t,.8,1.3,fx,24);nse(t+.08,.5,.5,'bandpass',500,.6,fx,120)},
  // Autos: Hupe, Reifen, Vorbeifahrt, Explosion, Rückwärtspiepsen, Netz
  hupe(t,k=1){for(const f of[392,494]){const o=osc('sawtooth',f*k,t,.62,.30,laut,f*k*.985);osc('square',f*k,t,.60,.12,laut)}},
  bremse(t){for(let i=0;i<3;i++){const f=1180+i*260;osc('sawtooth',f,t+i*.03,.72,.10,laut,f*.74)}nse(t,.8,.75,'bandpass',2300,5,laut,1300,.03);nse(t,.7,.35,'lowpass',500,1,laut,160)},
  vorbei(t){nse(t,.7,1.1,'bandpass',900,.8,laut,240,.04);osc('sawtooth',170,t,.6,.5,laut,70)},
  explo(t){nse(t,1.6,2.3,'lowpass',5200,.6,laut,60);osc('sine',88,t,1.1,2.0,laut,20);nse(t+.04,.9,.9,'bandpass',420,.6,laut,90);for(let i=0;i<16;i++)osc('triangle',500+Math.random()*2600,t+.18+Math.random()*.9,.07,.10,laut)},
  blech_(t){nse(t,.10,.9,'bandpass',2100,1.6,laut,900);osc('square',320+Math.random()*140,t,.09,.20,laut,130)},
  pieps(t){osc('square',1050,t,.20,.09,laut)},
  netz(t){nse(t,.45,.8,'bandpass',700,1.1,laut,2400,.05)},
  // Fähre: Autoalarm, Kette, berstende Tür
  alarm(t){for(let i=0;i<2;i++)osc('square',i?740:980,t+i*.28,.26,.11,laut)},
  kette(t){for(let i=0;i<11;i++){const u=t+i*.045+Math.random()*.02;osc('triangle',900+Math.random()*1900,u,.07,.16,laut);nse(u,.03,.35,'bandpass',2400+Math.random()*1500,6,laut)}},
  holz(t){for(let i=0;i<9;i++)nse(t+Math.random()*.18,.05,.9,'bandpass',380+Math.random()*900,3.5,laut,180);osc('sine',120,t,.2,1.1,laut,38)},
  // Insel: Kirchenglocke, Feuerwerk, Rakete, rollendes Fass, aufbrechende Erde
  glocke(t){for(const[f,v,d]of[[131,.50,4.2],[262,.34,3.4],[314,.26,2.8],[393,.20,2.4],[523,.15,1.9],[698,.09,1.3],[1108,.05,.8]])osc('sine',f*(1+Math.random()*.002),t,d,v,laut,f*.998,.004);nse(t,.05,.5,'bandpass',1400,2,laut)},
  puff(t,v=1){osc('sine',120,t,.35,1.1*v,laut,34);nse(t,.42,1.0*v,'lowpass',2600,.7,laut,130);for(let i=0;i<18;i++)nse(t+.18+Math.random()*.75,.025,.42*v,'highpass',3600+Math.random()*3200,2,laut)},
  zisch8(t){nse(t,.7,.7,'bandpass',2600,1.4,laut,5200,.03);osc('sine',900,t,.55,.12,laut,2300)},
  rumpel(t,v=1){osc('sine',74,t,.16,.9*v,laut,44);nse(t,.10,.6*v,'bandpass',300,1.6,laut,160)},
  erde(t){nse(t,.8,1.2,'lowpass',620,.9,laut,120,.03);osc('sine',62,t,.5,1.0,laut,30);for(let i=0;i<7;i++)nse(t+.1+Math.random()*.6,.05,.5,'bandpass',420+Math.random()*700,3,laut)},
  // Stadt: Pfiff, knackendes Feuer, Schüsse der anderen Gruppen, Schlaflied aus dem Lautsprecher
  pfiff(t){osc('sine',1500,t,.16,.42,laut,2350);osc('sine',2350,t+.17,.42,.46,laut,1450,.01);nse(t,.55,.16,'bandpass',2300,5,laut)},
  knack(t){for(let i=0;i<3;i++)nse(t+Math.random()*.10,.014,.30*Math.random()+.08,'highpass',1800+Math.random()*2600,2,laut)},
  schussF(t){nse(t,.04,.30,'highpass',1700,.6,laut);nse(t,.34,.42,'lowpass',1100,.6,laut,150);osc('sine',120,t,.16,.30,laut,44)},
  summ(t,f=330){osc('sine',f,t,.52,.13,laut,f*.992,.06);osc('triangle',f*2,t,.50,.035,laut,f*1.99,.06);nse(t,.5,.03,'bandpass',1200,1,laut)},
  // Pumpgun-Bums, Prankenhieb, Biss, zerspringende Flasche
  wumms(t,k=1){osc('sine',82,t,.40,1.5*k,laut,36);osc('triangle',55,t,.30,.6*k,laut,32);nse(t,.22,.85*k,'lowpass',720,.7,laut,90)},
  kratz(t){nse(t,.16,.9,'bandpass',2600,2.2,laut,900,.01);nse(t+.07,.14,.7,'bandpass',3400,2.5,laut,1200,.01);nse(t+.13,.12,.5,'bandpass',2900,2.5,laut,1000,.01)},
  biss(t){for(let i=0;i<5;i++){const q=t+Math.random()*.09;nse(q,.03,.9,'bandpass',1400+Math.random()*1800,3,laut)}nse(t,.18,.8,'lowpass',500,.8,laut,160);osc('sine',140,t,.14,.8,laut,60)},
  flasche(t,k=1){nse(t,.12,1.1*k,'highpass',2400,.8,laut);for(let i=0;i<12;i++){const q=t+Math.random()*.35;osc('sine',2600+Math.random()*5200,q,.04+Math.random()*.1,(.10+Math.random()*.14)*k,laut)}},
  huelse(t){osc('triangle',2300+Math.random()*700,t,.05,.045);osc('triangle',2900,t+.07,.04,.025)},
  ping(t){[523,784,1047,1568].forEach((f,i)=>osc('sine',f,t+i*.05,1.3,.22));osc('triangle',2093,t+.2,1.1,.07)},
  sieg(t){[392,523,659,784,1047].forEach((f,i)=>{osc('sawtooth',f,t+i*.13,.4,.10);osc('triangle',f/2,t+i*.13,.5,.2)})},
  tot(t){[196,185,165,123].forEach((f,i)=>osc('sawtooth',f,t+i*.28,.6,.13))},
  stoehn(t,p=1,vol=.5){const d=.6+Math.random()*.8,f=(62+Math.random()*46)*p,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),m=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(1.15+Math.random()*.35),t+d*.4);o.frequency.linearRampToValueAtTime(f*.72,t+d);l.frequency.value=17+Math.random()*16;lg.gain.value=f*.13;l.connect(lg).connect(o.frequency);
   [[430+Math.random()*220,5,1],[1050+Math.random()*350,8,.5],[2300,9,.16]].forEach(([q,Q,a])=>{const b=ac.createBiquadFilter(),k=ac.createGain();b.type='bandpass';b.frequency.setValueAtTime(q*1.15,t);b.frequency.linearRampToValueAtTime(q*.72,t+d);b.Q.value=Q;k.gain.value=a;o.connect(b).connect(k).connect(m)});
   env(g,t,.12,vol*3.6,d);m.connect(g).connect(laut);nse(t+.05,d*.8,vol*.13,'bandpass',780,3,fx,420,.1);o.start(t);l.start(t);o.stop(t+d+.3);l.stop(t+d+.3)}
 };
 function play(n,...a){if(ac&&ac.state==='running')try{S[n](ac.currentTime+.001,...a)}catch(e){}}
 // Musik: 132 Schläge, e-Moll, verzerrter Bass, Schlagzeug, Fläche. heat 0..1 macht sie wilder.
 const root=[82.4,82.4,65.4,73.4,82.4,82.4,98,61.7],rf=[1,0,1,0,0,1,1,0,1,0,1,0,0,1,0,1],iv=[1,0,1,0,0,1.189,1,0,1,0,1.335,0,0,1.189,0,1];
 function tick(){if(!on||!ac)return;const sp=60/132/4;while(next<ac.currentTime+.18){const s=step%16,bar=(step>>4)%8,t=next,r=root[bar];
   if(rf[s]){const o=osc('sawtooth',r*iv[s],t,s%4==0?.17:.10,.75,dist);osc('sawtooth',r*iv[s]*1.5,t,.10,.42,dist)}
   if(s%8==0||(heat>.4&&s==6)||(bar%2&&s==10)){osc('sine',150,t,.16,1.0,mus,42);nse(t,.02,.3,'lowpass',2000,1,mus)}
   if(s==4||s==12||(heat>.6&&bar%4==3&&s>12)){nse(t,.15,.62,'bandpass',1900,.7,mus);osc('triangle',210,t,.09,.35,mus,120)}
   if(s%2==0||heat>.5)nse(t,.03,s%4==2?.24:.12,'highpass',7600,1,mus);
   if(s==0){[2,2.378,3].forEach(m=>osc('triangle',r*m,t,sp*15,.085,mus,0,.2));if(bar%4==0)nse(t,.9,.25,'highpass',5000,1,mus)}
   if(heat>.3&&(s==0||s==3||s==6||s==11)){const m=[4,4.756,6,5.34][(step>>2)%4];osc('square',r*m,t,.13,.055,mus)}
   if(bar==7&&s>=12)osc('sine',190-s*8,t,.10,.5,mus,70);
   next+=sp;step++}}
 function music(v){on=v;clearInterval(timer);if(v&&ac){next=ac.currentTime+.06;timer=setInterval(tick,45)}}
 // Regenrauschen: v = Lautstärke, innen = dumpf hinter Glas
 function regen(v,innen){if(!ac)return;if(!rg){const n=ac.createBufferSource();n.buffer=noise;n.loop=true;rl=ac.createBiquadFilter();rl.type='lowpass';rl.frequency.value=600;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;rg=ac.createGain();rg.gain.value=0;rd=ac.createGain();rd.gain.value=1;n.connect(hp).connect(rl).connect(rg).connect(rd).connect(master);n.start()}rg.gain.setTargetAtTime(v,ac.currentTime,.4);rl.frequency.setTargetAtTime(innen?520:5200,ac.currentTime,.15)}

 // Motor: tiefe Säge mit Zündstößen. Dreht 0..1, holpert bei kaputt. v = 0 schaltet ab.
 let mo=null;function motor(v,dreh=0,holper=0){if(!ac)return;if(!mo){if(!v)return;const a=ac.createOscillator(),b=ac.createOscillator(),n=ac.createBufferSource(),l=ac.createOscillator(),lg=ac.createGain(),am=ac.createGain(),f=ac.createBiquadFilter(),ng=ac.createGain(),nf=ac.createBiquadFilter(),g=ac.createGain(),w=ac.createWaveShaper(),k=new Float32Array(512);for(let i=0;i<512;i++){const x=i/256-1;k[i]=Math.tanh(x*3.2)}w.curve=k;a.type='sawtooth';b.type='square';n.buffer=noise;n.loop=true;f.type='lowpass';nf.type='bandpass';nf.Q.value=.8;g.gain.value=0;am.gain.value=.55;lg.gain.value=.45;l.type='sawtooth';l.connect(lg).connect(am.gain);const bg=ac.createGain();bg.gain.value=.35;a.connect(w);b.connect(bg).connect(w);n.connect(nf).connect(ng).connect(w);w.connect(f).connect(am).connect(g).connect(fx);for(const q of[a,b,n,l])q.start();mo={a,b,n,l,f,nf,ng,g}}
  const t=ac.currentTime,h=(27+dreh*52)*(1-holper*.35),S_=(q,x,c=.05)=>q.setTargetAtTime(x,t,c);S_(mo.a.frequency,h*2);S_(mo.b.frequency,h);S_(mo.l.frequency,h*.5,.03);S_(mo.f.frequency,260+dreh*900);S_(mo.nf.frequency,500+dreh*900);S_(mo.ng.gain,.35+holper*.6);S_(mo.g.gain,v*(.34-holper*.18)*(.8+dreh*.35),holper?.015:.07)}
 // Sprachaufnahmen: stimmen/01.mp3 und so weiter
 const sp={};let red=null,rd=null;/*P24T*//*P29T*/const roh={},lru=[],warte={},BUD=180;let budS=0;/*P31T*/let PK={};const BU={};function paket(p){PK=p||{}}function buendel(m){if(!BU[m])BU[m]=fetch('stimmen/'+m+'.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(b=>{if(!b)delete BU[m];return b});return BU[m]}async function holen(n){if(roh[n])return roh[n];const q=PK[n];if(q){const b=await buendel(q[0]);return b?b.slice(q[1],q[1]+q[2]):null}try{const r=await fetch('stimmen/'+String(n).padStart(2,'0')+'.mp3');if(r.ok)roh[n]=await r.arrayBuffer()}catch(e){}return roh[n]}function vorladen(L){if(!ac)return;const M=[...new Set(L.map(n=>PK[n]&&PK[n][0]).filter(Boolean))];M.forEach(buendel);const R_=L.filter(n=>!PK[n]);(async()=>{for(let i=0;i<R_.length;i+=6)await Promise.all(R_.slice(i,i+6).map(holen))})()}function anfassen(n){const i=lru.indexOf(n);if(i>=0){lru.splice(i,1);lru.push(n)}}function platz(B){while(budS>BUD){const k=lru.find(n=>!B.includes(n)&&!(red&&red.n===n));if(k===undefined)break;lru.splice(lru.indexOf(k),1);budS-=sp[k].duration;delete sp[k]}}function bereit(L){if(!ac)return Promise.resolve();return Promise.all(L.map(n=>{if(sp[n]){anfassen(n);return null}if(warte[n])return warte[n];return warte[n]=(async()=>{const b=await holen(n);if(b&&!sp[n]){try{const d=await ac.decodeAudioData(b.slice(0));sp[n]=d;budS+=d.duration;lru.push(n);platz(L)}catch(e){}}delete warte[n]})()}))}function hat(n){return!!sp[n]}
 function stumm(){if(red){const q=red,t=ac.currentTime;try{q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.025);q.stop(t+.15)}catch(e){}red=null}}
 function stimmeZeit(){return red&&ac?ac.currentTime-red.t0-(ac.outputLatency||ac.baseLatency||0):-1}
 function stimme(n){if(!ac)return 0;if(!sp[n]){bereit([n]);return 0}anfassen(n);stumm();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=sp[n];s.n=n;g.gain.value=1.5;s.connect(g).connect(master);s.start();red=s;const t=ac.currentTime;s.t0=t;s.g=g;s.onended=()=>{if(red===s)red=null};if(rd){rd.gain.cancelScheduledValues(t);rd.gain.setTargetAtTime(.3,t,.08)/*P40T*/;rd.gain.setTargetAtTime(1,t+s.buffer.duration,.4)}mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(.12,t,.05);mus.gain.setTargetAtTime(.34,t+s.buffer.duration,.25);return s.buffer.duration}
 return{init,play,music,regen,motor,vorladen,paket,bereit,hat,stimme,stumm,stimmeZeit,heat:v=>heat=v,stop(){ac&&ac.suspend()},go(){ac&&ac.resume()}}
})();
