'use strict';
// Level 10, Kapitel 2: Zimmer neun. Das Krankenhaus von innen: Eingangshalle, Flur der Station C, Stationszimmer, roter Flur, Zimmer 9 mit der Maschine. Gleiche Schnittstelle wie die anderen Welten.
window.Zehn=(()=>{
const B='bilder/',NL=6,ENDE=-116,HALLE=-14,F1=-56,ST=-72,RAUM=-108,RW=-138,MZ=-133.0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let N,T3,sz=null,A,D,u,LA=[],glo=[],med=[],TU=[],seed=10,KAM=null,MI=-69.5,strom=1,sT=0,tanks=[],misch=null,flg9=[],schl=[],regenM=null,regenA=0,hoe=[],dawn=0,gold=0,fixM=[],notL=[],FEN=[],lache=[],bett=[],blitzW=0;
const R=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647};
const CX=()=>0,CY=()=>0,GY=()=>0,auf=()=>false,HU=[],GAP=[],MP=[0,-125],ZP=0,KH=0;
const WB=z=>z>HALLE?6.6:z>F1?3.2:z>ST?5.4:z>RAUM?3.2:7.2,DH=z=>z>HALLE?4.4:z>RAUM?3.1:4.6;
const SEG=[[14,4.0],[HALLE+2.6,4.0],[HALLE-.2,2.25],[F1+.2,2.25],[F1-1.6,3.9],[ST+2.0,3.9],[ST+.35,1.2],[ST-.6,1.2],[ST-2.4,2.25],[RAUM+2.0,2.25],[RAUM+.35,.95],[RAUM-.6,.95],[RAUM-2.8,4.8],[-160,4.8]];
const BR=z=>{if(z>=SEG[0][0])return SEG[0][1];for(let i=0;i<SEG.length-1;i++){const a=SEG[i],b=SEG[i+1];if(z<=a[0]&&z>=b[0]){const t=(a[0]-z)/(a[0]-b[0]);return lerp(a[1],b[1],t*t*(3-2*t))}}return 4.8};
async function liste(){D=await(await fetch(B+'zehn.json')).json();A=D.atlas;const L=['s10'];for(const i of D.nv)L.push('v'+i);for(const k of D.bilder||[])L.push(k);return L}
const tx=(n,s=true)=>N.tex[n]||N.mkTex(n,s);
const KOPF=`precision highp float;uniform vec3 uF,uA,uC,uM;uniform vec4 uL[${NL}];uniform vec3 uK[${NL}];uniform float uD,uMf,uT;vec3 lin(vec3 c){return pow(c,vec3(2.2));}
 vec3 dunst(vec3 c,vec3 p){float d=length(p-uC);return mix(c,uF,1.-exp(-uD*uD*d*d));}
 float blutM(float z){return smoothstep(-70.,-80.,z)*.55+smoothstep(-104.,-112.,z)*.30+smoothstep(-2.,-9.,z)*smoothstep(-16.,-11.,z)*.2;}
 vec3 licht(vec3 n,vec3 p){vec3 s=uA*(.66+.34*n.y);for(int i=0;i<${NL};i++){vec3 e=uL[i].xyz-p;float d2=dot(e,e)+.05;float l=max(dot(n,e)*inversesqrt(d2),0.)*.78+.22;s+=uK[i]*uL[i].w*l/(1.+d2*.30);}vec3 e=p-uM;s+=vec3(3.0,1.9,.9)*uMf*exp(-dot(e,e)*.08)*(max(dot(n,normalize(uM-p+vec3(0.,.001,0.))),0.)*.7+.3);return s;}`;
const ENDE_='gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n';
const stoff=(vs,fs,extra={},o={})=>new T3.ShaderMaterial(Object.assign({uniforms:Object.assign({},u,extra),vertexShader:vs,fragmentShader:KOPF+fs},o));
const netz=()=>({p:[],u:[],c:[],n:[],i:[]});
function fest(n,mat,ro=0,par=null){const q=new T3.BufferGeometry(),F=(k,a,z)=>q.setAttribute(k,new T3.Float32BufferAttribute(a,z));F('position',n.p,3);F('uv',n.u,2);F('color',n.c,3);F('normal',n.n,3);q.setIndex(n.i);const m=new T3.Mesh(q,mat);m.frustumCulled=false;m.renderOrder=ro;(par||sz).add(m);return m}
const kreuz=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2],n=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
function eck(n,P,U,c=[1,1,1],f=[1,1,1,1],nor=null){const k=n.p.length/3,N_=nor||kreuz(P[0],P[1],P[2]);P.forEach((q,i)=>{n.p.push(...q);n.u.push(...U[i]);n.c.push(c[0]*f[i],c[1]*f[i],c[2]*f[i]);n.n.push(...N_)});n.i.push(k,k+1,k+2,k,k+2,k+3)}
const uv=(name,a=0,b=1,c=0,d=1)=>{const f=A[name],S=A.size,H=A.hoch||S,X=t=>(f[0]+1+(f[2]-2)*t)/S,Y=t=>1-(f[1]+1+(f[3]-2)*(1-t))/H;return[[X(a),Y(c)],[X(b),Y(c)],[X(b),Y(d)],[X(a),Y(d)]]};
const ort=(x,y,z,w=0)=>{const c=Math.cos(w),s=Math.sin(w);return(a,b,d)=>[x+a*c+d*s,y+b,z-a*s+d*c]};
function kiste(n,O,x0,x1,y0,y1,z0,z1,T,c=[1,1,1],s='vrlo',U_){const Q=(P,f)=>eck(n,P.map(q=>O(...q)),U_||uv(T),c,f);if(s.includes('v'))Q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[.75,.75,1,1]);if(s.includes('h'))Q([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[.75,.75,1,1]);if(s.includes('r'))Q([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[.75,.75,1,1]);if(s.includes('l'))Q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[.75,.75,1,1]);if(s.includes('o'))Q([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]);if(s.includes('u'))Q([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[.6,.6,.6,.6])}
const lampe=(x,y,z,w,c,typ='n',o={})=>{const q=Object.assign({x,y,z,w,c,typ,f:R(0,9),an:1},o);LA.push(q);return q};
function glanz(x,y,z,s,c,o,la,typ){const m=N.schild(N.tex.gl,s,s,x,y-s/2,z,{add:true,c,at:0,ro:6,fog:false});m.material.opacity=o;glo.push({m,o,la,typ});return m}
// ---------- Stoffe
const VS='attribute vec3 color;varying vec3 vP,vC,vN;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vU=uv;vC=color;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
const VSW='varying vec3 vP,vN;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}';
const FSA=`varying vec3 vP,vC,vN;varying vec2 vU;uniform sampler2D tM;void main(){vec4 t=texture2D(tM,vU);if(t.a<.42)discard;vec3 k=lin(t.rgb)*vC;vec3 c=k*licht(normalize(vN),vP);c=dunst(c,vP);${ENDE_}}`;
// Wand: unten Fliesen bis 1,45 m (im Zimmer 9 bis 2,1 m, weiß), Stoßleiste, darüber Farbe mit Wasserflecken, Dreck und Blut. Alles in Weltkoordinaten, nichts verzerrt.
const FSWand=`varying vec3 vP,vN;uniform sampler2D tS;void main(){vec3 n=normalize(vN);float u=abs(n.x)>.5?vP.z:vP.x,v=vP.y;vec2 q=vec2(u,v);vec3 a=texture2D(tS,q/2.7).rgb,b=texture2D(tS,q/.8+.3).rgb,d=texture2D(tS,q/9.+.6).rgb;
 float raum=step(vP.z,-108.2),FH=mix(1.45,2.1,raum);vec2 g=q/.15;vec2 f=abs(fract(g)-.5);float fu=smoothstep(.47,.42,max(f.x,f.y));float r=fract(sin(dot(floor(g),vec2(12.99,78.2)))*43758.5);
 vec3 fl=mix(mix(vec3(.60,.69,.64),vec3(.72,.79,.74),r*.5+a.r*.3),mix(vec3(.80,.81,.80),vec3(.88,.88,.86),r),raum)*(.84+.26*b.g);fl=mix(vec3(.33,.33,.30),fl,fu);
 float spr=step(.94,fract(sin(dot(floor(g),vec2(7.1,3.3)))*9187.3));fl=mix(fl,vec3(.20,.19,.17),spr*.75);
 vec3 fa=mix(vec3(.50,.55,.50),vec3(.60,.64,.58),a.g*.6+b.r*.4);float fleck=smoothstep(.55,.75,d.r*.7+a.b*.4);fa=mix(fa,fa*vec3(.62,.55,.42),fleck*smoothstep(1.4,3.4,v)*.85);
 float ab_=smoothstep(.70,.78,d.g*.6+b.b*.5);fa=mix(fa,vec3(.34,.32,.29)*(.8+.4*b.r),ab_*.85);vec3 k=v<FH?fl:fa;
 float lei=step(.88,v)*step(v,1.0)*(1.-raum);k=mix(k,vec3(.44,.42,.38)*(.8+.3*b.r),lei);k=mix(k,k*.5,step(1.,v)*step(v,1.025)*(1.-raum));
 k*=mix(.42,1.,smoothstep(0.,.5,v));k=mix(k,vec3(.11,.10,.09),smoothstep(.55,.85,d.b*.6+a.r*.5)*smoothstep(1.,.0,v)*.85);
 float bl=smoothstep(.70,.76,d.g*.50+a.g*.30+b.b*.20+blutM(vP.z)*.28);k=mix(k,vec3(.30,.02,.015)*(.45+b.r),bl*smoothstep(2.7,.5,v)*.92);
 vec3 c=lin(k)*licht(n,vP);c=dunst(c,vP);${ENDE_}}`;
const FSBoden=`varying vec3 vP,vN;uniform sampler2D tS;void main(){vec2 q=vP.xz;vec3 a=texture2D(tS,q/3.1).rgb,b=texture2D(tS,q/.9+.3).rgb,d=texture2D(tS,q/12.+.6).rgb;
 vec2 g=q/.6;vec2 f=abs(fract(g)-.5);float fu=smoothstep(.49,.462,max(f.x,f.y));float r=fract(sin(dot(floor(g),vec2(12.99,78.2)))*43758.5);float halle=step(-14.,vP.z)+step(vP.z,-56.)*step(-72.,vP.z),raum=step(vP.z,-108.);
 vec3 t1=mix(vec3(.55,.58,.54),vec3(.63,.65,.60),r),t2=mix(vec3(.78,.78,.75),vec3(.40,.42,.44),step(.5,fract((floor(g.x)+floor(g.y))*.5))),t3=mix(vec3(.68,.70,.70),vec3(.77,.79,.79),r);
 vec3 k=mix(mix(t1,t2,halle),t3,raum)*(.78+.30*b.g+.12*a.r);k=mix(vec3(.24,.24,.22),k,fu);k=mix(k,k*vec3(.55,.52,.46),smoothstep(.45,.75,d.r*.7+a.b*.4)*.85);
 float bs=texture2D(tS,vec2(q.x*2.4,q.y*.30)/4.).g*.6+texture2D(tS,q/2.).b*.4;float bl=smoothstep(.63,.70,bs+blutM(vP.z)*.24)*(1.-smoothstep(1.6,3.4,abs(q.x)));k=mix(k,vec3(.22,.012,.01),bl*.92);
 float nass=max(smoothstep(.55,.7,d.b*.6+a.g*.5),bl*.8);vec3 n=normalize(vec3((a.r-.5)*.06,1.,(a.b-.5)*.06));vec3 V=normalize(uC-vP);vec3 c=lin(k)*licht(n,vP);
 for(int i=0;i<${NL};i++){vec3 e=uL[i].xyz-vP;vec3 L=normalize(e);vec3 H=normalize(L+V);c+=uK[i]*uL[i].w*pow(max(dot(n,H),0.),mix(28.,150.,nass))*mix(.05,.55,nass)/(1.+dot(e,e)*.04);}
 c=dunst(c,vP);${ENDE_}}`;
const FSDecke=`varying vec3 vP,vN;uniform sampler2D tS;void main(){vec2 q=vP.xz;vec3 a=texture2D(tS,q/2.5).rgb,b=texture2D(tS,q/.7).rgb;vec2 g=q/.6;vec2 f=abs(fract(g)-.5);float fu=smoothstep(.49,.44,max(f.x,f.y));float r=fract(sin(dot(floor(g),vec2(12.99,78.2)))*43758.5);
 vec3 k=mix(vec3(.62,.62,.58),vec3(.70,.70,.66),r)*(.8+.3*b.r);k=mix(vec3(.30,.30,.30),k,fu);k=mix(k,vec3(.015,.015,.015),step(.91,r));k=mix(k,k*vec3(.55,.45,.30),smoothstep(.55,.8,a.g*.7+b.b*.3)*.9);
 vec3 c=lin(k)*licht(vec3(0.,-1.,0.),vP);c=dunst(c,vP);${ENDE_}}`;
const FSMetall=`varying vec3 vP,vN;uniform sampler2D tS;uniform vec3 uTon;void main(){vec3 n=normalize(vN);vec3 a=texture2D(tS,vP.xy*.9+vP.zx*.4).rgb,b=texture2D(tS,vP.zy*3.1).rgb;vec3 k=uTon*(.70+.30*a.r)*(.85+.2*b.g);k=mix(k,vec3(.20,.12,.08),smoothstep(.62,.80,a.b*.6+b.r*.5)*.7);
 vec3 V=normalize(uC-vP);vec3 c=lin(k)*licht(n,vP)*.8;for(int i=0;i<${NL};i++){vec3 e=uL[i].xyz-vP;vec3 H=normalize(normalize(e)+V);c+=uK[i]*uL[i].w*pow(max(dot(n,H),0.),40.)*.35/(1.+dot(e,e)*.06);}c=dunst(c,vP);${ENDE_}}`;
// Leuchtröhren, Notlichter, Schilder: leuchten selbst
const FSLeucht=`varying vec3 vP,vC,vN;varying vec2 vU;uniform sampler2D tM;uniform float uHell;void main(){vec4 t=texture2D(tM,vU);if(t.a<.42)discard;vec3 c=lin(t.rgb)*vC*uHell;c=dunst(c,vP);${ENDE_}}`;
// Blut im Tank: dunkel, wirbelt, Blasen steigen, glüht von innen. Über dem Pegel abgeschnitten.
const FSBlut=`varying vec3 vP,vN;uniform sampler2D tS;uniform float uLv,uY0,uH,uGl;uniform vec3 uFarb;void main(){if(vP.y>uY0+uH*uLv)discard;vec3 n=normalize(vN);vec2 q=vec2(vP.x*1.7+vP.z*1.3,vP.y*.8-uT*.18);vec3 a=texture2D(tS,q).rgb,b=texture2D(tS,q*2.3+vec2(.3,-uT*.25)).rgb;
 float wirbel=a.r*.6+b.g*.4;vec3 k=mix(uFarb*.35,uFarb,wirbel);vec2 bq=vec2(vP.x*9.+vP.z*7.,vP.y*5.-uT*1.6);float bla=smoothstep(.80,.86,texture2D(tS,bq/6.).b);k+=uFarb*bla*1.4;
 vec3 V_=normalize(uC-vP);float rund=pow(abs(dot(n,V_)),.7),rand=pow(1.-abs(dot(n,V_)),2.);vec3 c=lin(k)*(licht(n,vP)*.55+uGl*(1.1+.25*sin(uT*2.1)))*(.30+.70*rund)+lin(uFarb)*rand*.35*uGl;float top=smoothstep(.06,.0,abs(vP.y-(uY0+uH*uLv)));c+=lin(uFarb)*top*1.2*uGl;c=dunst(c,vP);${ENDE_}}`;
// Glas: Kantenlicht, Spiegelung der Lampen, Sprünge
const FSGlas=`varying vec3 vP,vN;uniform sampler2D tS;uniform float uRi,uAl;void main(){vec3 n=normalize(vN);vec3 V=normalize(uC-vP);float fr=pow(1.-abs(dot(n,V)),3.);vec3 c=vec3(.55,.62,.66)*fr*.9;for(int i=0;i<${NL};i++){vec3 e=uL[i].xyz-vP;vec3 H=normalize(normalize(e)+V);c+=uK[i]*uL[i].w*pow(max(abs(dot(n,H)),0.),90.)*1.2/(1.+dot(e,e)*.05);}
 vec2 q=vec2(atan(vP.x,vP.z)*1.3+vP.x,vP.y*1.6);float s=texture2D(tS,q*.6).g,s2=texture2D(tS,q*1.7+.4).r;float riss=smoothstep(.035,.0,abs(s-.5+.12*(s2-.5)))*step(.01,uRi)*smoothstep(1.-uRi,1.2-uRi,s2+.25);c+=vec3(.9,.92,.95)*riss*1.4;
 vec3 L1=normalize(vec3(-.55,.0,1.)),L2=normalize(vec3(.6,0.,1.));float st=smoothstep(.955,.99,dot(normalize(vec3(n.x,0.,n.z)),L1))+.5*smoothstep(.975,.995,dot(normalize(vec3(n.x,0.,n.z)),L2));c+=vec3(.75,.80,.85)*st*1.1;float a=clamp(.10+fr*.55+riss*.8+st*.6,0.,1.)*uAl;gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`;
// ---------- Bau
function bauen(){if(sz)return sz;N=Nacht.werk;T3=N.T3;Object.assign(N.J,window.Fuenf&&Fuenf.D?Fuenf.D.spr:{},window.Acht&&Acht.D?Acht.D.spr:{},window.Neun&&Neun.D?Neun.D.spr:{},D.spr);for(const i of D.nv)tx('v'+i);sz=new T3.Scene();const nu=[...Array(NL).keys()];
 u={uF:{value:new T3.Color()},uA:{value:new T3.Vector3(.2,.2,.2)},uC:{value:new T3.Vector3()},uM:{value:new T3.Vector3()},uD:{value:.03},uMf:{value:0},uT:{value:0},uL:{value:nu.map(()=>new T3.Vector4(0,-99,0,0))},uK:{value:nu.map(()=>new T3.Vector3(1,1,1))}};
 const alt=N.sz;N.sz=sz;const tS=tx('r_str',false);tS.wrapS=tS.wrapT=T3.RepeatWrapping;const S={tS:{value:tS}},t10=tx('s10');t10.anisotropy=4;
 const mA=stoff(VS,FSA,{tM:{value:t10}},{side:T3.DoubleSide}),mW=stoff(VSW,FSWand,S,{side:T3.DoubleSide}),mL=()=>stoff(VS,FSLeucht,{tM:{value:t10},uHell:{value:1}},{side:T3.DoubleSide});
 const nW=netz(),nA=netz(),nR=netz(),nN=netz(),nS=netz();
 // Boden und Decken
 {const q=new T3.PlaneGeometry(16.4,152,1,1);q.rotateX(-Math.PI/2);q.translate(0,0,12-76);const m=new T3.Mesh(q,stoff(VSW,FSBoden,S));m.frustumCulled=false;m.renderOrder=1;sz.add(m)}
 for(const[z0,z1,y,w]of[[12.2,HALLE,4.4,6.7],[HALLE,F1,3.1,3.3],[F1,ST,3.1,5.5],[ST,RAUM,3.1,3.3],[RAUM,RW,4.6,7.3]]){const q=new T3.PlaneGeometry(2*w,z0-z1,1,1);q.rotateX(Math.PI/2);q.translate(0,y,(z0+z1)/2);const m=new T3.Mesh(q,stoff(VSW,FSDecke,S,{side:T3.DoubleSide}));m.frustumCulled=false;m.renderOrder=1;sz.add(m)}
 // Wände mit Türöffnungen
 const TZ=[[-1,-19,1],[1,-25,2],[-1,-31,3],[1,-37,4],[-1,-43,5],[1,-49,6],[-1,-69.6,0,'lager'],[1,-69.6,0,'lager'],[-1,-78,7],[1,-86,8],[-1,-94,0],[1,-100,0]];
 const wand=(s,z0,z1,H)=>{const x=s*WB((z0+z1)/2),L=TZ.filter(t=>t[0]==s&&t[1]<z0&&t[1]>z1).map(t=>t[1]).sort((a,b)=>b-a);let z=z0;const st=(a,b,y0,y1)=>eck(nW,s<0?[[x,y0,b],[x,y0,a],[x,y1,a],[x,y1,b]]:[[x,y0,a],[x,y0,b],[x,y1,b],[x,y1,a]],[[0,0],[1,0],[1,1],[0,1]],[1,1,1],[1,1,1,1],[-s,0,0]);
  for(const d of L){st(z,d+.58,0,H);st(d+.58,d-.58,2.16,H);z=d-.58}st(z,z1,0,H)};
 for(const s of[-1,1]){wand(s,12.2,HALLE,4.4);wand(s,HALLE,F1,3.1);wand(s,F1,ST,3.1);wand(s,ST,RAUM,3.1);wand(s,RAUM,RW,4.6)}
 const quer=(z,xa,xb,y0,y1,nz)=>eck(nW,nz>0?[[xa,y0,z],[xb,y0,z],[xb,y1,z],[xa,y1,z]]:[[xb,y0,z],[xa,y0,z],[xa,y1,z],[xb,y1,z]],[[0,0],[1,0],[1,1],[0,1]],[1,1,1],[1,1,1,1],[0,0,nz]);
 for(const s of[-1,1]){quer(HALLE,s*3.2,s*6.6,0,4.4,1);quer(F1,s*3.2,s*5.4,0,3.1,-1);quer(ST,s*1.64,s*5.4,0,3.1,1);quer(ST-.12,s*1.64,s*3.2,0,3.1,-1);quer(RAUM,s*1.32,s*3.2,0,3.1,1);quer(RAUM,s*3.2,s*7.2,0,4.6,-1);quer(RAUM,s*1.32,s*3.2,0,4.6,-1)}
 quer(HALLE,-3.2,3.2,3.1,4.4,1);quer(ST,-1.64,1.64,2.42,3.1,1);quer(RAUM,-1.32,1.32,2.5,3.1,1);quer(RAUM,-1.32,1.32,2.5,4.6,-1);quer(RW,-7.2,7.2,0,4.6,1);quer(12.2,-6.6,6.6,0,4.4,-1);
 // Zimmer hinter den Türen: dunkel, ein Fenster mit Nachtlicht
 for(const[s,z,nr,art]of TZ){const x=s*WB(z),X=s*(WB(z)+2.4),o=s<0?-1:1;for(const zz of[z+.95,z-.95])eck(nW,s<0?[[x,0,zz],[X,0,zz],[X,2.6,zz],[x,2.6,zz]]:[[X,0,zz],[x,0,zz],[x,2.6,zz],[X,2.6,zz]],[[0,0],[1,0],[1,1],[0,1]],[1,1,1],[1,1,1,1],[0,0,zz>z?-1:1]);
  eck(nW,s<0?[[X,0,z+.95],[X,0,z-.95],[X,2.6,z-.95],[X,2.6,z+.95]]:[[X,0,z-.95],[X,0,z+.95],[X,2.6,z+.95],[X,2.6,z-.95]],[[0,0],[1,0],[1,1],[0,1]],[1,1,1],[1,1,1,1],[-s,0,0]);
  eck(nA,[[x,2.6,z+.95],[X,2.6,z+.95],[X,2.6,z-.95],[x,2.6,z-.95]],uv('stahl'),[.12,.12,.13]);
  eck(nN,s<0?[[X+.02,.9,z+.45],[X+.02,.9,z-.45],[X+.02,2.1,z-.45],[X+.02,2.1,z+.45]]:[[X-.02,.9,z-.45],[X-.02,.9,z+.45],[X-.02,2.1,z+.45],[X-.02,2.1,z-.45]],uv('fenster'),[.38,.42,.55]);FEN.push([X,1.5,z]);
  if(!art)kiste(nA,ort(s*(WB(z)+1.2),0,z),-.45,.45,.0,.62,-.9,.9,'laken',[.55,.52,.5],'vrlo');
  // Zarge, Nummernschild, Türblatt mit Achse
  for(const zz of[z+.6,z-.6])kiste(nA,ort(x-s*.02,0,zz),-.05,.05,0,2.2,-.04,.04,'stahl',[.35,.36,.38],'vrlo');kiste(nA,ort(x-s*.02,2.16,z),-.05,.05,0,.06,-.64,.64,'stahl',[.35,.36,.38],'vrlo');
  if(nr){const zz=z+.95;eck(nA,s<0?[[x+.01,1.45,zz+.34],[x+.01,1.45,zz],[x+.01,1.68,zz],[x+.01,1.68,zz+.34]]:[[x-.01,1.45,zz],[x-.01,1.45,zz+.34],[x-.01,1.68,zz+.34],[x-.01,1.68,zz]],uv('n'+nr,s<0?0:1,s<0?1:0),[1,1,1],[1,1,1,1],[-s,0,0])}
  const t=netz(),W=1.12;eck(t,[[0,0,0],[0,0,-W],[0,2.12,-W],[0,2.12,0]],uv(nr==3||nr==5||nr==8||art?'tuerB':'tuer',s<0?1:0,s<0?0:1),[1,1,1],[.85,.85,1,1],[-s,0,0]);const g=new T3.Group();g.position.set(x-s*.02,0,z+.56);fest(t,mA,0,g);sz.add(g);TU.push({s,z,g,nr,art,wer:'',auf:0})}
 // Eingangshalle: Theke links, Wartestühle rechts, Säulen, Schilder
 kiste(nA,ort(-5.4,0,-5.5),-.9,.9,0,1.12,-3.2,3.2,'theke',[1,1,1],'vrlo');kiste(nA,ort(-5.4,1.12,-5.5),-1.0,1.0,0,.06,-3.3,3.3,'stahl',[.6,.55,.5],'vrlo');
 for(const[z,g]of[[-1.2,0],[-4.2,0],[-7.2,1],[-10.2,0]])for(let i=0;i<4;i++){const O=ort(5.15,0,z-i*.62+(g?.3:0),g?.35*(i-1.5):0);if(g&&i==3)continue;kiste(nA,O,-.28,.28,.42,.50,-.28,.28,'stuhl',[.9,.95,1],'vrlo',uv('stuhl',0,.2,.25,.7));kiste(nA,O,.22,.28,.50,1.0,-.28,.28,'stuhl',[.9,.95,1],'vrlo',uv('stuhl',0,.2,.25,.7));kiste(nA,O,-.04,.04,0,.42,-.04,.04,'stahl',[.4,.4,.42],'vrl')}
 for(const s of[-1,1])for(const z of[-2.5,-10.5])kiste(nA,ort(s*5.95,0,z),-.4,.4,0,4.4,-.4,.4,'stahl',[.78,.80,.76],'vrlo');
 const tafel=(n,name,x,y,z,w,dreh=0,c=[1,1,1])=>{const f=A[name],h=w*f[3]/f[2],cs=Math.cos(dreh)*w/2,sn=Math.sin(dreh)*w/2;eck(n,[[x-cs,y,z+sn],[x+cs,y,z-sn],[x+cs,y+h,z-sn],[x-cs,y+h,z+sn]],uv(name),c,[1,1,1,1],[Math.sin(dreh),0,Math.cos(dreh)])};
 tafel(nS,'schildN',0,3.35,-6.2,2.2);tafel(nS,'schildS',0,2.62,HALLE+.03,1.9);tafel(nS,'schildI',-6.56,2.0,-5.5,1.5,Math.PI/2);tafel(nS,'schild9',0,2.62,RAUM+.03,1.9,0,[1.2,1,1]);
 tafel(nA,'plakat',-6.58,1.35,-12.0,.9,Math.PI/2);tafel(nA,'plakat',3.18,1.2,-34.5,.7,-Math.PI/2);tafel(nA,'plakat',-3.18,1.2,-90.0,.7,Math.PI/2);tafel(nA,'rolli',3.7,0,-9.4,1.25,-.5,[.9,.9,.95]);tafel(nA,'infusion',-2.7,0,-28,.55,.3);tafel(nA,'infusion',2.75,0,-82,.55,-.4);tafel(nA,'infusion',-5.6,0,-113.5,.6,.5);tafel(nA,'infusion',-4.1,0,-114.8,.6,.2);
 // Rollbetten an den Wänden, eines quer, Schränke
 const rollbett=(x,z,w,kipp=0)=>{const O=ort(x,0,z,w),c=kipp?[.7,.68,.66]:[1,1,1];kiste(nA,O,-.45,.45,.55,.72,-1.0,1.0,'laken',c,'vrlo');kiste(nA,O,-.48,.48,.45,.55,-1.05,1.05,'stahl',[.55,.56,.58],'vrlo');for(const a of[-.42,.42])for(const b of[-.95,.95])kiste(nA,O,a-.03,a+.03,.08,.45,b-.03,b+.03,'stahl',[.5,.5,.52],'vrl');kiste(nA,O,-.48,.48,.55,1.0,.98,1.05,'stahl',[.5,.5,.52],'vrlo');bett.push({x,z})};
 rollbett(-2.65,-22,0);rollbett(2.7,-40,0);rollbett(-2.6,-46.5,.05);rollbett(2.0,-53.2,.45,1);rollbett(2.65,-80.5,0);rollbett(-2.7,-97.0,0);rollbett(-2.0,-89.2,-.42,1);
 for(const[x,z,w]of[[5.0,-62.6,-Math.PI/2],[-5.0,-57.4,Math.PI/2],[-6.8,-121,Math.PI/2],[6.8,-112.4,-Math.PI/2]])kiste(nA,ort(x,0,z,w),-.55,.55,0,1.9,-.22,.22,'schrank',[1,1,1],'vrlo');
 // Stationszimmer: Tresen, Fenster rechts
 kiste(nA,ort(-4.4,0,-62),-.6,.6,0,1.05,-2.8,2.8,'theke',[.85,.9,1],'vrlo');kiste(nA,ort(-4.4,1.05,-62),-.7,.7,0,.05,-2.9,2.9,'stahl',[.55,.55,.55],'vrlo');
 for(const z of[-59.9,-65.3])eck(nN,[[5.38,.95,z+1.4],[5.38,.95,z-1.4],[5.38,2.75,z-1.4],[5.38,2.75,z+1.4]],uv('fenster'),[.7,.72,.8],[1,1,1,1],[-1,0,0]),FEN.push([5.3,1.8,z]);
 // Zimmer 9: Fenster, Bett mit Gurten, Blutbeutel, Kabel
 for(const s of[-1,1])for(const z of[-116,-125.5])eck(nN,s<0?[[-7.18,.95,z+1.4],[-7.18,.95,z-1.4],[-7.18,2.95,z-1.4],[-7.18,2.95,z+1.4]]:[[7.18,.95,z-1.4],[7.18,.95,z+1.4],[7.18,2.95,z+1.4],[7.18,2.95,z-1.4]],uv('fenster'),[.7,.72,.8],[1,1,1,1],[-s,0,0]),FEN.push([s*7.1,1.9,z]);
 {const O=ort(-5.6,0,-118.5,Math.PI/2);kiste(nA,O,-.5,.5,.62,.80,-1.05,1.05,'laken',[1,1,1],'vrlo');kiste(nA,O,-.52,.52,.52,.62,-1.1,1.1,'stahl',[.55,.56,.58],'vrlo');for(const b of[-.6,.1,.75])kiste(nA,O,-.53,.53,.79,.83,b-.06,b+.06,'stahl',[.18,.12,.08],'vrlo');for(const a of[-.45,.45])for(const b of[-1,1])kiste(nA,O,a-.03,a+.03,0,.52,b-.03,b+.03,'stahl',[.5,.5,.52],'vrl')}
 for(let i=0;i<5;i++)tafel(nA,'beutel',7.16,1.6,-111.5-i*.9,.62,-Math.PI/2);
 // Notausgang-Schilder und Nummern leuchten
 for(const[x,z,w]of[[0,12.15,Math.PI],[0,F1+.03,Math.PI],[-3.18,-52,Math.PI/2],[3.18,-75,-Math.PI/2],[0,ST+.03,0]]){tafel(nS,'notaus',x,2.45,z,.75,w);const q=lampe(x,2.6,z+(w==Math.PI?-.3:.3),.12,[.2,1.4,.5],'g');glanz(x,2.62,z+(w==Math.PI?-.05:.05),.9,0x30ff80,.25,q,'g')}
 fest(nW,mW,2);fest(nA,mA,2);fest(nN,stoff(VS,FSLeucht,{tM:{value:t10},uHell:{value:.55}},{side:T3.DoubleSide}),2).name='fen';const mS=stoff(VS,FSLeucht,{tM:{value:t10},uHell:{value:1}},{side:T3.DoubleSide});fest(nS,mS,2);
 // Deckenlampen (Röhren) und Notlichter
 const roehren=[];for(let z=8;z>HALLE;z-=4.5)for(const x of[-2.6,2.6])roehren.push([x,4.38,z]);for(let z=HALLE-3;z>F1;z-=4.5)roehren.push([0,3.08,z]);for(let z=F1-3;z>ST+1;z-=4.6)for(const x of[-2.2,2.2])roehren.push([x,3.08,z]);for(let z=ST-3;z>RAUM;z-=4.6)roehren.push([0,3.08,z]);for(const z of[-111.5,-119,-127.5])for(const x of[-3.8,3.8])roehren.push([x,4.58,z]);
 const kap=new Set([3,9,14,17,22,25]),nH=netz(),nK=netz(),nRo=netz();roehren.forEach(([x,y,z],i)=>{const k=kap.has(i),ra=z<RAUM,n_=ra?nRo:k?nK:nH;eck(n_,[[x-.30,y,z+.65],[x+.30,y,z+.65],[x+.30,y,z-.65],[x-.30,y,z-.65]],uv('roehre'),[1.6,1.6,1.55],[1,1,1,1],[0,-1,0]);const q=lampe(x,y-.15,z,ra?1.3:z>HALLE?1.25:1.05,[1.0,1.02,.95],'n',{kap:k,raum:ra});fixM.push(q);glanz(x,y-.05,z+.02,1.5,0xe8f4ff,.30,q,'n')});
 fixM.mH=fest(nH,mL(),3);fixM.mK=fest(nK,mL(),3);fixM.mR=fest(nRo,mL(),3);
 const nO=netz();for(const[x,z]of[[-6.5,4],[6.5,-6],[-6.5,-12],[3.15,-21],[-3.15,-33],[3.15,-45],[-5.35,-61],[5.35,-67],[-3.15,-76],[3.15,-88],[-3.15,-99],[0,RAUM+.05],[-7.15,-111],[7.15,-121],[-7.15,-131]]){const s=x<-.1?1:x>.1?-1:0,y=x==0?3.0:2.75;kiste(nO,ort(x+s*.08,y,z),-.08,.08,-.08,.08,-.08,.08,'stahl',[1.6,.18,.12],'vrlo');const q=lampe(x+s*.5,y,z+(s?0:-.6),1.0,[1.9,.16,.10],'r');notL.push(q);glanz(x+s*.1,y+.05,z+(s?0:-.1),1.4,0xff2010,.0,q,'r')}
 notL.m=fest(nO,stoff(VS,FSLeucht,{tM:{value:t10},uHell:{value:0}},{side:T3.DoubleSide}),3);
 // OP-Lampe über dem Platz vor der Maschine
 {const g=new T3.Mesh(new T3.CylinderGeometry(.75,.9,.22,28,1,true),stoff(VSW,FSMetall,Object.assign({uTon:{value:new T3.Vector3(.75,.76,.78)}},S),{side:T3.DoubleSide}));g.position.set(0,3.72,-121.5);g.frustumCulled=false;sz.add(g);const d=new T3.Mesh(new T3.CircleGeometry(.72,28),new T3.MeshBasicMaterial({color:0xfff6e8}));d.rotation.x=Math.PI/2;d.position.set(0,3.63,-121.5);sz.add(d);fixM.op=d;const q=lampe(0,3.2,-121.5,2.1,[1.05,1.0,.92],'n',{kap:true,op:1,raum:1});fixM.push(q);glanz(0,3.45,-121.4,2.6,0xfff0dd,.35,q,'n');
  const st=new T3.Mesh(new T3.CylinderGeometry(.04,.04,.82,8),d.material);st.position.set(0,4.2,-121.5);sz.add(st)}
 maschine(S);tueren9(mA);schleuse(mS);lachen();medk();regenBau();N.sz=alt;setStrom(1);return sz}
// ---------- Die Maschine: drei Tanks mit Blut, Rohre, eine Mischkugel oben, Pult
function maschine(S){const mt=new T3.Vector3(.42,.44,.47),M_=()=>stoff(VSW,FSMetall,Object.assign({uTon:{value:mt.clone()}},S),{side:T3.DoubleSide}),mm=M_(),box=(x,y,z,w,h,d)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),mm);m.position.set(x,y,z);m.frustumCulled=false;sz.add(m);return m};
 box(0,.28,MZ-.4,11.6,.56,4.2);box(0,2.3,RW+1.0,12.4,4.6,1.1);box(-5.9,2.1,MZ-.4,.35,4.2,.35);box(5.9,2.1,MZ-.4,.35,4.2,.35);box(0,4.25,MZ-.4,12.1,.3,.5);
 {const n=netz();for(const x of[-1.7,1.7]){eck(n,[[x-.95,1.0,RW+1.58],[x+.95,1.0,RW+1.58],[x+.95,1.95,RW+1.58],[x-.95,1.95,RW+1.58]],uv('pult'),[1,1,1],[1,1,1,1],[0,0,1])}fest(n,stoff(VS,FSLeucht,{tM:{value:tx('s10')},uHell:{value:1.15}},{side:T3.DoubleSide}),3)}
 const Y0=.62,H=2.3;[-3.4,0,3.4].forEach((x,i)=>{const U={uLv:{value:1},uY0:{value:Y0},uH:{value:H},uGl:{value:.9},uFarb:{value:new T3.Vector3(.62,.04,.03)},uRi:{value:0},uAl:{value:1}};
  const fl=new T3.Mesh(new T3.CylinderGeometry(.62,.62,H,32,1,false),stoff(VSW,FSBlut,Object.assign({},S,U)));fl.position.set(x,Y0+H/2,MZ);fl.frustumCulled=false;fl.renderOrder=3;sz.add(fl);
  const gl=new T3.Mesh(new T3.CylinderGeometry(.70,.70,H+.06,32,1,true),stoff(VSW,FSGlas,Object.assign({},S,U),{transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending}));gl.position.copy(fl.position);gl.frustumCulled=false;gl.renderOrder=7;sz.add(gl);
  const k1=box(x,Y0-.08,MZ,1.75,.16,1.75),k2=new T3.Mesh(new T3.CylinderGeometry(.80,.80,.22,32),mm);k2.position.set(x,Y0+H+.12,MZ);k2.frustumCulled=false;sz.add(k2);
  const rohr=new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([new T3.Vector3(x,Y0+H+.2,MZ),new T3.Vector3(x,Y0+H+.75,MZ-.3),new T3.Vector3(x*.45,3.85,MZ-1.4),new T3.Vector3(0,3.95,MZ-1.9)]),20,.085,8,false),mm);rohr.frustumCulled=false;sz.add(rohr);
  const la=lampe(x,1.8,MZ+.9,1.15,[1.6,.12,.08],'t');glanz(x,1.8,MZ+.75,2.6,0xff2a18,.45,la,'t');tanks.push({i,x,z:MZ,y:1.8,s:1.55,hp:18,max:18,U,fl,gl,la,tot:0,lv:1})});
 // Kabel über den Boden zum Bett
 for(const[a,b]of[[[-1.2,.05,MZ+1.6],[-5.1,.05,-118.4]],[[1.4,.05,MZ+1.6],[-4.8,.05,-119.0]]]){const c=new T3.CatmullRomCurve3([new T3.Vector3(...a),new T3.Vector3(lerp(a[0],b[0],.3)+1.2,.04,lerp(a[2],b[2],.3)),new T3.Vector3(lerp(a[0],b[0],.7)-.6,.04,lerp(a[2],b[2],.7)+.6),new T3.Vector3(...b)]);const m=new T3.Mesh(new T3.TubeGeometry(c,40,.045,6,false),mm);m.frustumCulled=false;sz.add(m)}
 // Mischkugel
 const U={uLv:{value:1},uY0:{value:3.44},uH:{value:.92},uGl:{value:1.0},uFarb:{value:new T3.Vector3(.62,.04,.03)},uRi:{value:0},uAl:{value:1}};const k=new T3.Mesh(new T3.SphereGeometry(.46,28,18),stoff(VSW,FSBlut,Object.assign({},S,U)));k.position.set(0,3.9,MZ-1.9);k.frustumCulled=false;k.renderOrder=3;sz.add(k);
 const g=new T3.Mesh(new T3.SphereGeometry(.53,28,18),stoff(VSW,FSGlas,Object.assign({},S,U),{transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending}));g.position.copy(k.position);g.frustumCulled=false;g.renderOrder=7;sz.add(g);
 const la=lampe(0,3.7,MZ-1.0,.9,[1.6,.12,.08],'m');glanz(0,3.9,MZ-1.4,3.0,0xff3020,.35,la,'m');misch={U,la,k}}
// Doppeltür zu Zimmer 9 und gläserne Schleuse am Ende des Stationszimmers
function tueren9(mA){flg9=[];for(const s of[-1,1]){const t=netz();eck(t,s<0?[[0,0,0],[1.30,0,0],[1.30,2.5,0],[0,2.5,0]]:[[-1.30,0,0],[0,0,0],[0,2.5,0],[-1.30,2.5,0]],uv('tuer9',s<0?0:.5,s<0?.5:1),[1,1,1],[.8,.8,1,1],[0,0,1]);const g=new T3.Group();g.position.set(s*1.31,0,RAUM+.02);fest(t,mA,0,g);sz.add(g);flg9.push({g,s})}
 const q=lampe(0,2.95,RAUM+.6,.8,[1.9,.2,.12],'r9');glanz(0,2.98,RAUM+.2,1.4,0xff2a10,.45,q,'r')}
function schleuse(mS){schl=[];const n=netz();for(const s of[-1,1]){const g=new T3.Group();const m=new T3.Mesh(new T3.PlaneGeometry(1.64,2.42),new T3.MeshBasicMaterial({color:0x9fc4c8,transparent:true,opacity:.22,depthWrite:false,side:T3.DoubleSide}));m.position.set(s*.82,1.21,0);m.renderOrder=7;g.add(m);const r=new T3.Mesh(new T3.BoxGeometry(.06,2.42,.06),new T3.MeshBasicMaterial({color:0x2a2c30}));r.position.set(s*1.61,1.21,0);g.add(r);const r2=r.clone();r2.position.set(.03*s,1.21,0);g.add(r2);g.position.set(0,0,ST-.06);sz.add(g);schl.push({g,s})}
 const L=new T3.Mesh(new T3.PlaneGeometry(.22,.12),new T3.MeshBasicMaterial({color:0xff2010}));L.position.set(2.0,1.45,ST+.02);sz.add(L);schl.L=L}
function lachen(){for(const[x,z,s,r]of[[1.2,-4.5,1.4,.4],[-1.5,-23,1.1,1],[.6,-39,1.6,2],[-.8,-58.5,1.3,0],[1.4,-77,1.8,1.2],[-.4,-92,2.2,2.6],[1.8,-112,1.5,.3],[-2.6,-123,1.9,1.5]]){const f=A.lache,m=new T3.Mesh(new T3.PlaneGeometry(s,s),new T3.MeshBasicMaterial({map:tx('s10'),transparent:true,depthWrite:false,color:0x9a7070}));const S=A.size,H=A.hoch||S,g=m.geometry.attributes.uv;g.array.set([f[0]/S,1-f[1]/H,(f[0]+f[2])/S,1-f[1]/H,f[0]/S,1-(f[1]+f[3])/H,(f[0]+f[2])/S,1-(f[1]+f[3])/H]);g.needsUpdate=true;m.rotation.set(-Math.PI/2,0,r);m.position.set(x,.012,z);m.renderOrder=1.5;sz.add(m);lache.push(m)}}
function medk(){for(const[x,z]of[[-2.2,-8.5],[1.6,-47],[2.4,-60.5],[1.3,-96],[-3.8,-112.5]]){const m=N.schild(N.tex.p_med,.60,.60,x,.05,z,{ro:5.6,fog:false,c:0xfff0e0}),s=N.schild(N.tex.gl,1.5,1.5,x,-.35,z+.05,{add:true,c:0xff6a4a,at:0,ro:5.6,fog:false});s.material.opacity=.45;med.push({x,z,m,s})}}
// Goldener Regen aus den Sprinklern
function regenBau(){const n=900,P=new Float32Array(n*6),q=new T3.BufferGeometry();q.setAttribute('position',new T3.BufferAttribute(P,3));regenM=new T3.LineSegments(q,new T3.LineBasicMaterial({color:0xffd890,transparent:true,opacity:0,blending:T3.AdditiveBlending,depthWrite:false}));regenM.frustumCulled=false;regenM.renderOrder=8;regenM.D=[...Array(n)].map(()=>[R(-1,1),R(0,1),R(0,1),R(.8,1.2)]);sz.add(regenM)}
// ---------- Zustände
function setStrom(s){strom=s;sT=0}
function raumLicht(a){raumL=a}
function tuerAuf(t,laut=1){if(t.auf)return;t.auf=1;const z=-t.s*1.72;if(window.gsap)gsap.to(t.g.rotation,{y:z,duration:laut?.38:.0001,ease:'back.out(1.6)'});else t.g.rotation.y=z}
function tuer9(auf){for(const f of flg9){const w=auf?-f.s*1.45:0;if(window.gsap){gsap.killTweensOf(f.g.rotation);gsap.to(f.g.rotation,{y:w,duration:auf?1.1:.01,ease:'power2.out'})}else f.g.rotation.y=w}}
function schleuseAuf(auf){for(const f of schl){const x=auf?f.s*1.65:0;if(window.gsap){gsap.killTweensOf(f.g.position);gsap.to(f.g.position,{x,duration:auf?1.6:.01,ease:'power2.inOut'})}else f.g.position.x=x}if(schl.L)schl.L.material.color.setHex(auf?0x30ff60:0xff2010)}
function tankTreffer(t,n){if(t.tot)return 0;t.hp-=n;t.U.uRi.value=clamp(1-t.hp/t.max,0,1)*.9;if(t.hp>0)return 1;t.tot=1;t.U.uAl.value=0;t.gl.visible=false;const a={v:1};if(window.gsap)gsap.to(a,{v:.04,duration:1.4,ease:'power2.in',onUpdate:()=>{t.U.uLv.value=a.v;t.lv=a.v}});else{t.U.uLv.value=.04}const m=lache[0].clone();m.material=lache[0].material.clone();m.position.set(t.x,.02,t.z+1.2);m.scale.set(.2,.2,.2);sz.add(m);t.pf=m;if(window.gsap)gsap.to(m.scale,{x:2.8,y:2.8,z:2.8,duration:1.8,ease:'power2.out'});return 2}
function mix(f){if(!misch)return;misch.U.uFarb.value.set(lerp(.62,1.0,f),lerp(.04,.72,f),lerp(.03,.22,f));misch.la.c=[lerp(1.6,2.2,f),lerp(.12,1.5,f),lerp(.08,.45,f)];misch.la.w=lerp(.9,1.9,f);gold=f}
function regen(a){regenA=a}
function hoelle(x,z){const f=A.riss,m=new T3.Mesh(new T3.PlaneGeometry(3.4,1.7),new T3.MeshBasicMaterial({map:tx('s10'),transparent:true,depthWrite:false,blending:T3.AdditiveBlending,color:0xffffff}));const S=A.size,H=A.hoch||S,g=m.geometry.attributes.uv;g.array.set([f[0]/S,1-f[1]/H,(f[0]+f[2])/S,1-f[1]/H,f[0]/S,1-(f[1]+f[3])/H,(f[0]+f[2])/S,1-(f[1]+f[3])/H]);g.needsUpdate=true;m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);m.scale.set(.05,.05,.05);m.renderOrder=6.5;sz.add(m);const la=lampe(x,.6,z,0,[2.4,.9,.25],'h');const q={m,la,a:0};hoe.push(q);return q}
function leer(){for(const t of TU){t.auf=0;t.wer='';if(window.gsap)gsap.killTweensOf(t.g.rotation);t.g.rotation.set(0,0,0)}tuer9(false);schleuseAuf(false);setStrom(1);raumL=0;MI=-69.5;regenA=0;dawn=0;mix(0);
 for(const t of tanks){t.hp=t.max;t.tot=0;t.lv=1;t.U.uLv.value=1;t.U.uRi.value=0;t.U.uAl.value=1;t.gl.visible=true;t.U.uFarb.value.set(.62,.04,.03);if(t.pf){sz.remove(t.pf);t.pf=null}}
 for(const q of hoe){sz.remove(q.m);q.m.material.dispose();q.la.y=-99;q.la.w=0}hoe=[];LA=LA.filter(q=>q.typ!='h')}
// ---------- Takt
function schritt(dt,T,p){sT+=dt}
let strH=1,strR=0,raumL=0,strRL=0;
function malen(T,kam,blitz,mf,m){KAM=kam;if(kam.far<300){kam.far=300;kam.updateProjectionMatrix()}const z=kam.position.z,x=kam.position.x;blitzW=blitz||0;
 // Helligkeit der Röhren und der Notlichter je nach Strom
 const fl=s=>(Math.sin(T*31+s)+Math.sin(T*17.3+s*2)+Math.sin(T*53.1+s*3))>1.1?.12:1;
 let H_=strom==1?1:strom==3?.55:0,R_=strom==2||strom==3?1:0;if(strom==2&&sT<1.6)R_=Math.min(1,sT/1.6)*(sT%0.35<.2?1:.2);if(strom==0)H_=sT<.25?(sT%0.08<.04?1:0):0;
 const d_=dt_(T);strH=lerp(strH,H_,1-Math.exp(-d_*14));strR=lerp(strR,R_,1-Math.exp(-d_*8));strRL=lerp(strRL,Math.max(H_,raumL),1-Math.exp(-d_*10));const kf=fl(1.7),kr=fl(4.1)*.35+.65;
 fixM.mH.material.uniforms.uHell.value=strH*1.0+.03;fixM.mK.material.uniforms.uHell.value=strH*kf+.03;fixM.mR.material.uniforms.uHell.value=strRL*kr+.03;notL.m.material.uniforms.uHell.value=strR*(.75+.25*Math.sin(T*5))+.05;
 if(fixM.op)fixM.op.material.color.setScalar(clamp(strRL*kf+gold*.2,.04,1));
 for(const q of fixM)q.an=q.raum?strRL*(q.op?kf:kr):strH*(q.kap?kf:1);for(const q of notL)q.an=strR*(.55+.45*Math.max(0,Math.sin(T*4.2+q.z*.7)));
 for(const t of tanks){t.la.an=t.tot?.25*t.lv:(.55+.45*strR)*(1+.25*Math.sin(T*2.3+t.i));t.la.c=t.tot?[1.2,.1,.06]:t.la.c}
 if(misch)misch.la.an=1;
 for(const q of LA)if(q.typ=='g')q.an=.8;else if(q.typ=='r9')q.an=.5+.5*strR;else if(q.typ=='h')q.an=1;
 for(const q of glo){const a=q.la?q.la.an:1;q.m.material.opacity=q.o*clamp(a,0,1.4)}
 // Umgebungslicht, Nebel
 const amb=lerp(.035,.20,strH)+.10*strR+.18*gold+.25*dawn+blitzW*.22+(z<RAUM+4?.09*strRL:0);u.uA.value.set(amb*(1+.6*strR+.35*gold+.3*dawn),amb*(1-.45*strR+.2*gold+.12*dawn),amb*(1-.5*strR-.1*gold));
 u.uF.value.setRGB(lerp(.012,.05,strH)+.06*strR+.10*gold,lerp(.012,.055,strH)+.008*strR+.07*gold,lerp(.014,.05,strH)+.006*strR+.03*gold).convertSRGBToLinear();u.uD.value=(lerp(.055,.038,strH)-.008*gold)*(z<RAUM+4?.62:1);
 u.uC.value.copy(kam.position);u.uMf.value=mf;u.uM.value.set(...m);u.uT.value=T;
 const L=LA.filter(q=>q.z<z+3&&q.z>z-40&&q.y>-50&&q.w*q.an>.02).map(q=>[Math.abs(q.z-(z-7))+Math.abs(q.x-x)*.3-q.w*q.an*2.2,q]).sort((a,b)=>a[0]-b[0]);
 u.uL.value.forEach((v,i)=>{const q=L[i]&&L[i][1];if(q){v.set(q.x,q.y,q.z,q.w*q.an*clamp(1.5-L[i][0]/26,0,1));u.uK.value[i].set(...q.c)}else v.set(0,-99,0,0)});
 N.ren.setClearColor(0x050505);
 // Fenster: Blitze, später Morgenlicht
 const fen=sz.getObjectByName('fen');if(fen)fen.material.uniforms.uHell.value=.38+blitzW*1.6+dawn*1.4;
 // Hölle unter den Zombies
 for(const q of hoe){q.la.w=q.a*2.6;q.la.x=q.m.position.x;q.la.z=q.m.position.z;q.la.y=.5;q.m.material.opacity=clamp(q.a,0,1)}
 // Goldener Regen
 if(regenM){const M_=regenM.material;M_.opacity=lerp(M_.opacity,regenA*.85,.08);regenM.visible=M_.opacity>.01;if(regenM.visible){const P=regenM.geometry.attributes.position.array;regenM.D.forEach((d,i)=>{const zz=z-1.5-d[2]*22,b=WB(zz)-.2,yy=DH(zz)*(1-((d[1]+T*d[3]*1.1)%1)),xx=d[0]*b;P.set([xx,yy,zz,xx+.01,yy-.32,zz],i*6)});regenM.geometry.attributes.position.needsUpdate=true}}}
let tA=0;const dt_=T=>{const d=T-tA;tA=T;return d>0?Math.min(d,.3):0};
function lichtF(x,z,p,mf,blitz){let r=u.uA.value.x*2.6+.04,gg=u.uA.value.y*2.6+.04,b=u.uA.value.z*2.6+.05;const Y=1.2;u.uL.value.forEach((v,i)=>{const e=(x-v.x)**2+(z-v.z)**2+(Y-v.y)**2*.4,q=v.w/(1+e*.30),k=u.uK.value[i];r+=q*.55*k.x;gg+=q*.55*k.y;b+=q*.55*k.z});const d=Math.hypot(x-p.x,z-p.z),m=mf*clamp(1.4-d/13,0,1);return[Math.min(r+m*.8,1.7),Math.min(gg+m*.55,1.6),Math.min(b+m*.28,1.6)]}
return{liste,bauen,CX,CY,BR,GY,HU,ENDE,get MITTE(){return MI},halt(z){MI=z},MP,GAP,ZP,KH,auf,med,schritt,malen,lianen(){},last(){},licht:lichtF,loch(){},leer,laster(){},boot(){},figurSpiegel(){},get tueren(){return TU},tuerAuf,tuer9,schleuse:schleuseAuf,strom:setStrom,get stromZ(){return strom},raumLicht,get tanks(){return tanks},tankTreffer,mix,regen,set dawn(v){dawn=v},get dawn(){return dawn},hoelle,get hoe(){return hoe},RAUM,ST,F1,HALLE,MZ,WB,get sz(){return sz},get D(){return D}}})();
