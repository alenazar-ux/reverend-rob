'use strict';
// Level 5: Das Hafenfest. Strand, Festmeile, Festplatz und der Leuchtturm. Gleiche Schnittstelle wie Level 4.
window.Fuenf=(()=>{
const B='bilder/',ENDE=-178,MITTE=-129,PL0=-104,PL1=-152,TZ=-199,PX=60;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let N,T3,sz=null,A,G,D,u,himmel,dunst,rad,turm,licht,strahl=[],med=[],pz=[],pflM=null,bz=[],budM=null,bodM=null,bodZ=[],seed=77,KAM=null,FL=[],qz=[],quM=null,M=window.Matter,ket=[];
const R=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647};
const W_=[[14,.4,0],[0,0,0],[-16,-1.4,.05],[-34,1.1,.10],[-50,.2,.25],[-70,-.9,.25],[-92,.5,.25],[-110,0,.25],[-150,0,.25],[-172,0,.7],[-205,0,1.1],[-260,0,1.1]];
const spline=k=>{const n=W_.length,m=[];for(let i=0;i<n;i++){const a=W_[Math.max(0,i-1)],b=W_[Math.min(n-1,i+1)];m.push((b[k]-a[k])/(b[0]-a[0]))}return z=>{if(z>=W_[0][0])return W_[0][k];if(z<=W_[n-1][0])return W_[n-1][k];let i=0;while(W_[i+1][0]>z)i++;const a=W_[i],b=W_[i+1],h=b[0]-a[0],t=(z-a[0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*b[k]+(t3-t2)*h*m[i+1]}};
const CX=spline(1),CY=spline(2),platz=z=>sm(PL0+4,PL0-6,z)*sm(PL1-4,PL1+6,z),BR=z=>lerp(z<PL1?3.2:3.0,5.4,platz(z)),auf=()=>false;
// Gelände: links Dünen, rechts Strand zum Meer
function GY(x,z){const l=Math.max(0,-x-5.5),r=Math.max(0,x-6),n=Math.sin(x*.9+z*.7)*.5+Math.sin(x*.4-z*.33+2)*.8,st=1-sm(-40,-52,z),pf=platz(z),e=sm(PL1-6,PL1-22,z);let y=st*(.20*l**1.15-.125*r)+(1-st)*(.05*l*(1-pf)-.0*r);y=lerp(y,y-Math.max(0,Math.abs(x)-9)*.55,e);return Math.max(y,-3.2)+n*.09*sm(2.6,5,Math.abs(x))}
const HU=[[.2,-23],[-.4,-61],[.3,-83]];
async function liste(){D=await(await fetch(B+'fuenf.json')).json();A=D.atlas;G=await(await fetch(B+'vier.json')).json();const L=['f0','boot3d','f_himmel','f_rad','f_turm','kb0','y_kal','y_kal2','y_rob','y_rob2'];for(let i=0;i<D.nv;i++)L.push('v'+(4+i));return L}
const tx=(n,s=true)=>N.tex[n]||N.mkTex(n,s);
const KOPF=`precision highp float;uniform vec3 uF,uC,uM;uniform vec4 uL[5];uniform float uD,uB,uMf,uT;uniform vec2 uR;vec3 lin(vec3 c){return pow(c,vec3(2.2));}
 vec3 dunst(vec3 c,vec3 p){float d=length(p-uC);float f=1.-exp(-uD*uD*d*d);vec2 q=normalize(p.xz-uC.xz);vec3 k=mix(uF,uF*vec3(2.1,1.05,.80),smoothstep(-.35,.35,q.x+.1)*.55);return mix(c,k,f);}
 vec3 feuer(vec3 p){vec3 s=vec3(0.);for(int i=0;i<5;i++){vec3 e=p-uL[i].xyz;s+=vec3(2.5,1.02,.30)*uL[i].w/(1.+dot(e,e)*.20);}vec3 e=p-uM;s+=vec3(3.2,1.9,.8)*uMf*exp(-dot(e,e)*.07);
  vec2 t=p.xz-vec2(0.,${TZ}.);float l=length(t);vec2 q=t/max(l,1.);float w=max(dot(q,uR),0.);s+=vec3(1.15,1.0,.72)*smoothstep(.972,.999,w)*uB*smoothstep(150.,40.,l);return s;}`;
const ENDE_='gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n';
const stoff=(vs,fs,extra={},o={})=>new T3.ShaderMaterial(Object.assign({uniforms:Object.assign({},u,extra),vertexShader:vs,fragmentShader:KOPF+fs},o));
const netz=()=>({p:[],u:[],c:[],s:[],i:[],q:[]});
function fest(n,mat,ro=0,zl=null){if(zl){const Q=n.q.slice().sort((a,b)=>b[0]-a[0]);n.i=[];for(const[z,I]of Q){zl.push(z);n.i.push(...I)}}const q=new T3.BufferGeometry(),F=(k,a,z)=>q.setAttribute(k,new T3.Float32BufferAttribute(a,z));F('position',n.p,3);F('uv',n.u,2);F('color',n.c,3);if(n.s.length)F('sway',n.s,2);q.setIndex(n.i);const m=new T3.Mesh(q,mat);m.frustumCulled=false;m.renderOrder=ro;sz.add(m);return m}
const viereck=(n,P,U,c,w=[0,0,0,0],f=[1,1,1,1])=>{const k=n.p.length/3;P.forEach((q,i)=>{n.p.push(...q);n.u.push(...U[i]);n.c.push(c[0]*f[i],c[1]*f[i],c[2]*f[i]);n.s.push(w[i],q[0]*.7+q[2]*.5)});n.q.push([(P[0][2]+P[1][2])/2,[k,k+1,k+2,k,k+2,k+3]]);n.i.push(k,k+1,k+2,k,k+2,k+3)};
// Bildtafel aus einem Atlas: x ab Wegmitte, z, Breite, Drehung um die Hochachse
function tafel(n,AT,name,x,z,w,o={}){const f=AT[name];if(o.h)w=o.h*f[2]/f[3];const h=w*f[3]/f[2],S=AT.size,X=(o.welt?0:CX(z))+x,Y=(o.y!==undefined?o.y:CY(z)+GY(x,z))-(o.tief||0)*h,fl=o.flip===undefined?R()<.5:o.flip;let u0=f[0]/S,u1=(f[0]+f[2])/S;const v1=1-f[1]/S,v0=1-(f[1]+f[3])/S,d=o.dreh||0,cs=Math.cos(d)*w/2,sn=Math.sin(d)*w/2;if(fl)[u0,u1]=[u1,u0];const wi=(o.wind||0)*h,bo=o.boden===undefined?.70:o.boden,c=o.c||[1,1,1],P=[[X-cs,Y,z+sn],[X+cs,Y,z-sn],[X+cs,Y+h,z-sn],[X-cs,Y+h,z+sn]];
 // Seitenwand gibt Buden echte Tiefe
 if(o.seite){const q=o.seite,k=q>0?1:0,a=P[k],hh=h*(o.sh||.62),nx=-Math.sin(d)*q,nz=-Math.cos(d),t=o.st||2.0,ho=A.holz,U=(i,j)=>[(ho[0]+4+i*(ho[2]-8))/A.size,1-(ho[1]+4+(1-j)*(ho[3]-8))/A.size],b=[a[0]+(-Math.sin(d))*t,a[1],a[2]-Math.cos(d)*t];viereck(n,[a,b,[b[0],b[1]+hh*.92,b[2]],[a[0],a[1]+hh,a[2]]],[U(0,0),U(1,0),U(1,1),U(0,1)],[c[0]*.55,c[1]*.55,c[2]*.55],[0,0,0,0],[.6,.6,1,1])}
 viereck(n,P,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],c,[0,0,wi,wi],[bo,bo,1,1])}
const flamme=(x,y,z,g=1,l=1)=>FL.push({x:CX(z)+x,y:CY(z)+GY(x,z)+y,z,g,l,f:R(0,8)});

function bauen(){if(sz)return sz;N=Nacht.werk;T3=N.T3;Object.assign(N.J,D.spr);for(let i=0;i<D.nv;i++)tx('v'+(4+i));sz=new T3.Scene();u={uF:{value:new T3.Color()},uC:{value:new T3.Vector3()},uM:{value:new T3.Vector3()},uD:{value:.012},uB:{value:1},uMf:{value:0},uT:{value:0},uR:{value:new T3.Vector2()},uL:{value:[0,1,2,3,4].map(()=>new T3.Vector4(0,-99,0,0))}};
 const alt=N.sz;N.sz=sz;
 {const t=tx('f_himmel');t.wrapS=T3.RepeatWrapping;t.repeat.x=2;t.needsUpdate=true;himmel=new T3.Mesh(new T3.PlaneGeometry(1800,308),new T3.MeshBasicMaterial({map:t,fog:false,depthWrite:false}));himmel.renderOrder=9;sz.add(himmel);
  dunst=new T3.Mesh(new T3.PlaneGeometry(1900,90),new T3.MeshBasicMaterial({map:N.leinwand(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);for(const[a,o]of[[0,0],[.35,.10],[.55,.45],[.68,.92],[.75,1],[1,1]])g.addColorStop(a,`rgba(255,255,255,${o})`);x.fillStyle=g;x.fillRect(0,0,w,h)}),fog:false,depthWrite:false,transparent:true}));dunst.renderOrder=-10;sz.add(dunst)}
 // Boden: nasser Sand, Trampelpfad mit Stroh, Pflaster auf dem Platz, Blut
 {const X=[-60,-42,-30,-22,-17,-13.5,-11,-9,-7.4,-6,-4.8,-3.6,-2.4,-1.2,0,1.2,2.4,3.6,4.8,6,7.4,9,11,13.5,17,22,30,42,60],Z=[];for(let z=14;z>-216;z-=1.3)Z.push(z);const q=new T3.BufferGeometry(),P=[],AX=[],I=[],n=X.length;for(const z of Z)for(const x of X){P.push(CX(z)+x,CY(z)+GY(x,z),z);AX.push(x)}for(let i=0;i<Z.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j;I.push(a,a+1,a+n+1,a,a+n+1,a+n)}q.setAttribute('position',new T3.Float32BufferAttribute(P,3));q.setAttribute('ax',new T3.Float32BufferAttribute(AX,1));q.setIndex(I);q.computeVertexNormals();const s=tx('r_str',false);s.wrapS=s.wrapT=T3.RepeatWrapping;
  bodM=new T3.Mesh(q,stoff('attribute float ax;varying vec3 vP,vN;varying float vX;void main(){vP=position;vN=normal;vX=ax;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  `varying vec3 vP,vN;varying float vX;uniform sampler2D tS;
  void main(){vec2 q=vP.xz;vec3 a=texture2D(tS,q/3.3).rgb,b=texture2D(tS,q/1.05+.3).rgb,d=texture2D(tS,q/14.+.6).rgb;float z=vP.z,ax=abs(vX);
   float fe=smoothstep(-42.,-50.,z),pl=smoothstep(${PL0+4}.,${PL0-6}.,z)*smoothstep(${PL1-4}.,${PL1+6}.,z)*smoothstep(12.5,10.,ax+(a.b-.5)*3.),stz=smoothstep(${PL1}.,${PL1-12}.,z);
   vec3 sand=mix(vec3(.060,.046,.033),vec3(.165,.128,.088),a.r*.7+.3*b.g)*(.55+.8*b.r),matsch=mix(vec3(.026,.019,.013),vec3(.082,.058,.038),a.r)*(.5+.9*b.r),fels=mix(vec3(.018,.020,.023),vec3(.075,.078,.080),a.r*b.r*1.7);
   float pfad=smoothstep(3.4,1.6,ax+(a.b-.5)*1.4);vec3 k=mix(sand,matsch,max(fe*.85,pfad*.45));
   float st=smoothstep(.60,.72,b.g*.5+d.r*.62)*fe*(1.-pl*.6);k=mix(k,vec3(.17,.12,.045)*(.4+b.r),st*.5);
   if(pl>.02){vec2 g=q*vec2(2.1,2.5);g.x+=.5*mod(floor(g.y),2.)+(d.r-.5)*.8;vec2 f=abs(fract(g)-.5);float r=fract(sin(dot(floor(g),vec2(12.99,78.2)))*43758.5),fu=smoothstep(.50,.38,max(f.x,f.y)+(b.b-.5)*.12);vec3 s=mix(vec3(.040,.040,.043),vec3(.105,.100,.098),r*.6+a.b*.4)*(.5+.8*b.r);k=mix(k,mix(vec3(.012,.010,.009),s,fu),pl);}
   k=mix(k,fels,stz*smoothstep(.45,.6,a.b+d.g*.4));
   float bl=smoothstep(.63,.72,d.g*.62+a.g*.38+.10*pl*smoothstep(9.,3.,ax)-.05*(1.-fe));k=mix(k,vec3(.040,.0025,.0022)*(.35+b.r),bl*.90);
   float pf=(1.-stz)*smoothstep(.555,.72,d.b*.55+a.g*.5-.05*(1.-fe)+smoothstep(7.,13.,vX)*(1.-fe)*.35);vec3 V=normalize(uC-vP),nn=normalize(normalize(vN)+vec3(a.r-.5,0.,b.r-.5)*(1.-.9*pf)*.55);
   vec3 li=mix(vec3(.10,.10,.14),vec3(.40,.46,.66),.5+.5*nn.y);vec3 F_=feuer(vP);vec3 c=k*li*1.35+k*F_*1.25;float fr=pow(1.-clamp(dot(V,nn),0.,1.),4.);vec3 him=mix(vec3(.10,.12,.20),vec3(.36,.135,.105),smoothstep(-.3,.5,normalize(vP.xz-uC.xz).x+.25));c+=him*fr*mix(.06+.10*bl,.70,pf);c=mix(c,him*(.18+.72*fr)+F_*.10,max(pf*.36,bl*.16));c=dunst(c,vP);${ENDE_}}`,{tS:{value:s}}));bodM.frustumCulled=false;bodM.renderOrder=5;sz.add(bodM);bodZ=Z;bodM.n6=(n-1)*6}
 // Meer rechts und hinter dem Leuchtturm
 {const q=new T3.PlaneGeometry(1000,900,1,1);q.rotateX(-Math.PI/2);q.translate(200,-1.02,-330);const m=new T3.Mesh(q,stoff('varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`varying vec3 vP;uniform sampler2D tS;void main(){vec2 q=vP.xz;float t=uT;vec3 a=texture2D(tS,(q+vec2(-.8,.5)*t*1.3)/17.).rgb,b=texture2D(tS,(q*1.3-vec2(.5,-.3)*t*1.4)/6.+.4).rgb,d=texture2D(tS,(q+vec2(-.5,.2)*t)/75.).rgb;float h=a.b*.5+b.b*.3+d.b*.45;vec3 V=normalize(uC-vP),n=normalize(vec3((a.b-.5)*1.5+(b.r-.5)*.7,1.6,(b.b-.5)*1.5+(a.r-.5)*.7));float fr=pow(1.-clamp(dot(V,n),0.,1.),3.);vec2 r=normalize(q-uC.xz);vec3 him=mix(vec3(.07,.09,.15),vec3(.80,.24,.11),smoothstep(-.35,.45,r.x+.2));vec3 c=mix(vec3(.004,.009,.018),vec3(.020,.034,.055),h*.8)+him*fr*.66;
   float ufer=smoothstep(26.,10.,q.x)*smoothstep(-46.,-30.,q.y),we=smoothstep(.90,1.,sin(q.x*.42+t*.9+a.r*2.2));c=mix(c,vec3(.42,.36,.38)*(.5+.6*b.r),max(smoothstep(.69,.86,h+.2*(d.g-.5))*.6,we*ufer*.8));c=dunst(c,vP);${ENDE_}}`,{tS:{value:N.tex.r_str}}));m.frustumCulled=false;m.renderOrder=6;sz.add(m)}
 aufbau();
 N.sz=alt;return sz}

function aufbau(){const n=netz(),g=netz(),tk=v=>{const f=R(.82,1.12);return[f*v,f*v,f*v]};
 // ---- Strand: Boote, Dünengras, Fackeln, Treibgut
 for(const[typ,farbe,x,z,d,r,q]of[['kutter','creme',-11.2,-14,-.42,.20,.50],['kutter','blau',12.4,-31,.38,-.24,.42],['kahn','rot',8.6,-14,-.75,.16,.24],['kutter','rot',-16,-41,.6,-.17,.45]])Boote.bau(N,stoff,sz,{typ,farbe,wy:0,motor:false,kopf:KOPF,land:[x,CY(z)+GY(x,z)+q,z,d,r,.05],licht:'(mix(vec3(.085,.085,.105),vec3(.21,.20,.28),.5+.5*n.y)+vec3(.40,.17,.10)*max(dot(n,vec3(.62,.25,-.74)),0.)+vec3(.09,.08,.09)*max(n.z,0.)+feuer(vP)*(.45+.55*max(n.z,0.)))'});
 for(let z=10;z>-46;z-=.55)for(let k=0;k<2;k++)if(R()<.75)tafel(g,G,['g_gras0','g_gras1','g_gras2'][(R()*3)|0],-R(6.2,20),z+R(-.3,.3),R(1.5,2.7),{wind:.22,c:[.60*R(.8,1.1),.32*R(.8,1.1),.42],flip:false,tief:.08});
 for(const[x,z]of[[-3.9,-6],[4.0,-12],[-3.9,-20],[4.0,-29],[-4.1,-37]]){tafel(n,A,'q_fackel',x,z,1,{h:2.4,boden:.9});flamme(x+.0,2.06,z+.05,.55,.8)}
 for(const[x,z]of HU)tafel(n,A,'q_schranke',x,z,3.9,{tief:.30,c:tk(.95),boden:.8});
 // ---- Tor
 tafel(n,A,'q_tor',0,-45.5,10.4,{flip:false,c:[1.05,1.05,1.05]});for(const x of[-5.6,5.6]){tafel(n,A,'q_fackel',x,-44.6,1,{h:2.4});flamme(x+.0,2.06,-44.55,.6,1)}
 for(let i=0;i<9;i++)for(const s of[-1,1])tafel(n,A,'q_schranke',s*(7.6+i*4.6),-46+R(-.4,.4),4.8,{c:tk(.8)});
 // ---- Festmeile: Buden beidseits, schräg zum Weg
 const BU=[['q_bude0',-6.0,-53,4.7,1],['q_bude2',6.1,-55.5,4.7,-1],['q_zelt0',-8.4,-62.5,7.4,0],['q_bude1',6.0,-65,4.8,-1],['q_bude2',-6.0,-72,4.7,1],['q_zelt1',10.2,-76.5,11,0],['q_bude1',-6.1,-81.5,4.8,1],['q_zelt0',-9.6,-91.5,7.8,0],['q_bude0',6.0,-87.5,4.7,-1],['q_bude0',-6.4,-98,4.7,1],['q_bude2',6.4,-97.5,4.7,-1]];
 for(const[a,x,z,w,s]of BU)tafel(n,A,a,x,z,w,s?{dreh:s*.82,flip:false,seite:s,c:tk(1.02),tief:.02}:{c:tk(.95),tief:.03});
 for(let z=-52;z>-104;z-=9.5)for(const s of[-1,1]){tafel(n,A,R()<.5?'q_zelt0':'q_zelt1',s*R(14,24),z,R(8,12),{c:tk(.62),tief:.04})}
 for(const[x,z]of[[-3.9,-58],[4.0,-60.5],[-4.0,-77],[4.0,-70.5],[-4.0,-87],[4.1,-92.5]]){tafel(n,A,'q_fackel',x,z,1,{h:2.4});flamme(x+.0,2.06,z+.05,.55,.8)}
 for(const[x,z,b]of[[-4.1,-66.5,0],[4.3,-82,1],[-4.4,-95,1],[4.4,-51.5,0]])tafel(n,A,'q_banner'+b,x,z,1,{h:4.5,wind:.05,tief:.02});
 for(const[x,z,w]of[[-4.0,-49.5,2.2],[4.3,-74,2.4],[-4.3,-101,2.3]])tafel(n,A,'q_stroh',x,z,w,{tief:.05,boden:.6});
 // brennende Bude und Zelt
 for(const[x,y,z,g_,l]of[[8.6,.5,-75.9,1.7,1.6],[11.0,1.2,-76.2,2.2,1.4],[12.9,.2,-75.9,1.5,0],[6.6,2.0,-64.0,1.0,.9],[-9.2,2.5,-91.0,1.7,1.3],[-7.9,.1,-90.8,1.1,0]])flamme(x,y,z,g_,l);
 // ---- Festplatz: Ring aus Zelten, Saloon, Schranken, Banner, Strohballen
 tafel(n,A,'q_saloon',-12.5,-131,8.8,{dreh:.62,flip:false,seite:1,sh:.7,st:3.4,c:[1,1,1]});tafel(n,A,'q_zelt1',13.2,-122,12,{dreh:-.35,flip:false,c:tk(1)});tafel(n,A,'q_zelt0',12.4,-138,8.4,{c:tk(1)});tafel(n,A,'q_zelt0',-13.2,-115,8.4,{c:tk(1)});tafel(n,A,'q_zelt0',-11.5,-147,7.8,{c:tk(.95)});tafel(n,A,'q_zelt1',12.6,-151,11,{flip:true,c:tk(.85)});tafel(n,A,'q_bude1',9.4,-111,4.8,{dreh:-.7,flip:false,seite:-1,c:tk(1)});
 for(const s of[-1,1])for(let i=0;i<4;i++)tafel(n,A,'q_schranke',s*(8.4+(i%2)*.3),-113-i*9.5,4.6,{dreh:s*1.15,c:tk(1)});
 for(const[x,z,b]of[[-7.0,-108,0],[7.0,-107,1],[-8.0,-125,1],[8.2,-129,0],[-7.4,-143,0],[7.3,-144,1],[-4.6,-153,1],[4.6,-153,0]])tafel(n,A,'q_banner'+b,x,z,1,{h:4.5,wind:.05,tief:.02});
 for(const[x,z,w]of[[-6.9,-119,2.6],[7.3,-116.5,2.4],[7.0,-134,2.8],[-7.2,-137,2.6],[-6.2,-150,2.3],[6.4,-149,2.4]])tafel(n,A,'q_stroh',x,z,w,{tief:.05,boden:.6});
 for(const[x,z]of[[-6.4,-111.5],[6.5,-112],[-7.0,-129],[7.4,-125.5],[-6.6,-142],[6.8,-141],[-3.4,-155],[3.4,-155]]){tafel(n,A,'q_fackel',x,z,1,{h:2.75});flamme(x+.0,2.36,z+.05,.68,1.05)}
 for(const[x,y,z,g_,l]of[[13.6,1.6,-121.6,2.6,1.7],[10.9,.3,-121.4,1.8,0],[15.8,.4,-121.8,2.0,0],[-13.8,3.4,-130.6,1.5,1.2],[-10.6,.1,-114.6,1.4,.8]])flamme(x,y,z,g_,l);
 // Weg zum Turm
 for(const s of[-1,1])for(let i=0;i<5;i++){const z=-160-i*8;tafel(n,A,'q_fackel',s*3.9,z,1,{h:2.4});if(i%2==0)flamme(s*3.9+.0,2.06,z+.05,.58,.7);tafel(n,A,'q_banner'+(i%2),s*5.2,z-4,1,{h:4.5,wind:.06})}
 for(let i=0;i<14;i++)tafel(g,G,i%2?'g_fels0':'g_fels1',(i%2?-1:1)*R(6,13),-158-i*3.1,R(2.4,4.6),{tief:.15,c:[.50,.40,.56]});
 const VS='attribute vec3 color;attribute vec2 sway;varying vec3 vP,vC;varying vec2 vU;uniform float uT;void main(){vec3 q=position;float b=sin(uT*1.9+sway.y)*.6+sin(uT*4.7+sway.y*2.3)*.25+.4;q.x+=sway.x*b;q.z+=sway.x*b*.4;vP=q;vU=uv;vC=color;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',FS=`varying vec3 vP,vC;varying vec2 vU;uniform sampler2D tM;void main(){vec4 t=texture2D(tM,vU);if(t.a<.42)discard;vec3 k=lin(t.rgb)*vC;vec3 c=k*vec3(.62,.70,.92)+k*feuer(vP)*.85;c=dunst(c,vP);${ENDE_}}`;
 const t=tx('f0');t.anisotropy=4;budM=fest(n,stoff(VS,FS,{tM:{value:t}},{side:T3.DoubleSide}),0,bz);const t2=tx('g0');pflM=fest(g,stoff(VS,FS,{tM:{value:t2}},{side:T3.DoubleSide}),1,pz);
 // Riesenrad und Leuchtturm
 const solo=(b,w,h,x,y,z,ro)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),stoff('varying vec3 vP,vC;varying vec2 vU;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;vU=uv;vC=vec3(1.);gl_Position=projectionMatrix*viewMatrix*q;}',FS.replace('*vec3(.62,.70,.92)',b=='f_turm'?'*vec3(.95,.98,1.10)':'*vec3(.60,.66,.86)').replace('dunst(c,vP)',b=='f_turm'?'mix(c,dunst(c,vP),.55)':'dunst(c,vP)'),{tM:{value:tx(b)}},{side:T3.DoubleSide}));m.position.set(x,y+h/2,z);m.renderOrder=ro;sz.add(m);return m};
 rad=solo('f_rad',25,25*D.rad[1]/D.rad[0],-25,-.4,-168,2);turm=solo('f_turm',16,16*D.turm[1]/D.turm[0],0,CY(TZ)-.5,TZ,2);
 const LY=CY(TZ)-.5+16*D.turm[1]/D.turm[0]*.838;licht=N.schild(N.tex.gl,22,22,0,LY-11,TZ+.6,{add:true,c:0xffc070,at:0,ro:7,fog:false});strahl=[0,1].map(()=>{const m=N.schild(N.leinwand(256,64,(x,w,h)=>{const I=x.createImageData(w,h);for(let y=0;y<h;y++)for(let X=0;X<w;X++){const v=X/w,b=.06+.94*v,q=Math.max(0,1-Math.abs((y-h/2)/(h/2))/b);I.data.set([255,222,170,255*q**1.5*(1-v)**1.4*.75],(y*w+X)*4)}x.putImageData(I,0,0)}),110,22,0,0,0,{add:true,at:0,ro:7,fog:false});m.geometry.translate(55,0,0);m.position.set(0,LY,TZ+.5);return m});
 // Flammen: acht Bilder, jede Flamme eigener Takt
 {const f=netz(),q=(F)=>{const w=1.5*F.g,h=2.2*F.g,k=f.p.length/3;for(const[i,j]of[[-1,0],[1,0],[1,1],[-1,1]]){f.p.push(F.x+i*w/2,F.y-.12*F.g+j*h,F.z);f.u.push((i+1)/2,j);f.c.push(F.f,1,F.g);f.s.push(j,F.x)}f.q.push([F.z,[k,k+1,k+2,k,k+2,k+3]])};FL.forEach(q);const ft=tx('r_feuer');
  sz.add(fest(f,new T3.ShaderMaterial({uniforms:{tM:{value:ft},uT:u.uT},transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,vertexShader:'attribute vec3 color;attribute vec2 sway;varying vec2 vU;varying float vF;uniform float uT;void main(){vU=uv;vF=color.r;vec3 q=position;q.x+=sway.x*sin(uT*3.+position.z)*.10*color.b;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:'varying vec2 vU;varying float vF;uniform sampler2D tM;uniform float uT;vec4 b(float f){f=mod(floor(f),8.);return texture2D(tM,vec2((vU.x*.96+.02+f)/8.,vU.y));}void main(){float f=uT*11.+vF;vec4 t=mix(b(f),b(f+1.),fract(f));gl_FragColor=vec4(t.rgb*1.15,t.a);}'}),4,[]))}
 // Rauch über den Feuern und Dunst auf dem Platz
 {const f=netz(),nt=N.leinwand(256,256,(x,w,h)=>{for(let i=0;i<40;i++){const X=R(60,w-60),Y=R(60,h-60),r=R(24,60),g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}}),q=(x,y,z,w,h,a,b)=>{const k=f.p.length/3;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){f.p.push(x+i*w/2,y+j*h/2,z);f.u.push(i<0?0:1,j<0?0:1);f.c.push(a,b,R(0,9));f.s.push(0,0)}f.q.push([z,[k,k+1,k+2,k,k+2,k+3]])};
  for(const F of FL)if(F.g>1.3)for(let i=0;i<3;i++)q(F.x+1.2*i,F.y+3+i*3.0,F.z-.3-i*.1,5+i*2.4,6+i*2,.55-.12*i,.50-.16*i);for(let z=-50;z>-160;z-=11)q(CX(z)+R(-8,8),1.4,z,R(16,24),R(3.5,5),.34,.30);
  quM=fest(f,new T3.ShaderMaterial({uniforms:Object.assign({},u,{tM:{value:nt}}),transparent:true,depthWrite:false,side:T3.DoubleSide,vertexShader:'attribute vec3 color;varying vec3 vP,vC;varying vec2 vU;uniform float uT;void main(){vec3 q=position;q.x+=sin(uT*.22+color.b)*1.2;vP=q;vU=uv;vC=color;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:KOPF+`varying vec3 vP,vC;varying vec2 vU;uniform sampler2D tM;void main(){float a=texture2D(tM,vU+vec2(0.,0.)).a*vC.r*smoothstep(1.5,7.,length(vP-uC));vec3 c=mix(vec3(.018,.018,.024),vec3(.20,.075,.030),vC.g);gl_FragColor=vec4(c,a);
#include <encodings_fragment>
}`}),5,qz)}
 // Lichterketten über dem Platz: Matter.js lässt sie schwingen
 ket=[[-7.0,-108,7.0,-107,5.0],[-8.0,-125,8.2,-129,4.9],[-7.4,-143,7.3,-144,4.9],[-5.0,-57,5.2,-58.5,4.4],[-5.2,-79,5.4,-80,4.4]].map(([xa,za,xb,zb,h])=>{const e=M.Engine.create();e.gravity.y=1;const L=Math.hypot(xb-xa,zb-za),n=12,b=[],l=L*1.045/n*PX;for(let i=0;i<=n;i++)b.push(M.Bodies.circle(L*PX*i/n,40*Math.sin(Math.PI*i/n),3,i&&i<n?{mass:.3,frictionAir:.03,collisionFilter:{mask:0}}:{isStatic:true,collisionFilter:{mask:0}}));const c=[];for(let i=0;i<n;i++)c.push(M.Constraint.create({bodyA:b[i],bodyB:b[i+1],stiffness:.9,length:l}));M.Composite.add(e.world,[...b,...c]);return{xa,za,xb,zb,h,L,n,b,e,an:b.map(()=>R()<.62)}});
 for(const[x,z]of[[1.4,-31],[-1.4,-69],[1.2,-100],[-3.2,-126],[3.4,-124],[0,-160]]){const X=CX(z)+x,Y=CY(z),m=N.schild(N.tex.p_med,.62,.62,X,Y+.08,z,{ro:3,fog:false,c:0xe8d8c8}),s=N.schild(N.tex.gl,1.6,1.6,X,Y-.35,z+.05,{add:true,c:0xff6a4a,at:0,ro:3,fog:false});s.material.opacity=.5;med.push({x,z,m,s})}}
const ab=(L,z)=>{let a=0,b=L.length;while(a<b){const m=(a+b)>>1;if(L[m]>z)a=m+1;else b=m}return a};
function schritt(dt,T,p){for(const k of ket){if(p.z<k.za-2||p.z-k.za>45)continue;for(let i=1;i<k.n;i++)M.Body.applyForce(k.b[i],k.b[i].position,{x:0,y:.00006*Math.sin(T*2.1+i*.7+k.za)});M.Engine.update(k.e,1000/60)}}
const flack=(T,f)=>.82+.12*Math.sin(T*9.1+f*3)+.10*Math.sin(T*17.3+f*7);
let wB=0;const dreh=T=>T*.55;
function malen(T,kam,blitz,mf,m){KAM=kam;if(kam.far<1200){kam.far=1200;kam.updateProjectionMatrix()}const z=kam.position.z,x=kam.position.x,fern=sm(-40,-60,z),f=[lerp(.150,.135,fern),lerp(.130,.112,fern),lerp(.165,.135,fern)];u.uF.value.setRGB(...f).convertSRGBToLinear();u.uD.value=lerp(.0125,.0150,fern);u.uC.value.copy(kam.position);u.uMf.value=mf;u.uM.value.set(...m);u.uT.value=T;
 // die fünf nächsten Feuer beleuchten die Umgebung
 const L=FL.filter(q=>q.l&&q.z<z+4&&q.z>z-60).map(q=>[Math.abs(q.z-(z-9))+Math.abs(q.x-x)*.25,q]).sort((a,b)=>a[0]-b[0]);u.uL.value.forEach((v,i)=>{const q=L[i]&&L[i][1];q?v.set(q.x,q.y+.5*q.g,q.z+.4,q.l*flack(T,q.f)*clamp(1.4-L[i][0]/34,0,1)):v.set(0,-99,0,0)});
 const w=dreh(T);u.uR.value.set(Math.cos(w),Math.sin(w));u.uB.value=1.15;wB=w;
 N.ren.setClearColor(new T3.Color(17/255,24/255,38/255).multiplyScalar(1+blitz*1.2));himmel.position.set(x*.96,88,z-400);himmel.material.color.setScalar(1+blitz*1.2);himmel.material.map.offset.x=.02+T*.0005;dunst.position.set(x,-6,z-330);dunst.material.color.copy(u.uF.value).multiplyScalar(1.5);dunst.material.opacity=.55;
 strahl.forEach((q,i)=>{const v=w+i*Math.PI,cs=Math.cos(v),n=Math.max(0,Math.sin(v));q.scale.set(cs||.01,1+n*3.0,1);q.material.opacity=(.20+.34*Math.abs(cs))});licht.material.opacity=.55+.9*Math.pow(Math.max(0,Math.sin(w)),16);
 {const a=ab(pz,z+2),b=ab(pz,z-60);pflM.geometry.setDrawRange(a*6,(b-a)*6);const c=ab(bz,z+3),d=ab(bz,z-125);budM.geometry.setDrawRange(c*6,(d-c)*6);const e=ab(qz,z+1),h=ab(qz,z-75);quM.geometry.setDrawRange(e*6,(h-e)*6);const A_=Math.max(0,ab(bodZ,z+5)-1),B_=Math.min(bodZ.length-1,ab(bodZ,z-170));bodM.geometry.setDrawRange(A_*bodM.n6,(B_-A_)*bodM.n6)}}
// Lichterketten davor zeichnen
function lianen(g,proj,kam){for(const k of ket){const d=kam.position.z-Math.max(k.za,k.zb);if(d<1||d>42)continue;const P=k.b.map(b=>{const t=b.position.x/PX/k.L;return proj(lerp(k.xa,k.xb,t),k.h-b.position.y/PX,lerp(k.za,k.zb,t))}),s=Math.abs(P[k.n][0]-P[0][0])/k.L,al=clamp(1.3-d/40,0,1);g.globalAlpha=al;g.strokeStyle='#0b0b0e';g.lineWidth=Math.max(.8,s*.018);g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();for(let i=0;i<k.n;i++)for(const t of[.25,.75]){const x=lerp(P[i][0],P[i+1][0],t),y=lerp(P[i][1],P[i+1][1],t)+s*.06,an=k.an[i]&&Math.sin(k.za+i*5+N.T*7)>-.96;if(an){g.globalCompositeOperation='lighter';const r=s*.24,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffc070aa');q.addColorStop(.25,'#ff9a4044');q.addColorStop(1,'#ff800000');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalCompositeOperation='source-over'}g.fillStyle=an?'#ffe6b8':'#1c1a1c';g.beginPath();g.arc(x,y,Math.max(.8,s*.038),0,7);g.fill()}}g.globalAlpha=1}
// Licht auf Figuren: Nacht, Feuer in der Nähe, der Strahl des Leuchtturms
function lichtF(x,z,p,mf,blitz){let r=.34,gg=.37,b=.50;const d=Math.hypot(x-p.x,z-p.z),t=clamp(1.1-d/18,0,1);r+=t*.30;gg+=t*.27;b+=t*.24;const X=CX(z)+x;for(const v of u.uL.value){const e=(X-v.x)**2+(z-v.z)**2,q=v.w/(1+e*.16);r+=q*1.15;gg+=q*.58;b+=q*.24}const tx_=X,tz=z-TZ,l=Math.hypot(tx_,tz)||1,w=Math.max(0,(tx_*u.uR.value.x+tz*u.uR.value.y)/l),q=sm(.972,.999,w)*sm(150,40,l);r+=q*.62;gg+=q*.56;b+=q*.42;const m=mf*clamp(1.4-d/13,0,1);return[r+m*1.1+blitz*.5,gg+m*.72+blitz*.6,b+m*.34+blitz*.65]}
return{liste,bauen,CX,CY,BR,GY,HU,ENDE,MITTE,auf,med,schritt,malen,lianen,last(){},licht:lichtF,get sz(){return sz},get D(){return D}}})();
