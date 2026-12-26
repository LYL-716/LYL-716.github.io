(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var h=[`M22 42 C42 39 71 12 65 3 C61 -3 51 6 46 15 C36 33 28 73 17 88 C2 110 -8 92 11 87 C33 78 54 112 100 71`,`M50 50 L50 97 7 73 7 25 50 3 93 25 50 50 7 25 50 3 50 50 93 25 93 73 50 97 50 50 7 73 50 50 93 73`,`M0 67 C14 112 45 63 57 39 S90 2 98 35 C108 88 62 80 50 50 S3 6 3 48 C3 95 39 75 50 50 S82 2 100 36`,`M50 22 C82 -13 115 48 86 72 C46 110 7 48 50 22 C93 -5 92 75 47 82 C-8 97 -7 31 22 24 C63 10 78 61 37 84`],b=360;function F(e){let t=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);t.setAttribute(`d`,e);let n=t.getTotalLength(),r=[];for(let e=0;e<b;e++){let i=n*e/359,a=t.getPointAtLength(i),o=t.getPointAtLength(Math.max(0,i-.45)),s=t.getPointAtLength(Math.min(n,i+.45)),c=Math.hypot(s.x-o.x,s.y-o.y)||1;r.push(a.x/100,a.y/100,(o.y-s.y)/c,(s.x-o.x)/c)}return r}function te(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let i={};for(let t=0;t<e.getProgramParameter(r,e.ACTIVE_UNIFORMS);t++){let n=e.getActiveUniform(r,t).name;i[n]=e.getUniformLocation(r,n)}return{p:r,u:i}}function i(e,t,n,r){let i=e.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1,powerPreference:`low-power`});if(!i)return;let a=te(i,`#version 300 es
precision highp float;
// Each sample carries its position and the normal of the stroke for all four studies.
in vec4 mark;
in vec4 frame;
in vec4 rounded;
in vec4 wave;
in vec4 pair;
in float along;
uniform vec4 weights;
uniform vec4 box;
uniform vec2 viewport;
uniform vec2 pointer;
uniform float clock;
uniform float pixel;
uniform float write;
uniform int layer;
out vec4 tint;
const float TAU = 6.2831853;
float rand(float n) {
  vec3 p=fract(vec3(n)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float bell(float v, float center, float spread) {
  float n=(v-center)/spread;
  return exp(-n*n);
}
void main() {
  float t=along;
  float time=clock*.55;
  float seed=float(gl_InstanceID)+1.;
  bool beads=layer!=0;
  if(beads) seed+=float(gl_VertexID)*87.321;
  float a=rand(seed*19.35), b=rand(seed*5.16), c=rand(seed*8.39);
  float k=a*2.-1.;
  float phase=TAU*b;
  float wind=sin(t*14.-time*.83);
  float bend=t*14.5+time*.64+.32*sin(19.*t-time*.58);
  float broad=0.009+bell(t,.388,.098)*.063+bell(t,.83,.072)*.045+bell(t,.1,.08)*.012;
  float loose=step(.77,c);
  float width=dot(weights,vec4(broad,.014,.073,.019));
  float z=.12*sin(11.*t+time*.58);
  float envelope=pow(max(0.,sin(t*3.14159)),.6);
  float wisp=envelope*(.016+loose*.074);
  float depth=width*sin(bend)*k+wisp*cos(phase+t*8.+time*.7);
  float edge=k*(.46+.55*cos(bend))+.28*sin(phase+time*.33+17.*t);
  float deviation=width*edge+wisp*(.76*sin(phase+t*9.-time*.7)+.3*wind);
  float taper=smoothstep(0.,.085,t)*smoothstep(0.,.073,1.-t);
  deviation*=mix(.085,1.,taper);
  depth*=taper;
  float glow=1.;
  vec2 offset=vec2(0);
  if(beads) {
    float radii=pow(c,4.);
    float drift=.28*clock+phase;
    vec2 direction=vec2(cos(drift+6.28*t),sin(drift+6.28*t));
    offset=radii*direction*(.032+loose*.27);
    offset+=radii*.042*vec2(sin(4.*phase+time),cos(6.*phase+time));
    depth+=radii*.16;
    glow=(.23+.77*pow(.5+.5*sin(2.3*clock+29.*a+t*45.),4.))*(1.-.79*radii);
  }
  // Offset neighbouring filaments just enough for the stroke to unfurl in a wave.
  // The offsets cancel exactly when one of the four shapes has settled.
  float spread=clamp(2.*(1.-dot(weights,weights)),0.,1.);
  float shift=.076*k+.045*sin(t*TAU+phase)+.11*(t-.5);
  vec4 flow=weights*(1.+shift*vec4(-1.,.92,-.72,.78));
  flow/=dot(flow,vec4(1.));
  vec4 cube=mix(frame,rounded,smoothstep(0.,.7,spread));
  vec4 curve=mark*flow.x+cube*flow.y+wave*flow.z+pair*flow.w;
  vec2 pos=curve.xy-.5;
  // A curved intermediate path carries the light through the centre, avoiding a
  // collapsed knot when two outlines run in opposite directions.
  float sweep=TAU*(t*1.18+.10*flow.y-.14*flow.w)+shift*.9;
  float flutter=spread*spread;
  vec2 arc=vec2(-.45*cos(sweep),.28*sin(sweep*2.+.85*flow.x)-.15*sin(sweep));
  arc.y+=arc.x*(.48*flow.z-.42*flow.y-.23);
  pos=mix(pos,arc,flutter*.69);
  pos+=flutter*.035*vec2(cos(sweep+phase),sin(sweep*2.+phase));
  offset*=1.+.4*spread;
  // The woven surfaces move in depth while the brush centreline stays legible.
  float dz=z+depth;
  pos+=curve.zw*deviation+offset;
  pos+=envelope*.009*vec2(sin(time+9.*t),cos(time*.67+13.*t));
  pos+=vec2(pointer.x*.17,pointer.y*.12)*dz;
  pos*=1./(1.-.52*dz);
  pos+=.009*vec2(sin(time*.5),cos(time*.66));
  pos=pos*box.zw+box.xy;
  float progress=1.-smoothstep(write-.07,write,t);
  float shimmer=pow(max(0.,cos(t*28.-time*1.7+3.*b)),7.);
  float speckle=rand(seed*2.+float(gl_VertexID));
  vec3 honey=vec3(1.,.65,.28);
  vec3 blue=vec3(.40,.72,1.);
  vec3 pink=vec3(1.,.48,.32);
  vec3 base=mix(honey,blue,weights.y+.72*weights.z);
  base=mix(base,pink,.86*weights.w);
  vec3 color=mix(base,vec3(1.,.92,.78),b*.7);
  float bright= .24+.62*pow(abs(k),2.)+.34*shimmer;
  float strength=(.34+rand(seed*3.5))*(1.-.68*loose);
  float alpha=strength*bright*(.6+.4*speckle);
  float size=1.;
  if (layer==1) {
    size=(.55+1.9*pow(rand(seed*8.3),5.))*pixel;
    alpha=glow*(.59+2.*speckle);
  } else if(layer==2) {
    size=(6.+16.*a)*pixel;
    alpha=glow*.073;
    color=base;
  } else if(layer==3) {
    size=(34.+70.*b)*pixel;
    alpha=glow*.075;
    color=base;
  } else if(layer==4) {
    size=(10.+29.*a)*pixel;
    alpha=glow*1.7;
  } else if(layer==5) {
    pos=viewport*vec2(a,b*.73);
    pos.y+=.019*viewport.y*sin(.18*clock+TAU*c);
    size=pixel*(.7+1.45*c);
    alpha=glow*.7;
    progress=smoothstep(0.,.5,write);
  }
  gl_PointSize=max(1.,size);
  gl_Position=vec4(pos/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  if(layer<3) alpha*=mix(.12,1.,taper);
  tint=vec4(color,alpha*progress);
}
`,`#version 300 es
precision highp float;
precision highp int;
in vec4 tint;
uniform int layer;
out vec4 light;
void main() {
  float opacity=tint.a;
  if(layer!=0){
    vec2 p=abs(gl_PointCoord*2.-1.);
    float radius=length(p);
    if (layer==4) {
      float rays=exp(-abs(p.x*p.y)*175.)*pow(max(0.,1.-radius),2.8);
      opacity*=rays+exp(-radius*10.);
    } else if (layer==2 || layer==3) {
      opacity*=pow(max(0.,1.-radius),3.);
    } else {
      opacity*=1.-smoothstep(.1,1.,radius);
    }
  }
  light=vec4(tint.rgb*opacity,opacity);
}
`),o=te(i,`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`,`#version 300 es
precision highp float;
uniform sampler2D silk;
uniform vec2 viewport;
uniform float clock;
uniform float water;
in vec2 uv;
out vec4 result;
float noise(vec2 v) {
  vec3 p=fract(vec3(v.xyx)*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
void main() {
  vec3 rgb=texture(silk,uv).rgb;
  float d=water-uv.y;
  if (d>0.) {
    // Short waves break up the reflected strands, with larger ripples in the foreground.
    float y=uv.y*viewport.y;
    float w=sin(uv.x*28.+clock*.42+sin(y*.3))*1.1;
    float j=noise(vec2(floor(y+w),floor(uv.x*9.)));
    float wave=sin(y*.9+clock*.8+13.*uv.x)*.52+.48*sin(y*4.2-clock*.6);
    float dx=(j-.5)*(.02+d*.46)+.019*wave;
    float dy=abs(d*1.11+(.018+.55*d)*wave);
    vec2 mirror=vec2(uv.x+dx,water+dy);
    vec3 ref=texture(silk,mirror).rgb;
    ref+=texture(silk,mirror+vec2(.004,.005)).rgb;
    rgb+=ref*max(0.,.21-d*.89)*(.32+j);
  }
  result=vec4(rgb,1.);
}
`),s=i.createVertexArray();i.bindVertexArray(s);function c(e,t,n){let r=i.getAttribLocation(a.p,e);i.bindBuffer(i.ARRAY_BUFFER,i.createBuffer()),i.bufferData(i.ARRAY_BUFFER,new Float32Array(t),i.STATIC_DRAW),i.vertexAttribPointer(r,n,i.FLOAT,!1,0,0),i.enableVertexAttribArray(r)}let l=h.map(F);[`mark`,`frame`,`wave`,`pair`].forEach((e,t)=>c(e,l[t],4)),c(`rounded`,l[1].map((e,t,n)=>{let r=0;for(let e=-17;e<=17;e++){let i=Math.max(0,Math.min(359,Math.floor(t/4)+e));r+=n[i*4+t%4]*(18-Math.abs(e))}return r/324}),4),c(`along`,Array.from({length:b},(e,t)=>t/359),1),i.bindVertexArray(null);let u=i.createTexture(),d=i.createFramebuffer();i.bindTexture(i.TEXTURE_2D,u),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR);for(let e of[i.TEXTURE_WRAP_S,i.TEXTURE_WRAP_T])i.texParameteri(i.TEXTURE_2D,e,i.CLAMP_TO_EDGE);i.bindFramebuffer(i.FRAMEBUFFER,d),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,u,0);let f,p,m,g,_,v=0,y=0,x=1,S=0,C=0,w=0,T=0,E=!1,D=function(e){let t=e=>h.map((t,n)=>Number(n===e)),n=t(e),r=n,i=n,a=n.slice(),o=n.map(()=>0),s=1;return{get moving(){return s<1},to(e){n=a.slice(),i=t(e);let c=1/3;for(let e=0;e<4;e++)o[e]<0&&(c=Math.min(c,-n[e]/o[e]));r=n.map((e,t)=>e+o[t]*c),s=0},advance(e){if(s===1)return a;s=Math.min(1,s+e/1.12);let t=s,c=1-t;for(let e=0;e<4;e++)a[e]=c*c*c*n[e]+3*c*c*t*r[e]+t*t*(1+2*c)*i[e],o[e]=3*c*c*(r[e]-n[e])+6*c*t*(i[e]-r[e]);return a}}}(r),O=matchMedia(`(pointer:coarse)`),k,A=!1,j=0;function M(){let n=t.getBoundingClientRect(),r=e.getBoundingClientRect(),a=Math.min(devicePixelRatio,2,Math.sqrt((A?53e4:245e4)/(r.width*r.height)));if(m=a*Math.min(1.25,Math.max(.63,n.width/550)),f=e.width=Math.round(r.width*a),p=e.height=Math.round(r.height*a),g=[n.left-r.left+n.width/2,n.top-r.top+n.height/2,n.width,n.height].map(e=>e*a),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,f,p,0,i.RGBA,i.UNSIGNED_BYTE,null),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error(`No reflection buffer`);let o=Math.min(1.5,Math.max(.48,g[2]/570));k=A?[56*o,35*o,9*o,1,1,1]:[92*o,71*o,20*o,3*o,1,1],k=k.map(Math.round)}function N(e){if(_=0,document.hidden||E||i.isContextLost())return;n.matches||(_=requestAnimationFrame(N));let t=!D.moving&&x===1&&Math.abs(S-w)+Math.abs(C-T)<.012;if(v&&t&&!n.matches&&e-v<(O.matches?32:15))return;let r=v?e-v:0;!A&&r&&!n.matches&&(j=Math.max(0,j+(r>38?1:-1)))>=9&&(A=!0,M());let c=Math.min(.05,r/1e3);v=e,x=n.matches?1:Math.min(1,x+c*.86),y+=n.matches?0:c,w+=(S-w)*c*4,T+=(C-T)*c*4,function(e){i.viewport(0,0,f,p),i.bindFramebuffer(i.FRAMEBUFFER,d),i.clear(i.COLOR_BUFFER_BIT),i.useProgram(a.p),i.bindVertexArray(s),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE);let t=a.u;i.uniform4fv(t.box,g),i.uniform2f(t.viewport,f,p),i.uniform4fv(t.weights,e),i.uniform2f(t.pointer,w,T),i.uniform1f(t.clock,y),i.uniform1f(t.write,1.08*(e=>e*e*(3-2*e))(Math.min(1,x))),i.uniform1f(t.pixel,m),k.forEach((e,n)=>{i.uniform1i(t.layer,n),i.drawArraysInstanced(n===0?i.LINE_STRIP:i.POINTS,0,b,e)}),i.bindVertexArray(null),i.disable(i.BLEND),i.bindFramebuffer(i.FRAMEBUFFER,null),i.useProgram(o.p),i.uniform2f(o.u.viewport,f,p),i.uniform1f(o.u.clock,y),i.uniform1f(o.u.water,.231),i.drawArrays(i.TRIANGLES,0,3)}(D.advance(n.matches?1.12:c)),document.documentElement.classList.add(`lit`)}function P(){cancelAnimationFrame(_),v=0,_=requestAnimationFrame(N)}return M(),P(),new ResizeObserver(()=>{M(),P()}).observe(e),window.addEventListener(`pointermove`,e=>{S=e.clientX/innerWidth*2-1,C=e.clientY/innerHeight*2-1},{passive:!0}),document.addEventListener(`visibilitychange`,P),n.addEventListener(`change`,P),e.addEventListener(`webglcontextlost`,()=>{document.documentElement.classList.remove(`lit`),cancelAnimationFrame(_)}),{go(e){D.to(e),_||P()},trace(){x=0,P()},pause(e){E=e,P()}}}var a,o=!1,s;function c(e){let t=e.createGain();t.gain.value=0,t.connect(e.destination);function n(n,r,i,a){let o=e.createGain();o.gain.value=r,n.connect(o),o.connect(t);let s=e.createOscillator(),c=e.createGain();s.frequency.value=a,c.gain.value=i,s.connect(c),c.connect(o.gain),s.start()}for(let[t,r,i]of[[110,.023,.044],[164.81,.016,.057],[220.15,.009,.079],[246.94,.006,.031],[277.18,.005,.068]]){let a=e.createOscillator();a.frequency.value=t,n(a,r,r*.72,i),a.start()}let r=e.createBufferSource();r.buffer=e.createBuffer(1,112e3,16e3);let i=r.buffer.getChannelData(0);for(let e=0;e<i.length;e++)i[e]=Math.random()*2-1;r.loop=!0;let a=e.createBiquadFilter();return a.type=`lowpass`,a.frequency.value=950,a.Q.value=-4,r.connect(a),n(a,.036,.028,.084),r.start(),{ctx:e,output:t,lastNote:-1}}function l(){clearTimeout(s);let e=a;a=void 0,e&&e.ctx.state!==`closed`&&e.ctx.close().catch(()=>{})}async function u(){if(!a)return;let{ctx:e,output:t}=a;document.hidden?await e.suspend():(o&&await e.resume(),a?.ctx!==e||document.hidden||t.gain.setTargetAtTime(o?.7:0,e.currentTime,o?.38:.065))}async function d(e){o=!!e,clearTimeout(s);try{if(o&&!a){let e=new(window.AudioContext||window.webkitAudioContext);a={ctx:e},a=c(e)}!o&&a&&(s=setTimeout(l,450)),await u()}catch{o=!1,l()}return o}document.addEventListener(`visibilitychange`,()=>{o&&u().catch(()=>{})});var f=e=>document.querySelector(e),p=matchMedia(`(prefers-reduced-motion: reduce)`),m=new EventTarget,e=new URL(location.href).searchParams.get(`motion`)===`on`,g=null;try{g=localStorage.getItem(`lyl:motion`)}catch{}function _(){m.matches=g===null?p.matches:g===`off`,document.documentElement.classList.toggle(`reduced`,m.matches),f(`#play-motion`).hidden=!m.matches,f(`#motion`).textContent=m.matches?`开启动效`:`关闭动效`,f(`#motion`).setAttribute(`aria-pressed`,String(!m.matches)),m.dispatchEvent(new Event(`change`))}function v(e){g=e?`on`:`off`;try{localStorage.setItem(`lyl:motion`,g)}catch{}let t=new URL(location.href);t.searchParams.has(`motion`)&&(t.searchParams.delete(`motion`),history.replaceState(null,``,t)),_(),A&&I(!1),e&&k?.trace()}e&&(g=`on`),_(),p.addEventListener(`change`,()=>{g===null&&_()}),f(`#play-motion`).onclick=()=>v(!0),f(`#motion`).onclick=()=>v(m.matches);var y=[`home`,`create`,`learn`,`memories`],t=[[f(`h1`).innerHTML,f(`.caption`).textContent],[`<em>Create</em><span>.</span>`,`创造，赋想法以形`],[`<em>Learn</em><span>.</span>`,`学习，在未知中探索`],[`<em>Memories</em><span>.</span>`,`回忆，让时光停留`]],x=f(`.world`),S=f(`#menu`),C=f(`#directory`),w=f(`#intro`),T=f(`#sound`),E=f(`.explore`),D=()=>Math.max(0,y.indexOf(location.hash.slice(1))),O=D(),k,A=!1,j,M=!1,N=f(`.copy`),P=t.map(([e,t],n)=>{let r=n?N.cloneNode(!0):N;return n&&(r.querySelector(`h1`).innerHTML=e,r.querySelector(`.caption`).textContent=t,E.before(r)),r.dataset.position=Math.sign(n-O),r.setAttribute(`aria-hidden`,n!==O),r});try{k=i(f(`#light`),f(`.sculpture`),m,O)}catch(e){console.warn(`使用静态光带`,e)}var n=()=>{f(`#light`).hidden=!0,k=function(e,t){let n=document.createElement(`canvas`);n.width=1044,n.height=900,n.style.cssText=`position:absolute;inset:-15%;width:130%;height:130%`;let r=n.getContext(`2d`);if(!r)return;let i=new Map,a=t=>{if(i.has(t))return i.get(t);let a=F(h[t]);r.clearRect(0,0,1044,900),r.globalCompositeOperation=`lighter`,r.strokeStyle=[`#ffb357`,`#85dcff`,`#b2cfff`,`#ffa67e`][t],r.fillStyle=r.strokeStyle;for(let e=0;e<82;e++){r.beginPath(),r.lineWidth=e<4?8:1,r.globalAlpha=e<4?.07:.27;for(let t=0;t<b;t++){let n=t/359,[i,o,s,c]=a.slice(t*4,t*4+4),l=Math.sin(n*3.14)*(1.6+3.4*Math.sin(n*13+1))*Math.cos(e*3.76+n*6),u=122+8*(i+s*l),d=105+6.9*(o+c*l);r.lineTo(u,d),e%4==0&&r.fillRect(u+Math.sin(e*t*7.82)*(e+3),d+Math.cos(e*t*1.98)*(e+2),1.8,1.8)}r.stroke()}let o=n.cloneNode();return o.getContext(`2d`).drawImage(n,0,0),o.style.opacity=0,o.style.transition=`opacity .58s ease-in-out`,e.append(o),i.set(t,o),o},o=e=>{a(e).getBoundingClientRect();for(let[t,n]of i)n.style.opacity=Number(t===e)};return o(t),document.documentElement.classList.add(`lit`),{go:o,pause(){},trace(){}}}(f(`.sculpture`),O)};function I(e){A=e,x.classList.toggle(`open`,e),C.inert=!e;for(let t of[E,f(`.chapters`)])t.inert=e;S.setAttribute(`aria-expanded`,e),S.firstElementChild.textContent=e?`Close`:`Menu`,k?.pause(e),e||S.focus({preventScroll:!0})}function L(e,t=!0){O=e,x.dataset.page=y[e],document.querySelectorAll(`nav a`).forEach(t=>{t.hash===`#`+y[e]?t.setAttribute(`aria-current`,`page`):t.removeAttribute(`aria-current`)}),P.forEach((t,n)=>{t.dataset.position=Math.sign(n-e),t.setAttribute(`aria-hidden`,n!==e)});let n=matchMedia(`(pointer:coarse)`).matches;E.lastElementChild.textContent=e===3?`Back to start`:n?`Swipe to explore`:`Scroll to explore`,E.setAttribute(`aria-label`,e===3?`返回首页`:`探索下一章`),document.title=e?`LYL — `+P[e].querySelector(`h1`).textContent:`LYL — A world of my own.`,t&&(k?.go(e),e>0&&function(e){let t=[440,493.88,329.63][e];if(!t||!o||document.hidden||a?.ctx.state!==`running`)return;let{ctx:n,output:r}=a,i=n.currentTime;if(i-a.lastNote<.35)return;a.lastNote=i;let s=n.createOscillator(),c=n.createGain();s.frequency.value=t,c.gain.setValueAtTime(0,i),c.gain.linearRampToValueAtTime(.019,i+.16),c.gain.exponentialRampToValueAtTime(1e-5,i+3.4),s.connect(c),c.connect(r),s.start(i),s.stop(i+3.5)}(e-1))}function R(e,t=!1){A&&I(!1),e!==O&&(history[t?`replaceState`:`pushState`](null,``,`#`+y[e]),L(e))}k?f(`#light`).addEventListener(`webglcontextlost`,n,{once:!0}):n(),C.inert=!0,C.hidden=!1,S.onclick=()=>I(!A),document.querySelectorAll(`a[href^="#"]`).forEach(e=>{e.addEventListener(`click`,t=>{t.ctrlKey||t.metaKey||t.altKey||t.shiftKey||(t.preventDefault(),R(y.indexOf(e.hash.slice(1))))})}),window.addEventListener(`hashchange`,()=>{A&&I(!1),L(D())}),E.onclick=()=>R((O+1)%4),L(O,!1),T.onclick=async()=>{T.disabled=!0;let e=!M;M=await d(e),T.setAttribute(`aria-pressed`,String(M)),f(`#status`).textContent=M?`on`:e?`unavailable`:`off`,T.disabled=!1};var z;function B(e=!1){if(clearTimeout(j),w.hidden)return;x.inert=!1,k?.pause(!1),e||k?.trace();let t=()=>{let e=w.contains(document.activeElement);w.hidden=!0,e&&f(`.logo`).focus({preventScroll:!0})};if(e||m.matches)return z?.cancel(),t();z=w.animate([{opacity:1},{opacity:0}],{duration:530,fill:`forwards`}),z.onfinish=t}function V(){w.hidden=!1,w.getAnimations({subtree:!0}).forEach(e=>e.cancel()),x.inert=!0,k?.pause(!0);let e=f(`#ink`),t=f(`#stroke`).getTotalLength()+12;e.style.strokeDasharray=t,e.animate([{strokeDashoffset:t},{strokeDashoffset:0}],{duration:m.matches?0:1390,delay:120,fill:`both`,easing:`cubic-bezier(.46,0,.32,1)`}),f(`#intro p`).animate([{opacity:0,translate:`0 6px`},{opacity:1,translate:`0 0`}],{duration:m.matches?0:620,delay:m.matches?0:1210,fill:`both`}),j=setTimeout(()=>B(),m.matches?1300:2240);try{localStorage.setItem(`lyl:intro`,`seen`)}catch{}}f(`#replay`).onclick=()=>{R(0),V(),f(`#skip`).focus({preventScroll:!0})},f(`#skip`).onclick=()=>B(!0);var H=!1;try{H=localStorage.getItem(`lyl:intro`)===`seen`}catch{}function U(e){!A&&w.hidden&&R((O+e+y.length)%y.length,!0)}H&&!e||m.matches||O!==0||V(),m.addEventListener(`change`,()=>B(!0)),window.addEventListener(`keydown`,e=>{e.ctrlKey||e.metaKey||e.altKey||(e.key===`Escape`&&(A?I(!1):w.hidden?R(0):B(!0)),(e.key===`ArrowRight`||e.key===`ArrowDown`)&&U(1),(e.key===`ArrowLeft`||e.key===`ArrowUp`)&&U(-1))});var W=0,G=0,K=0,q=!1,ee=0,J=0,Y=0;window.addEventListener(`wheel`,e=>{if(e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||A||!w.hidden)return;let t=performance.now(),n=Math.sign(e.deltaY);if(innerHeight+1<x.clientHeight&&(n>0?scrollY+innerHeight+1<x.clientHeight:scrollY>1))return;let r=Math.abs(e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),i=r>12&&r>ee*1.75&&t-J>280,a=q&&t-J>850&&r>=Math.max(8,Y*.6);(t-G>145||n!==K||i||a)&&(Y=W=0,q=!1),G=t,Y=Math.max(Y,r),ee=r,K=n,q||(W+=r)>=14&&(U(n),q=!0,J=t)},{passive:!0});var X=null;function Z(){X=null,x.classList.remove(`dragging`)}x.addEventListener(`pointerdown`,e=>{e.pointerType!==`mouse`||e.button!==0||A||!w.hidden||e.target.closest(`button,a`)||(X={x:e.clientX,y:e.clientY,id:e.pointerId},x.setPointerCapture(e.pointerId),x.classList.add(`dragging`))}),x.addEventListener(`pointermove`,e=>{if(!X||X.id!==e.pointerId)return;let t=X.y-e.clientY;Math.abs(t)>42&&Math.abs(t)>Math.abs(X.x-e.clientX)&&(U(Math.sign(t)),Z())}),x.addEventListener(`lostpointercapture`,Z),window.addEventListener(`blur`,Z);var Q,$=!1;function r(e){if(!Q||$||innerHeight<x.clientHeight||e.touches.length>1)return;let t=Q.clientX-e.changedTouches[0].clientX,n=Q.clientY-e.changedTouches[0].clientY;Math.abs(n)>36&&Math.abs(n)>Math.abs(t)&&(U(Math.sign(n)),$=!0)}x.addEventListener(`touchstart`,e=>{Q=e.touches.length===1?e.touches[0]:null,$=!1},{passive:!0}),x.addEventListener(`touchmove`,r,{passive:!0}),x.addEventListener(`touchend`,r,{passive:!0}),x.addEventListener(`touchcancel`,()=>{Q=null},{passive:!0});