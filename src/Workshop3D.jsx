import React, { useEffect, useRef, useState } from 'react';

// Original lit, animated 3D set. Workers are articulated continuous figures,
// not layered SVG body parts. The scene is decorative; every action is also a button.
export default function Workshop3D({ year = '1695', printing = false, compact = false, assignments = [], paused = false, onStation }) {
  const mount = useRef(null);
  const action = useRef(onStation);
  const live = useRef({ printing, assignments, paused });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [still, setStill] = useState(false);
  useEffect(() => { live.current = { printing, assignments, paused }; action.current = onStation; }, [printing, assignments, paused, onStation]);
  useEffect(() => {
    let dispose = () => {}, cancelled = false;
    Promise.all([import('three'),import('three/addons/utils/BufferGeometryUtils.js')]).then(([T,{mergeGeometries}]) => {
      if (cancelled || !mount.current) return;
      const host = mount.current;
      const early=Number(year)<1750,industrial=Number(year)>=1855;
      let renderer;
      const mobile=window.matchMedia('(pointer: coarse)').matches || window.innerWidth<900;
      try { renderer = new T.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' }); }
      catch { setFailed(true); return; }
      const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
      const software=info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
      const lightweight=mobile || software;
      renderer.setPixelRatio(lightweight?1:Math.min(window.devicePixelRatio || 1,1.25));
      renderer.shadowMap.enabled = !lightweight;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.35;
      host.appendChild(renderer.domElement);
      const scene = new T.Scene();
      const camera = new T.OrthographicCamera(-10, 10, 6, -6, .1, 80);
      camera.position.set(12, 10, 15); camera.lookAt(0, 1.5, 0);
      const materials = new Map();
      const mat = color => { if (!materials.has(color)) materials.set(color, new T.MeshLambertMaterial({ color })); return materials.get(color); };
      const box = (parent, w, h, d, x, y, z, color, rotation = 0) => {
        const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color)); mesh.position.set(x,y,z); mesh.rotation.y=rotation;
        mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
      };
      const cylinder = (parent, radius, height, x, y, z, color, sides=16) => {
        const mesh = new T.Mesh(new T.CylinderGeometry(radius,radius,height,sides),mat(color)); mesh.position.set(x,y,z); mesh.castShadow=true; parent.add(mesh); return mesh;
      };
      const sphere = (parent, rx, ry, rz, x,y,z,color) => {
        const mesh=new T.Mesh(new T.SphereGeometry(1,16,12),mat(color)); mesh.scale.set(rx,ry,rz); mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;
      };
      const beam = (parent, a,b,r,color) => {
        const v1=new T.Vector3(...a),v2=new T.Vector3(...b),delta=v2.clone().sub(v1);
        const mesh = new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),10),mat(color));
        mesh.position.copy(v1.add(v2).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;parent.add(mesh);return mesh;
      };
      scene.add(new T.HemisphereLight(early?0x779cc1:0xd6d9cc,0x3a241b,early?1.7:2.5));
      const sunlight = new T.DirectionalLight(industrial?0xdfd1a6:0xffd99d,early?2.5:3.5);sunlight.position.set(2,9,5);sunlight.castShadow=true;
      sunlight.shadow.mapSize.set(1024,1024);Object.assign(sunlight.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sunlight.shadow.bias=-.002;scene.add(sunlight);
      const moonlight=new T.DirectionalLight(0x6d9cc7,2);moonlight.position.set(-6,5,-5);scene.add(moonlight);
      const room = new T.Group();scene.add(room);
      box(room,14,.5,8.8,0,-.4,0,'#271c18');
      // Individual floor boards, masonry and exposed timber make a tangible set.
      for(let row=0;row<15;row++) for(let col=0;col<7;col++) {
        const wood=['#92653d','#805337','#9a7047','#785036'][(row+col*3)%4];
        box(room,1.95,.09,.54,-6+col*2,-.09,-3.8+row*.55,wood);
      }
      box(room,14,4.7,.25,0,2.25,-4.2,industrial?'#66594b':early?'#624333':'#98784f');
      box(room,.25,4.7,8.6,-7,2.25,0,'#5e4436');
      for(let y=0;y<12;y++) for(let x=0;x<25;x++) {
        box(room,.5,.015,.02,-6.7+x*.55+(y%2)*.2,.25+y*.36,-4.05,'#ab8060');
      }
      [-6.7,-2.4,2.2,6.7].forEach(x=>box(room,.22,4.8,.3,x,2.3,-3.98,'#382a22'));
      box(room,14,.25,.4,0,4.65,-4.05,'#37271e');
      // Night windows have a cool blue emission, warm interior lights stay local.
      const glass=new T.MeshLambertMaterial({color:early?0x243a56:industrial?0x748b8d:0xd8b88a,emissive:early?0x182d4c:0x3d4a51,emissiveIntensity:.35});
      [-4.4,0,4.5].forEach(x=>{
        box(room,2,2.75,.18,x,2.85,-3.96,'#292c2c');
        const pane=new T.Mesh(new T.BoxGeometry(1.75,2.45,.07),glass);pane.position.set(x,2.85,-3.8);room.add(pane);
        [-.62,0,.62].forEach(dx=>box(room,.045,2.55,.12,x+dx,2.85,-3.7,'#272b2b'));
        [-.65,.2].forEach(dy=>box(room,1.8,.06,.12,x,2.85+dy,-3.69,'#272b2b'));
        box(room,2.2,.14,.5,x,1.45,-3.7,'#402d21');
        // Distant roofline silhouettes, seen through the panes.
        for(let n=0;n<6;n++) box(room,.2,.25+(n%3)*.14,.025,x-.72+n*.28,1.9+(n%3)*.07,-3.73,'#405569');
      });
      // Shelves of metal type and stitched books along the left wall.
      box(room,1.15,3.1,4.5,-6.25,1.5,-.6,'#3e2b20');
      for(let shelf=0;shelf<5;shelf++) {
        box(room,1.25,.09,4.6,-6.2,.3+shelf*.57,-.6,'#bd8c55');
        for(let book=0;book<13;book++)box(room,.7,.35+(book%3)*.05,.19,-6.05,.55+shelf*.57,-2.6+book*.32,['#526461','#963e2d','#b69b6b','#485062'][(book+shelf)%4]);
      }
      const paper = (parent,x,y,z,w=.65,d=.42,angle=.1) => {
        const sheet=box(parent,w,.012,d,x,y,z,'#f3e1b9',angle);
        for(let line=0;line<4;line++)box(sheet,w*.75,.004,.012,0,.008,-d*.3+line*d*.18,'#84765b');return sheet;
      };
      const desk = (x,z,modern=false) => {
        const g=new T.Group();g.position.set(x,0,z);room.add(g);
        box(g,2.45,.16,1.25,0,1.15,0,'#5d3722');box(g,2.4,.05,1.2,0,1.26,0,'#bc8a50');
        [-1,1].forEach(a=>[-.43,.43].forEach(b=>box(g,.15,1.1,.15,a,.53,b,'#4a3024')));
        box(g,.8,.5,1,-.7,.8,0,'#784b2d');
        for(let n=0;n<3;n++){box(g,.65,.12,.04,-.7,.63+n*.14,.52,'#a77b4c');sphere(g,.03,.025,.025,-.7,.63+n*.14,.56,'#c7a66b');}
        paper(g,.1,1.3,.12,.7,.5,-.15);paper(g,.7,1.31,-.2,.55,.4,.25);
        cylinder(g,.1,.15,-.4,1.36,-.26,'#222b2b');beam(g,[-.4,1.4,-.26],[-.24,1.96,-.2],.012,'#e4cfa0');
        if(modern){box(g,.62,.14,.4,.2,1.4,-.16,'#273130');box(g,.5,.32,.13,.2,1.55,-.32,'#202726');cylinder(g,.035,.75,.2,1.7,-.3,'#d5c297').rotation.z=Math.PI/2;}
        return g;
      };
      desk(-3.75,1.8,Number(year)>=1900);desk(-.5,-1.65,Number(year)>=1900);
      // Layout table with full miniature newspaper formes, loose type and ink.
      const layout=desk(.2,2.4,Number(year)>=1900);
      paper(layout,0,1.34,0,1.5,.9,0);box(layout,.025,.03,.8,0,1.38,0,'#5b5143');
      // Complete articulated workers: pelvis connects torso and both legs.
      const worker=(x,z,shirt,angle=0) => {
        const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;room.add(g);
        box(g,.42,.34,.3,0,.85,0,'#303b3c');
        [-.13,.13].forEach(dx=>{beam(g,[dx,.86,0],[dx,.3,.07],.115,'#344140');box(g,.22,.16,.42,dx,.12,.12,'#201e1a');});
        sphere(g,.3,.43,.2,0,1.25,0,shirt);
        box(g,.28,.51,.035,0,1.2,.2,'#b9a57f');box(g,.4,.08,.28,0,.94,0,'#433125');
        cylinder(g,.09,.15,0,1.7,0,'#bd8c65');sphere(g,.205,.26,.19,0,1.94,0,'#c6996f');
        sphere(g,.21,.12,.2,0,2.1,-.01,'#5a3b28');
        if(Number(year)<1800){cylinder(g,.3,.045,0,2.14,0,'#39382e');cylinder(g,.17,.2,0,2.23,0,'#39382e');}
        else{cylinder(g,.24,.08,0,2.12,0,'#575e50');box(g,.39,.04,.2,0,2.11,.18,'#575e50');}
        sphere(g,.045,.065,.06,-.2,1.94,.01,'#bb865e');sphere(g,.045,.065,.06,.2,1.94,.01,'#bb865e');
        sphere(g,.07,.065,.09,0,1.93,.19,'#c89c72');
        const arm=new T.Group();arm.position.set(-.24,1.5,0);g.add(arm);
        beam(arm,[0,0,0],[-.09,-.35,.13],.09,shirt);beam(arm,[-.09,-.35,.13],[.03,-.46,.45],.072,'#d0a77d');sphere(arm,.08,.06,.09,.03,-.46,.45,'#d0a77d');
        beam(g,[.24,1.5,0],[.34,1.16,.1],.09,shirt);beam(g,[.34,1.16,.1],[.18,1.08,.49],.07,'#d0a77d');
        sphere(g,.08,.06,.08,.18,1.08,.49,'#d0a77d');
        return {g,arm,origin:new T.Vector3(x,0,z)};
      };
      const editor=worker(.2,1.25,'#704236',Math.PI);
      const reporter1=worker(-3.9,.55,'#537273',Math.PI);
      const reporter2=worker(-.5,-2.8,'#a07b4a',0);
      const printer=worker(4.9,.8,'#6d795d',-Math.PI/2);
      // Wooden common press, connected screw, platen and rails.
      const press=new T.Group();press.position.set(3.7,0,-.65);room.add(press);
      [-.82,.82].forEach(x=>box(press,.24,3.3,.3,x,1.65,0,'#382c24'));
      box(press,2.05,.3,.5,0,3.18,0,'#4b3828');box(press,2.1,.22,1.9,0,1.03,.55,'#6c4a2c');
      [-.85,.85].forEach(x=>box(press,.2,.95,.22,x,.48,.6,'#3d3024'));
      cylinder(press,.12,1.4,0,2.49,0,'#b79b62');
      for(let i=0;i<12;i++){const ring=new T.Mesh(new T.TorusGeometry(.14,.022,6,14),mat('#66513a'));ring.rotation.x=Math.PI/2;ring.position.set(0,1.9+i*.1,0);press.add(ring);}
      const platen=box(press,1.35,.2,.95,0,1.8,0,'#353b35');
      beam(press,[-.7,2.2,0],[.8,2.2,0],.045,'#a08350');paper(press,0,1.16,.8,1.1,.85,0);
      const flywheel=new T.Group();flywheel.position.set(.1,1.6,-.45);press.add(flywheel);
      const wheel=new T.Mesh(new T.TorusGeometry(.55,.06,8,28),mat('#333c36'));flywheel.add(wheel);
      for(let i=0;i<4;i++){const a=i*Math.PI/2;beam(flywheel,[0,0,0],[Math.cos(a)*.55,Math.sin(a)*.55,0],.03,'#333c36');}
      // Crates, drying sheets and paper piles round out the diorama.
      for(let n=0;n<7;n++)paper(room,5.5,.12+n*.055,2.5,.9,.65,n*.03);
      box(room,1.1,.75,.9,5.6,.35,2.4,'#725438');
      for(let n=0;n<5;n++)paper(room,2+n*.66,3.4,-3.35,.48,.62,(n%2)*.1);
      beam(room,[1.65,3.48,-3.4],[5.1,3.48,-3.4],.012,'#ceb780');
      const lamp = (x,z) => {
        if(early){
          cylinder(room,.15,.04,x,1.4,z,'#a88b51');cylinder(room,.045,.38,x,1.6,z,'#e6cc92');sphere(room,.04,.1,.04,x,1.85,z,'#ffcd6b');
          const glow=new T.PointLight(0xffb957,10,6,2);glow.position.set(x,2,z);scene.add(glow);return glow;
        }
        cylinder(room,.3,.05,x,3.85,z,'#262d2a');cylinder(room,.02,.65,x,4.2,z,'#2c3028');
        const shade=new T.Mesh(new T.ConeGeometry(.45,.3,20,1,true),mat('#39655d'));shade.position.set(x,3.7,z);room.add(shade);
        const glow=new T.PointLight(0xffb957,15,6,2);glow.position.set(x,3.45,z);scene.add(glow);
        sphere(room,.1,.1,.1,x,3.53,z,'#ffe1a2');return glow;
      };
      const warm=lamp(-3.5,1.7);lamp(1.3,-1.2);
      if(industrial){
        // Victorian power train and roller stand, distinct from the wooden press.
        cylinder(room,.48,2.1,5.7,1.15,-2.65,'#374c4a',24);
        cylinder(room,.13,3.1,5.7,2.55,-2.65,'#4a4540');
        box(room,1.3,.9,1.1,5.7,.4,-2.65,'#403b32');box(room,.6,.3,.025,5.7,.38,-2.08,'#a85f32');
        for(let n=0;n<3;n++){const roll=cylinder(room,.2,1.8,3.6,1.25+n*.35,1,'#465a56',20);roll.rotation.z=Math.PI/2;}
        beam(room,[4.2,.8,-2],[5.7,.8,-2.65],.085,'#aa9364');
      }else if(!early){
        box(room,2.1,1.25,.12,2.5,2.4,-3.72,'#c3ab75');
        for(let n=0;n<5;n++)paper(room,1.7+n*.35,2.7,-3.6,.25,.3,n*.02);
        for(let n=0;n<6;n++)box(room,.7,.1,.5,2.1+n*.25,.1+n*.11,-2.9,'#cdbb91');
      }
      // Batch hundreds of fixed boards/books/bricks by material. Keep every moving
      // worker and press part separate so gameplay animations remain articulated.
      const moving=new Set([editor.g,reporter1.g,reporter2.g,printer.g,flywheel,platen]);
      const batches=new Map(),originals=[];
      scene.updateMatrixWorld(true);
      room.traverse(object=>{
        if(!object.isMesh)return;
        for(let p=object;p;p=p.parent)if(moving.has(p))return;
        const key=object.material.uuid;
        if(!batches.has(key))batches.set(key,{material:object.material,geometries:[]});
        batches.get(key).geometries.push(object.geometry.clone().applyMatrix4(object.matrixWorld));
        originals.push(object);
      });
      for(const {material,geometries} of batches.values()){
        const geometry=mergeGeometries(geometries,false);
        if(geometry){const mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;room.add(mesh);}
        geometries.forEach(g=>g.dispose());
      }
      originals.forEach(object=>{object.removeFromParent();object.geometry.dispose();});
      const dustGeometry=new T.BufferGeometry();const points=[];for(let i=0;i<65;i++)points.push(Math.sin(i*13)*6,.5+(i%11)*.33,Math.cos(i*7)*3);
      dustGeometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
      const dust=new T.Points(dustGeometry,new T.PointsMaterial({color:0xf8dcb1,size:.022,transparent:true,opacity:.38}));scene.add(dust);
      const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
      let frame, visible=true,inView=true,start=performance.now(),last=0,slowFrames=0,frozen=false,lastState='';
      const intersect=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;});intersect.observe(host);
      const resize=()=>{
        const width=host.clientWidth,height=host.clientHeight,aspect=width/Math.max(height,1);
        const span=aspect<1.3?9:6.2;
        camera.left=-span*aspect;camera.right=span*aspect;camera.top=span;camera.bottom=-span;
        camera.updateProjectionMatrix();renderer.setSize(width,height,false);
        renderer.render(scene,camera);
      };
      const observer=new ResizeObserver(resize);observer.observe(host);resize();
      const ray=new T.Raycaster(),pointer=new T.Vector2();
      const click=event=>{
        if(!action.current)return;
        const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
        ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(room.children,true);
        if(hits.length){const x=hits[0].point.x;action.current(x<-1.8?'inbox':x>2?'print':'desk');}
      };
      renderer.domElement.addEventListener('click',click);
      const visibility=()=>{visible=!document.hidden;};document.addEventListener('visibilitychange',visibility);
      const render=()=>{
        frame=requestAnimationFrame(render);if(!visible || !inView || live.current.paused)return;
        const now=performance.now();if(now-last<(lightweight?50:33))return;
        last=now;
        const state=JSON.stringify([live.current.printing,live.current.assignments]);
        if((frozen || reduce.matches) && state===lastState && !live.current.printing)return;
        lastState=state;
        const t=(performance.now()-start)/1000;
        if(!reduce.matches){
          editor.arm.rotation.x=Math.sin(t*3)*.065;printer.arm.rotation.z=Math.sin(t*1.5)*.08;
          [reporter1,reporter2].forEach((p,index)=>{
            const busy=live.current.assignments.some(a=>a.reporter===index);
            p.g.position.x=T.MathUtils.lerp(p.g.position.x,p.origin.x+(busy?-1.4:0),.02);
            p.g.position.y=busy?Math.abs(Math.sin(t*5))*.045:0;p.arm.rotation.x=Math.sin(t*2+index)*.07;
          });
          flywheel.rotation.z=t*(live.current.printing?7:.2);
          platen.position.y=1.8+(live.current.printing?Math.sin(t*14)*.22:0);
          warm.intensity=15+Math.sin(t*2.1)*.4;dust.rotation.y=Math.sin(t*.07)*.04;
        }
        const drawStart=performance.now();renderer.render(scene,camera);
        if(performance.now()-drawStart>45)slowFrames++;else slowFrames=0;
        if(slowFrames>=5 && !frozen){frozen=true;setStill(true);}
      };
      render();setReady(true);
      dispose=()=>{
        cancelAnimationFrame(frame);observer.disconnect();intersect.disconnect();document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('click',click);
        scene.traverse(object=>{object.geometry?.dispose();});materials.forEach(m=>m.dispose());glass.dispose();dust.material.dispose();renderer.dispose();renderer.domElement.remove();
      };
    }).catch(()=>setFailed(true));
    return ()=>{cancelled=true;dispose();};
  },[year]);
  return <div className={`newsroom-world ${compact?'compact':''} ${ready?'world-ready':''}`}>
    <div ref={mount} className="world-canvas" role="img" aria-label={`${year}年立体报馆：蓝色夜窗、暖灯下的记者、排版桌与运转的木制印刷机`}/>
    {!ready && <div className="world-loading"><span className="ink-loader"/>{failed?'报馆已就绪，请使用下方工作台。':'正在点亮编辑部…'}</div>}
    <span className="world-location">{Number(year)<1800?'FLEET STREET · LONDON':Number(year)<1900?'THE INDUSTRIAL PRESS · LONDON':'THE BRITISH NEWSROOM'}<i>{year} · 截稿之夜</i></span>
    <div className="world-vignette"/>
    {still && <span className="world-mode">流畅模式 · 场景随操作更新</span>}
    {onStation && <nav className="world-stations" aria-label="报馆工作站">
      <button onClick={()=>onStation('inbox')}><i>01</i>来稿匣<span>收下新线索</span></button>
      <button onClick={()=>onStation('desk')}><i>02</i>记者桌<span>{assignments.length?`${assignments.length}位记者核实中`:'派人走一趟'}</span></button>
      <button onClick={()=>onStation('print')}><i>03</i>印刷间<span>{printing?'印刷机运转中':'让头版见报'}</span></button>
    </nav>}
  </div>;
}
