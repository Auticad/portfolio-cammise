/* Scene 3D del portfolio. Richiede three.min.js (r147) e OrbitControls.js caricati prima. */
(function(){
'use strict';
var T=window.THREE, $=function(id){return document.getElementById(id)};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
var coarse=window.matchMedia('(pointer: coarse)').matches;
var VIEWS=[], INK=0x111111, BLU=0x1d4fa3, LM=null, GHOST=null;

function fallback(box){ if(box) box.innerHTML='<p class="note" style="padding:16px">Vista 3D non disponibile: il browser non ha WebGL attivo.</p>'; }
function mat(c,o){o=o||{};return new T.MeshStandardMaterial({color:c,roughness:o.r==null?.55:o.r,metalness:o.m||0,side:o.side||T.FrontSide});}
function cylX(r,len,m){var g=new T.Mesh(new T.CylinderGeometry(r,r,len,20),m);g.rotation.z=Math.PI/2;return g;}

/* Stile "tavola": facce quasi trasparenti e soli spigoli in nero. on=false ripristina i colori. */
function tech(root,on){
  var list=[]; root.traverse(function(o){if(o.isMesh) list.push(o);});
  list.forEach(function(o){
    if(!o.userData.col){o.userData.col=o.material; var e=new T.LineSegments(new T.EdgesGeometry(o.geometry,15),LM); o.add(e); o.userData.edges=e;}
    o.material=on?GHOST:o.userData.col; o.userData.edges.visible=on;
  });
}
function clear(g){g.traverse(function(o){if(o.geometry)o.geometry.dispose();}); while(g.children.length) g.remove(g.children[0]);}

function view(id,o){
  var box=$(id); if(!box) return null;
  if(!T){fallback(box);return null;}
  var r; try{r=new T.WebGLRenderer({antialias:true});}catch(e){fallback(box);return null;}
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); r.setClearColor(0xffffff);
  box.appendChild(r.domElement);
  var sc=new T.Scene(), cam=new T.PerspectiveCamera(o.fov||32,1,.1,400);
  cam.position.set(o.pos[0],o.pos[1],o.pos[2]);
  var tg=new T.Vector3(o.target[0],o.target[1],o.target[2]); cam.lookAt(tg);
  sc.add(new T.HemisphereLight(0xffffff,0x8a909b,.62));
  var d=new T.DirectionalLight(0xffffff,.55); d.position.set(6,12,8); sc.add(d);
  var d2=new T.DirectionalLight(0xffffff,.18); d2.position.set(-8,4,-6); sc.add(d2);
  var ct=null;
  if(!coarse&&T.OrbitControls){ct=new T.OrbitControls(cam,r.domElement);ct.enableZoom=false;ct.enablePan=false;ct.target.copy(tg);ct.update();}
  var v={box:box,r:r,sc:sc,cam:cam,ct:ct,target:tg,vis:false,play:!reduce.matches,t:0,update:null};
  function size(){var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  size();
  if(window.ResizeObserver) new ResizeObserver(size).observe(box); else window.addEventListener('resize',size);
  if(window.IntersectionObserver) new IntersectionObserver(function(en){v.vis=en[0].isIntersecting;},{rootMargin:'120px'}).observe(box); else v.vis=true;
  VIEWS.push(v); return v;
}
function playBtn(id,v,on,off){
  var b=$(id); if(!b||!v) return;
  var set=function(){b.textContent=v.play?on:off;};
  b.onclick=function(){v.play=!v.play;set();}; set();
}
/* pulsante linee/colore: stato iniziale "solo linee" */
function styleBtn(id,root){
  var b=$(id), lines=true; tech(root,true); if(!b) return function(){tech(root,lines);};
  var set=function(){b.textContent=lines?'MOSTRA I COLORI':'SOLO LINEE';};
  b.onclick=function(){lines=!lines;tech(root,lines);set();}; set();
  return function(){tech(root,lines);};
}
var last=0;
function loop(now){
  requestAnimationFrame(loop);
  var dt=Math.min(.05,(now-last)/1000||0); last=now;
  for(var i=0;i<VIEWS.length;i++){var v=VIEWS[i]; if(!v.vis||!v.box.clientWidth) continue;
    if(v.play) v.t+=dt; if(v.update) v.update(v.t,dt); v.r.render(v.sc,v.cam);}
}
function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function pingpong(t,a,p){var c=2*(a+p),x=t%c; if(x<a) return x/a; if(x<a+p) return 1; if(x<2*a+p) return 1-(x-a-p)/a; return 0;}

/* ---------- apertura: dal disegno al nastro intrecciato ---------- */
function braid(){
  var v=view('gl-mobius',{pos:[0,10,13],target:[0,-.3,0],fov:30}); if(!v) return;
  var R=3.2, RO=1.05, Q=3.5, NR=96, SEG=420, RAD=8, TWO=2*Math.PI;
  var P=function(u,s,o){var th=Q*u+(s?Math.PI:0), k=R+RO*Math.cos(th); return (o||new T.Vector3()).set(k*Math.cos(u),RO*Math.sin(th),k*Math.sin(u));};
  var grp=new T.Group(); v.sc.add(grp);
  /* 1. schizzo: percorso */
  var cp=[]; for(var i=0;i<=200;i++){var a=i/200*TWO; cp.push(new T.Vector3(R*Math.cos(a),0,R*Math.sin(a)));}
  var path=new T.Line(new T.BufferGeometry().setFromPoints(cp),new T.LineBasicMaterial({color:BLU})); grp.add(path);
  /* profilo che scorre lungo il percorso */
  var frame=new T.Group(), spin=new T.Group(); frame.add(spin); grp.add(frame);
  var lmI=new T.LineBasicMaterial({color:INK}), lmB=new T.LineBasicMaterial({color:BLU});
  var sq=[[-1.4,-1.4],[1.4,-1.4],[1.4,1.4],[-1.4,1.4],[-1.4,-1.4]].map(function(p){return new T.Vector3(p[0],p[1],0);});
  frame.add(new T.Line(new T.BufferGeometry().setFromPoints(sq),lmB));
  var circ=function(cx){var q=[];for(var i=0;i<=24;i++){var a=i/24*TWO;q.push(new T.Vector3(cx+.2*Math.cos(a),.2*Math.sin(a),0));}return new T.Line(new T.BufferGeometry().setFromPoints(q),lmI);};
  spin.add(circ(RO)); spin.add(circ(-RO)); spin.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-RO,0,0),new T.Vector3(RO,0,0)]),lmI));
  /* 2. sweep: due profili che ruotano di Q giri */
  var cols=[0xb4b9c1,0x8c929b], wires=[], rails=[0,1].map(function(sd){
    var c=new T.Curve(); c.getPoint=function(t,o){return P(t*TWO,sd,o);};
    var m=new T.Mesh(new T.TubeGeometry(c,SEG,.2,RAD,false),new T.MeshStandardMaterial({color:cols[sd],roughness:.3,metalness:.45,transparent:true,opacity:0}));
    grp.add(m);
    for(var w=0;w<4;w++){var pts=[],ph=w*Math.PI/2;
      for(var i2=0;i2<=SEG;i2++){var u2=i2/SEG*TWO, t0=Q*u2+(sd?Math.PI:0), k=R+RO*Math.cos(t0)+.2*Math.cos(t0+ph);
        pts.push(new T.Vector3(k*Math.cos(u2),RO*Math.sin(t0)+.2*Math.sin(t0+ph),k*Math.sin(u2)));}
      var l=new T.Line(new T.BufferGeometry().setFromPoints(pts),lmI); grp.add(l); wires.push(l);}
    return m;});
  /* 3. serie lungo il percorso: pioli */
  var rg=new T.CylinderGeometry(.045,.045,2*RO,6), rm=new T.MeshStandardMaterial({color:0x111111,roughness:.5}), rungs=[], up=new T.Vector3(0,1,0), A=new T.Vector3(), B=new T.Vector3();
  for(i=0;i<NR;i++){var u=(i+.5)/NR*TWO, m=new T.Mesh(rg,rm); P(u,0,A); P(u,1,B); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up,A.sub(B).normalize()); m.visible=false; grp.add(m); rungs.push(m);}
  var S1=3,S2=7,S3=3.5,S4=2.5,HOLD=7, TOT=S1+S2+S3+S4+HOLD, lab=$('mobius-lab'), white=new T.Color(0x111111);
  v.update=function(t){
    var c=(!v.play&&t===0)?TOT-1:t%TOT, k1=ease(c/S1), k2=ease((c-S1)/S2), k3=ease((c-S1-S2)/S3), k4=ease((c-S1-S2-S3)/S4);
    path.geometry.setDrawRange(0,Math.round(k1*200)+1); path.visible=k4<1;
    var n=Math.round(k2*SEG); wires.forEach(function(l){l.geometry.setDrawRange(0,n+1); l.visible=k4<1;}); rails.forEach(function(m){m.visible=k4>0; m.material.opacity=k4; m.material.transparent=k4<1;});
    var uu=k2*TWO; frame.position.set(R*Math.cos(uu),0,R*Math.sin(uu)); frame.rotation.y=-uu; spin.rotation.z=Q*uu; frame.visible=k1>.9&&k3<=0;
    var nr=Math.round(k3*NR); for(var i=0;i<NR;i++) rungs[i].visible=i<nr;
    rm.color.setHex(k4>0?0x6b717a:0x111111);
    grp.rotation.y=c>S1+S2+S3?(c-S1-S2-S3)*.25:0;
    if(lab) lab.textContent=k1<1?'1 · Schizzo: percorso circolare e profilo':k2<1?'2 · Sweep lungo il percorso, torsione '+(k2*Q).toFixed(1).replace('.',',')+' di '+String(Q).replace('.',',')+' giri':k3<1?'3 · Serie lungo il percorso: '+nr+' di '+NR+' pioli':k4<1?'4 · Materiale: metallo satinato':'Modello completo';
  };
  var b=$('mobius-again'); if(b) b.onclick=function(){v.t=0.0001;v.play=true;};
}

/* ---------- scatola snap-fit: geometria reale da STL ---------- */
function stlGeo(b64){
  var bin=atob(b64), n=bin.length, buf=new Uint8Array(n); for(var i=0;i<n;i++) buf[i]=bin.charCodeAt(i);
  var dv=new DataView(buf.buffer), tri=dv.getUint32(80,true), pos=new Float32Array(tri*9);
  for(i=0;i<tri;i++){var o=84+i*50+12; for(var k=0;k<9;k++) pos[i*9+k]=dv.getFloat32(o+k*4,true);}
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); g.computeVertexNormals(); return g;
}
function snapbox(){
  if(!window.STL_BOX){fallback($('gl-scatola'));return;}
  var v=view('gl-scatola',{pos:[17,13,20],target:[0,5,0],fov:30}); if(!v) return;
  var grp=new T.Group(); grp.rotation.x=-Math.PI/2; grp.scale.setScalar(.1); grp.position.set(-5,0,-3); v.sc.add(grp);
  var base=new T.Mesh(stlGeo(window.STL_BOX.base),mat(0xd8dadf,{r:.5})), lid=new T.Mesh(stlGeo(window.STL_BOX.lid),mat(0xc8322b,{r:.45}));
  grp.add(base); grp.add(lid); styleBtn('scatola-style',grp);
  var lab=$('scatola-lab');
  v.update=function(t){var p=ease(pingpong(t,2.6,1.4)); lid.position.z=p*42; if(lab) lab.textContent='Coperchio sollevato di '+(p*42).toFixed(0)+' mm';};
  playBtn('scatola-play',v,'PAUSA','AVVIA');
}

/* ---------- borraccia: profilo ricavato dalle proporzioni dei render ---------- */
function bottle(){
  var v=view('gl-borraccia',{pos:[20,17,29],target:[0,7.6,0],fov:28}); if(!v) return;
  var all=new T.Group(); v.sc.add(all);
  var red=mat(0xc8322b,{r:.28}), pr=[[0,0],[3.4,0],[3.5,.15],[3.5,9.6],[3.35,10],[1.75,11.5],[1.45,11.6],[1.45,13.7],[1.2,13.7]].map(function(p){return new T.Vector2(p[0],p[1]);});
  all.add(new T.Mesh(new T.LatheGeometry(pr,28),red));
  var TURNS=4.5,PITCH=.4, hc=new T.Curve();
  hc.getPoint=function(t,o){var a=-t*TURNS*2*Math.PI;return (o||new T.Vector3()).set(1.5*Math.cos(a),11.75+t*TURNS*PITCH,1.5*Math.sin(a));};
  all.add(new T.Mesh(new T.TubeGeometry(hc,200,.1,6),red));
  var cap=new T.Group(); all.add(cap);
  var body=new T.Mesh(new T.CylinderGeometry(1.9,1.9,2.4,28),red); body.position.y=1.2; cap.add(body);
  styleBtn('borraccia-style',all);
  var lab=$('borraccia-lab');
  v.update=function(t){
    var c=t%11, p, lift=0;
    if(c<3.5) p=ease(c/3.5); else if(c<5.5){p=1;lift=ease(Math.min(1,(c-3.5)/.8))-ease(Math.max(0,(c-4.7)/.8));} else if(c<9) p=1-ease((c-5.5)/3.5); else p=0;
    cap.rotation.y=p*TURNS*2*Math.PI; cap.position.y=11.6+p*TURNS*PITCH+lift*1.6;
    if(lab) lab.textContent='Giri: '+(p*TURNS).toFixed(2).replace('.',',')+' di '+String(TURNS).replace('.',',');
  };
  playBtn('borraccia-play',v,'PAUSA','AVVIA');
}

/* ---------- manovellismo: moto ed esploso ---------- */
function crank(){
  var v=view('gl-manovellismo',{pos:[18,11,23],target:[0,5,0],fov:32}); if(!v) return;
  var SP=3,R=1,L=3.8, steel=mat(0x8d949e,{r:.4,m:.35}), rodM=mat(0x6f7680,{r:.5,m:.2}), pisM=mat(0xd3d6db,{r:.35,m:.2}), dark=mat(0x2c3036,{r:.6}), blu=mat(BLU,{r:.45});
  var all=new T.Group(); v.sc.add(all);
  var shaft=new T.Group(); all.add(shaft);
  for(var j=0;j<5;j++){var m=cylX(.55,1,steel); m.position.x=(j-2)*SP; shaft.add(m);}
  var PH=[0,Math.PI,Math.PI,0], cyl=[];
  PH.forEach(function(ph,i){
    var x=(i-1.5)*SP, pin=cylX(.45,1.3,steel); pin.position.set(x,R*Math.cos(ph),R*Math.sin(ph)); shaft.add(pin);
    [-.8,.8].forEach(function(dx){var w=new T.Mesh(new T.BoxGeometry(.4,R+1.5,1.2),steel); w.position.set(x+dx,R/2*Math.cos(ph),R/2*Math.sin(ph)); w.rotation.x=ph; shaft.add(w);});
    var rod=new T.Group(), s=new T.Mesh(new T.BoxGeometry(.3,L-1.05,.45),rodM); s.position.y=L/2+.1; rod.add(s);
    rod.add(cylX(.74,.5,rodM)); var se=cylX(.44,.5,rodM); se.position.y=L; rod.add(se); all.add(rod);
    var bro=cylX(.56,.62,blu); all.add(bro);
    var pis=new T.Mesh(new T.CylinderGeometry(1.12,1.12,1.5,20),pisM); all.add(pis);
    var gp=cylX(.26,2,dark); all.add(gp);
    var rings=[0,1,2].map(function(){var r=new T.Mesh(new T.TorusGeometry(1.14,.055,6,32),dark); r.rotation.x=Math.PI/2; all.add(r); return r;});
    cyl.push({x:x,ph:ph,rod:rod,bro:bro,pis:pis,gp:gp,rings:rings});
  });
  styleBtn('mano-style',all);
  var sl=$('mano-exp'), lab=$('mano-lab');
  v.update=function(t){
    var th=t*2.4, e=sl?Number(sl.value)/100:0; shaft.rotation.x=th;
    cyl.forEach(function(c){
      var a=c.ph+th, py=R*Math.cos(a), pz=R*Math.sin(a), qy=py+Math.sqrt(L*L-pz*pz);
      c.rod.position.set(c.x,py+1.3*e,pz); c.rod.rotation.x=Math.atan2(-pz,qy-py);
      c.bro.position.set(c.x,py,pz+2.6*e);
      c.gp.position.set(c.x,qy+2.5*e,0);
      c.pis.position.set(c.x,qy+.25+3.8*e,0);
      c.rings.forEach(function(r,k){r.position.set(c.x,qy+.25+3.8*e+.55-k*.2+e*(1.5+(2-k)*.55),0);});
    });
    if(lab){var deg=((th*180/Math.PI)%360), s=R*Math.cos(th)+Math.sqrt(L*L-R*R*Math.sin(th)*Math.sin(th))-(L-R);
      lab.textContent='Angolo di manovella: '+deg.toFixed(0)+'° · posizione del pistone 1: '+(s/(2*R)*100).toFixed(0)+'% della corsa';}
  };
  playBtn('mano-play',v,'FERMA IL MOTO','AVVIA IL MOTO');
}

/* ---------- scala a chiocciola in 3D (dai parametri del laboratorio) ---------- */
var stairView=null, stairGrp=null;
window.stair3D=function(S){
  if(!stairView){stairView=view('gl-scala',{pos:[5.4,4.2,6.2],target:[0,1.5,0],fov:32}); if(!stairView) return;
    stairGrp=new T.Group(); stairView.sc.add(stairGrp); stairView.update=function(t){stairGrp.rotation.y=t*.25;};}
  var g=stairGrp; clear(g);
  var H=S.h/100,R=S.r/100,r0=.06,n=S.n,tot=S.tot*Math.PI/180,d=tot/n,alz=H/n;
  var redM=mat(0xb3212a,{r:.4}), grey=mat(0x8f959e,{r:.7});
  var pole=new T.Mesh(new T.CylinderGeometry(r0,r0,H+1.1,12),redM); pole.position.y=(H+1.1)/2; g.add(pole);
  var sh=new T.Shape(); sh.moveTo(r0,0); sh.lineTo(R,0); sh.absarc(0,0,R,0,d,false); sh.lineTo(r0*Math.cos(d),r0*Math.sin(d)); sh.absarc(0,0,r0,d,0,true);
  var tg=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false,curveSegments:6}), bg=new T.CylinderGeometry(.012,.012,1,4);
  for(var i=0;i<n;i++){
    var p=new T.Group(); p.rotation.y=i*d; p.position.y=(i+1)*alz;
    var tr=new T.Mesh(tg,grey); tr.rotation.x=-Math.PI/2; tr.position.y=-.04; p.add(tr);
    var b=new T.Mesh(bg,redM); b.position.set((R-.03)*Math.cos(d/2),.5,-(R-.03)*Math.sin(d/2)); p.add(b); g.add(p);
  }
  var rail=new T.Curve(); rail.getPoint=function(t,o){var a=t*tot;return (o||new T.Vector3()).set((R-.03)*Math.cos(a),alz*(a/d+.5)+1,-(R-.03)*Math.sin(a));};
  g.add(new T.Mesh(new T.TubeGeometry(rail,Math.max(60,n*8),.025,6),redM));
  tech(g,true);
  stairView.target.set(0,H/2+.3,0); stairView.cam.position.set(R*4+2.6,H*1.2+.8,R*4+3.4); stairView.cam.lookAt(stairView.target);
  if(stairView.ct){stairView.ct.target.copy(stairView.target);stairView.ct.update();}
};

/* ---------- dalla pianta Excalidraw al volume: muri, porte, finestre, tetto ---------- */
function building(){
  var v=view('gl-edificio',{pos:[16,15,20],target:[0,1.2,0],fov:30}); if(!v) return;
  var grp=new T.Group(); v.sc.add(grp); var PX=50, sl=$('edi-h'), lab=$('edi-lab'), doc=null, roofOn=true, restyle=null;
  function kind(c){var m=/^#?([0-9a-f]{6})$/i.exec(c||''); if(!m) return 'w'; var n=parseInt(m[1],16),r=n>>16,g=(n>>8)&255,b=n&255;
    if(b>r+40&&b>=g) return 'f'; if(r>b+60&&r>g+30) return 'p'; return 'w';}
  function segs(d){
    var o={w:[],f:[],p:[]}; (d.elements||[]).forEach(function(e){
      if(e.isDeleted) return; var k=kind(e.strokeColor), th=(e.strokeWidth||1)>=4?.3:.12;
      if((e.type==='line'||e.type==='arrow')&&e.points) for(var i=1;i<e.points.length;i++) o[k].push([e.x+e.points[i-1][0],e.y+e.points[i-1][1],e.x+e.points[i][0],e.y+e.points[i][1],th]);
      else if(e.type==='rectangle'){var x=e.x,y=e.y,w=e.width,h=e.height; o[k].push([x,y,x+w,y,th],[x+w,y,x+w,y+h,th],[x+w,y+h,x,y+h,th],[x,y+h,x,y,th]);}
    }); return o;
  }
  function make(){
    var s=segs(doc); if(!s.w.length){if(lab) lab.textContent='Nel file non ci sono linee o rettangoli da estrudere.'; return;}
    clear(grp); var H=sl?Number(sl.value)/100:2.7, x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,len=0;
    s.w.forEach(function(q){x0=Math.min(x0,q[0],q[2]);x1=Math.max(x1,q[0],q[2]);y0=Math.min(y0,q[1],q[3]);y1=Math.max(y1,q[1],q[3]);});
    var cx=(x0+x1)/2,cy=(y0+y1)/2,W=(x1-x0)/PX,D=(y1-y0)/PX, wm=mat(0xd9dde3,{r:.85}), gm=mat(0x9fc6e8,{r:.2}), dm=mat(0xb07a45,{r:.6}), rm=mat(0xb5563c,{r:.8,side:T.DoubleSide});
    var M=function(q){return [(q[0]-cx)/PX,(q[1]-cy)/PX,(q[2]-cx)/PX,(q[3]-cy)/PX,q[4]];};
    /* scatola lungo un tratto, da quota y0 a y1 */
    function box(ax,az,bx,bz,th,ya,yb,m,ext){var l=Math.hypot(bx-ax,bz-az); if(l<.02||yb-ya<.02) return;
      var b=new T.Mesh(new T.BoxGeometry(l+(ext||0),yb-ya,th),m); b.position.set((ax+bx)/2,(ya+yb)/2,(az+bz)/2); b.rotation.y=-Math.atan2(bz-az,bx-ax); grp.add(b);}
    var ops=s.f.map(function(q){q=M(q);q.k='f';return q;}).concat(s.p.map(function(q){q=M(q);q.k='p';return q;}));
    s.w.forEach(function(q){
      q=M(q); var ax=q[0],az=q[1],dx=q[2]-ax,dz=q[3]-az,L=Math.hypot(dx,dz); if(L<.05) return; dx/=L; dz/=L; len+=L; var cuts=[];
      ops.forEach(function(o){var t0=(o[0]-ax)*dx+(o[1]-az)*dz,t1=(o[2]-ax)*dx+(o[3]-az)*dz,d0=Math.abs((o[0]-ax)*dz-(o[1]-az)*dx),d1=Math.abs((o[2]-ax)*dz-(o[3]-az)*dx);
        if(d0<.16&&d1<.16){var a=Math.max(0,Math.min(t0,t1)),b=Math.min(L,Math.max(t0,t1)); if(b-a>.05){cuts.push([a,b]); o.th=q[4];}}});
      cuts.sort(function(a,b){return a[0]-b[0];}); var p=0, e=q[4]/2;
      cuts.concat([[L,L]]).forEach(function(c){ if(c[0]-p>.02){var a=p-(p===0?e:0), b=c[0]+(c[0]===L?e:0); box(ax+dx*a,az+dz*a,ax+dx*b,az+dz*b,q[4],0,H,wm);} p=Math.max(p,c[1]); });
    });
    var nf=0,np=0;
    ops.forEach(function(o){var th=o.th||.12;
      if(o.k==='f'){nf++; box(o[0],o[1],o[2],o[3],th,0,.9,wm); box(o[0],o[1],o[2],o[3],th,2.3,H,wm); box(o[0],o[1],o[2],o[3],.04,.9,Math.min(2.3,H),gm);}
      else{np++; box(o[0],o[1],o[2],o[3],th,2.1,H,wm);
        var l=Math.hypot(o[2]-o[0],o[3]-o[1]), leaf=new T.Mesh(new T.BoxGeometry(l,Math.min(2.1,H),.04),dm), hinge=new T.Group();
        hinge.position.set(o[0],Math.min(2.1,H)/2,o[1]); hinge.rotation.y=-Math.atan2(o[3]-o[1],o[2]-o[0])+.6; leaf.position.x=l/2; hinge.add(leaf); grp.add(hinge);}
    });
    var fl=new T.Mesh(new T.BoxGeometry(W+.6,.15,D+.6),mat(0xaeb4bd,{r:.9})); fl.position.y=-.075; grp.add(fl);
    if(roofOn){ /* tetto a padiglione con sporto di 50 cm e falde a 22 gradi */
      var hw=W/2+.5, hd=D/2+.5, long=hw>=hd, a=long?hw:hd, b=long?hd:hw, rh=b*Math.tan(22*Math.PI/180), rl=a-b;
      var V=long?[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-rl,rh,0],[rl,rh,0]]:[[-b,0,-a],[-b,0,a],[b,0,a],[b,0,-a],[0,rh,-rl],[0,rh,rl]];
      var F=[0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4], pos=[]; F.forEach(function(i){pos.push(V[i][0],V[i][1]+H,V[i][2]);});
      var rg=new T.BufferGeometry(); rg.setAttribute('position',new T.Float32BufferAttribute(pos,3)); rg.computeVertexNormals(); grp.add(new T.Mesh(rg,rm));
    }
    if(restyle) restyle(); else restyle=styleBtn('edi-style',grp);
    var k=Math.max(W,D); if(!grp.userData.fit){v.cam.position.set(k*1.25,k*1.2,k*1.75); v.cam.lookAt(v.target); if(v.ct) v.ct.update(); grp.userData.fit=1;}
    if(lab) lab.textContent='Ingombro '+W.toFixed(2).replace('.',',')+' × '+D.toFixed(2).replace('.',',')+' m · muri '+len.toFixed(1).replace('.',',')+' m · '+nf+' finestre · '+np+' porte · altezza '+H.toFixed(2).replace('.',',')+' m';
  }
  if(sl) sl.addEventListener('input',function(){if(doc) make();});
  var rb=$('edi-roof'); if(rb) rb.onclick=function(){roofOn=!roofOn; rb.textContent=roofOn?'TOGLI IL TETTO':'METTI IL TETTO'; if(doc) make();};
  v.update=function(t){grp.rotation.y=t*.12;};
  if(window.PLAN_DEFAULT){doc=window.PLAN_DEFAULT; make();}
  var fi=$('edi-file'); if(fi) fi.addEventListener('change',function(){
    var f=fi.files&&fi.files[0]; if(!f) return; var rd=new FileReader();
    rd.onload=function(){try{doc=JSON.parse(rd.result); grp.userData.fit=0; make();}catch(e){if(lab) lab.textContent='File non leggibile: serve un file .excalidraw salvato da Excalidraw.';}}; rd.readAsText(f);
  });
  playBtn('edi-play',v,'FERMA LA ROTAZIONE','RUOTA');
}

function start(){
  if(T){LM=new T.LineBasicMaterial({color:INK}); GHOST=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide});}
  braid(); snapbox(); bottle(); crank(); building(); if(T) requestAnimationFrame(loop);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
