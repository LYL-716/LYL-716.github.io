(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=[`M22 42 C42 39 71 12 65 3 C61 -3 51 6 46 15 C36 33 28 73 17 88 C2 110 -8 92 11 87 C33 78 54 112 100 71`,`M50 50 L50 97 7 73 7 25 50 3 93 25 50 50 7 25 50 3 50 50 93 25 93 73 50 97 50 50 7 73 50 50 93 73`,`M0 67 C14 112 45 63 57 39 S90 2 98 35 C108 88 62 80 50 50 S3 6 3 48 C3 95 39 75 50 50 S82 2 100 36`,`M50 22 C82 -13 115 48 86 72 C46 110 7 48 50 22 C93 -5 92 75 47 82 C-8 97 -7 31 22 24 C63 10 78 61 37 84`],t=360;function n(e){let n=document.createElementNS(`http://www.w3.org/2000/svg`,`path`);n.setAttribute(`d`,e);let r=n.getTotalLength(),i=[];for(let e=0;e<t;e++){let t=r*e/359,a=n.getPointAtLength(t),o=n.getPointAtLength(Math.max(0,t-.45)),s=n.getPointAtLength(Math.min(r,t+.45)),c=Math.hypot(s.x-o.x,s.y-o.y)||1;i.push(a.x/100,a.y/100,(o.y-s.y)/c,(s.x-o.x)/c)}return i}function r(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t));e.attachShader(r,t),e.deleteShader(t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));let i={};for(let t=0;t<e.getProgramParameter(r,e.ACTIVE_UNIFORMS);t++){let n=e.getActiveUniform(r,t).name;i[n]=e.getUniformLocation(r,n)}return{p:r,u:i}}function i(i,a,o,s){let c=i.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1,powerPreference:`low-power`});if(!c)return;let l=r(c,`#version 300 es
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
`),u=r(c,`#version 300 es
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
`),d=c.createVertexArray();c.bindVertexArray(d);function f(e,t,n){let r=c.getAttribLocation(l.p,e);c.bindBuffer(c.ARRAY_BUFFER,c.createBuffer()),c.bufferData(c.ARRAY_BUFFER,new Float32Array(t),c.STATIC_DRAW),c.vertexAttribPointer(r,n,c.FLOAT,!1,0,0),c.enableVertexAttribArray(r)}let p=e.map(n);[`mark`,`frame`,`wave`,`pair`].forEach((e,t)=>f(e,p[t],4)),f(`rounded`,p[1].map((e,t,n)=>{let r=0;for(let e=-17;e<=17;e++){let i=Math.max(0,Math.min(359,Math.floor(t/4)+e));r+=n[i*4+t%4]*(18-Math.abs(e))}return r/324}),4),f(`along`,Array.from({length:t},(e,t)=>t/359),1),c.bindVertexArray(null);let m=c.createTexture(),h=c.createFramebuffer();c.bindTexture(c.TEXTURE_2D,m),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR);for(let e of[c.TEXTURE_WRAP_S,c.TEXTURE_WRAP_T])c.texParameteri(c.TEXTURE_2D,e,c.CLAMP_TO_EDGE);c.bindFramebuffer(c.FRAMEBUFFER,h),c.framebufferTexture2D(c.FRAMEBUFFER,c.COLOR_ATTACHMENT0,c.TEXTURE_2D,m,0);let g,_,v,y,b,x=0,S=0,C=1,w=0,T=0,E=0,D=0,O=!1,k=function(t){let n=t=>e.map((e,n)=>Number(n===t)),r=n(t),i=r,a=r,o=r.slice(),s=r.map(()=>0),c=1;return{get moving(){return c<1},to(e){r=o.slice(),a=n(e);let t=1/3;for(let e=0;e<4;e++)s[e]<0&&(t=Math.min(t,-r[e]/s[e]));i=r.map((e,n)=>e+s[n]*t),c=0},advance(e){if(c===1)return o;c=Math.min(1,c+e/1.12);let t=c,n=1-t;for(let e=0;e<4;e++)o[e]=n*n*n*r[e]+3*n*n*t*i[e]+t*t*(1+2*n)*a[e],s[e]=3*n*n*(i[e]-r[e])+6*n*t*(a[e]-i[e]);return o}}}(s),A=matchMedia(`(pointer:coarse)`),j,M=!1,N=0;function P(){let e=a.getBoundingClientRect(),t=i.getBoundingClientRect(),n=Math.min(devicePixelRatio,2,Math.sqrt((M?53e4:245e4)/(t.width*t.height)));if(v=n*Math.min(1.25,Math.max(.63,e.width/550)),g=i.width=Math.round(t.width*n),_=i.height=Math.round(t.height*n),y=[e.left-t.left+e.width/2,e.top-t.top+e.height/2,e.width,e.height].map(e=>e*n),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,g,_,0,c.RGBA,c.UNSIGNED_BYTE,null),c.checkFramebufferStatus(c.FRAMEBUFFER)!==c.FRAMEBUFFER_COMPLETE)throw Error(`No reflection buffer`);let r=Math.min(1.5,Math.max(.48,y[2]/570));j=M?[56*r,35*r,9*r,1,1,1]:[92*r,71*r,20*r,3*r,1,1],j=j.map(Math.round)}function F(e){if(b=0,document.hidden||O||c.isContextLost())return;o.matches||(b=requestAnimationFrame(F));let n=!k.moving&&C===1&&Math.abs(w-E)+Math.abs(T-D)<.012;if(x&&n&&!o.matches&&e-x<(A.matches?32:15))return;let r=x?e-x:0;!M&&r&&!o.matches&&(N=Math.max(0,N+(r>38?1:-1)))>=9&&(M=!0,P());let i=Math.min(.05,r/1e3);x=e,C=o.matches?1:Math.min(1,C+i*.86),S+=o.matches?0:i,E+=(w-E)*i*4,D+=(T-D)*i*4,function(e){c.viewport(0,0,g,_),c.bindFramebuffer(c.FRAMEBUFFER,h),c.clear(c.COLOR_BUFFER_BIT),c.useProgram(l.p),c.bindVertexArray(d),c.enable(c.BLEND),c.blendFunc(c.ONE,c.ONE);let n=l.u;c.uniform4fv(n.box,y),c.uniform2f(n.viewport,g,_),c.uniform4fv(n.weights,e),c.uniform2f(n.pointer,E,D),c.uniform1f(n.clock,S),c.uniform1f(n.write,1.08*(e=>e*e*(3-2*e))(Math.min(1,C))),c.uniform1f(n.pixel,v),j.forEach((e,r)=>{c.uniform1i(n.layer,r),c.drawArraysInstanced(r===0?c.LINE_STRIP:c.POINTS,0,t,e)}),c.bindVertexArray(null),c.disable(c.BLEND),c.bindFramebuffer(c.FRAMEBUFFER,null),c.useProgram(u.p),c.uniform2f(u.u.viewport,g,_),c.uniform1f(u.u.clock,S),c.uniform1f(u.u.water,.231),c.drawArrays(c.TRIANGLES,0,3)}(k.advance(o.matches?1.12:i)),document.documentElement.classList.add(`lit`)}function I(){cancelAnimationFrame(b),x=0,b=requestAnimationFrame(F)}return P(),I(),new ResizeObserver(()=>{P(),I()}).observe(i),window.addEventListener(`pointermove`,e=>{w=e.clientX/innerWidth*2-1,T=e.clientY/innerHeight*2-1},{passive:!0}),document.addEventListener(`visibilitychange`,I),o.addEventListener(`change`,I),i.addEventListener(`webglcontextlost`,()=>{document.documentElement.classList.remove(`lit`),cancelAnimationFrame(b)}),{go(e){k.to(e),b||I()},trace(){C=0,I()},pause(e){O=e,I()}}}var a,o=!1,s;function c(e){let t=e.createGain();t.gain.value=0,t.connect(e.destination);function n(n,r,i,a){let o=e.createGain();o.gain.value=r,n.connect(o),o.connect(t);let s=e.createOscillator(),c=e.createGain();s.frequency.value=a,c.gain.value=i,s.connect(c),c.connect(o.gain),s.start()}for(let[t,r,i]of[[110,.023,.044],[164.81,.016,.057],[220.15,.009,.079],[246.94,.006,.031],[277.18,.005,.068]]){let a=e.createOscillator();a.frequency.value=t,n(a,r,r*.72,i),a.start()}let r=e.createBufferSource();r.buffer=e.createBuffer(1,112e3,16e3);let i=r.buffer.getChannelData(0);for(let e=0;e<i.length;e++)i[e]=Math.random()*2-1;r.loop=!0;let a=e.createBiquadFilter();return a.type=`lowpass`,a.frequency.value=950,a.Q.value=-4,r.connect(a),n(a,.036,.028,.084),r.start(),{ctx:e,output:t,lastNote:-1}}function l(){clearTimeout(s);let e=a;a=void 0,e&&e.ctx.state!==`closed`&&e.ctx.close().catch(()=>{})}async function u(){if(!a)return;let{ctx:e,output:t}=a;document.hidden?await e.suspend():(o&&await e.resume(),a?.ctx!==e||document.hidden||t.gain.setTargetAtTime(o?.7:0,e.currentTime,o?.38:.065))}async function d(e){o=!!e,clearTimeout(s);try{if(o&&!a){let e=new(window.AudioContext||window.webkitAudioContext);a={ctx:e},a=c(e)}!o&&a&&(s=setTimeout(l,450)),await u()}catch{o=!1,l()}return o}document.addEventListener(`visibilitychange`,()=>{o&&u().catch(()=>{})});var f=e=>document.querySelector(e),p=matchMedia(`(prefers-reduced-motion: reduce)`),m=[`home`,`create`,`learn`,`memories`],h=[[f(`h1`).innerHTML,f(`.caption`).textContent],[`<em>Create</em><span>.</span>`,`创造，赋想法以形`],[`<em>Learn</em><span>.</span>`,`学习，在未知中探索`],[`<em>Memories</em><span>.</span>`,`回忆，让时光停留`]],g=f(`.world`),_=f(`#menu`),v=f(`#directory`),y=f(`#intro`),b=f(`#sound`),x=f(`.explore`),S=()=>Math.max(0,m.indexOf(location.hash.slice(1))),C=S(),w,T=!1,E,D=!1,O=f(`.copy`),k=h.map(([e,t],n)=>{let r=n?O.cloneNode(!0):O;return n&&(r.querySelector(`h1`).innerHTML=e,r.querySelector(`.caption`).textContent=t,x.before(r)),r.dataset.position=Math.sign(n-C),r.setAttribute(`aria-hidden`,n!==C),r});try{w=i(f(`#light`),f(`.sculpture`),p,C)}catch(e){console.warn(`使用静态光带`,e)}var A=()=>{f(`#light`).hidden=!0,w=function(r,i){let a=document.createElement(`canvas`);a.width=1044,a.height=900,a.style.cssText=`position:absolute;inset:-15%;width:130%;height:130%`;let o=a.getContext(`2d`);if(!o)return;let s=new Map,c=i=>{if(s.has(i))return s.get(i);let c=n(e[i]);o.clearRect(0,0,1044,900),o.globalCompositeOperation=`lighter`,o.strokeStyle=[`#ffb357`,`#85dcff`,`#b2cfff`,`#ffa67e`][i],o.fillStyle=o.strokeStyle;for(let e=0;e<82;e++){o.beginPath(),o.lineWidth=e<4?8:1,o.globalAlpha=e<4?.07:.27;for(let n=0;n<t;n++){let t=n/359,[r,i,a,s]=c.slice(n*4,n*4+4),l=Math.sin(t*3.14)*(1.6+3.4*Math.sin(t*13+1))*Math.cos(e*3.76+t*6),u=122+8*(r+a*l),d=105+6.9*(i+s*l);o.lineTo(u,d),e%4==0&&o.fillRect(u+Math.sin(e*n*7.82)*(e+3),d+Math.cos(e*n*1.98)*(e+2),1.8,1.8)}o.stroke()}let l=a.cloneNode();return l.getContext(`2d`).drawImage(a,0,0),l.style.opacity=0,l.style.transition=`opacity .58s ease-in-out`,r.append(l),s.set(i,l),l},l=e=>{c(e).getBoundingClientRect();for(let[t,n]of s)n.style.opacity=Number(t===e)};return l(i),document.documentElement.classList.add(`lit`),{go:l,pause(){},trace(){}}}(f(`.sculpture`),C)};function j(e){T=e,g.classList.toggle(`open`,e),v.inert=!e;for(let t of[x,f(`.chapters`)])t.inert=e;_.setAttribute(`aria-expanded`,e),_.firstElementChild.textContent=e?`Close`:`Menu`,w?.pause(e),e||_.focus({preventScroll:!0})}function M(e,t=!0){C=e,g.dataset.page=m[e],document.querySelectorAll(`nav a`).forEach(t=>{t.hash===`#`+m[e]?t.setAttribute(`aria-current`,`page`):t.removeAttribute(`aria-current`)}),k.forEach((t,n)=>{t.dataset.position=Math.sign(n-e),t.setAttribute(`aria-hidden`,n!==e)});let n=matchMedia(`(pointer:coarse)`).matches;x.lastElementChild.textContent=e===3?`Back to start`:n?`Swipe to explore`:`Scroll to explore`,x.setAttribute(`aria-label`,e===3?`返回首页`:`探索下一章`),document.title=e?`LYL — `+k[e].querySelector(`h1`).textContent:`LYL — A world of my own.`,t&&(w?.go(e),e>0&&function(e){let t=[440,493.88,329.63][e];if(!t||!o||document.hidden||a?.ctx.state!==`running`)return;let{ctx:n,output:r}=a,i=n.currentTime;if(i-a.lastNote<.35)return;a.lastNote=i;let s=n.createOscillator(),c=n.createGain();s.frequency.value=t,c.gain.setValueAtTime(0,i),c.gain.linearRampToValueAtTime(.019,i+.16),c.gain.exponentialRampToValueAtTime(1e-5,i+3.4),s.connect(c),c.connect(r),s.start(i),s.stop(i+3.5)}(e-1))}function N(e,t=!1){T&&j(!1),e!==C&&(history[t?`replaceState`:`pushState`](null,``,`#`+m[e]),M(e))}w?f(`#light`).addEventListener(`webglcontextlost`,A,{once:!0}):A(),v.inert=!0,v.hidden=!1,_.onclick=()=>j(!T),document.querySelectorAll(`a[href^="#"]`).forEach(e=>{e.addEventListener(`click`,t=>{t.ctrlKey||t.metaKey||t.altKey||t.shiftKey||(t.preventDefault(),N(m.indexOf(e.hash.slice(1))))})}),window.addEventListener(`hashchange`,()=>{T&&j(!1),M(S())}),x.onclick=()=>N((C+1)%4),M(C,!1),b.onclick=async()=>{b.disabled=!0;let e=!D;D=await d(e),b.setAttribute(`aria-pressed`,String(D)),f(`#status`).textContent=D?`on`:e?`unavailable`:`off`,b.disabled=!1};var P;function F(e=!1){if(clearTimeout(E),y.hidden)return;g.inert=!1,w?.pause(!1),e||w?.trace();let t=()=>{let e=y.contains(document.activeElement);y.hidden=!0,e&&f(`.logo`).focus({preventScroll:!0})};if(e||p.matches)return P?.cancel(),t();P=y.animate([{opacity:1},{opacity:0}],{duration:530,fill:`forwards`}),P.onfinish=t}function I(){y.hidden=!1,y.getAnimations({subtree:!0}).forEach(e=>e.cancel()),g.inert=!0,w?.pause(!0);let e=f(`#ink`),t=f(`#stroke`).getTotalLength()+12;e.style.strokeDasharray=t,e.animate([{strokeDashoffset:t},{strokeDashoffset:0}],{duration:p.matches?0:1390,delay:120,fill:`both`,easing:`cubic-bezier(.46,0,.32,1)`}),f(`#intro p`).animate([{opacity:0,translate:`0 6px`},{opacity:1,translate:`0 0`}],{duration:p.matches?0:620,delay:p.matches?0:1210,fill:`both`}),E=setTimeout(()=>F(),p.matches?1300:2240);try{localStorage.setItem(`lyl:intro`,`seen`)}catch{}}f(`#replay`).onclick=()=>{N(0),I(),f(`#skip`).focus({preventScroll:!0})},f(`#skip`).onclick=()=>F(!0);var L=!1;try{L=localStorage.getItem(`lyl:intro`)===`seen`}catch{}function R(e){!T&&y.hidden&&N(Math.max(0,Math.min(3,C+e)),!0)}!L&&!p.matches&&C===0&&I(),p.addEventListener(`change`,()=>F(!0)),window.addEventListener(`keydown`,e=>{e.ctrlKey||e.metaKey||e.altKey||(e.key===`Escape`&&(T?j(!1):y.hidden?N(0):F(!0)),(e.key===`ArrowRight`||e.key===`ArrowDown`)&&R(1),(e.key===`ArrowLeft`||e.key===`ArrowUp`)&&R(-1))});var z=0,B=0,V=0,H=!1,U=0,W=0;window.addEventListener(`wheel`,e=>{if(e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||innerHeight<g.clientHeight||T||!y.hidden)return;let t=performance.now(),n=Math.sign(e.deltaY),r=Math.abs(e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),i=r>16&&r>U*1.75&&t-W>280;(t-B>145||n!==V||i)&&(z=0,H=!1),B=t,U=r,V=n,H||(z+=r)>=38&&(R(n),H=!0,W=t)},{passive:!0});var G,K=!1;function q(e){if(!G||K||innerHeight<g.clientHeight||e.touches.length>1)return;let t=G.clientX-e.changedTouches[0].clientX,n=G.clientY-e.changedTouches[0].clientY;Math.abs(n)>36&&Math.abs(n)>Math.abs(t)&&(R(Math.sign(n)),K=!0)}g.addEventListener(`touchstart`,e=>{G=e.touches.length===1?e.touches[0]:null,K=!1},{passive:!0}),g.addEventListener(`touchmove`,q,{passive:!0}),g.addEventListener(`touchend`,q,{passive:!0}),g.addEventListener(`touchcancel`,()=>{G=null},{passive:!0});