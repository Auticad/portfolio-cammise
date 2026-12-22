/* Simulazione della casa: tetto, luce, muri. Tutto lo stato dipende dal tempo t.
   Richiede three.min.js (r147) e OrbitControls.js caricati prima. */
(function(){
'use strict';
var T=window.THREE,$=function(i){return document.getElementById(i)},box=$('gl-casa');if(!box||!T)return;
var L=14.4,D=10,H=2.7,TH=.3,TP=.1,rad=Math.PI/180;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=matchMedia('(pointer: coarse)').matches;
var r;try{r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:!!window.CASA_TEST});}catch(e){box.innerHTML='<p style="padding:16px">Vista 3D non disponibile: il browser non ha WebGL attivo.</p>';return;}
r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setClearColor(0xffffff);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
box.insertBefore(r.domElement,box.firstChild);
var sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.5,200);
sc.add(new T.HemisphereLight(0xffffff,0xb9b4aa,.56));
var sun=new T.DirectionalLight(0xfff1dc,.62);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);var c=sun.shadow.camera;c.left=-18;c.right=18;c.top=18;c.bottom=-18;c.near=1;c.far=90;
sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
/* luce neutra senza ombre: lascia il posto al sole solo nella fase «Luce e ombre» */
var neutra=new T.DirectionalLight(0xffffff,.5);neutra.position.set(9,20,14);sc.add(neutra);
var M=function(h,o){return new T.MeshLambertMaterial(Object.assign({color:h},o||{}));};
var mWall=M(0xf1ede3),mCap=M(0x5b5f68),mIn=M(0xfafaf7),mGlass=M(0x96c8e6,{transparent:true,opacity:.35,depthWrite:false}),
 mWood=M(0x9a6c43),mFloor=M(0xe3d9c8),mBase=M(0xb4b7bd),mBlu=M(0x4f7fd0),mBluCap=M(0x1d4fa3);
var LN=new T.LineBasicMaterial({color:0x222222,transparent:true,opacity:.55});
var casa=new T.Group();casa.position.set(-L/2,0,-D/2);sc.add(casa);   // x = est, z = sud

function add(g,geo,mat,cast,edge){var m=new T.Mesh(geo,mat);m.castShadow=cast!==false;m.receiveShadow=true;
 if(edge!==false)m.add(new T.LineSegments(new T.EdgesGeometry(geo,20),LN));g.add(m);return m;}
function boxM(g,x0,x1,y0,y1,z0,z1,mat,cast,edge){var m=add(g,new T.BoxGeometry(x1-x0,y1-y0,z1-z0),mat,cast,edge);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return m;}
var capped=function(a,b){return[a,a,b,a,a,a];};

/* Pianta: quote in metri lette dalla planimetria AutoCAD (x = est, z = sud, origine in alto a sinistra). */
/* muri perimetrali: una sagoma con i fori, estrusa. o = [da, a, davanzale, architrave] */
function wall(len,ops){var s=new T.Shape();s.moveTo(0,0);
 ops.filter(function(o){return !o[2]}).forEach(function(o){s.lineTo(o[0],0);s.lineTo(o[0],o[3]);s.lineTo(o[1],o[3]);s.lineTo(o[1],0);});
 s.lineTo(len,0);s.lineTo(len,H);s.lineTo(0,H);s.lineTo(0,0);
 ops.filter(function(o){return o[2]}).forEach(function(o){var h=new T.Path();h.moveTo(o[0],o[2]);h.lineTo(o[0],o[3]);h.lineTo(o[1],o[3]);h.lineTo(o[1],o[2]);h.lineTo(o[0],o[2]);s.holes.push(h);});
 return new T.ExtrudeGeometry(s,{depth:TH,bevelEnabled:false});}
var N=[[.82,2.22,.9,2.3],[3.63,4.64,0,2.3],[5.62,7,0,2.3],[8.6,9.6,.9,2.3],[11.33,12.72,0,2.3]],S=[[.82,2.23,0,2.3],[6,7.49,0,2.3],[11.1,12.49,0,2.3]];
add(casa,wall(L,N),mWall);add(casa,wall(L,S),mWall).position.z=D-TH;
boxM(casa,0,TH,0,H,TH,D-TH,mWall);boxM(casa,L-TH,L,0,H,TH,D-TH,mWall);
[[0,L,0,TH],[0,L,D-TH,D],[0,TH,TH,D-TH],[L-TH,L,TH,D-TH]].forEach(function(p){boxM(casa,p[0],p[1],H,H+.012,p[2],p[3],mCap,false,false);});
[[N,.15],[S,D-.15]].forEach(function(q){q[0].forEach(function(o){boxM(casa,o[0],o[1],o[2],o[3],q[1]-.02,q[1]+.02,mGlass,false);
 [o[0]+.03,(o[0]+o[1])/2,o[1]-.03].forEach(function(x){boxM(casa,x-.03,x+.03,o[2],o[3],q[1]-.035,q[1]+.035,mIn,true,false);});});});
boxM(casa,0,L,-.25,0,0,D,[mBase,mBase,mFloor,mBase,mBase,mBase]);
/* balconi */
[[3.03,13.33,-1.15,0,-1],[0,3,D,D+1.22,1],[5.17,8.76,D,D+1.22,1],[10.33,13.35,D,D+1.22,1]].forEach(function(b){
 boxM(casa,b[0],b[1],-.25,-.03,b[2],b[3],mBase);var z=b[4]<0?b[2]:b[3]-.04;
 boxM(casa,b[0],b[1],.05,.95,z,z+.04,mGlass,false);boxM(casa,b[0],b[1],.95,1,z,z+.04,mCap,true,false);
 [b[0],b[1]-.04].forEach(function(x){boxM(casa,x,x+.04,.05,.95,b[2],b[3],mGlass,false);boxM(casa,x,x+.04,.95,1,b[2],b[3],mCap,true,false);});});

/* muri interni: x0,x1,z0,z1 e quota di partenza (2,10 = architrave) */
function muro(g,p,m){m=m||[mIn,mCap];return boxM(g,p[0],p[1],p[4]||0,H+(m[2]||0),p[2],p[3],capped(m[0],m[1]));}
[[2.73,3.03,.3,4.27],[2.73,3.03,4.27,5.3,2.1],[2.73,3.03,5.3,5.38],[.3,3.03,5.38,5.73],
 [3.03,4.5,3.67,3.84],[4.38,4.5,3.84,4.23],[6.51,7.77,3.67,3.84],[6.51,6.63,3.84,4.23],[7.77,8.14,3.67,4.23],[8,8.14,.3,3.67],
 [10.19,10.3,.3,4.1],[8.14,8.47,4.1,4.23],[8.47,9.28,4.1,4.23,2.1],[9.28,10.64,4.1,4.23],[10.64,11.45,4.1,4.23,2.1],[11.45,12.35,4.1,4.23],[12.35,13.15,4.1,4.23,2.1],[13.15,14.1,4.1,4.23],
 [8.35,8.45,4.23,4.44],[8.35,8.45,4.44,5.3,2.1],[8.35,8.45,5.3,5.61],[12,12.14,4.23,5.61],
 [8,10.6,5.61,5.75],[10.6,11.4,5.61,5.75,2.1],[11.4,14.1,5.61,5.75],[8,8.14,5.75,9.7],
 [10.11,10.26,5.75,5.97],[10.11,10.26,5.97,6.77,2.1],[10.11,10.26,6.77,8.75],[10.11,10.26,8.75,9.55,2.1],[10.11,10.26,9.55,9.7]].forEach(function(p){muro(casa,p);});
/* ante: cardine, larghezza, direzione in gradi (0 = est, 90 = nord) */
function anta(g,x,z,l,a){var q=new T.Group();q.position.set(x,0,z);q.rotation.y=a*rad;g.add(q);boxM(q,0,l,.01,2.08,-.02,.02,mWood);}
anta(casa,3.05,4.31,.98,-12);anta(casa,8.5,4.12,.76,78);anta(casa,8.46,5.26,.8,12);anta(casa,10.68,4.12,.76,78);anta(casa,11.36,5.73,.76,-78);anta(casa,10.1,6.01,.76,192);
boxM(casa,12.35,13.15,0,2.08,4.15,4.18,mWood);boxM(casa,10.17,10.2,0,2.08,8.75,9.55,mWood);

/* arredo leggero, nelle posizioni della planimetria */
var arr=[],mLeg=M(0xc39a6b),mTes=M(0x8fa3ad),mBia=M(0xf4f4f1),mScu=M(0x3f444c),mTap=M(0xcfc3b4),mPor=M(0xeaf0f3),mLib=M(0xb58a5c),mSc=M(0xc4c6ca);
function gr_(g){var q=new T.Group();(g||casa).add(q);arr.push(q);return q;}
function bx(g,x0,x1,z0,z1,y0,y1,m,e){return boxM(g,x0,x1,y0,y1,z0,z1,m,true,e);}
function cyl(g,x,z,rx,rz,y0,y1,m){var q=add(g,new T.CylinderGeometry(1,1,y1-y0,28),m);q.scale.set(rx,1,rz);q.position.set(x,(y0+y1)/2,z);return q;}
/* sedia: lato dello schienale n/s/e/o */
function sedia(g,x,z,d){var a=.2;bx(g,x-a,x+a,z-a,z+a,.42,.47,mLeg);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){bx(g,x+p[0]*.17-.02,x+p[0]*.17+.02,z+p[1]*.17-.02,z+p[1]*.17+.02,0,.42,mLeg,false);});
 var b={n:[-a,a,-a,-a+.04],s:[-a,a,a-.04,a],o:[-a,-a+.04,-a,a],e:[a-.04,a,-a,a]}[d];bx(g,x+b[0],x+b[1],z+b[2],z+b[3],.47,.88,mLeg);}
function tavolo(g,x0,x1,z0,z1,h){bx(g,x0,x1,z0,z1,h-.04,h,mLib);[[x0,z0],[x1-.05,z0],[x0,z1-.05],[x1-.05,z1-.05]].forEach(function(p){bx(g,p[0],p[0]+.05,p[1],p[1]+.05,0,h-.04,mLib,false);});}
function libreria(g,x0,x1,z0,z1,h,n){for(var i=0;i<n;i++){var a=(z1-z0)/n;bx(g,x0,x1,z0+i*a,z0+(i+1)*a,0,h,mBia);}}
function letto(g,x0,x1,z0,z1,c,n){bx(g,x0,x1,z0,z1,.05,.3,mLeg);bx(g,x0+.03,x1-.03,z0+.03,z1-.03,.3,.5,mBia);bx(g,x0+.02,x1-.62,z0+.01,z1-.01,.32,.54,c);
 for(var i=0,w=(z1-z0)/n;i<n;i++)bx(g,x1-.5,x1-.1,z0+i*w+.09,z0+(i+1)*w-.09,.5,.61,mBia);bx(g,x1-.05,x1,z0,z1,0,.95,mLeg);}
function wc(g,x,z,d){bx(g,x+d*.14,x+d*.3,z-.18,z+.18,0,.8,mPor);cyl(g,x-d*.07,z,.24,.17,0,.42,mPor);}
function lavabo(g,x0,x1,z0,z1){bx(g,x0,x1,z0,z1,.55,.85,mPor);cyl(g,(x0+x1)/2,(z0+z1)/2,.13,.17,.85,.856,mTes);}
function doccia(g,x0,x1,z0,z1){bx(g,x0,x1,z0,z1,0,.08,mPor);boxM(g,x0,x1,.08,1.95,z0,z0+.02,mGlass,false);}
var a0=gr_();
/* scala condominiale: due rampe da 9 alzate */
(function(){var p=.298,k;for(k=0;k<9;k++){bx(a0,1.6,2.71,4-(k+1)*p,4-k*p,0,.15*(k+1),mSc);bx(a0,.32,1.5,1.32+k*p,1.32+(k+1)*p,1.2+.15*k-.05,Math.min(H-.02,1.35+.15*(k+1)),mSc);}bx(a0,.32,2.71,.32,1.32,1.2,1.35,mSc);})();
/* cucina */
bx(a0,3.04,3.6,.86,3.15,0,.86,mBia);bx(a0,3.04,3.62,.86,3.15,.86,.9,mScu);bx(a0,3.12,3.52,1.27,1.72,.9,.915,mTes);bx(a0,3.14,3.5,2.25,2.85,.9,.912,mPor);bx(a0,3.04,3.62,3.16,3.66,0,1.85,mTes);
libreria(a0,7.5,7.99,.32,3.64,.9,6);cyl(a0,5.43,2.2,.42,.72,.71,.75,mLib);cyl(a0,5.43,2.2,.08,.08,0,.71,mLib);cyl(a0,5.43,2.2,.26,.36,0,.03,mLib);
sedia(a0,5.43,1.3,'n');sedia(a0,5.43,3.1,'s');[1.92,2.48].forEach(function(z){sedia(a0,4.88,z,'o');sedia(a0,5.98,z,'e');});
bx(a0,3.04,4.37,3.85,4.22,0,.9,mBia);bx(a0,6.64,7.76,3.85,4.22,0,.9,mBia);
/* soggiorno */
[1.27,1.87].forEach(function(x){bx(a0,x-.27,x+.27,5.8,6.4,.05,.4,mTes);bx(a0,x-.27,x+.27,5.76,5.9,.4,.8,mTes);});
tavolo(a0,.32,1.83,7.22,7.74,.75);cyl(a0,.57,6.98,.18,.18,0,.45,mLeg);cyl(a0,.57,7.98,.18,.18,0,.45,mLeg);
bx(a0,2.2,4.6,7.1,9.0,.002,.015,mTap);tavolo(a0,2.69,3.49,7.3,8.1,.38);
tavolo(a0,5.11,5.93,6.35,7.74,.75);[6.72,7.38].forEach(function(z){sedia(a0,4.92,z,'o');sedia(a0,6.12,z,'e');});
libreria(a0,7.52,7.99,5.96,8.47,1.7,5);
bx(a0,3.4,5.0,8.85,9.6,.1,.42,mTes);bx(a0,3.4,5.0,9.4,9.65,.42,.82,mTes);bx(a0,3.4,3.58,8.85,9.6,.42,.6,mTes);bx(a0,4.82,5.0,8.85,9.6,.42,.6,mTes);bx(a0,3.64,4.19,8.87,9.4,.42,.5,mPor);bx(a0,4.21,4.76,8.87,9.4,.42,.5,mPor);
bx(a0,3.02,3.3,9.1,9.5,0,.45,mLib);bx(a0,5.1,5.38,9.1,9.5,0,.45,mLib);
/* bagni */
wc(a0,9.87,.64,1);lavabo(a0,9.74,10.18,1.05,1.65);wc(a0,8.46,6.15,-1);lavabo(a0,8.15,8.59,6.55,7.1);cyl(a0,9.85,7.35,.2,.27,.08,.42,mPor);
/* camera a due letti: letti portati a 1,90 m */
tavolo(a0,10.31,10.8,.36,1.36,.75);tavolo(a0,10.31,10.8,1.4,2.4,.75);sedia(a0,11,.86,'e');sedia(a0,11,1.9,'e');
letto(a0,12.18,14.08,1.03,1.83,mTes,1);letto(a0,12.18,14.08,2.51,3.31,mTes,1);bx(a0,13.75,14.08,1.95,2.4,0,.45,mLib);bx(a0,13.75,14.08,3.4,3.85,0,.45,mLib);bx(a0,13.6,14.05,.36,.8,.05,.42,mTap);
/* disimpegno e ripostigli */
bx(a0,11.62,11.99,4.24,4.9,0,2.1,mBia);bx(a0,11.62,11.99,4.91,5.6,0,2.1,mBia);libreria(a0,8.15,8.6,8.66,9.68,1.7,2);bx(a0,12.4,13.95,5.28,5.6,0,1.7,mBia);
/* camera matrimoniale */
letto(a0,12.14,14.08,6.72,8.42,mTap,2);bx(a0,13.65,14.08,6.0,6.55,0,.5,mLib);bx(a0,13.65,14.08,8.6,9.15,0,.5,mLib);
bx(a0,10.27,10.86,6.79,7.7,0,2.2,mBia);bx(a0,10.27,10.86,7.71,8.63,0,2.2,mBia);

/* muri mobili (blu durante lo spostamento) */
function mobile(){var g=new T.Group();casa.add(g);return{g:g,m:[mIn.clone(),mCap.clone(),.006]};}
var A=mobile(),B=mobile(),C=mobile();
[[8.14,8.44,2.58,2.72],[8.44,9.22,2.58,2.72,2.1],[9.22,10.19,2.58,2.72]].forEach(function(p){muro(A.g,p,A.m);});anta(A.g,8.47,2.6,.74,78);doccia(gr_(A.g),9.45,10.18,1.85,2.57);
[[4.38,6.6,5.96,6.08],[4.38,4.5,5.61,5.96],[6.48,6.6,5.61,5.96]].forEach(function(p){muro(B.g,p,B.m);});bx(gr_(B.g),4.52,6.46,5.62,5.94,0,.8,mBia);
muro(C.g,[8.14,10.11,7.95,8.06],C.m);doccia(gr_(C.g),8.15,8.85,7.24,7.94);
var ROOM=[ // area evidenziata: x0,x1,z0,z1 ; d = spostamento
 {x0:8.14,x1:10.19,z0:.3,z1:2.58,d:.4,q:A},{x0:6.6,x1:8,z0:5.61,z1:6.08,d:-.9,q:B,lung:1},{x0:8.14,x1:10.11,z0:5.75,z1:7.95,d:.5,q:C}];
var NOMI=['A','B','C'];
ROOM.forEach(function(q,i){q.m=q.q.m;q.f=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x1d4fa3,transparent:true,opacity:0,depthWrite:false}));q.f.rotation.x=-Math.PI/2;casa.add(q.f);
 q.el=document.createElement('div');q.el.className='casa-tag';box.appendChild(q.el);q.cell=$('casa-area'+NOMI[i]);});

/* tetto a padiglione, 22 gradi, sporto 0,50 m */
var tetto=new T.Group();casa.add(tetto);
(function(){var o=.5,W=L+1,P=D+1,h=P/2*Math.tan(22*rad),v=[[0,0,0],[W,0,0],[W,0,P],[0,0,P],[P/2,h,P/2],[W-P/2,h,P/2]],
 f=[[0,1,2],[0,2,3],[3,2,5],[3,5,4],[2,1,5],[1,0,4],[1,4,5],[0,3,4]],a=[];
 f.forEach(function(t){t.forEach(function(i){a.push(v[i][0]-o,v[i][1],v[i][2]-o)})});
 var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
 var m=add(tetto,g,M(0xc0674a,{side:T.DoubleSide}));m.position.y=H+.02;})();
var gr=new T.Mesh(new T.PlaneGeometry(160,160),new T.ShadowMaterial({opacity:.2}));gr.rotation.x=-Math.PI/2;gr.position.y=-.25;gr.receiveShadow=true;sc.add(gr);

/* sole: posizione calcolata per 45,2 gradi N, equinozio; ore solari; nord = alto della tavola */
var LAT=45.2*rad;
function sole(h,on){var o=(h-12)*15*rad,alt=Math.asin(Math.cos(LAT)*Math.cos(o)),e=-Math.sin(o),s=Math.sin(LAT)*Math.cos(o);
 sun.position.set(e,Math.sin(alt),s).multiplyScalar(40);
 var k=Math.min(1,Math.sin(alt)/.5);sun.intensity=(.42+.26*k)*on;neutra.intensity=.5*(1-on);gr.material.opacity=.22*on;sun.color.setRGB(1,.84+.12*k,.66+.24*k);return alt/rad;}

/* regia */
var F=[{t:0,n:'Casa chiusa'},{t:3,n:'Via il tetto'},{t:9,n:'Luce e ombre'},{t:19,n:'Sposto i muri'},{t:34,n:'Richiudo'}],END=41;
var s01=function(t,a,b){var x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)},mix=function(a,b,k){return a+(b-a)*k};
var free=false,t=0,play=!reduce,K=[[0,16,9,20,1],[3,16,9,20,1],[9,5,24.5,12.5,0],[14,-3,25.5,11.5,0],[19,0,25.5,12,0],[34,2,25.5,12,0],[40,16,9,20,1],[41,16,9,20,1]];
var tg=new T.Vector3(),ct=null;
if(T.OrbitControls&&!coarse){ct=new T.OrbitControls(cam,r.domElement);ct.enableZoom=false;ct.enablePan=false;ct.maxPolarAngle=86*rad;ct.addEventListener('start',function(){free=true;$('casa-vista').hidden=false;});}
var fmt=function(v,d){return v.toFixed(d).replace('.',',')};
function stato(){
 var up=s01(t,3,5.6)-s01(t,37.4,40),out=s01(t,4.6,7.6)-s01(t,35.2,38.4),down=s01(t,7,9)-s01(t,34,36);
 tetto.position.set(0,up*5.2-down*(5.2+H+.25),-out*13);
 var luce=s01(t,9,10)*(1-s01(t,18.2,19.2)),h=mix(9,15.5,Math.max(0,Math.min(1,(t-9.8)/8.4)));
 sole(h,luce);$('casa-ora').style.opacity=luce;
 ROOM.forEach(function(q,i){var a=19.6+i*4.6,k=t>40.2?0:s01(t,a+.5,a+3),on=s01(t,a,a+.5)*(1-s01(t,33,34)),v=q.d*k,x0=q.x0+(q.lung?v:0),z=q.z1+(q.lung?0:v);
  q.q.g.position.set(q.lung?v:0,0,q.lung?0:v);q.m[0].color.setHex(0xfafaf7).lerp(mBlu.color,on);q.m[1].color.setHex(0x5b5f68).lerp(mBluCap.color,on);
  q.f.scale.set(q.x1-x0,z-q.z0,1);q.f.position.set((x0+q.x1)/2,.02,(q.z0+z)/2);q.f.material.opacity=(q.lung?.45:.25)*on;q.f.visible=on>0;q.on=on;
  var m0=q.lung?q.x1-q.x0:(q.x1-q.x0)*(q.z1-q.z0),m1=q.lung?q.x1-x0:(q.x1-q.x0)*(z-q.z0),n=q.lung?2:1,u=q.lung?' m':' m²';
  q.el.textContent=NOMI[i]+'  '+fmt(m1,n)+u;q.cell.textContent=fmt(m0,n)+' → '+fmt(m1,n)+u;});
 if(!free){var i=0;while(i<K.length-2&&t>K[i+1][0])i++;var a=K[i],b=K[i+1],k=s01(t,a[0],b[0]),z=Math.max(1,1.32/cam.aspect);
  var q=mix(a[4],b[4],k);tg.set(0,q*1.4,-.2*(1-q));cam.position.set(mix(a[1],b[1],k)*z,mix(a[2],b[2],k)*z,mix(a[3],b[3],k)*z);cam.lookAt(tg);if(ct){ct.target.copy(tg);}}
 var f=0;F.forEach(function(p,j){if(t>=p.t)f=j});
 F.forEach(function(p,j){p.b.setAttribute('aria-current',j===f?'step':'false')});
 var hh=Math.floor(h),mm=Math.floor((h-hh)*60);
 $('casa-ora').textContent='ore '+hh+':'+(mm<10?'0':'')+mm;
 $('casa-tempo').value=t;
}
var P=new T.Vector3();
function render(){stato();cam.updateMatrixWorld();var W=box.clientWidth,Q=box.clientHeight;
 ROOM.forEach(function(q){q.el.style.opacity=q.on;if(!q.on)return;P.set(q.f.position.x-L/2,.1,(q.f.position.z)-D/2).project(cam);q.el.style.transform='translate(-50%,-50%) translate('+((P.x+1)/2*W).toFixed(1)+'px,'+((1-P.y)/2*Q).toFixed(1)+'px)';});
 r.render(sc,cam);}
function size(){var W=box.clientWidth,Q=box.clientHeight;if(!W||!Q)return;r.setSize(W,Q,false);cam.aspect=W/Q;cam.updateProjectionMatrix();if(!window.CASA_TEST)render();}
var ab=$('casa-arredo');ab.onclick=function(){var v=!arr[0].visible;arr.forEach(function(g){g.visible=v});ab.textContent=v?'TOGLI L\'ARREDO':'METTI L\'ARREDO';dirty=true;};
var pb=$('casa-play');function lab(){pb.textContent=play?'PAUSA':'AVVIA';}
F.forEach(function(p,j){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=(j+1)+'. '+p.n;p.b=b;
 b.onclick=function(){t=p.t+.01;auto();fermo=reduce?[2.9,8.95,18,32.9,40.1][j]:0;play=true;lab();dirty=true;};$('casa-passi').appendChild(b);});
function auto(){free=false;$('casa-vista').hidden=true;dirty=true;}
var fermo=0,dirty=true,vis=false,last=0;
pb.onclick=function(){play=!play;lab();};$('casa-vista').onclick=auto;
$('casa-tempo').max=END;$('casa-tempo').oninput=function(){t=+this.value;play=false;lab();dirty=true;};
lab();if(reduce)t=9;
new ResizeObserver(size).observe(box);
new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(box);
if(window.CASA_TEST){size();window.casaAt=function(x){t=x;render();};return;}
(function loop(n){requestAnimationFrame(loop);var dt=Math.min(.05,(n-last)/1000||0);last=n;if(!vis)return;
 if(play){t+=dt;if(fermo&&t>=fermo){t=fermo;fermo=0;play=false;lab();}if(t>=END)t=0;}if(play||free||dirty){dirty=false;render();}})(0);
})();
