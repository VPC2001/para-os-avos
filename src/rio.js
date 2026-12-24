'use strict';

  // O eixo -Z segue o curso do rio. Os troços têm margens periódicas
// para que a viagem possa continuar por trás do texto final.
function criarDouro(canvas) {
  const T = THREE;
  const {sin,cos,PI,pow,abs} = Math;
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42,1,.12,320);
  const mundo = new T.Group();
  scene.add(mundo);
  const espelho = new T.WebGLRenderTarget(1,1);
  scene.fog = new T.FogExp2(0xffdfb5,.011);
  const sol = new T.DirectionalLight(0xffe6bd,2.1);
  sol.position.set(45,50,5);
  mundo.add(sol,new T.HemisphereLight(0xfff5e7,0xffc7a8,1.56));

  // Céu com luz difusa à volta do sol.
  const ceu = new T.Mesh(new T.SphereGeometry(246,48,26),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        float h=abs(d.y);
        float dist=distance(vec3(d.x,h,d.z),normalize(vec3(-.32,.205,-1.)));
        vec3 sky=mix(vec3(1.,.65,.32),vec3(.095,.49,.78),smoothstep(.045,.36,h));
        sky=mix(sky,vec3(.05,.305,.57),smoothstep(.39,1.,h));
        sky+=vec3(.4,.24,.085)*exp(-7.*dist);
        sky=mix(sky,vec3(1.,.99,.76),1.-smoothstep(.044,.045,dist));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }));
  scene.add(ceu);
  let seed = 724;
  const rnd = () => (seed = seed*16807%2147483647)/2147483647;
  const pick = a => a[Math.floor(rnd()*a.length)];
  const vec = (x,y,z) => new T.Vector3(x,y,z);
  const pintura = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
  const cubo = new T.BoxGeometry(), bola = new T.DodecahedronGeometry(1,0);
  const cilindro = new T.CylinderGeometry(1,1,1,12), pinho = new T.CylinderGeometry(.13,1,1,8);
  const cima = vec(0,1,0), matriz = new T.Matrix4(), ponto = vec(), q = new T.Quaternion();
  const cores = new Map();
  let vertices=[], tintas=[];
  function cor(c) {
    if (!cores.has(c)) cores.set(c,new T.Color(c));
    return cores.get(c);
  }
  function vertice(x,y,z,c) {
    vertices.push(x,y,z);
    tintas.push(c.r,c.g,c.b);
  }
  function face(a,b,c,d,tinta) {
    const k=cor(tinta);
    for(const v of (d ? [a,b,c,a,c,d] : [a,b,c])) vertice(v[0],v[1],v[2],k);
  }
  function objeto(g,x,y,z,w,h,d,c,rot) {
    matriz.compose(vec(x,y,z),rot || q.identity(),vec(w,h,d));
    const pos=g.attributes.position, k=cor(c);
    const idx=g.index;
    for(let i=0; i<(idx ? idx.count : pos.count); i++){
      ponto.fromBufferAttribute(pos,idx ? idx.array[i] : i).applyMatrix4(matriz);
      vertice(ponto.x,ponto.y,ponto.z,k);
    }
  }
  function bloco(x,y,z,w,h,d,c) { objeto(cubo,x,y,z,w,h,d,c); }
  function haste(p1,p2,r,c) {
    const a=vec(...p1), b=vec(...p2), m=a.clone().lerp(b,.5);
    q.setFromUnitVectors(cima,b.clone().sub(a).normalize());
    objeto(cilindro,m.x,m.y,m.z,r,b.distanceTo(a),r,c,q);
  }
  function juntar(pai) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(tintas,3));
    g.computeVertexNormals();
    const m=new T.Mesh(g,pintura);
    pai.add(m);
    vertices=[];tintas=[];
    return m;
  }

  const periodo=180;
  const ang=z=>2*PI*z/periodo;
  const curso=z=>6*sin(ang(z)*2)+2.4*cos(ang(z)*3);
  const margem=(s,z)=>curso(z)+s*(17+2.6*sin(ang(z)*3+s)+1.4*cos(ang(z)*5));
  function cipreste(x,y,z,a) {
    bloco(x,y+a*.25,z,.13,a*.5,.13,0x71412d);
    objeto(pinho,x,y+a*.57,z,a*.11,a*.9,a*.11,pick([0x134334,0x234f37,0x1b4439]));
  }
  function casa(s,x,y,z,w,h,d) {
    bloco(x,y+h*.44,z,w,h*1.12,d,0xffe5ad);
    const a=x-w*.56,b=x+w*.56,k=z-d*.55,l=z+d*.55,t=y+h,p=t+w*.31;
    face([a,t,k],[a,t,l],[x,p,l],[x,p,k],0xab3921);
    face([b,t,k],[b,t,l],[x,p,l],[x,p,k],0xda5b2b);
    for(const u of [k,l]) face([a,t,u],[b,t,u],[x,p,u],null,0xf5c794);
    bloco(x+.45,p-.15,z+d*.28,.43,1.1,.38,0xffecbd);
    for (let j=-2;j<=2;j++) {
      const door=!j;
      bloco(x-s*w*.505,y+h*(door?.3:.54),z+j*d*.184,.09,h*(door?.6:.32),door?.68:.49,0x274448);
      if (!door) bloco(x-s*w*.52,y+h*.36,z+j*d*.184,.19,.09,.65,0xaf562c);
    }
    for (const f of [-1,1]) bloco(x+f*w*.24,y+h*.5,z+d*.51,.47,.86,.07,0x284933);
  }
  // Socalcos com muros de xisto, filas de vinha e quintas nas encostas.
  for(const s of [-1,1]){
    function perfil(z,n,v=0) {
      const onda=ang(z);
        const altura=.94+.32*cos(onda*2+s)+.21*sin(onda*4+s);
      const dist=n*(3.25+.64*sin(onda*3+s)) + v;
      return [margem(s,z)+s*dist,.36+n*altura,z];
    }
    for(let n=0;n<14;n++){
      const mato=pick([0x7f9b37,0x9aab42,0x648434,0x869b31,0xc0ad4a]);
      const solo=pick([0xd1a449,0xcea251,0xaba542,0xb5ab53]);
      for(let z=-90;z<90;z+=3){
        const frente=perfil(z,n),fim=perfil(z+3,n);
        const topo=perfil(z,n+1),topo2=perfil(z+3,n+1);
        const base=(v,p)=>[v[0]-s*.5,p[1],v[2]];
        const salto=(v,h)=>[v[0],v[1]+h,v[2]];
        face(frente,fim,base(topo2,fim),base(topo,frente),solo);
        face(base(topo,frente),base(topo2,fim),topo2,topo,0x816136);
        if(!n) face(frente,fim,salto(fim,-1.8),salto(frente,-1.8),0x6a4830);
        const a=perfil(z,n,1.1),b=perfil(z+3,n,1.1);
        face(a,b,salto(b,.58),salto(a,.58),pick([0x456626,0x53752e,0x617f2b]));
        face(salto(a,.58),salto(b,.58),salto(perfil(z+3,n,2.2),.49),salto(perfil(z,n,2.2),.49),mato);
      }
    }
    for(let i=0;i<200;i++){
      const z=180*rnd()-90,b=margem(s,z);
      const d=rnd()*1.25+.3;
      objeto(bola,b+s*(rnd()*2-1),.1,z,d,.72*d,d,pick([0x725335,0x997b54,0x688039,0x537139]));
      if (rnd()<.18) cipreste(b+s*.4,.26,z,2+rnd()*3);
      else if (rnd()<.43) {
        const y=.84+rnd()*.58;
        objeto(bola,b+s*.9,y,z,1.19,y,1,pick([0x36552a,0x6a8926,0x2d5535,0x7d8f2f]));
        objeto(bola,b+s*.41,y*1.52,z+.36,.79,.65,.76,0x658032);
      }
    }
    for(const z of [-75,-32,7,49,78]){
      const zz=z+s*8, [x,y]=perfil(zz,2,1.5);
      bloco(x,y-.8,zz,6.6,1.85,13,0xb38a5a);
      casa(s,x,y+.1,zz,4.4,3.55,8.5);
      casa(s,x+.3,y+.1,zz-5.3,3,2.3,3.7);
      for(let j=0;j<4;j++) cipreste(x-s*2.7,y,zz+4+j*1.2,3.5+rnd()*3);
    }
    for (let z=-90;z<90;z+=9){
      objeto(bola,s*75,-4,z,32,23+rnd()*12,27,0x426858);
      objeto(bola,s*101,-2,z,39,33+rnd()*20,38,0x426180);
    }
  }
  const terreno=juntar(mundo);
  for (const z of [-periodo,periodo]){
    const copia=terreno.clone();
    copia.position.z=z;
    mundo.add(copia);
  }
  // Rabelo: casco de tábuas, amuradas douradas e convés.
  const barco=new T.Group();
  mundo.add(barco);
  const casco=(u,s,v)=>{
    const proa=pow(Math.max(0,-u),6);
    const altura=.55+proa*1.27+.54*pow(Math.max(0,u),4);
    return [s*(.99-.28*(1-v))*(1-pow(abs(u),3.1)*(u<0?.984:.77)),
      -.32+(.32+altura)*v+.54*proa*(1-v),u*(3.85+.36*v)];
  };
  const madeiras=[0x3c1b15,0x542619,0x77391f,0x602617,0x773a20,0xffb636,0x432119,0xd99039];
  const alturas=[0,.18,.34,.49,.65,.79,.855,.94,1];
  for(let i=0;i<32;i++){
    const u=i/16-1,v=u+1/16;
    for(const s of [-1,1]) {
      for(let j=0;j<8;j++){
        const a=alturas[j],b=alturas[j+1];
        face(casco(u,s,a),casco(v,s,a),casco(v,s,b),casco(u,s,b),madeiras[j]);
      }
      const borda=t=>casco(t,s,1).map((a,k)=>k===0?a*.89:a);
      face(casco(u,s,1),casco(v,s,1),borda(v),borda(u),0xffbd59);
      face(borda(u),borda(v),casco(v,s,.65),casco(u,s,.65),0x673318);
    }
    face(casco(u,-1,.65),casco(u,1,.65),casco(v,1,.65),casco(v,-1,.65),i%2?0xa85d2a:0xbb6d32);
  }
  for(const u of [-1,1])face(casco(u,-1,0),casco(u,1,0),casco(u,1,1),casco(u,-1,1),0x60381b);
  for(let j=0;j<5;j++){
    const z=-1.7+.86*j;
    haste([-.7,.72,z],[.7,.72,z],.41,0x995020);
    for(const t of [-.6,-.38,.38,.6])haste([t-.036,.72,z],[t+.036,.72,z],.433,0x392c22);
    for(const t of [-1,1])haste([t*.69,.72,z],[t*.71,.72,z],.338,0xd38940);
  }
  for(const s of [-1,1]){
    for (const z of [1.95,3.13]) bloco(.65*s,1.04,z,.095,1.5,.095,0x5b2c18);
    bloco(.65*s,1.74,2.54,.12,.1,1.4,0xc07b37);
    haste([0,5.48,-.33],[s*.86,.64,1.78],.021,0x59341c);
    haste([s*1.98,5.39,-.33-s*1.27],[s*.9,.58,1.75],.017,0x784c23);
    haste([s*1.98,5.39,-.33-s*1.27],[0,6.03,-.33],.019,0x6a492c);
  }
  bloco(0,1.32,2.53,1.55,.14,1.53,0x885327);
  haste([0,.31,-.33],[0,6.22,-.33],.074,0x662f15);
  haste([-2.14,5.39,1.04],[2.14,5.39,-1.7],.057,0x7b401b);
  haste([.06,1.77,2.4],[-1.42,.06,5.8],.07,0x78411e);
  objeto(bola,-1.28,.22,5.48,.21,.08,.54,0x68351a);
  juntar(barco);
  // Vela curva em painéis, com costuras e bainha.
  const pano=(u,v)=>{
    const x=(u-.5)*(3.92-.55*v),arco=sin(PI*v);
    return [x-.5*arco,5.34-v*3.48-.24*sin(PI*u)*v,-.33-x*.64-.96*arco-.18*sin(PI*u)];
  };
  for(let j=0;j<21;j++)for(let i=0;i<24;i++){
    const u=i/24,v=j/21;
    const c=j===20||i===0||i===23?0xd89a49:(i%4?0xffe5aa:0xf5ce8b);
    face(pano(u,v),pano(u+1/24,v),pano(u+1/24,v+1/21),pano(u,v+1/21),c);
  }
  const vela=juntar(barco);
  const bandeira=new T.Mesh(new T.PlaneGeometry(1.7,.48,16,2),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xbb1b2c}));
  barco.add(bandeira);
  const tecido=bandeira.geometry.attributes.position;

  // Reflexo planar e distorção da água, calculados na placa gráfica.
  const uniformes={
    mapa:{value:espelho.texture},t:{value:0},pos:{value:new T.Vector2()},
    angulo:{value:0},res:{value:new T.Vector2()}
  };
  const agua=new T.Mesh(new T.PlaneGeometry(460,460),new T.ShaderMaterial({
    uniforms:uniformes,
    vertexShader:`
      varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      uniform sampler2D mapa;
      uniform float t,angulo;
      uniform vec2 pos,res;
      float hash(vec2 p){
        vec3 s=fract(p.xyx*.1031);s+=dot(s,s.yzx+33.33);
        return fract((s.x+s.y)*s.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 uv=gl_FragCoord.xy/res;
        vec2 a=p.xz*vec2(1.4,4.);
        float n=noise(a+vec2(t*.67,t*.83));
        float r=noise(a*2.7-vec2(t*.65,t*.78));
        float ond=.64*n+.36*r-.5;
        float dist=length(cameraPosition-p);
        vec2 off=vec2(ond*.021,ond*.104+sin(p.z*4.+t)*.004);
        vec3 refletida=texture2D(mapa,clamp(uv+off,.002,.998)).rgb;
        vec3 rio=mix(vec3(.012,.178,.212),vec3(.024,.42,.49),.42+ond);
        vec3 c=mix(rio,refletida,.26+smoothstep(5.,40.,dist)*.47);
        vec3 vista=normalize(p-cameraPosition);
        float luz=1.-smoothstep(.0,.21,abs(vista.x+.32+ond*.48));
        c+=vec3(1.,.75,.28)*luz*pow(max(.0,n+r-.99),3.)*3.2;
        c+=vec3(.6,.81,.78)*smoothstep(.795,.89,n*.5+r*.5)*.8;
        vec2 delta=p.xz-pos;
        float co=cos(angulo),si=sin(angulo);
        vec2 b=mat2(co,si,-si,co)*delta;
        float x=abs(b.x),z=b.y+3.46;
        float v=abs(x-.41-z*.27+ond*.61);
        float espuma=1.-smoothstep(.0,.21+.095*max(0.,z),v);
        espuma*=smoothstep(-.2,.9,z)*(1.-smoothstep(3.,16.,z));
        espuma+=.45*(1.-smoothstep(.3,1.65,x))*smoothstep(5.5,8.,z)*(1.-smoothstep(8.,21.,z));
        c*=1.-.4*(1.-smoothstep(0.,2.,x))*(1.-smoothstep(2.,5.,abs(b.y)));
        c=mix(c,vec3(.89,1.,.96),clamp(espuma*(.25+r*.8),0.,1.));
        c=mix(c,vec3(1.,.74,.47),smoothstep(44.,125.,dist));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  agua.rotation.x=-PI/2;
  scene.add(agua);

  let width,height;
  function desenhar(t) {
    if(width!==canvas.clientWidth || height!==canvas.clientHeight) {
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      if(!width || !height) return;
      const escala=Math.min(1.7,devicePixelRatio,Math.sqrt(1850000/(width*height)));
      renderer.setPixelRatio(escala);
      renderer.setSize(width,height,false);
      renderer.getDrawingBufferSize(uniformes.res.value);
      espelho.setSize(Math.ceil(uniformes.res.value.x*.52),Math.ceil(uniformes.res.value.y*.52));
      camera.aspect=width/height;
      camera.fov=2*Math.atan(.39*Math.max(camera.aspect<=1?1.19:1,.82/camera.aspect))*180/PI;
      camera.updateProjectionMatrix();
    }
    const z=90-((t*3.5+132)%periodo);
    const x=curso(z)*.69;
    const yaw=Math.atan((curso(z+.1)-curso(z-.1))*3.45);
    barco.position.set(x,.04*sin(t*1.7),z);
    barco.rotation.set(.014*sin(2*t),yaw,.032*sin(t*1.44),'YXZ');
    vela.scale.z=1+.026*sin(2.4*t);
    for(let i=0;i<tecido.count;i++){
      const u=i%17/16;
      tecido.setXYZ(i,.35*u+.16*sin(10*u-t*5)*u,6.16-.2*Math.floor(i/17)+.105*u*sin(8*u-4*t),-.33+u*1.69);
    }
    tecido.needsUpdate=true;
    const estreito=camera.aspect<.86;
    const a=.61+.34*cos(.36*t)+.11*sin(.71*t);
    const raio=15.82+.81*cos(.48*t);
    const elevacao=4.45+1.09*sin(.43*t);
    let dx=raio*sin(a);
    // Manter a câmara sobre a água mesmo nas curvas mais apertadas.
    for(let i=0;i<4;i++){
      const limite=margem(1,z+Math.sqrt(raio*raio-dx*dx))-x-2.6;
      dx=Math.min(dx,limite);
    }
    camera.position.set(x+dx,elevacao,z+Math.sqrt(raio*raio-dx*dx));
    camera.lookAt(x,estreito?4.05:3.42,z);
    ceu.position.copy(camera.position);
    uniformeTempo(t,x,z,yaw);
    mundo.scale.y=-1;
    agua.visible=false;
    renderer.setRenderTarget(espelho);
    renderer.render(scene,camera);
    mundo.scale.y=1;
    agua.visible=true;
    renderer.setRenderTarget(null);
    renderer.render(scene,camera);
  }
  function uniformeTempo(t,x,z,yaw) {
    uniformes.pos.value.set(x,z);
    uniformes.t.value=t;
    uniformes.angulo.value=yaw;
  }
  return {desenhar};
}
