// „Туђим очима”: Машино двориште виђено очима животиња из специјала.
// Прва проба: Пуфница дању (тражи носом лопту коју је Маша сакрила) и сова ноћу (ушима тражи шум у трави),
// а дугме „Машине очи” показује исто место онако како га види Маша.
// Свет је позорница од насликаних исечака из књига (assets/img/telograd/tudjim-ocima/, списак је у tudjim-ocima-atlas.js).
// Црта га WebGL: прво цела слика у међуслику, па се на њу примене очи (боје, оштрина, ноћ).
// Мирис и звук се не виде: траке и кругови су наш приказ, и игрица то каже.
// Шта је измерено, а шта приказ, пише на табли „За одрасле” (ODRASLI).
(function(){
  var $=Igre.$,esc=Igre.esc;
  var KLJUC='telograd-tudjim-ocima',PUT='../../assets/img/telograd/tudjim-ocima/';
  var pamti={pas:0,sova:0};
  try{var staro=JSON.parse(localStorage.getItem(KLJUC));if(staro&&typeof staro==='object'){if(staro.pas>0)pamti.pas=staro.pas|0;if(staro.sova>0)pamti.sova=staro.sova|0;}}catch(e){}
  function sacuvaj(){try{localStorage.setItem(KLJUC,JSON.stringify(pamti));}catch(e){}}

  function ogr(v,a,b){return v<a?a:v>b?b:v;}
  function mes(a,b,t){return a+(b-a)*t;}
  function glatko(a,b,x){var t=ogr((x-a)/(b-a),0,1);return t*t*(3-2*t);}
  function razlika(a,b){var d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
  function slucaj(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  var ST=Math.PI/180;

  /* ---------- очи ---------- */
  // m: како се боје мешају (ред по ред); mut: колико је слика мутна; vp: видно поље у степенима (ширина на екрану 16:9);
  // sjaj: колико светла стигне ноћу. Пас је приказан као човек без зелених Чепића (Machado и сарадници, 2009), па мутније.
  var ISTO=[1,0,0,0,1,0,0,0,1],PSECE=[0.367322,0.860646,-0.227968,0.280085,0.672501,0.047413,-0.011820,0.042940,0.968881];
  var OCI={
    masa:{m:ISTO,mut:0,vp:62,sjaj:1,rub:.18},
    pas:{m:PSECE,mut:1.45,vp:86,sjaj:1,rub:.3},
    sova:{m:ISTO,mut:.45,vp:46,sjaj:1,rub:.62},
    masaNoc:{m:ISTO,mut:1.1,vp:62,sjaj:.42,rub:.3}   // Маша ноћу види само нешто слабије од сове (Martin, 1977)
  };
  var VIS_PAS=.28,VIS_MASE=1.2;

  /* ---------- двориште: мере у метрима, x је исток, z север, кућа је на југу ---------- */
  var ORAH={x:-3.6,z:9.6},MERA=250;            // толико тачака слике ораха стаје у метар
  var ORAH_SL=[780,1525];                      // подножје стабла на слици из које је орах исечен
  var GRANA={x:-.3,y:2.9,z:9.6};               // место сове на грани: источно од стабла, гледа ка кући
  var CVOR={
    A:{x:.6,z:2,g:[.4,9]},B:{x:.3,z:5.2},C:{x:-1.1,z:7.9,g:[-2.6,10.5]},G:{x:-5.5,z:7.3,g:[-4.4,9.4]},
    D:{x:3.4,z:7.8},E:{x:4.6,z:9.7,g:[5.7,12]},F:{x:6.4,z:7.2,g:[9.6,8.8]},H:{x:-4.2,z:3.9},I:{x:-5.9,z:2.7,g:[-7,.5]}
  };
  var VEZE=[['A','B'],['B','C'],['C','G'],['B','D'],['D','E'],['D','F'],['B','H'],['H','I'],['H','G'],['C','D']];
  var ZBUN={E:{x:5.7,z:12},I:{x:-7,z:.5}};  // два жбуна у која Маша крије лопту
  var MIS=[{x:4.6,z:3.8},{x:-3.6,z:4.4},{x:6.2,z:8}];
  var JEZ={x:-3.6,z:8.9};                      // Шмрцко пред својом кућицом, онако како се види са гране

  function susedi(c){var s=[];VEZE.forEach(function(v){if(v[0]===c)s.push(v[1]);else if(v[1]===c)s.push(v[0]);});return s;}
  function put(od,doo){ // најкраћи пут по стази (по броју корака)
    var red=[od],otac={};otac[od]=null;
    while(red.length){var c=red.shift();if(c===doo)break;susedi(c).forEach(function(s){if(!(s in otac)){otac[s]=c;red.push(s);}});}
    var p=[];for(var k=doo;k;k=otac[k])p.unshift(k);return p;
  }

  /* ---------- WebGL ---------- */
  var gl=null,platno,teren,P={},T={},medju=null,bufS,bufT,bufE,V=new Float32Array(1700*72),anizo=null,spremno=0,izgubljen=false,nemaGL=false;
  var sirina=16,visina=16,cssS=16,cssV=16;
  function senka(vrsta,kod){var s=gl.createShader(vrsta);gl.shaderSource(s,kod);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function program(vs,fs,atr){
    var p=gl.createProgram();gl.attachShader(p,senka(gl.VERTEX_SHADER,vs));gl.attachShader(p,senka(gl.FRAGMENT_SHADER,fs));
    atr.forEach(function(a,i){gl.bindAttribLocation(p,i,a);});gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(var i=0;i<n;i++){var inf=gl.getActiveUniform(p,i);u[inf.name]=gl.getUniformLocation(p,inf.name);}
    return{p:p,u:u};
  }
  var TACNO='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  function programi(){
    P.stvar=program(
      'attribute vec3 aP;attribute vec2 aU;attribute vec4 aC;attribute vec3 aE;uniform mat4 uVP;varying vec2 vU;varying vec4 vC;varying vec3 vE;'+
      'void main(){vU=aU;vC=aC;vE=aE;gl_Position=uVP*vec4(aP,1.0);}',
      'precision mediump float;uniform sampler2D uT;uniform vec3 uAmb;uniform vec3 uMagla;varying vec2 vU;varying vec4 vC;varying vec3 vE;'+
      'void main(){vec4 t=texture2D(uT,vU);vec3 c=t.rgb*vC.rgb*mix(uAmb,vec3(1.0),vE.x);c=mix(c,uMagla*t.a,vE.y);gl_FragColor=vec4(c*vC.a,t.a*vC.a*(1.0-vE.z));}',
      ['aP','aU','aC','aE']);
    P.tlo=program(
      'attribute vec3 aP;uniform mat4 uVP;varying vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.0);}',
      TACNO+'uniform sampler2D uT;uniform vec3 uAmb;uniform vec3 uMagla;uniform vec3 uBoja;uniform vec3 uKam;uniform vec2 uDalj;varying vec3 vW;'+
      'void main(){vec2 uv=vW.xz*0.42;vec3 c=texture2D(uT,uv).rgb;vec3 k=texture2D(uT,uv.yx*0.137+vec2(0.31,0.57)).rgb;'+
      'c*=0.55+0.6*dot(k,vec3(0.3,0.6,0.1));c*=uBoja*uAmb;float d=distance(vW.xz,uKam.xz);c=mix(c,uMagla,smoothstep(uDalj.x,uDalj.y,d));gl_FragColor=vec4(c,1.0);}',
      ['aP']);
    P.nebo=program(
      'attribute vec2 aP;varying vec2 vN;void main(){vN=aP;gl_Position=vec4(aP,0.0,1.0);}',
      TACNO+'uniform vec3 uF;uniform vec3 uR;uniform vec3 uU;uniform vec2 uTan;uniform vec3 uVrh;uniform vec3 uDno;uniform vec3 uSunce;uniform vec3 uSjaj;uniform vec4 uKrug;uniform float uZvezde;uniform float uVreme;varying vec2 vN;'+
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
      'void main(){vec3 d=normalize(uF+uR*vN.x*uTan.x+uU*vN.y*uTan.y);vec3 c=mix(uDno,uVrh,smoothstep(0.0,0.6,d.y));'+
      'float s=max(dot(d,uSunce),0.0);c+=uSjaj*(pow(s,uKrug.x)*uKrug.y+smoothstep(uKrug.z,uKrug.z+0.0012,s)*uKrug.w);'+
      'if(uZvezde>0.0&&d.y>0.02){vec2 g=vec2(atan(d.x,d.z)*46.0,d.y*70.0);vec2 id=floor(g);vec2 f=fract(g)-0.5;float r=h(id);'+
      'vec2 o=(vec2(h(id+1.3),h(id+2.7))-0.5)*0.7;float z=smoothstep(0.11,0.0,length(f-o))*step(0.8,r);c+=uZvezde*z*(0.55+0.45*sin(uVreme*1.7+r*40.0));}'+
      'gl_FragColor=vec4(c,1.0);}',
      ['aP']);
    P.oci=program(
      'attribute vec2 aP;varying vec2 vU;void main(){vU=aP*0.5+0.5;gl_Position=vec4(aP,0.0,1.0);}',
      'precision mediump float;uniform sampler2D uT;uniform vec2 uK;uniform mat3 uM;uniform float uMut;uniform float uNoc;uniform float uSjaj;uniform float uRub;uniform float uTama;varying vec2 vU;'+
      'void main(){vec3 c=texture2D(uT,vU,uMut).rgb*0.36;c+=(texture2D(uT,vU+uK,uMut).rgb+texture2D(uT,vU-uK,uMut).rgb+texture2D(uT,vU+vec2(uK.x,-uK.y),uMut).rgb+texture2D(uT,vU+vec2(-uK.x,uK.y),uMut).rgb)*0.16;'+
      'vec3 l=c*c;l=uM*l;float s=dot(l,vec3(0.06,0.61,0.33));vec3 n=s*vec3(0.74,0.9,1.2);float j=smoothstep(0.3,0.75,max(l.r,max(l.g,l.b)));'+
      'l=mix(l,mix(n,l,j)*mix(uSjaj,1.0,j*0.6),uNoc);c=sqrt(max(l,0.0));vec2 q=vU-0.5;c*=1.0-uRub*smoothstep(0.25,0.78,length(q)*1.25);gl_FragColor=vec4(c*uTama,1.0);}',
      ['aP']);
  }
  function tekstura(izvor,ponavljaj){
    var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,izvor);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,ponavljaj?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,ponavljaj===2?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(anizo)gl.texParameterf(gl.TEXTURE_2D,anizo.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anizo.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.generateMipmap(gl.TEXTURE_2D);return t;
  }
  function stepen2(x){return ogr(Math.pow(2,Math.ceil(Math.log(x)/Math.LN2-1e-6)),256,2048);}  // најмањи степен двојке који није мањи од x
  function napraviMedju(w,h){
    if(medju&&medju.w===w&&medju.h===h)return;
    if(medju){gl.deleteTexture(medju.t);gl.deleteFramebuffer(medju.fb);}
    var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    var fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);medju={t:t,fb:fb,w:w,h:h};
  }
  function napraviGL(){
    var o={alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'high-performance'};
    try{gl=platno.getContext('webgl',o)||platno.getContext('experimental-webgl',o);}catch(e){gl=null;}
    if(!gl)return false;
    anizo=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    programi();
    bufS=gl.createBuffer();bufT=gl.createBuffer();bufE=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,bufE);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);medju=null;T={};
    return true;
  }

  /* ---------- исечци: из атласа и нацртани кодом ---------- */
  var IS={},slike=[],ucitano=0,greskaSlika=false;
  function izAtlasa(){
    var A=TudjimAtlas;Object.keys(A.isecci).forEach(function(k){var e=A.isecci[k],s=A.slike[e[0]];
      IS[k]={t:'a'+e[0],u0:e[1]/s[1],v0:e[2]/s[2],u1:(e[1]+e[3])/s[1],v1:(e[2]+e[4])/s[2],o:e[3]/e[4],px:[e[0],e[1],e[2],e[3],e[4]]};});
  }
  var BOJE_TRAVE=['#93a455','#b2bc66','#7c8f45','#a3b05c'];
  function nacrtani(){
    var p=document.createElement('canvas');p.width=p.height=1024;var c=p.getContext('2d');
    function celija(ime,x,y,w,h,f){c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();f(w,h);c.restore();IS[ime]={t:'p',u0:(x+1.5)/1024,v0:(y+1.5)/1024,u1:(x+w-1.5)/1024,v1:(y+h-1.5)/1024,o:w/h};}
    var OBRIS='rgba(74,52,34,.78)';
    [0,1,2,3].forEach(function(i){celija('busen'+i,i*128,0,128,128,function(){ // бусен траве
      var r=slucaj(40+i*7);
      for(var k=0;k<12;k++){var x0=64+(r()-.5)*46,nag=(r()-.5)*78,vis=46+r()*70;
        c.beginPath();c.moveTo(x0-5,127);c.quadraticCurveTo(x0+nag*.25,127-vis*.62,x0+nag,127-vis);c.quadraticCurveTo(x0+nag*.5,127-vis*.5,x0+5,127);c.closePath();
        c.fillStyle=BOJE_TRAVE[(k+i)%4];c.fill();c.strokeStyle='rgba(70,84,36,.5)';c.lineWidth=1.6;c.stroke();}
    });});
    [['cvet-c','#d9342b','#f6c343'],['cvet-z','#f2c21e','#c97a12'],['cvet-p','#3f6fd8','#f4e08a'],['cvet-b','#fbf6ea','#f0b92c']].forEach(function(b,i){celija(b[0],512+i*128,0,128,128,function(){ // цвет
      c.strokeStyle='#6f8a3c';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(64,126);c.quadraticCurveTo(58,92,64,58);c.stroke();
      c.fillStyle='#86a04a';c.beginPath();c.ellipse(48,98,17,7,-.6,0,7);c.fill();c.beginPath();c.ellipse(80,106,15,6,.5,0,7);c.fill();
      for(var k=0;k<6;k++){var u=k*Math.PI/3+i;c.beginPath();c.ellipse(64+Math.cos(u)*19,48+Math.sin(u)*19,15,10,u,0,7);c.fillStyle=b[1];c.fill();c.strokeStyle=OBRIS;c.lineWidth=2;c.stroke();}
      c.beginPath();c.arc(64,48,10,0,7);c.fillStyle=b[2];c.fill();c.stroke();
    });});
    celija('senka',0,128,128,128,function(){var g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(40,36,60,.95)');g.addColorStop(.55,'rgba(40,36,60,.5)');g.addColorStop(1,'rgba(40,36,60,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});
    celija('oblacic',128,128,128,128,function(){var g=c.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});
    celija('lopta',384,128,128,128,function(){ // црвена лопта
      var g=c.createRadialGradient(50,46,6,64,64,56);g.addColorStop(0,'#f0574a');g.addColorStop(.6,'#d42a25');g.addColorStop(1,'#9c1519');
      c.beginPath();c.arc(64,64,54,0,7);c.fillStyle=g;c.fill();c.strokeStyle='rgba(84,24,22,.9)';c.lineWidth=4;c.stroke();
      c.beginPath();c.ellipse(44,40,15,9,-.7,0,7);c.fillStyle='rgba(255,236,226,.75)';c.fill();
      c.beginPath();c.arc(64,64,54,.25,2.2);c.strokeStyle='rgba(110,16,20,.45)';c.lineWidth=9;c.stroke();
    });
    celija('mis',512,128,128,128,function(){ // миш
      c.strokeStyle='#7d6a5c';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(30,92);c.quadraticCurveTo(6,96,10,70);c.stroke();
      c.beginPath();c.ellipse(64,84,38,25,0,0,7);c.fillStyle='#93806f';c.fill();c.strokeStyle=OBRIS;c.lineWidth=3;c.stroke();
      c.beginPath();c.ellipse(96,80,20,16,.2,0,7);c.fillStyle='#9d8a78';c.fill();c.stroke();
      c.beginPath();c.arc(88,62,11,0,7);c.fillStyle='#b79f8c';c.fill();c.stroke();c.beginPath();c.arc(88,62,5,0,7);c.fillStyle='#e7b9ad';c.fill();
      c.beginPath();c.arc(104,77,3.4,0,7);c.fillStyle='#231a1a';c.fill();c.beginPath();c.arc(116,84,3,0,7);c.fillStyle='#d98e8e';c.fill();
    });
    celija('sjaj',640,128,128,128,function(){var g=c.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(255,226,150,.9)');g.addColorStop(.35,'rgba(255,206,110,.4)');g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});
    celija('belo',776,136,48,48,function(){c.fillStyle='#fff';c.fillRect(0,0,48,48);});
    [['#c96f1f','#8a4a17'],['#d9a02a','#96691c'],['#a9552a','#6d351c']].forEach(function(b,i){celija('list'+i,832+i*64,128,64,64,function(){ // опали лист
      c.translate(32,32);c.rotate(.5+i);c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(-4,-17,24,0);c.quadraticCurveTo(-4,17,-24,0);c.fillStyle=b[0];c.fill();c.strokeStyle=b[1];c.lineWidth=2;c.stroke();
      c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.stroke();
    });});
    celija('krug',0,256,256,256,function(){c.shadowColor='#fff';c.shadowBlur=14;c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(128,128,98,0,7);c.stroke();c.shadowBlur=0;c.lineWidth=3;c.globalAlpha=.6;c.beginPath();c.arc(128,128,60,0,7);c.stroke();});
    [0,1].forEach(function(i){celija('kamen'+i,256,256+i*128,256,128,function(){ // камена плоча на стази
      var r=slucaj(90+i),n=11;c.beginPath();
      for(var k=0;k<=n;k++){var u=k/n*Math.PI*2,rx=112+(r()-.5)*18,ry=50+(r()-.5)*10,x=128+Math.cos(u)*rx,y=64+Math.sin(u)*ry;if(k)c.lineTo(x,y);else c.moveTo(x,y);}
      c.closePath();var g=c.createLinearGradient(0,10,0,118);g.addColorStop(0,'#e4dccb');g.addColorStop(1,'#c2b7a2');c.fillStyle=g;c.fill();c.strokeStyle='rgba(104,92,74,.7)';c.lineWidth=4;c.stroke();
      c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.moveTo(60,34);c.quadraticCurveTo(110,22,170,30);c.stroke();
      c.strokeStyle='rgba(120,106,86,.4)';c.lineWidth=2;c.beginPath();c.moveTo(96,70);c.lineTo(132,84);c.lineTo(150,76);c.stroke();
    });});
    [0,1].forEach(function(n){celija(n?'prozor-n':'prozor',512+n*128,256,128,192,function(){ // прозор куће, дању и осветљен
      c.fillStyle='#f4ead8';c.fillRect(4,4,120,176);
      var g=c.createLinearGradient(0,16,0,170);if(n){g.addColorStop(0,'#ffe9a6');g.addColorStop(1,'#f6b74e');}else{g.addColorStop(0,'#9fb9cf');g.addColorStop(1,'#cfdfe6');}
      c.fillStyle=g;c.fillRect(16,16,96,152);c.fillStyle='#f4ead8';c.fillRect(60,16,8,152);c.fillRect(16,84,96,8);
      c.strokeStyle='rgba(96,70,60,.8)';c.lineWidth=4;c.strokeRect(4,4,120,176);c.strokeRect(16,16,96,152);c.fillStyle='#e6d6bd';c.fillRect(0,178,128,12);c.strokeRect(0,178,128,12);
    });});
    celija('krov',768,256,256,64,function(){c.fillStyle='#cf8b96';c.fillRect(0,0,256,64);c.strokeStyle='rgba(120,60,72,.55)';c.lineWidth=2;
      for(var y=0;y<64;y+=16)for(var x=(y/16%2)*16-16;x<256;x+=32){c.beginPath();c.arc(x+16,y,16,0,Math.PI);c.stroke();}});
    celija('zid',768,328,64,64,function(){var g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#f1dbc6');g.addColorStop(1,'#efd2b4');c.fillStyle=g;c.fillRect(0,0,64,64);});
    T.p=tekstura(p,0);
    // обод: далеко дрвеће око дворишта, слика која се понавља укруг
    var o=document.createElement('canvas');o.width=1024;o.height=256;var x=o.getContext('2d'),r=slucaj(21);
    function sloj(boja,osnova,vis,n,r0,r1){x.fillStyle=boja;for(var i=0;i<n;i++){var cx=r()*1024,rr=r0+r()*(r1-r0),cy=256-osnova-r()*vis;for(var k=-1;k<=1;k++){x.beginPath();x.arc(cx+k*1024,cy,rr,0,7);x.fill();}}x.fillRect(0,256-osnova-2,1024,osnova+2);}
    sloj('#c6d2a2',64,74,34,26,58);sloj('#adc085',36,62,40,20,44);sloj('#98ae70',14,42,46,13,30);
    T.r=tekstura(o,1);
  }
  // cisto: слике стижу преко fetch-а и локалне адресе. Тако WebGL сме да их узме и кад страна стоји у оквиру
  // који слике са своје адресе сматра туђим (пробна верзија); на сајту је довољан обичан начин.
  function ucitaj(gotovo,cisto){
    var imena=TudjimAtlas.slike.map(function(s){return s[0];}).concat(['trava.webp']),javljeno=false;ucitano=0;greskaSlika=false;
    function kraj(){if(!javljeno){javljeno=true;gotovo();}}
    function nema(){greskaSlika=true;kraj();}
    imena.forEach(function(ime,i){
      var s=new Image();
      s.onload=function(){slike[i]=s;ucitano++;if(ucitano===imena.length)kraj();};
      s.onerror=nema;
      if(!cisto){s.src=PUT+ime;return;}
      if(!window.fetch||!window.URL||!URL.createObjectURL){nema();return;}
      fetch(PUT+ime).then(function(r){if(!r.ok)throw new Error('слика '+r.status);return r.blob();}).then(function(b){s.src=URL.createObjectURL(b);}).catch(nema);
    });
  }
  function teksture(){
    var n=TudjimAtlas.slike.length;
    for(var k in T){gl.deleteTexture(T[k]);}T={};
    for(var i=0;i<n;i++)T['a'+i]=tekstura(slike[i],0);
    T.trava=tekstura(slike[n],2);
    nacrtani();
  }

  /* ---------- позорница ---------- */
  var BELO=[1,1,1];
  var tlo=[],stvari=[],kula=[];  // на тлу (редом), усправно (ређа се по даљини), обод
  // усправан исечак окренут ка камери; (x,z) је тачка на тлу, ax и ay кажу где је та тачка на исечку
  function stub(ime,x,z,sir,o){
    o=o||{};var i=IS[ime];
    var s={v:0,s:i,x:x,z:z,y:o.y||0,w:sir,h:sir/i.o,ax:o.ax==null?.5:o.ax,ay:o.ay==null?1:o.ay,ox:o.ox||0,oy:o.oy||0,b:o.b||BELO,a:o.a==null?1:o.a,e:o.e||0,m:o.m||0,d:o.d||0,
      nag:o.nag||0,blizu:o.blizu||0,obr:o.obr?1:0,red:o.red||0,kad:o.kad||0,ime:ime};
    stvari.push(s);return s;
  }
  // плоча са четири задата темена: горе лево, горе десно, доле лево, доле десно
  function ploca(ime,t,o){
    o=o||{};var s={v:1,s:IS[ime],t:t,b:o.b||BELO,a:o.a==null?1:o.a,e:o.e||0,m:o.m||0,d:o.d||0,red:o.red||0,kad:o.kad||0,kljuc:o.kljuc||0,uv:o.uv||null,
      cx:(t[0]+t[3]+t[6]+t[9])/4,cz:(t[2]+t[5]+t[8]+t[11])/4};
    (o.gde||stvari).push(s);return s;
  }
  function zid(ime,x0,z0,x1,z1,y0,y1,o){return ploca(ime,[x0,y1,z0,x1,y1,z1,x0,y0,z0,x1,y0,z1],o);}
  function naTlu(ime,x,z,dx,dz,ugao,o){
    var c=Math.cos(ugao||0),s=Math.sin(ugao||0),y=.012;o=o||{};o.gde=tlo;
    function t(a,b){return[x+a*c-b*s,y,z+a*s+b*c];}
    var p=t(-dx,dz).concat(t(dx,dz),t(-dx,-dz),t(dx,-dz));return ploca(ime,p,o);
  }
  function namesti(){
    tlo=[];stvari=[];kula=[];
    var r=slucaj(7),i,k;
    // обод: два прстена далеког дрвећа
    [[52,15,4,.5,[.93,.95,1]],[31,8.5,5,.18,BELO]].forEach(function(p){
      var n=44;for(i=0;i<n;i++){var u0=i/n*Math.PI*2,u1=(i+1)/n*Math.PI*2;
        kula.push({v:1,s:{t:'r',u0:0,v0:.02,u1:1,v1:.995},uv:[i/n*p[2],(i+1)/n*p[2]],t:[Math.sin(u0)*p[0],p[1],7+Math.cos(u0)*p[0],Math.sin(u1)*p[0],p[1],7+Math.cos(u1)*p[0],Math.sin(u0)*p[0],0,7+Math.cos(u0)*p[0],Math.sin(u1)*p[0],0,7+Math.cos(u1)*p[0]],b:p[4],a:1,e:0,m:p[3],d:0,kad:0});}
    });
    // сенке и стаза од камених плоча
    naTlu('senka',ORAH.x+.5,ORAH.z-.5,4.6,3.1,-.3,{a:.36});
    [[.42,1.45,.2],[.3,2.6,-.3],[.2,3.8,.25],[-.1,4.95,-.2],[-.5,6.05,.3],[-.9,7.1,-.1]].forEach(function(s,j){naTlu('kamen'+j%2,s[0],s[1],.36,.25,s[2],{b:[.9,.87,.8]});});
    for(i=0;i<40;i++){var u=r()*6.283,d=.8+r()*3.6;naTlu('list'+i%3,ORAH.x+.4+Math.cos(u)*d,ORAH.z-.6+Math.sin(u)*d*.8,.1+r()*.05,.1+r()*.05,r()*6.283);}
    // кућа на југу: зид са забатом, врата са степеником, два прозора
    var KZ=-.62,KX=-1;
    zid('zid',KX,KZ,KX+7,KZ,0,2.45,{kljuc:1000});
    ploca('zid',[KX+3.5,6,KZ,KX+3.5,6,KZ,KX,2.45,KZ,KX+7,2.45,KZ],{kljuc:1000});
    zid('belo',KX,KZ+.01,KX+7,KZ+.01,0,.34,{kljuc:999.5,b:[.8,.7,.62]});
    function krov(x0,y0,x1,y1){for(var j=0;j<4;j++){var a=j/4,b=(j+1)/4,xa=mes(x0,x1,a),ya=mes(y0,y1,a),xb=mes(x0,x1,b),yb=mes(y0,y1,b);
      ploca('krov',[xa,ya+.48,KZ+.02,xb,yb+.48,KZ+.02,xa,ya,KZ+.02,xb,yb,KZ+.02],{kljuc:999});}}
    krov(KX-.42,2.02,KX+3.5,5.94);krov(KX+3.5,5.94,KX+7.42,2.02);
    zid('vrata',-.59,KZ+.05,1.08,KZ+.05,0,2.64,{kljuc:998});
    [2.05,3.95].forEach(function(x,j){
      zid('prozor',x,KZ+.04,x+1.05,KZ+.04,.95,2.52,{kljuc:997,kad:1});
      zid('prozor-n',x,KZ+.04,x+1.05,KZ+.04,.95,2.52,{kljuc:997,kad:2,e:j?1:.12,b:j?BELO:[.5,.52,.7]});
    });
    stub('sjaj',4.47,KZ+.3,4.4,{ay:.5,y:1.75,e:1,d:1,a:.5,kad:2,red:-.2});
    // ограда: летвице око дворишта
    var OG=1.03;
    function ograda(x0,z0,x1,z1){var duz=Math.sqrt((x1-x0)*(x1-x0)+(z1-z0)*(z1-z0)),n=Math.max(Math.round(duz/OG),1);
      for(var j=0;j<n;j++){var a=j/n,b=(j+1)/n;zid('ograda',mes(x0,x1,a),mes(z0,z1,a),mes(x0,x1,b),mes(z0,z1,b),-.03,1.08);}}
    ograda(-8,KZ,-8,14);ograda(-8,14,8,14);ograda(8,14,8,KZ);ograda(-8,KZ,KX-.5,KZ);ograda(KX+7.4,KZ,8,KZ);
    // орах са кућицом: крошња иза дрвета, дрво, лишће преко места где слика сече грање, сова на грани, Шмрцкова кућица
    var OR=TudjimAtlas.isecci.orah,OI=(TudjimAtlas.izvor||{}).orah||[0,0],ow=OR[3]/OR[5],oh=OR[4]/OR[5];
    function lisce(p,j,red,boja){stub(p[3]?'lisce-b':'lisce-a',ORAH.x,ORAH.z,p[2],{ox:p[0],oy:p[1],ay:.5,obr:p[4],red:red+j*.003,b:boja});}
    [[-2.3,6.4,4.3,0,0],[.2,7,4.8,1,0],[2.7,6.6,4.5,0,1],[4.9,6.1,4.1,1,1],[-1,5.7,3.7,1,1],[1.6,5.8,3.9,0,0],[6.1,5,3.3,0,1],[-3.5,4.7,3.5,1,0]]
      .forEach(function(p,j){lisce(p,j,-.2,[.62,.6,.56]);});
    stub('orah',ORAH.x,ORAH.z,ow/MERA,{ax:(ORAH_SL[0]+OI[0])/ow,ay:(ORAH_SL[1]+OI[1])/oh});
    [[-2.85,6.05,2.7,1,0],[.35,6.3,2.7,0,0],[2.45,6.25,2.5,1,1],[5.65,5.95,2.5,0,1],[-3.35,3.75,2.4,0,0],[3.05,3.7,1.75,1,0],[4.6,4.95,2.1,0,0],[5.55,4.25,1.7,1,1]]
      .forEach(function(p,j){lisce(p,j,.02,j%2?[.95,.93,.9]:BELO);});
    stub('sova',ORAH.x,ORAH.z,.36,{ox:3.26,oy:2.52,ay:.83,red:.06,kad:1});
    stub('sanduk',ORAH.x,ORAH.z,.92,{ox:-.72,oy:-.02,red:.07,kad:1});
    stub('sanduk-jez',ORAH.x,ORAH.z,.92,{ox:-.72,oy:-.02,red:.07,kad:2});
    // Маша седи на трави пред кућом; ноћу Пуфница спава пред степеником
    stub('masa',1.7,2.9,.56,{kad:1});naTlu('senka',1.7,2.85,.5,.3,0,{a:.3,kad:1});
    stub('pas',.3,.28,.5,{kad:2});
    // шупа иза ограде, са Слаткицом на крову
    stub('supa',9.7,8.9,2.7,{ay:.97});
    stub('grm-b',8.95,7.5,1.6,{ay:.93,b:[.9,.95,.86]});
    // два жбуна у која Маша крије лопту: жбун, поред њега мањи, а испред ред гранчица (лопта је између)
    ['E','I'].forEach(function(k,j){var p=ZBUN[k],c=CVOR[k],dx=c.x-p.x,dz=c.z-p.z,d=Math.sqrt(dx*dx+dz*dz);dx/=d;dz/=d;
      stub('grm-a',p.x,p.z,1.75,{ay:.93,obr:j});
      stub('grm-b',p.x-dz*1.15+dx*.1,p.z+dx*1.15+dz*.1,1.25,{ay:.93,obr:!j,b:[.93,.97,.9]});
      stub('grm-p',p.x+dx*.55,p.z+dz*.55,1.3,{ay:.86,obr:j});
      naTlu('senka',p.x+dx*.1,p.z+dz*.1,1.6,.8,Math.atan2(dz,dx)+1.571,{a:.3});});
    // остало жбуње уз ограду
    [['grm-b',6.9,3.6,1.4,0],['grm-a',-2.6,.15,1.6,1],['grm-b',-7.1,12.9,1.5,1],['grm-a',6.9,13.2,1.8,0],['grm-b',-7.2,6.4,1.3,0]]
      .forEach(function(p){stub(p[0],p[1],p[2],p[3],{ay:.93,obr:p[4],b:[.92,.95,.88]});naTlu('senka',p[1],p[2]-.1,p[3]*.6,.4,0,{a:.26});});
    // иза ограде: меко дрвеће и далека кућа
    stub('kuca-daleko',-15.5,20,6.4,{ay:.97,m:.2});
    [['drvca',-11.5,11,6,0],['zbunje-d',-2,17.5,7.5,0],['zbunk',5.2,17,5,0],['drvca',11.8,15.5,7,1],['zbunk',11.2,3.2,3.6,1],['zbunje-d',13,10.5,6,1],['zbunje-d',-12.5,-3,7.5,1],['drvca',1.5,23,9,0],['zbunk',-9.8,17,4.4,1],['zbunk',-10.4,4.5,3.4,0],['zbunje-d',13.5,-2.5,6.5,0]]
      .forEach(function(p){stub(p[0],p[1],p[2],p[3],{ay:.97,obr:p[4],m:.16,b:[.8,.97,.66]});});
    // бусење и цвеће
    for(i=0;i<330;i++){var x=-7.7+r()*15.4,z=.2+r()*13.6;if(x>-.8&&x<1.3&&z<1.7)continue;
      stub('busen'+(i%4),x,z,.2+r()*.24,{obr:r()<.5,blizu:.55,nag:.55,b:[.86+r()*.2,.9+r()*.16,.82+r()*.2]});}
    for(i=0;i<70;i++){var u2=r()*6.283,d2=9+r()*9;stub('busen'+(i%4),Math.sin(u2)*d2,7+Math.cos(u2)*d2,.3+r()*.3,{obr:r()<.5,nag:.5});}
    for(i=0;i<16;i++)stub('busen'+(i%4),ORAH.x-1.6+r()*3.4,ORAH.z-.75-r()*.5,.26+r()*.2,{obr:r()<.5,blizu:.5,nag:.4});
    [['cvet-c',2.3,6.3],['cvet-c',-2.7,4.4],['cvet-c',4.9,5.3],['cvet-c',1,3.3],['cvet-z',-1.6,6.4],['cvet-z',5.6,9],['cvet-z',-5,11.5],['cvet-p',1.8,9.7],['cvet-p',-5.3,5.4],['cvet-p',6.3,5.9],['cvet-b',-3,2],['cvet-b',3.6,11.6],['cvet-b',0,11.8]]
      .forEach(function(p){for(k=0;k<5;k++)stub(p[0],p[1]+(r()-.5)*.9,p[2]+(r()-.5)*.9,.15+r()*.07,{obr:r()<.5,blizu:.5,nag:.6});});
  }

  /* ---------- камера ---------- */
  var K={x:2.6,y:1.25,z:1.2,sk:-.5,nag:.02,f:2.2};
  var F=[0,0,1],R=[1,0,0],U=[0,1,0],VP=new Float32Array(16),fx=1,fy=1;
  function kamera(){
    var cs=Math.cos(K.sk),sn=Math.sin(K.sk),cp=Math.cos(K.nag),sp=Math.sin(K.nag),a=Math.sqrt(sirina/visina);
    F[0]=sn*cp;F[1]=sp;F[2]=cs*cp;R[0]=cs;R[1]=0;R[2]=-sn;U[0]=-sn*sp;U[1]=cp;U[2]=-cs*sp;
    fx=K.f/a;fy=K.f*a;
    var n=.05,d=400,A=(d+n)/(d-n),B=-2*d*n/(d-n),rc=R[0]*K.x+R[1]*K.y+R[2]*K.z,uc=U[0]*K.x+U[1]*K.y+U[2]*K.z,fc=F[0]*K.x+F[1]*K.y+F[2]*K.z;
    for(var i=0;i<3;i++){VP[i*4]=fx*R[i];VP[i*4+1]=fy*U[i];VP[i*4+2]=A*F[i];VP[i*4+3]=F[i];}
    VP[12]=-fx*rc;VP[13]=-fy*uc;VP[14]=-A*fc+B;VP[15]=-fc;
  }
  function naEkran(x,y,z){ // тачка света у тачку екрана (CSS мере); null ако је иза камере
    var vx=x-K.x,vy=y-K.y,vz=z-K.z,zc=vx*F[0]+vy*F[1]+vz*F[2];if(zc<.08)return null;
    return{x:((vx*R[0]+vy*R[1]+vz*R[2])*fx/zc+1)/2*cssS,y:(1-(vx*U[0]+vy*U[1]+vz*U[2])*fy/zc)/2*cssV,d:zc};
  }

  /* ---------- цртање ---------- */
  var nq=0,niz=[],tek=null,dan=1,red=[];
  function teme(i,p,u,v,o,a){V[i]=p[0];V[i+1]=p[1];V[i+2]=p[2];V[i+3]=u;V[i+4]=v;V[i+5]=o.b[0];V[i+6]=o.b[1];V[i+7]=o.b[2];V[i+8]=a;V[i+9]=o.e;V[i+10]=o.m;V[i+11]=o.d;}
  var t0=[0,0,0],t1=[0,0,0],t2=[0,0,0],t3=[0,0,0];
  function cetvoro(o,gl_,gd,dl,dd,u0,u1,a){
    if(nq>=1690)return;
    var s=o.s,i=nq*72;
    if(tek!==s.t){tek=s.t;niz.push(s.t,nq,0);}
    niz[niz.length-1]++;
    teme(i,gl_,u0,s.v0,o,a);teme(i+12,gd,u1,s.v0,o,a);teme(i+24,dl,u0,s.v1,o,a);teme(i+36,dl,u0,s.v1,o,a);teme(i+48,gd,u1,s.v0,o,a);teme(i+60,dd,u1,s.v1,o,a);nq++;
  }
  function crtajPlocu(o){
    var t=o.t,u0=o.uv?o.uv[0]:o.s.u0,u1=o.uv?o.uv[1]:o.s.u1;
    t0[0]=t[0];t0[1]=t[1];t0[2]=t[2];t1[0]=t[3];t1[1]=t[4];t1[2]=t[5];t2[0]=t[6];t2[1]=t[7];t2[2]=t[8];t3[0]=t[9];t3[1]=t[10];t3[2]=t[11];
    cetvoro(o,t0,t1,t2,t3,u0,u1,o.a);
  }
  function crtajStub(o){
    var tx=K.x-o.x,tz=K.z-o.z,d=Math.sqrt(tx*tx+tz*tz)||1e-6;tx/=d;tz/=d;
    var rx=-tz,rz=tx,bx=o.x+rx*o.ox,bz=o.z+rz*o.ox,by=o.y+o.oy,ux=0,uy=1,uz=0,a=o.a;
    if(o.nag){var fi=o.nag*Math.atan2(K.y-by,d);ux=-tx*Math.sin(fi);uy=Math.cos(fi);uz=-tz*Math.sin(fi);}
    if(o.blizu){var dy=K.y-by-o.h*.4,d3=Math.sqrt(d*d+dy*dy);a*=glatko(o.blizu*.45,o.blizu,d3);if(a<.01)return;}
    var l=-o.ax*o.w,r=(1-o.ax)*o.w,g=o.ay*o.h,dn=-(1-o.ay)*o.h;
    t0[0]=bx+rx*l+ux*g;t0[1]=by+uy*g;t0[2]=bz+rz*l+uz*g;t1[0]=bx+rx*r+ux*g;t1[1]=by+uy*g;t1[2]=bz+rz*r+uz*g;
    t2[0]=bx+rx*l+ux*dn;t2[1]=by+uy*dn;t2[2]=bz+rz*l+uz*dn;t3[0]=bx+rx*r+ux*dn;t3[1]=by+uy*dn;t3[2]=bz+rz*r+uz*dn;
    cetvoro(o,t0,t1,t2,t3,o.obr?o.s.u1:o.s.u0,o.obr?o.s.u0:o.s.u1,a);
  }
  var privremeni=[],privTlo=[];  // оно што се мења из слике у слику: облачићи мириса, кругови звука, лопта, миш
  function dodajStub(ime,x,y,z,sir,o){o=o||{};var i=IS[ime];
    privremeni.push({v:0,s:i,x:x,z:z,y:y,w:sir,h:sir/i.o,ax:.5,ay:o.ay==null?.5:o.ay,ox:0,oy:0,b:o.b||BELO,a:o.a==null?1:o.a,e:o.e||0,m:0,d:o.d||0,nag:o.nag==null?1:o.nag,blizu:o.blizu||0,obr:0,red:o.red||0,kad:0});}
  function dodajNaTlo(ime,x,z,r,o){o=o||{};privTlo.push({v:1,s:IS[ime],t:[x-r,.02,z+r,x+r,.02,z+r,x-r,.02,z-r,x+r,.02,z-r],b:o.b||BELO,a:o.a==null?1:o.a,e:o.e||0,m:0,d:o.d||0,uv:null});}
  function vidi(o){return!o.kad||(o.kad===1)===!!dan;}
  function crtajScenu(svet){
    var i,o,u;
    gl.bindFramebuffer(gl.FRAMEBUFFER,medju.fb);gl.viewport(0,0,medju.w,medju.h);
    // небо
    gl.disable(gl.BLEND);gl.useProgram(P.nebo.p);u=P.nebo.u;
    gl.bindBuffer(gl.ARRAY_BUFFER,bufE);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.uniform3fv(u.uF,F);gl.uniform3fv(u.uR,R);gl.uniform3fv(u.uU,U);gl.uniform2f(u.uTan,1/fx,1/fy);
    gl.uniform3fv(u.uVrh,svet.vrh);gl.uniform3fv(u.uDno,svet.dno);gl.uniform3fv(u.uSunce,svet.sunce);gl.uniform3fv(u.uSjaj,svet.sjaj);gl.uniform4fv(u.uKrug,svet.krug);
    gl.uniform1f(u.uZvezde,svet.zvezde);gl.uniform1f(u.uVreme,Igre.mirno?0:vreme);
    gl.drawArrays(gl.TRIANGLES,0,6);
    // трава
    gl.useProgram(P.tlo.p);u=P.tlo.u;
    var D=260,tt=new Float32Array([K.x-D,0,K.z-D,K.x+D,0,K.z-D,K.x-D,0,K.z+D,K.x-D,0,K.z+D,K.x+D,0,K.z-D,K.x+D,0,K.z+D]);
    gl.bindBuffer(gl.ARRAY_BUFFER,bufT);gl.bufferData(gl.ARRAY_BUFFER,tt,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    gl.uniformMatrix4fv(u.uVP,false,VP);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.trava);gl.uniform1i(u.uT,0);
    gl.uniform3fv(u.uAmb,svet.amb);gl.uniform3fv(u.uMagla,svet.magla);gl.uniform3fv(u.uBoja,svet.trava);gl.uniform3f(u.uKam,K.x,K.y,K.z);gl.uniform2f(u.uDalj,16,58);
    gl.drawArrays(gl.TRIANGLES,0,6);
    // све остало: обод, оно што лежи на тлу, па усправно од најдаљег ка најближем
    nq=0;niz.length=0;tek=null;
    for(i=0;i<kula.length;i++)crtajPlocu(kula[i]);
    for(i=0;i<tlo.length;i++)if(vidi(tlo[i]))crtajPlocu(tlo[i]);
    for(i=0;i<privTlo.length;i++)crtajPlocu(privTlo[i]);
    red.length=0;
    for(i=0;i<stvari.length;i++){o=stvari[i];if(!vidi(o))continue;
      if(o.v===1){o.k=o.kljuc||Math.sqrt((o.cx-K.x)*(o.cx-K.x)+(o.cz-K.z)*(o.cz-K.z))-o.red;}
      else{var dx=o.x-K.x,dz=o.z-K.z;if(dx*F[0]+dz*F[2]<-o.w-1&&!o.ox)continue;o.k=Math.sqrt(dx*dx+dz*dz)-o.red;}
      red.push(o);}
    for(i=0;i<privremeni.length;i++){o=privremeni[i];o.k=Math.sqrt((o.x-K.x)*(o.x-K.x)+(o.z-K.z)*(o.z-K.z))-o.red;red.push(o);}
    red.sort(function(a,b){return b.k-a.k;});
    for(i=0;i<red.length;i++){o=red[i];if(o.v===1)crtajPlocu(o);else crtajStub(o);}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P.stvar.p);u=P.stvar.u;
    gl.bindBuffer(gl.ARRAY_BUFFER,bufS);gl.bufferData(gl.ARRAY_BUFFER,V.subarray(0,nq*72),gl.DYNAMIC_DRAW);
    for(i=1;i<4;i++)gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,48,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,48,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,48,20);gl.vertexAttribPointer(3,3,gl.FLOAT,false,48,36);
    gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform1i(u.uT,0);gl.uniform3fv(u.uAmb,svet.amb);gl.uniform3fv(u.uMagla,svet.magla);
    for(i=0;i<niz.length;i+=3){gl.bindTexture(gl.TEXTURE_2D,T[niz[i]]);gl.drawArrays(gl.TRIANGLES,niz[i+1]*6,niz[i+2]*6);}
    for(i=1;i<4;i++)gl.disableVertexAttribArray(i);
    gl.disable(gl.BLEND);
  }
  var matM=new Float32Array(9);
  function crtajOci(o,tama){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,sirina,visina);
    gl.bindTexture(gl.TEXTURE_2D,medju.t);
    // мутноћа прати ширину слике, па је иста на телефону и на рачунару
    var mut=o.mut>.02?Math.max(0,o.mut+Math.log(sirina/1280)/Math.LN2):0,k=mut>0?Math.pow(2,mut)*.8:0;
    if(mut>0){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);}
    else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.useProgram(P.oci.p);var u=P.oci.u;
    gl.bindBuffer(gl.ARRAY_BUFFER,bufE);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    for(var i=0;i<3;i++)for(var j=0;j<3;j++)matM[j*3+i]=o.m[i*3+j];
    gl.uniformMatrix3fv(u.uM,false,matM);gl.uniform1i(u.uT,0);gl.uniform2f(u.uK,k/sirina,k/visina);
    gl.uniform1f(u.uMut,mut);gl.uniform1f(u.uNoc,dan?0:1);gl.uniform1f(u.uSjaj,o.sjaj);gl.uniform1f(u.uRub,o.rub);gl.uniform1f(u.uTama,tama);
    gl.drawArrays(gl.TRIANGLES,0,6);
  }
  var SVET_DAN={vrh:[.56,.76,.92],dno:[.97,.94,.82],sunce:[-.55,.42,-.72],sjaj:[1,.93,.7],krug:[90,.5,.9991,1.2],zvezde:0,amb:[1,1,1],magla:[.86,.9,.72],trava:[.82,.98,.8]};
  var SVET_NOC={vrh:[.05,.08,.2],dno:[.2,.27,.45],sunce:[.62,.5,.6],sjaj:[.95,.95,.85],krug:[220,.35,.9988,1.5],zvezde:.9,amb:[.46,.52,.72],magla:[.2,.27,.42],trava:[.82,.98,.8]};
  (function(){[SVET_DAN,SVET_NOC].forEach(function(s){var v=s.sunce,d=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);s.sunce=[v[0]/d,v[1]/d,v[2]/d];});})();

  /* ---------- стање игре ---------- */
  var vreme=0,ceka=false,rucno=false,proslo=0,Q=null,stanje='izbor',masa=0,masaDrzi=false,tama=1,tamaCilj=1,greske=0;
  var kvalitet=0,brojSlika=0,zbirSlika=0;      // ако слике стижу преспоро, међуслика се смањи (највише двапут)
  var masaDo=0;                                // кратак додир на „Машине очи” ипак покаже слику на трен
  var okret={drzi:0,smer:0,min:0,t:0,ide:false};  // дугме са стране или стрелица: окретање креће полако, па убрза
  var brojKoraka=0,brojCrteza=0;
  var oko={m:ISTO.slice(),mut:0,vp:62,sjaj:1,rub:.2};
  var tasteri={},vuce=null,poslednjiDodir=0;
  function skriven(){return $('p-tudjim-ocima').hidden;}
  function ziv(){return Q?Q.vrsta:null;}
  function vodic(){return dan?'plavka':'mracko';}

  /* ---------- облачић са речима Плавке или Мрачка ---------- */
  var oblakDo=0;
  function reci(tekst,traje){
    var o=$('to-oblak');if(!tekst){o.hidden=true;return;}
    o.querySelector('img').src='../../assets/img/telograd/lik-'+vodic()+'.webp';
    o.querySelector('p').textContent=tekst;o.hidden=false;o.classList.toggle('noc',!dan);
    oblakDo=vreme+(traje||Math.max(5,tekst.length*.075));
  }
  function posle(s,f){if(Q)Q.cekaju.push({t:Q.t+s,f:f});}

  /* ---------- звук: шушањ у лишћу и трави, из шума, лево или десно ---------- */
  function susanj(jacina,strana,visok){
    var ac=Igre.tok&&Igre.tok();if(!ac)return;
    try{
      var n=Math.floor(ac.sampleRate*.5),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),i,k,z=0;
      for(k=0;k<4;k++){var od=Math.floor((k*.11+Math.random()*.05)*ac.sampleRate),duz=Math.floor((.03+Math.random()*.05)*ac.sampleRate);
        for(i=0;i<duz&&od+i<n;i++){var t=i/duz;z=z*.3+(Math.random()*2-1)*.7;d[od+i]+=z*Math.sin(t*Math.PI)*(.5+Math.random()*.5);}}
      var s=ac.createBufferSource();s.buffer=b;
      var f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=visok?5200:2600;f.Q.value=.7;
      var g=ac.createGain();g.gain.value=jacina;s.connect(f);f.connect(g);
      if(ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=ogr(strana,-1,1);g.connect(p);p.connect(ac.destination);}else g.connect(ac.destination);
      s.start();
    }catch(e){}
  }

  /* ---------- потрага са Пуфницом ---------- */
  var PLAVO=[.3,.56,1],ZUTO=[1,.84,.24];
  function tragovi(q){
    // свеж плави траг води до лопте; блед плави до мердевина и до другог жбуна; жути остављају Слаткица и Шмрцко
    var jac={};
    function oznaci(p,j,b){for(var i=0;i+1<p.length;i++){var k=[p[i],p[i+1]].sort().join(''),s=jac[k];if(!s||s.j<j)jac[k]={a:p[i],b:p[i+1],j:j,boja:b};}}
    oznaci(put('A',q.lopta),1,PLAVO);oznaci(put('A','C'),.3,PLAVO);oznaci(put('B',q.lopta==='E'?'I':'E'),.26,PLAVO);oznaci(['D','F'],.7,ZUTO);
    var r=slucaj(q.lopta==='E'?11:12),ob=[];
    Object.keys(jac).forEach(function(k){
      var t=jac[k],a=CVOR[t.a],b=CVOR[t.b],dx=b.x-a.x,dz=b.z-a.z,duz=Math.sqrt(dx*dx+dz*dz),n=Math.round(duz*(t.j>.5?2.6:1.1));
      for(var i=0;i<n;i++){var u=(i+r())/n,bok=(r()-.5)*(t.j>.5?.42:.8);
        ob.push({x:a.x+dx*u-dz/duz*bok,z:a.z+dz*u+dx/duz*bok,y:.14+r()*.26,v:(t.j>.5?.34:.5)+r()*.26,j:t.j,boja:t.boja,f:r()*6.283,u:u*duz});}
    });
    // око жбуна са лоптом мирис је најјачи; код Шмрцкове кућице и код шупе је жут
    var z=ZBUN[q.lopta],i;
    var ml=(function(){var c=CVOR[q.lopta],dx=c.x-z.x,dz=c.z-z.z,d=Math.sqrt(dx*dx+dz*dz);return{x:z.x+dx/d*.5,z:z.z+dz/d*.5};})();
    for(i=0;i<12;i++)ob.push({x:ml.x+(r()-.5)*.9,z:ml.z+(r()-.5)*.6,y:.16+r()*.4,v:.36+r()*.3,j:1.25,boja:PLAVO,f:r()*6.283,u:0});
    for(i=0;i<7;i++)ob.push({x:-4.4+(r()-.5)*1.1,z:8.5+(r()-.5)*.7,y:.14+r()*.3,v:.4+r()*.3,j:.5,boja:ZUTO,f:r()*6.283,u:0});
    for(i=0;i<7;i++)ob.push({x:7.5+(r()-.5)*.8,z:7.6+(r()-.5)*1.4,y:.2+r()*.7,v:.4+r()*.3,j:.7,boja:ZUTO,f:r()*6.283,u:0});
    q.oblacici=ob;
  }
  var RECI_PAS={
    C:'Овај траг је блед. Маша се јутрос пењала у кућицу на ораху.',
    G:'Жути мирис је Шмрцков. Он дању спава у својој кућици.',
    F:'Жути траг је Слаткичин. Ено је, спава на крову шупе.',
    prazan:'И овде је траг блед. Лопта је ту била јуче.',
    tu:'Овде је Машин мирис најјачи! Али где је лопта? Пуфница тешко разликује црвено од зеленог.'
  };
  function pocniPsa(){
    dan=1;
    Q={vrsta:'pas',t:0,cekaju:[],cvor:'A',hod:null,lopta:Math.random()<.5?'E':'I',njuh:0,njusio:0,faza:'trazi',videoMasom:0,sagni:0,cilj:null,rekao:{}};
    tragovi(Q);
    K.x=CVOR.A.x;K.z=CVOR.A.z;K.y=VIS_PAS;K.sk=.25;K.nag=.06;
    reci('Ми смо у Пуфничином оку. Она је ниска и види шире од Маше, али мутније.',7);
    posle(7.2,function(){if(Q.njusio)return;reci('Маша је сакрила лопту и каже: „Тражи!” Притисни „Њуши”.',9);$('to-culo').classList.add('zovi');});  // ко је већ њушио, не зове се поново
  }
  function njusi(){
    if(!Q||Q.vrsta!=='pas'||Q.hod||Q.faza==='nasla')return;
    Q.njuh=10;Q.sagni=1;Q.njusio++;$('to-culo').classList.remove('zovi');
    Igre.zvuk([[620,0,.05,.035],[760,.07,.05,.035],[620,.2,.05,.035],[760,.27,.05,.035]]);
    if(Q.njusio===1)reci('Плаво је Машин мирис. Што је траг светлији, то је свежији. Додирни шапу и пођи за њим.',10);
    else if(Q.cvor===Q.lopta)reci(RECI_PAS.tu,10);
  }
  function podji(c){
    if(!Q||Q.vrsta!=='pas'||Q.hod||Q.faza==='nasla'||susedi(Q.cvor).indexOf(c)<0)return;
    var a=CVOR[Q.cvor],b=CVOR[c],d=Math.sqrt((b.x-a.x)*(b.x-a.x)+(b.z-a.z)*(b.z-a.z));
    Q.hod={od:Q.cvor,doo:c,t:0,traje:d/2.3+.35,sk0:K.sk,sk1:Math.atan2(b.x-a.x,b.z-a.z)};
    Igre.zvuk('hop');
  }
  function stigao(c){
    Q.cvor=c;Q.hod=null;
    var z=CVOR[c];
    if(z.g)Q.okret={sk:Math.atan2(z.g[0]-z.x,z.g[1]-z.z),t:0};
    if(c===Q.lopta){Q.faza='tu';reci(Q.njuh>0?RECI_PAS.tu:'Овде нешто јако мирише. Притисни „Њуши”.',10);if(Q.njuh<=0)$('to-culo').classList.add('zovi');
      posle(6,function(){if(Q.faza==='tu'&&!Q.videoMasom){reci('Држи „Машине очи” и погледај жбун.',9);$('to-masa').classList.add('zovi');}});}
    else if((c==='E'||c==='I')&&!Q.rekao[c]){Q.rekao[c]=1;reci(RECI_PAS.prazan,7);}
    else if(RECI_PAS[c]&&!Q.rekao[c]){Q.rekao[c]=1;reci(RECI_PAS[c],8);}
  }
  function mestoLopte(){var z=ZBUN[Q.lopta],c=CVOR[Q.lopta],dx=c.x-z.x,dz=c.z-z.z,d=Math.sqrt(dx*dx+dz*dz);return{x:z.x+dx/d*.32,y:.19,z:z.z+dz/d*.32};}
  function naslaLoptu(){
    if(Q.faza!=='tu')return;
    Q.faza='nasla';Q.njuh=0;Igre.zvuk('kraj');Igre.zraci(teren);$('to-masa').classList.remove('zovi');$('to-culo').classList.remove('zovi');
    reci(Q.videoMasom?'Пуфница је нашла лопту!':'Пуфница је нашла лопту! Погледај је Машиним очима: црвена је.',6);
    Q.pokazi=Q.videoMasom?0:2.6;
    pamti.pas++;sacuvaj();
    posle(Q.videoMasom?2.2:4.2,function(){kraj();});
  }
  function korakPsa(dt){
    var q=Q,c;
    if(q.hod){
      var h=q.hod,a=CVOR[h.od],b=CVOR[h.doo];h.t+=dt/h.traje;
      var u=glatko(0,1,ogr(h.t,0,1));K.x=mes(a.x,b.x,u);K.z=mes(a.z,b.z,u);
      if(!vuce)K.sk+=razlika(h.sk1,K.sk)*Math.min(1,dt*4);
      K.y=VIS_PAS+(Igre.mirno?0:Math.abs(Math.sin(h.t*h.traje*9))*.022*Math.sin(Math.PI*ogr(h.t,0,1)));
      if(h.t>=1)stigao(h.doo);
    }else{
      if(q.okret){q.okret.t+=dt;if(vuce||q.okret.t>1.6)q.okret=null;else K.sk+=razlika(q.okret.sk,K.sk)*Math.min(1,dt*3.2);}
      // шапа ка којој гледаш је изабрана
      var naj=null,najU=.75;susedi(q.cvor).forEach(function(s){var z=CVOR[s],ug=Math.abs(razlika(Math.atan2(z.x-K.x,z.z-K.z),K.sk));if(ug<najU){najU=ug;naj=s;}});
      q.cilj=naj;
    }
    if(q.njuh>0)q.njuh-=dt;
    if(q.sagni>0)q.sagni=Math.max(0,q.sagni-dt*1.5);
    if(q.pokazi>0){q.pokazi-=dt;}
    if(q.faza==='tu'&&masa>.8&&!q.videoMasom){var p=naEkran(mestoLopte().x,mestoLopte().y,mestoLopte().z);
      if(p&&p.x>0&&p.x<cssS&&p.y>0&&p.y<cssV){q.videoMasom=1;$('to-masa').classList.remove('zovi');reci('Ено је, црвена! Маша је види одмах. Додирни лопту.',9);}}
    // облачићи мириса
    if(q.njuh>0&&masa<.98){
      var jak=glatko(0,.6,10-q.njuh)*glatko(0,1.6,q.njuh)*(1-masa);
      for(var i=0;i<q.oblacici.length;i++){var o=q.oblacici[i],dx=o.x-K.x,dz=o.z-K.z,d=Math.sqrt(dx*dx+dz*dz);if(d>11)continue;
        var tal=o.j>.9&&!Igre.mirno?.72+.28*Math.sin(vreme*3.2-o.u*1.3):1,al=jak*glatko(11,6,d)*glatko(.25,.8,d)*(o.j>.9?.62:.16+o.j*.42)*tal,ljulj=Igre.mirno?0:1;
        dodajStub('oblacic',o.x+Math.sin(vreme*.7+o.f)*.06*ljulj,o.y+Math.sin(vreme*1.1+o.f)*.04*ljulj,o.z,o.v*(o.j>1?1.25:1),{b:o.boja,a:al,e:1});}
    }
    // лопта: иза предњих гранчица жбуна
    c=mestoLopte();dodajStub('lopta',c.x,c.y,c.z,.3,{nag:.3,red:.05,ay:.5});
  }

  /* ---------- потрага са совом ---------- */
  var PREDNJE=180*ST,U_NISANU=5.5*ST;
  function pocniSovu(){
    dan=0;
    Q={vrsta:'sova',t:0,cekaju:[],faza:'gleda',slusa:0,slusao:0,meta:0,kuc:0,krugovi:[],drzi:0,let:null,mis:MIS[Math.floor(Math.random()*MIS.length)],misT:0,misX:0,misZ:0,uvo:[0,0],sredina:0,rekao:{}};
    Q.misX=Q.mis.x;Q.misZ=Q.mis.z;
    K.x=GRANA.x;K.y=GRANA.y;K.z=GRANA.z;K.sk=PREDNJE;K.nag=-.24;
    reci('Ми смо у совином оку, на грани ораха. Ноћ је, а сова ипак види двориште.',6.5);
    posle(6.8,function(){if(Q.slusao)return;reci('Сова не може да помера очи. Зато окреће целу главу: вуци лево и десно, или држи дугме са стране.',8);});  // не преко упутства за слушање
    posle(15,function(){if(Q.faza==='gleda'&&!Q.slusao){reci('Сова лови ушима. Притисни „Ослушни”.',9);$('to-culo').classList.add('zovi');}});
  }
  function metaSove(){return Q.meta?{x:Q.misX,y:.05,z:Q.misZ}:{x:JEZ.x,y:.15,z:JEZ.z};}
  function oslusni(){
    if(!Q||Q.vrsta!=='sova'||Q.let||Q.faza==='sletela')return;
    var c=$('to-culo');c.classList.remove('zovi');
    if(Q.faza==='mis')return;
    if(Q.slusa){Q.slusa=0;c.classList.remove('drzi');return;}
    Q.slusa=1;Q.kuc=.15;Q.slusao++;Q.tiho=0;c.classList.add('drzi');
    if(Q.slusao===1)reci('Које уво светли јаче? Окрени главу на ту страну. Кад оба светле исто, шум је право пред тобом.',12);
  }
  function sleti(){
    if(!Q||Q.vrsta!=='sova'||Q.faza!=='mis'||Q.let)return;
    var m=metaSove(),dx=K.x-m.x,dz=K.z-m.z,d=Math.sqrt(dx*dx+dz*dz)||1;dx/=d;dz/=d;
    Q.let={t:0,traje:Igre.mirno?4.4:3.4,x0:K.x,y0:K.y,z0:K.z,x1:m.x+dx*1.15,y1:.72,z1:m.z+dz*1.15,mx:m.x,mz:m.z,dx:dx,dz:dz};Q.slusa=0;Q.faza='leti';
    $('to-kreni').hidden=true;reci('Сова лети без шума. Меко перје гуши звук крила.',6);
  }
  function korakSove(dt){
    var q=Q,m=metaSove(),dx=m.x-K.x,dy=m.y-K.y,dz=m.z-K.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
    // миш се помера у кратким трзајима
    q.misT-=dt;if(q.misT<=0&&!q.let){q.misT=1.4+Math.random()*1.6;q.misCx=q.mis.x+(Math.random()-.5)*.7;q.misCz=q.mis.z+(Math.random()-.5)*.7;}
    if(q.misCx!=null&&!Igre.mirno&&!q.let){q.misX+=(q.misCx-q.misX)*Math.min(1,dt*3);q.misZ+=(q.misCz-q.misZ)*Math.min(1,dt*3);}
    if(q.let){
      var l=q.let;l.t+=dt/l.traje;var u=glatko(0,1,ogr(l.t,0,1));
      K.x=mes(l.x0,l.x1,u);K.z=mes(l.z0,l.z1,u);K.y=mes(l.y0,l.y1,u)+Math.sin(u*Math.PI)*.35;
      var bezi=glatko(.6,.96,l.t);q.misX=l.mx-l.dx*bezi*1.5;q.misZ=l.mz-l.dz*bezi*1.5;m=metaSove();  // миш у последњем трену шмугне у траву
      dx=m.x-K.x;dy=m.y-K.y;dz=m.z-K.z;
      K.sk+=razlika(Math.atan2(dx,dz),K.sk)*Math.min(1,dt*5);K.nag+=(Math.atan2(dy,Math.sqrt(dx*dx+dz*dz))-K.nag)*Math.min(1,dt*5);
      if(l.t>=1&&q.faza==='leti'){q.faza='sletela';Igre.zvuk('zvezda');pamti.sova++;sacuvaj();reci('Сова је слетела тачно тамо где је шушкало. Миш је шмугнуо у траву.',7);posle(3.4,function(){kraj();});}
    }else{
      K.sk=PREDNJE+ogr(razlika(K.sk,PREDNJE),-135*ST,135*ST);
    }
    // колико је шум лево или десно од правца у ком гледаш и колико је далеко од средине погледа
    var kaMeti=Math.atan2(dx,dz),levoDesno=razlika(kaMeti,K.sk),odSredine=Math.acos(ogr((dx*F[0]+dy*F[1]+dz*F[2])/d,-1,1));
    var s=ogr(levoDesno/(70*ST),-1,1),glas=q.meta?.55:1;
    if(!q.slusa&&q.slusao&&q.faza!=='mis'&&!q.let&&q.faza!=='sletela'){q.tiho=(q.tiho||0)+dt;if(q.tiho>8)$('to-culo').classList.add('zovi');}
    if(q.slusa>0&&masa<.5&&!q.let){
      q.kuc-=dt;
      if(q.kuc<=0){
        q.kuc=q.meta?.95:.8;
        var gr=ogr((odSredine/ST-5)/55,0,1)*2.6,ug=Math.random()*6.283;
        q.krugovi.push({x:m.x+Math.cos(ug)*gr,z:m.z+Math.sin(ug)*gr,t:0,v:.5+gr*.5,a:1-gr*.22});
        q.uvoT=vreme;
        susanj(.5*glas*(1-.5*ogr(odSredine/1.6,0,1)),s,q.meta);
      }
      q.uvo[0]=.5*(1-s)*glas;q.uvo[1]=.5*(1+s)*glas;
      // кад је шум скоро право испред, глава се сама умири на њему
      if(!vuce&&!okret.ide&&Math.abs(levoDesno)<10*ST)K.sk+=levoDesno*Math.min(1,dt*1.4);
      // кад је глава окренута ка шуму, сама се нагне до његове висине (сова то чује ушима на различитој висини)
      if(!vuce&&!tasteri.ArrowUp&&!tasteri.ArrowDown)K.nag+=(Math.atan2(dy,Math.sqrt(dx*dx+dz*dz))-K.nag)*Math.min(1,dt*2.4)*glatko(42*ST,12*ST,Math.abs(levoDesno));
      q.sredina=odSredine;
      if(odSredine<U_NISANU){q.drzi+=dt;}else q.drzi=Math.max(0,q.drzi-dt*2);
      if(q.drzi>1.5){
        q.drzi=0;Igre.zvuk('zvezda');
        if(!q.meta){q.meta=1;q.faza='trazi-misa';q.kuc=1.6;reci('То Шмрцко шушка у лишћу. Сова тражи тиши шум: нешто ситно је у трави.',10);}
        else{q.faza='mis';q.slusa=0;reci('Миш! Сова тачно зна где је. Притисни „Слети”.',10);$('to-culo').hidden=true;$('to-culo').classList.remove('drzi');$('to-kreni').hidden=false;$('to-kreni').classList.add('zovi');}
      }
    }
    for(var i=q.krugovi.length-1;i>=0;i--){var k=q.krugovi[i];k.t+=dt;if(k.t>1.1){q.krugovi.splice(i,1);continue;}
      if(masa<.98)dodajNaTlo('krug',k.x,k.z,k.v*(.25+k.t*.9),{b:[1,.94,.66],a:(1-k.t/1.1)*k.a*(1-masa)*.9,e:1,d:.6});}
    // миш у трави; при слетању побегне у траву пре него што сова стигне
    var vidi_=q.let?1-glatko(.8,.97,q.let.t):1;
    if(vidi_>.01)dodajStub('mis',q.misX,.07,q.misZ,.15,{nag:.85,a:vidi_,ay:.75});
  }

  /* ---------- један корак и једна слика ---------- */
  function korak(dt){
    vreme+=dt;privremeni.length=0;privTlo.length=0;
    var brz=1.3*dt,smer=((tasteri.ArrowRight?1:0)-(tasteri.ArrowLeft?1:0))||okret.drzi||(okret.min>0?okret.smer:0);
    if(smer){okret.t+=dt;var pomak=mes(.7,2.1,glatko(.15,1,okret.t))*dt;K.sk+=smer*pomak;okret.min-=pomak;}else okret.t=0;
    okret.ide=!!smer;brojKoraka++;
    if(stanje==='igra'&&Q){
      Q.t+=dt;
      for(var i=0;i<Q.cekaju.length;i++)if(Q.cekaju[i].t<=Q.t){var f=Q.cekaju.splice(i,1)[0].f;i--;f();if(!Q)return;}
      var cilj=(masaDrzi||vreme<masaDo||(Q.pokazi>0))?1:0;masa+=(cilj-masa)*Math.min(1,dt*(Igre.mirno?20:7));if(Math.abs(cilj-masa)<.004)masa=cilj;
      if(Q.vrsta==='pas'){korakPsa(dt);K.nag=ogr(K.nag,-.5,.55);}
      else{if(tasteri.ArrowUp)K.nag+=brz*.7;if(tasteri.ArrowDown)K.nag-=brz*.7;korakSove(dt);K.nag=ogr(K.nag,-1.25,.4);}
    }else{
      masa=0;
      if(!Igre.mirno&&stanje==='izbor'){K.sk=-.42+Math.sin(vreme*.12)*.3;}
    }
    if(oblakDo&&vreme>oblakDo){oblakDo=0;$('to-oblak').hidden=true;}
    tama+=(tamaCilj-tama)*Math.min(1,dt*5);
    // очи: животиња, а док се држе „Машине очи”, Маша
    var a=Q&&stanje==='igra'?OCI[Q.vrsta]:OCI.masa,b=dan?OCI.masa:OCI.masaNoc,t=masa;
    for(var j=0;j<9;j++)oko.m[j]=mes(a.m[j],b.m[j],t);
    oko.mut=mes(a.mut,b.mut,t);oko.vp=mes(a.vp,b.vp,t);oko.sjaj=mes(a.sjaj,b.sjaj,t);oko.rub=mes(a.rub,b.rub,t);
    K.f=(4/3)/Math.tan(oko.vp*ST/2);
  }
  function crtaj(){
    if(!spremno||izgubljen||!medju)return;
    brojCrteza++;
    var y=K.y,nag=K.nag;
    if(Q&&stanje==='igra'&&Q.vrsta==='pas'){K.y=mes(K.y-(Igre.mirno?0:Q.sagni*.12),VIS_MASE,masa);K.nag=nag-Q.sagni*(Igre.mirno?0:.22)-masa*.34;}
    kamera();
    crtajScenu(dan?SVET_DAN:SVET_NOC);crtajOci(oko,tama);
    dugmadPoSvetu();
    K.y=y;K.nag=nag;
  }
  function slika(t){
    ceka=false;
    try{
      if(skriven()||rucno)return;
      var dt=Math.min((t-proslo)/1000,.05);if(!(dt>0))dt=0;proslo=t;
      korak(dt);crtaj();greske=0;
      if(stanje==='igra'&&kvalitet<2){brojSlika++;zbirSlika+=dt;if(brojSlika>=90){if(zbirSlika/brojSlika>1/24){kvalitet++;meri();}brojSlika=0;zbirSlika=0;}}
    }catch(e){greske++;if(greske<4&&window.console)console.error(e);if(greske>90){stanje='greska';ploca_('<h2>Нешто је пошло наопако</h2><p>Учитај страну поново.</p>');}}
    finally{if(!skriven()&&!izgubljen&&!rucno&&stanje!=='greska')trazi();}
  }
  function trazi(){if(!ceka){ceka=true;requestAnimationFrame(slika);}}

  /* ---------- дугмад која стоје у свету: шапе на стази, нишан и уши сове ---------- */
  var sape=[];
  function dugmadPoSvetu(){
    var i,pas=Q&&stanje==='igra'&&Q.vrsta==='pas'&&!Q.hod&&Q.faza!=='nasla',sus=pas?susedi(Q.cvor):[];
    var lv=null,ds=null;   // шапа ван слике: најближа лево и најближа десно
    for(i=0;i<sape.length;i++){
      var b=sape[i],c=sus[i],p=c?naEkran(CVOR[c].x,.42,CVOR[c].z):null;
      if(c&&(!p||p.x<64||p.x>cssS-64)){var ug=razlika(Math.atan2(CVOR[c].x-K.x,CVOR[c].z-K.z),K.sk);
        if(ug<0){if(!lv||ug>lv.ug)lv={ug:ug,sk:K.sk+ug};}else if(!ds||ug<ds.ug)ds={ug:ug,sk:K.sk+ug};}
      if(!p||p.x<64||p.x>cssS-64||p.y<30||p.y>cssV+40){if(!b.hidden)b.hidden=true;continue;}
      var v=ogr(300/p.d,38,78);
      b.hidden=false;b.dataset.c=c;b.style.transform='translate('+(p.x-v/2).toFixed(1)+'px,'+(p.y-v/2).toFixed(1)+'px)';b.style.width=b.style.height=v.toFixed(0)+'px';
      b.classList.toggle('cilj',c===Q.cilj);b.style.opacity=(1-masa*.6).toFixed(2);
    }
    var cu=$('to-culo'),skloni=masa>.5;if(cu._s!==skloni){cu._s=skloni;cu.classList.toggle('skloni',skloni);}  // у Машиним очима чуло животиње мирује
    var sova=Q&&stanje==='igra'&&Q.vrsta==='sova',slusa=sova&&Q.slusa>0&&masa<.5&&!Q.let;
    var n=$('to-nisan'),l=$('to-strana-l'),d=$('to-strana-d'),gleda=sova&&!Q.let&&Q.faza!=='sletela',gl0=0,gl1=0;
    n.hidden=!slusa;
    // са стране: код Пуфнице стрелица ка шапи која се не види, код сове уво које уједно окреће главу
    l.hidden=!(gleda||(pas&&lv));d.hidden=!(gleda||(pas&&ds));
    l._sk=lv?lv.sk:null;d._sk=ds?ds.sk:null;
    if(l._uvo!==!!sova){l._uvo=!!sova;l.classList.toggle('uvo',!!sova);d.classList.toggle('uvo',!!sova);}
    if(gleda){var odm=razlika(K.sk,PREDNJE);l.classList.toggle('kraj',odm<-134*ST);d.classList.toggle('kraj',odm>134*ST);}
    else if(l._uvo===false){l.classList.remove('kraj');d.classList.remove('kraj');}
    if(slusa){var puls0=Math.max(0,1-(vreme-(Q.uvoT||-9))/.7);gl0=Math.min(1,Q.uvo[0]*2)*puls0;gl1=Math.min(1,Q.uvo[1]*2)*puls0;}
    gl0=Math.round(gl0*20)/20;gl1=Math.round(gl1*20)/20;
    if(l._g!==gl0){l._g=gl0;l.style.setProperty('--glas',gl0);}
    if(d._g!==gl1){d._g=gl1;d.style.setProperty('--glas',gl1);}
    if(slusa){
      n.classList.toggle('tu',Q.sredina<U_NISANU);
      var np=Math.round(Math.tan(U_NISANU)*Math.min(fx*cssS,fy*cssV));if(n._p!==np){n._p=np;n.style.width=n.style.height=np+'px';n.style.margin=(-np/2)+'px 0 0 '+(-np/2)+'px';}
    }
  }

  /* ---------- табле ---------- */
  function ploca_(h,klasa){var p=$('to-ploca');p.className='u-ploca to-ploca'+(klasa?' '+klasa:'');p.innerHTML=h;p.hidden=false;p.scrollTop=0;}
  function sakrijHud(){['to-culo','to-masa','to-kreni','to-oblak','to-nisan','to-strana-l','to-strana-d','to-promeni'].forEach(function(id){$(id).hidden=true;});sape.forEach(function(b){b.hidden=true;});
    ['to-culo','to-masa','to-kreni'].forEach(function(id){$(id).classList.remove('zovi');$(id).classList.remove('drzi');});okret.drzi=0;okret.min=0;}
  function lik(ime,sir,deo){ // сличица исечка из атласа; deo: колики део висине исечка се узима, од врха
    var e=IS[ime].px,v=Math.round(e[4]*(deo||1)),k=document.createElement('canvas');k.width=sir;k.height=Math.round(sir*v/e[3]);
    try{k.getContext('2d').drawImage(slike[e[0]],e[1],e[2],e[3],v,0,0,k.width,k.height);}catch(x){}
    return k;
  }
  function puta(n){return n+(n%10===1&&n%100!==11?' пут':' пута');}
  function izbor(){
    stanje='izbor';Q=null;dan=1;masa=0;masaDrzi=false;masaDo=0;tamaCilj=1;sakrijHud();
    kapijaBr++;$('to-kapija').hidden=true;$('to-kapija').innerHTML='';
    K.x=2.9;K.y=1.3;K.z=1.1;K.sk=-.42;K.nag=.05;
    ploca_('<h2>Чијим очима гледаш?</h2>'+
      '<div class="to-izbor"><button type="button" class="to-zivotinja" data-z="pas"><span class="to-lik" data-lik="pas"></span><b>Пуфница</b><small>Дању, носом. Нађи лопту коју је Маша сакрила.</small>'+(pamti.pas?'<i>Нађена '+puta(pamti.pas)+'</i>':'')+'</button>'+
      '<button type="button" class="to-zivotinja to-nocna" data-z="sova"><span class="to-lik" data-lik="sova"></span><b>Сова</b><small>Ноћу, ушима. Чуј ко шушка у трави.</small>'+(pamti.sova?'<i>Слетела '+puta(pamti.sova)+'</i>':'')+'</button></div>'+
      '<p class="to-napomena">Вуци прстом или мишем да се осврнеш. Дугме „Машине очи” показује како исто место види Маша.<span class="to-tastatura">Тастатура: стрелице, размак и слово М.</span></p>'+
      '<p class="to-jos"><button type="button" class="tiho" data-sta="odrasli">За одрасле</button></p>','to-siroka');
    $('to-ploca').querySelectorAll('[data-lik]').forEach(function(s){s.appendChild(s.dataset.lik==='pas'?lik('pas',150):lik('sova',96,.795));});
  }
  var ODRASLI='<h2>За одрасле</h2>'+
    '<p class="to-levo"><b>Шта је измерено.</b> Пси имају две врсте чулних ћелија за боје (најосетљивије око 429 и 555 nm), оштрину вида око 20/75 и видно поље око 240 степени. Зато је слика Пуфничиним очима без разлике између црвеног и зеленог, мутнија и шира. Правац трага пас одреди њушећи свега неколико отисака (Thesen и сарадници, 1993).</p>'+
    '<p class="to-levo">Мала ушара плен налази слухом, уз помоћ ушних отвора на различитој висини. Тврдња да сове ноћу виде сто пута боље од људи нема потврду у мерењима (Martin, 1977), па је у игрици совин ноћни вид само нешто бољи од Машиног.</p>'+
    '<p class="to-levo"><b>Шта је наш приказ.</b> Мирис и звук се не виде. Плаве и жуте траке и кругови на трави су илустрација онога што животиња осети носом и ушима. Екран не може да покаже ни право видно поље пса, па је слика само шира него Машина. Игрица не скупља никакве податке.</p>'+
    '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="izbor">Назад</button></div>';
  var NAUCILI={
    pas:['Пуфница је нашла лопту!',['Пуфница види шире од Маше, али мутније. Очи су јој ниско, тик изнад траве.','Жуто и плаво види добро. Црвено и зелено јој изгледају скоро исто, па црвену лопту у зеленом жбуну није видела.','Нос јој каже ко је куда прошао и који је траг свеж. То Маша не може.'],'Мирис се не види. Облачићи су наш начин да покажемо шта Пуфница осети носом.'],
    sova:['Сова је слетела без шума',['Сова ноћу види боље од Маше, али је до миша води слух.','Уши су јој на различитој висини. Зато тачно чује одакле шум долази, и лево-десно и горе-доле.','Очи не може да помера, па окреће главу, много даље него што можемо ми.'],'Звук се не види. Кругови су наш начин да покажемо шта сова чује.']
  };
  function kraj(){
    var z=Q.vrsta,n=NAUCILI[z],drugi=z==='pas'?'sova':'pas';
    stanje='kraj';sakrijHud();masaDrzi=false;
    ploca_('<h2>'+n[0]+'</h2><p class="to-podnaslov">Шта смо научили</p><ul class="to-naucili">'+n[1].map(function(s){return'<li>'+esc(s)+'</li>';}).join('')+'</ul><p class="to-napomena">'+esc(n[2])+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-z="'+drugi+'">'+(drugi==='sova'?'Сада сова':'Сада Пуфница')+'</button><button type="button" class="dugme" data-z="'+z+'">Још једном</button></div>','to-siroka');
  }
  function pocni(z){
    $('to-ploca').hidden=true;sakrijHud();stanje='uvod';masa=0;masaDrzi=false;masaDo=0;
    if(z==='pas')pocniPsa();else pocniSovu();
    var c=$('to-culo'),m=$('to-masa');
    c.innerHTML=z==='pas'?'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14c7 0 13 4 13 10 0 5-5 8-9 9l-4 5-4-5c-4-1-9-4-9-9 0-6 6-10 13-10z"/><path d="M19 22h.1M29 22h.1"/></svg><span>Њуши</span>':'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 31c-3-3-5-7-5-11a12 12 0 0 1 24 0c0 6-5 8-7 12-2 5-3 8-8 8-3 0-5-2-5-5"/><path d="M19 22a5 5 0 0 1 10 0c0 3-3 4-3 7"/></svg><span>Ослушни</span>';
    $('to-kreni').innerHTML='<span>Слети</span>';
    kapija(z,function(){stanje='igra';c.hidden=false;m.hidden=false;$('to-promeni').hidden=false;});
  }

  /* ---------- Капија: улазак у око ---------- */
  var kapijaBr=0;
  function kapija(z,gotovo){
    var br=++kapijaBr,k=$('to-kapija'),sarenica=z==='pas'?['#8a5a2b','#4f2e12']:['#f08a1c','#b8520a'];
    k.innerHTML='<svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="to-sar" r=".5"><stop offset=".38" stop-color="'+sarenica[1]+'"/><stop offset=".62" stop-color="'+sarenica[0]+'"/><stop offset=".95" stop-color="'+sarenica[1]+'"/></radialGradient></defs>'+
      '<path fill="#141032" fill-rule="evenodd" d="M-2000-2000H2000V2000H-2000zM0-52A52 52 0 1 0 0 52 52 52 0 1 0 0-52z"/><path fill="url(#to-sar)" fill-rule="evenodd" d="M0-52A52 52 0 1 0 0 52 52 52 0 1 0 0-52zM0-24A24 24 0 1 1 0 24 24 24 0 1 1 0-24z"/>'+
      '<circle class="to-zenica" r="24.5" fill="#0b0820"/><path d="M-36-34q10-12 26-13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/></svg>'+
      '<img class="to-ulazi" src="../../assets/img/telograd/lik-'+vodic()+'.webp" alt="" width="96" height="96"><p>'+(z==='pas'?'Кроз Капију, у Пуфничино око':'Кроз Капију, у совино око')+'</p>';
    k.hidden=false;k.className='to-kapija';
    var t1=Igre.mirno?900:1500,t2=Igre.mirno?350:1150;
    setTimeout(function(){if(br===kapijaBr)k.classList.add('otvori');},t1);
    setTimeout(function(){if(br!==kapijaBr)return;k.hidden=true;k.innerHTML='';if(stanje==='uvod')gotovo();},t1+t2);
  }

  /* ---------- додир, миш и тастатура ---------- */
  function dodir(x,y){
    if(stanje!=='igra'||!Q)return;
    if(Q.vrsta==='pas'&&Q.faza==='tu'){var m=mestoLopte(),p=naEkran(m.x,m.y,m.z);if(p&&Math.abs(p.x-x)<Math.max(46,160/p.d)&&Math.abs(p.y-y)<Math.max(46,160/p.d))naslaLoptu();}
  }
  function vezi(){
    platno.addEventListener('pointerdown',function(e){if(stanje!=='igra')return;vuce={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),put:0};try{platno.setPointerCapture(e.pointerId);}catch(x){}});
    platno.addEventListener('pointermove',function(e){
      if(!vuce||vuce.id!==e.pointerId)return;
      var dx=e.clientX-vuce.x,dy=e.clientY-vuce.y,k=2/(fx*cssS);vuce.x=e.clientX;vuce.y=e.clientY;vuce.put+=Math.abs(dx)+Math.abs(dy);
      if(Q&&Q.let)return;
      K.sk-=dx*k;K.nag+=dy*k*(Q&&Q.vrsta==='sova'?1:.5);
    });
    function pusti(e){
      if(!vuce||vuce.id!==e.pointerId)return;
      var r=platno.getBoundingClientRect();
      if(vuce.put<10&&performance.now()-vuce.t<600&&e.type==='pointerup')dodir(e.clientX-r.left,e.clientY-r.top);
      vuce=null;
    }
    platno.addEventListener('pointerup',pusti);platno.addEventListener('pointercancel',pusti);
    $('to-culo').addEventListener('click',function(){if(stanje!=='igra')return;if(Q.vrsta==='pas')njusi();else oslusni();});
    var m=$('to-masa');
    function masaDugme(d){ // притиснуто или пуштено, дугметом или словом М
      if(d===masaDrzi)return;masaDrzi=d;m.classList.toggle('drzi',d);
      if(d){m.classList.remove('zovi');masaDo=vreme+1.1;}
      else if(Q&&Q.vrsta==='pas'&&Q.faza==='tu'&&Q.videoMasom)Q.pokazi=2.4;  // лопта остане црвена још трен, да је дете додирне
    }
    function drzi(d){return function(e){if(stanje!=='igra'){masaDrzi=false;m.classList.remove('drzi');return;}masaDugme(d);if(d)try{m.setPointerCapture(e.pointerId);}catch(x){}};}
    m.addEventListener('pointerdown',drzi(true));m.addEventListener('pointerup',drzi(false));m.addEventListener('pointercancel',drzi(false));m.addEventListener('lostpointercapture',drzi(false));
    m.addEventListener('contextmenu',function(e){e.preventDefault();});
    m.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&stanje==='igra'){masaDugme(true);e.preventDefault();}});
    m.addEventListener('keyup',function(e){if(e.key===' '||e.key==='Enter')masaDugme(false);});
    $('to-kreni').addEventListener('click',function(){$('to-kreni').classList.remove('zovi');sleti();});
    [['to-strana-l',-1],['to-strana-d',1]].forEach(function(p){
      var b=$(p[0]);
      function dole(e){
        if(stanje!=='igra'||!Q)return;
        if(Q.vrsta==='pas'){if(!Q.hod&&b._sk!=null)Q.okret={sk:b._sk,t:0};return;}
        okret.drzi=okret.smer=p[1];okret.min=.09;if(e.pointerId!=null)try{b.setPointerCapture(e.pointerId);}catch(x){}
      }
      function gore(){if(okret.drzi===p[1])okret.drzi=0;}
      b.addEventListener('pointerdown',dole);b.addEventListener('pointerup',gore);b.addEventListener('pointercancel',gore);b.addEventListener('lostpointercapture',gore);
      b.addEventListener('contextmenu',function(e){e.preventDefault();});
      b.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&!e.repeat)dole(e);});
      b.addEventListener('keyup',function(e){if(e.key===' '||e.key==='Enter')gore();});
    });
    $('to-promeni').addEventListener('click',izbor);
    $('to-ploca').addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.dataset.z){if(spremno===2)pocni(b.dataset.z);}
      else if(b.dataset.sta==='odrasli')ploca_(ODRASLI,'to-siroka');
      else if(b.dataset.sta==='izbor')izbor();
    });
    for(var i=0;i<4;i++){var b=document.createElement('button');b.type='button';b.className='to-sapa';b.hidden=true;b.setAttribute('aria-label','Пођи овуда');
      b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="31" rx="10" ry="8"/><ellipse cx="11" cy="21" rx="4.2" ry="5.4"/><ellipse cx="19" cy="13" rx="4.2" ry="5.6"/><ellipse cx="29" cy="13" rx="4.2" ry="5.6"/><ellipse cx="37" cy="21" rx="4.2" ry="5.4"/></svg>';
      b.addEventListener('click',function(){podji(this.dataset.c);});teren.insertBefore(b,$('to-oblak'));sape.push(b);}
    window.addEventListener('keydown',function(e){
      if(skriven()||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'&&(stanje==='igra'||stanje==='kraj')){izbor();return;}
      if(stanje!=='igra'||!Q)return;
      if(e.key.indexOf('Arrow')===0){tasteri[e.key]=true;e.preventDefault();if(e.key==='ArrowUp'&&Q.vrsta==='pas'&&Q.cilj&&!e.repeat)podji(Q.cilj);return;}
      // слово М ради и кад је неко дугме последње кликнуто; размак и Enter тада припадају том дугмету
      if(e.key==='m'||e.key==='M'||e.key==='м'||e.key==='М'){masaDugme(true);return;}
      if(e.target&&e.target.closest&&e.target.closest('button'))return;
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.repeat)return;if(Q.vrsta==='sova'&&Q.faza==='mis')sleti();else if(Q.vrsta==='pas'&&Q.faza==='tu'&&Q.videoMasom)naslaLoptu();else if(Q.vrsta==='pas')njusi();else oslusni();}
    });
    window.addEventListener('keyup',function(e){delete tasteri[e.key];if(e.key==='m'||e.key==='M'||e.key==='м'||e.key==='М')masaDugme(false);});
    window.addEventListener('blur',function(){tasteri={};masaDrzi=false;$('to-masa').classList.remove('drzi');okret.drzi=0;});
    platno.addEventListener('webglcontextlost',function(e){e.preventDefault();izgubljen=true;});
    platno.addEventListener('webglcontextrestored',function(){izgubljen=false;try{napraviGL();teksture();namesti();meri();trazi();}catch(e){}});
  }

  /* ---------- отварање ---------- */
  function meri(){
    if(!platno||!gl)return;
    var r=teren.getBoundingClientRect();cssS=Math.max(r.width,16);cssV=Math.max(r.height,16);
    var k=Math.min(window.devicePixelRatio||1,2,1920/cssS);if(cssS*k*cssV*k>2.4e6)k=Math.sqrt(2.4e6/(cssS*cssV));
    var w=Math.round(cssS*k),h=Math.round(cssV*k);if(platno.width!==w||platno.height!==h){platno.width=w;platno.height=h;}
    sirina=w;visina=h;napraviMedju(Math.max(stepen2(w*.7)>>kvalitet,256),Math.max(stepen2(h*.7)>>kvalitet,256));
  }
  var vezano=false;
  function otvori(){
    teren=$('to-teren');platno=$('to-platno');
    if(!vezano){
      vezano=true;
      var ok=false;try{ok=napraviGL();}catch(e){ok=false;if(window.console)console.error(e);}
      if(!ok){nemaGL=true;ploca_('<h2>Туђим очима</h2><p>Овај прегледач не уме да нацрта двориште у простору (нема WebGL). Пробај у другом прегледачу или на другом уређају.</p>');return;}
      vezi();izAtlasa();spremno=1;
      ploca_('<h2>Туђим очима</h2><p>Учитавам двориште…</p>');
      var postavi=function(){teksture();namesti();spremno=2;meri();izbor();trazi();};
      var neMoze=function(e){if(window.console)console.error(e);ploca_('<h2>Туђим очима</h2><p>Двориште није могло да се нацрта у овом прегледачу.</p>');};
      var nisuStigle=function(){ploca_('<h2>Туђим очима</h2><p>Слике дворишта нису стигле. Провери везу, па учитај страну поново.</p>');};
      ucitaj(function(){
        if(greskaSlika){nisuStigle();return;}
        try{postavi();}
        catch(e){  // WebGL је одбио слике (страна у туђем оквиру): још један покушај, са сликама узетим преко fetch-а
          ucitaj(function(){if(greskaSlika){neMoze(e);return;}try{postavi();}catch(e2){neMoze(e2);}},true);
        }
      });
      return;
    }
    if(nemaGL)return;
    if(spremno===2){meri();izbor();proslo=performance.now();trazi();}
  }

  Igre.igre['tudjim-ocima']={otvori:otvori,meri:meri,
    // за пробе: стање игре и пречице које бот користи уместо прстију
    proba:{stanje:function(){return{stanje:stanje,spremno:spremno,q:Q,k:K,masa:masa,dan:dan,greske:greske,nq:nq,cssS:cssS,cssV:cssV,medju:medju&&[medju.w,medju.h],platno:[sirina,visina],vreme:vreme,koraka:brojKoraka,crteza:brojCrteza,kvalitet:kvalitet};},
      pocni:pocni,njusi:njusi,podji:podji,oslusni:oslusni,sleti:sleti,nasla:naslaLoptu,izbor:izbor,naEkran:naEkran,CVOR:CVOR,put:put,metaSove:function(){return metaSove();},mestoLopte:function(){return mestoLopte();},
      drziMasu:function(d){masaDrzi=!!d;},kamera:function(o){for(var k in o)K[k]=o[k];},korak:korak,crtaj:crtaj,oci:OCI,
      // ручно: петља стоји, а проба сама зове korak и crtaj; pogled: слика дворишта са задатог места и задатим очима
      rucno:function(b){rucno=!!b;if(!b){proslo=performance.now();trazi();}},
      pogled:function(p){var o=OCI[p.oci||'masa'],d0=dan,k;dan=p.dan==null?1:p.dan;for(k in p.kamera)K[k]=p.kamera[k];K.f=(4/3)/Math.tan((p.vp||o.vp)*ST/2);
        privremeni.length=0;privTlo.length=0;kamera();crtajScenu(dan?SVET_DAN:SVET_NOC);crtajOci(o,1);dan=d0;}}};
})();
