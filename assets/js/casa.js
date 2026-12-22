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
var M=function(h,o){return new T.MeshLambertMaterial(Object.assign({color:h},o||{}));};
var mWall=M(0xf1ede3),mCap=M(0x5b5f68),mIn=M(0xfafaf7),mGlass=M(0x96c8e6,{transparent:true,opacity:.35,depthWrite:false}),
 mWood=M(0x9a6c43),mRoof=M(0xc0674a),mFloor=M(0xe3d9c8),mBase=M(0xb4b7bd),mBlu=M(0x4f7fd0),mBluCap=M(0x1d4fa3);
var LN=new T.LineBasicMaterial({color:0x222222,transparent:true,opacity:.55});
var casa=new T.Group();casa.position.set(-L/2,0,-D/2);sc.add(casa);   // x = est, z = sud

function add(g,geo,mat,cast,edge){var m=new T.Mesh(geo,mat);m.castShadow=cast!==false;m.receiveShadow=true;
 if(edge!==false)m.add(new T.LineSegments(new T.EdgesGeometry(geo,20),LN));g.add(m);return m;}
function boxM(g,x0,x1,y0,y1,z0,z1,mat,cast,edge){var m=add(g,new T.BoxGeometry(x1-x0,y1-y0,z1-z0),mat,cast,edge);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return m;}
var capped=function(a,b){return[a,a,b,a,a,a];};

/* muri perimetrali: una sagoma con i fori, estrusa */
function wall(len,ops){var s=new T.Shape();s.moveTo(0,0);
 ops.filter(function(o){return !o[2]}).forEach(function(o){s.lineTo(o[0],0);s.lineTo(o[0],o[3]);s.lineTo(o[1],o[3]);s.lineTo(o[1],0);});
 s.lineTo(len,0);s.lineTo(len,H);s.lineTo(0,H);s.lineTo(0,0);
 ops.filter(function(o){return o[2]}).forEach(function(o){var h=new T.Path();h.moveTo(o[0],o[2]);h.lineTo(o[0],o[3]);h.lineTo(o[1],o[3]);h.lineTo(o[1],o[2]);h.lineTo(o[0],o[2]);s.holes.push(h);});
 return new T.ExtrudeGeometry(s,{depth:TH,bevelEnabled:false});}
var w=function(a,b){return[a,b,.9,2.3]};
var N=[[.8,2],[4.6,6.4],[8.7,9.7],[11.3,13.3]],S=[[3.4,5.8],[8.8,9.6],[11.4,13.4]],O=[[1.6,3],[6.6,8.6]],E=[[1.4,3],[7,8.6]],ING=[6.6,7.6];
var ww=function(a){return w(a[0],a[1])};
add(casa,wall(L,N.map(ww)),mWall);
add(casa,wall(L,S.map(ww).concat([[ING[0],ING[1],0,2.1]])),mWall).position.z=D-TH;
[[O,0],[E,L-TH]].forEach(function(p){var m=add(casa,wall(D-2*TH,p[0].map(function(a){return w(D-TH-a[1],D-TH-a[0])})),mWall);m.rotation.y=Math.PI/2;m.position.set(p[1],0,D-TH);});
[[0,L,0,TH],[0,L,D-TH,D],[0,TH,TH,D-TH],[L-TH,L,TH,D-TH]].forEach(function(p){boxM(casa,p[0],p[1],H,H+.012,p[2],p[3],mCap,false,false);});
N.forEach(function(a){boxM(casa,a[0],a[1],.9,2.3,.13,.17,mGlass,false);});S.forEach(function(a){boxM(casa,a[0],a[1],.9,2.3,D-.17,D-.13,mGlass,false);});
O.forEach(function(a){boxM(casa,.13,.17,.9,2.3,a[0],a[1],mGlass,false);});E.forEach(function(a){boxM(casa,L-.17,L-.13,.9,2.3,a[0],a[1],mGlass,false);});
boxM(casa,ING[0],ING[1],0,2.1,D-.18,D-.12,mWood);
boxM(casa,0,L,-.25,0,0,D,[mBase,mBase,mFloor,mBase,mBase,mBase]);

/* tramezzi: ognuno e' un gruppo che si puo' spostare */
function tr(x0,z0,x1,z1,y0,mats){var g=new T.Group();casa.add(g);var t=TP/2,cl=function(v,m){return Math.max(TH,Math.min(m-TH,v))};
 x0=cl(x0,L);x1=cl(x1,L);z0=cl(z0,D);z1=cl(z1,D);
 if(z0===z1){z0-=t;z1+=t}else{x0-=t;x1+=t}
 var a=mats||[mIn,mCap];g.userData.m=boxM(g,x0,x1,y0||0,H+(mats?.006:0),z0,z1,capped(a[0],a[1]));return g;}
[[2.85,0,2.85,4.5],[8.1,0,8.1,4.2],[8.1,5.75,8.1,10],[8.1,2.65,9.3,2.65],[10.2,2.65,10.25,2.65],[10.25,0,10.25,3.2],[11.2,4.1,14.4,4.1],[12.1,4.1,12.1,5.6],
 [10.25,5.6,10.9,5.6],[11.8,5.6,14.4,5.6],[8.1,5.75,10.25,5.75],[10.25,5.6,10.25,6],[10.25,6.9,10.25,10]].forEach(function(p){tr(p[0],p[1],p[2],p[3]);});
[[2.85,4.5,2.85,5.4],[9.3,2.65,10.2,2.65],[10.3,4.1,11.2,4.1],[10.9,5.6,11.8,5.6],[10.25,6,10.25,6.9]].forEach(function(p){tr(p[0],p[1],p[2],p[3],2.1);
 var g=new T.Group(),v=p[0]===p[2];g.position.set(p[0],0,p[1]);casa.add(g);boxM(g,0,.88,0,2.08,-.02,.02,mWood);g.rotation.y=v?-20*rad:-70*rad;});
/* muri mobili (blu durante lo spostamento) */
var mob=function(){return[mIn.clone(),mCap.clone()]};
var mA=mob(),mB=mob(),mC=mob();
var A=tr(0,5.4,2.85,5.4,0,mA),A2=tr(2.85,5.4,2.85,6.4,0,mA),B1=tr(2.85,3.9,4.45,3.9,0,mB),B2=tr(6.5,3.9,8.1,3.9,0,mB),C=tr(8.1,8,10.25,8,0,mC);
var ROOM=[ // x0,x1, z0, z1(d), etichetta
 {x0:.3,x1:2.8,z0:.3,z1:5.35,d:.9,m:mA,mv:function(v){A.position.z=v;var q=A2.userData.m;q.scale.z=Math.max(.001,v);q.position.z=5.4+v/2;A2.visible=v>.005;}},
 {x0:2.9,x1:8.05,z0:.3,z1:3.85,d:-.9,m:mB,mv:function(v){B1.position.z=B2.position.z=v;}},
 {x0:8.15,x1:10.2,z0:5.8,z1:7.95,d:.8,m:mC,mv:function(v){C.position.z=v;}}];
var NOMI=['A','B','C'];
ROOM.forEach(function(q,i){q.f=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x1d4fa3,transparent:true,opacity:0,depthWrite:false}));q.f.rotation.x=-Math.PI/2;casa.add(q.f);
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
function sole(h){var o=(h-12)*15*rad,alt=Math.asin(Math.cos(LAT)*Math.cos(o)),e=-Math.sin(o),s=Math.sin(LAT)*Math.cos(o);
 sun.position.set(e,Math.sin(alt),s).multiplyScalar(40);
 var k=Math.min(1,Math.sin(alt)/.5);sun.intensity=.40+.24*k;sun.color.setRGB(1,.84+.12*k,.66+.24*k);return alt/rad;}

/* regia */
var F=[{t:0,n:'Casa chiusa'},{t:3,n:'Via il tetto'},{t:9,n:'Luce e ombre'},{t:19,n:'Sposto i muri'},{t:34,n:'Richiudo'}],END=41;
var s01=function(t,a,b){var x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)},mix=function(a,b,k){return a+(b-a)*k};
var free=false,t=0,play=!reduce,K=[[0,16,9,20,1],[3,16,9,20,1],[9,6,21,15.5,0],[14,-3,22,15,0],[19,0,22,15,0],[34,2,22,15,0],[40,16,9,20,1],[41,16,9,20,1]];
var tg=new T.Vector3(),ct=null;
if(T.OrbitControls&&!coarse){ct=new T.OrbitControls(cam,r.domElement);ct.enableZoom=false;ct.enablePan=false;ct.maxPolarAngle=86*rad;ct.addEventListener('start',function(){free=true;$('casa-vista').hidden=false;});}
var fmt=function(v,d){return v.toFixed(d).replace('.',',')};
function stato(){
 var up=s01(t,3,5.6)-s01(t,37.4,40),out=s01(t,4.6,7.6)-s01(t,35.2,38.4),down=s01(t,7,9)-s01(t,34,36);
 tetto.position.set(0,up*5.2-down*(5.2+H+.25),-out*13);
 var h=t<9?mix(10,8,s01(t,3,9)):t<18?mix(8,17,(t-9)/9):t<34?mix(17,14.5,s01(t,18,20)):mix(14.5,10,s01(t,34,40));
 sole(h);
 ROOM.forEach(function(q,i){var a=19.6+i*4.6,k=t>40.2?0:s01(t,a+.5,a+3),on=s01(t,a,a+.5)*(1-s01(t,33,34)),v=q.d*k,z=q.z1+v;
  q.mv(v);q.m[0].color.setHex(0xfafaf7).lerp(mBlu.color,on);q.m[1].color.setHex(0x5b5f68).lerp(mBluCap.color,on);
  q.f.scale.set(q.x1-q.x0,z-q.z0,1);q.f.position.set((q.x0+q.x1)/2,.015,(q.z0+z)/2);q.f.material.opacity=.2*on;q.f.visible=on>0;
  var m0=(q.x1-q.x0)*(q.z1-q.z0),m1=(q.x1-q.x0)*(z-q.z0);q.on=on;
  q.el.textContent=NOMI[i]+'  '+fmt(m1,1)+' m²';q.cell.textContent=fmt(m0,1)+' → '+fmt(m1,1)+' m²';});
 if(!free){var i=0;while(i<K.length-2&&t>K[i+1][0])i++;var a=K[i],b=K[i+1],k=s01(t,a[0],b[0]),z=Math.max(1,1.32/cam.aspect);
  var q=mix(a[4],b[4],k);tg.set(0,q*1.4,-1.7*(1-q));cam.position.set(mix(a[1],b[1],k)*z,mix(a[2],b[2],k)*z,mix(a[3],b[3],k)*z);cam.lookAt(tg);if(ct){ct.target.copy(tg);}}
 var f=0;F.forEach(function(p,j){if(t>=p.t)f=j});
 F.forEach(function(p,j){p.b.setAttribute('aria-current',j===f?'step':'false')});
 var hh=Math.floor(h),mm=Math.floor((h-hh)*60);
 $('casa-ora').textContent='ore '+hh+':'+(mm<10?'0':'')+mm;
 $('casa-tempo').value=t;
}
var P=new T.Vector3();
function render(){stato();cam.updateMatrixWorld();var W=box.clientWidth,Q=box.clientHeight;
 ROOM.forEach(function(q){q.el.style.opacity=q.on;if(!q.on)return;P.set((q.x0+q.x1)/2-L/2,.1,(q.f.position.z)-D/2).project(cam);q.el.style.transform='translate(-50%,-50%) translate('+((P.x+1)/2*W).toFixed(1)+'px,'+((1-P.y)/2*Q).toFixed(1)+'px)';});
 r.render(sc,cam);}
function size(){var W=box.clientWidth,Q=box.clientHeight;if(!W||!Q)return;r.setSize(W,Q,false);cam.aspect=W/Q;cam.updateProjectionMatrix();if(!window.CASA_TEST)render();}
var pb=$('casa-play');function lab(){pb.textContent=play?'PAUSA':'AVVIA';}
F.forEach(function(p,j){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=(j+1)+'. '+p.n;p.b=b;
 b.onclick=function(){t=p.t+.01;auto();if(reduce){t=[0,9,13,33,41][j];play=false;}else play=true;lab();dirty=true;};$('casa-passi').appendChild(b);});
function auto(){free=false;$('casa-vista').hidden=true;dirty=true;}
var dirty=true,vis=false,last=0;
pb.onclick=function(){play=!play;lab();};$('casa-vista').onclick=auto;
$('casa-tempo').max=END;$('casa-tempo').oninput=function(){t=+this.value;play=false;lab();dirty=true;};
lab();if(reduce)t=13;
new ResizeObserver(size).observe(box);
new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(box);
if(window.CASA_TEST){size();window.casaAt=function(x){t=x;render();};return;}
(function loop(n){requestAnimationFrame(loop);var dt=Math.min(.05,(n-last)/1000||0);last=n;if(!vis)return;
 if(play){t+=dt;if(t>=END)t=0;}if(play||free||dirty){dirty=false;render();}})(0);
})();
