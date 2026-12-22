(()=>{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,fase=(p,a,b)=>{const t=lim((p-a)/(b-a));return t*t*(3-2*t)};

/* Lua: a superficie e calculada uma vez em uma textura e depois so gira */
const caixa=$('#lua'),cv=$('canvas',caixa);let desenha=null;
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
if(gl)try{
 const V='attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}';
 const T=`precision highp float;varying vec2 u;
 vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i).x,h3(i+vec3(1,0,0)).x,f.x),mix(h3(i+vec3(0,1,0)).x,h3(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h3(i+vec3(0,0,1)).x,h3(i+vec3(1,0,1)).x,f.x),mix(h3(i+vec3(0,1,1)).x,h3(i+vec3(1,1,1)).x,f.x),f.y),f.z);}
 float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
 float cr(vec3 p){vec3 i=floor(p),f=fract(p);float o=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),h=h3(i+g);float q=h3(i+g+17.).x;if(q<.45)continue;float r=.07+.42*h.z*h.z*h.z,d=length(g+h*.7+.15-f)/r;o+=smoothstep(.55,1.,d)*(1.-smoothstep(1.,1.9,d))*.38-(1.-smoothstep(.2,1.,d))*.42;}return o;}
 void main(){float lo=u.x*3.14159265,la=u.y*1.57079633;vec3 s=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));
 float m=smoothstep(.36,.6,fbm(s*1.6+3.+fbm(s*3.)*.7));float g=fbm(s*9.)*.5+fbm(s*30.)*.45;
 float c=cr(s*2.6)*.4+cr(s*6.+4.)*.35+cr(s*14.+9.)*.35;gl_FragColor=vec4(clamp(.02+m*.5+g*.45+c*.42,0.,1.));}`;
 const F=`precision highp float;varying vec2 u;uniform sampler2D t;uniform float a;
 void main(){vec2 q=u*1.6;float r=length(q);vec3 col=vec3(0.);float al=0.;
 float halo=exp(-(max(r,1.)-1.)*7.)*.55*(1.-smoothstep(1.3,1.6,r));
 if(r<1.01){float z=sqrt(max(0.,1.-r*r));vec3 s=vec3(q,z);float i=.28;s.xy=mat2(cos(i),sin(i),-sin(i),cos(i))*s.xy;
 float lo=atan(s.x,s.z)+a,la=asin(clamp(s.y,-1.,1.));vec2 k=vec2(fract(lo/6.2831853+.5),la/3.14159265+.5);
 float v=texture2D(t,k).r;float e=v-texture2D(t,k+vec2(.0022,-.0022)).r;v=clamp(v+e*1.5,0.,1.);
 float luz=.5+.5*max(0.,dot(vec3(q,z),normalize(vec3(-.35,.45,.8))));
 col=mix(vec3(.2,.0,.005),vec3(1.,.13,.08),v)*luz*1.12+vec3(.55,.02,.01)*pow(1.-z,3.)*.7;al=1.-smoothstep(.995,1.01,r);}
 vec3 hc=vec3(.95,.06,.03);gl_FragColor=vec4(col*al+hc*halo*(1.-al),al+halo*(1.-al));}`;
 const prog=(f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,f]].forEach(([k,c])=>{const s=gl.createShader(k);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);gl.attachShader(p,s)});gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return p};
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2048,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);
 gl.useProgram(prog(T));gl.viewport(0,0,2048,1024);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);const p=prog(F),ua=gl.getUniformLocation(p,'a');gl.useProgram(p);gl.viewport(0,0,900,900);
 desenha=a=>{gl.uniform1f(ua,a);gl.drawArrays(gl.TRIANGLES,0,3)};desenha(2);
}catch(e){console.warn(e);desenha=null}
if(!desenha)caixa.classList.add('simples');
const RAIO=900/3.2; /* raio da lua dentro do canvas, em px */

/* Entradas */
$$('section').forEach(s=>$$('.sobe',s).forEach((e,i)=>e.style.setProperty('--i',i%5)));
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('v');io.unobserve(e.target)}}),{threshold:.12});
$$('.sobe,footer').forEach(e=>io.observe(e));
/* a figura comeca recortada: observar o conteiner */
const io2=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting)$('.abre',e.target).classList.add('v')}),{threshold:.15});io2.observe($('.bio'));

/* Sets */
const sets=$$('.sets a'),disco=$('.disco'),player=$('.player');let tocando=false,atual=sets[0],w=null;sets[0].classList.add('on');
const api=()=>window.SC&&SC.Widget?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://w.soundcloud.com/player/api.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const toca=a=>{atual=a;sets.forEach(x=>x.classList.toggle('on',x===a));
 player.innerHTML=`<iframe title="Player do SoundCloud: ${a.textContent}" allow="autoplay" src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F${a.dataset.id}&color=%23d91410&auto_play=true&show_comments=false&hide_related=true"></iframe>`;
 api().then(()=>{w=SC.Widget($('iframe',player));w.bind(SC.Widget.Events.PLAY,()=>{tocando=true;disco.setAttribute('aria-label','Pausar o set')});[SC.Widget.Events.PAUSE,SC.Widget.Events.FINISH].forEach(e=>w.bind(e,()=>{tocando=false;disco.setAttribute('aria-label','Tocar o set selecionado')}))}).catch(()=>{})};
sets.forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();toca(a)}));
disco.addEventListener('click',()=>w?w.toggle():toca(atual));

/* Galeria: abre item a item e amplia ao toque */
/* o item comeca recortado, entao quem e observado e a imagem dentro dele, pela posicao */
const gal=$$('.galeria li'),luz=$('#luz'),gi=$('img',luz);let gn=0,tx0=0;
gal.forEach((e,i)=>e.style.setProperty('--i',i%3));
const revela=()=>{for(const e of gal)if(!e.classList.contains('v')&&e.getBoundingClientRect().top<innerHeight*.9)e.classList.add('v')};
addEventListener('scroll',revela,{passive:true});addEventListener('resize',revela);revela();
const abre=n=>{gn=(n+gal.length)%gal.length;const o=$('img',gal[gn]);gi.src=o.src;gi.alt=o.alt;if(!calmo&&gi.animate)gi.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.2,.8,.2,1)'})};
if(luz.showModal){gal.forEach((e,i)=>$('button',e).addEventListener('click',()=>{luz.showModal();abre(i)}));
 $('.ant').addEventListener('click',()=>abre(gn-1));$('.prox').addEventListener('click',()=>abre(gn+1));$('.fecha',luz).addEventListener('click',()=>luz.close());
 luz.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')abre(gn-1);if(e.key==='ArrowRight')abre(gn+1)});
 luz.addEventListener('touchstart',e=>{tx0=e.touches[0].clientX},{passive:true});luz.addEventListener('touchend',e=>{const v=e.changedTouches[0].clientX-tx0;if(Math.abs(v)>50)abre(gn+(v<0?1:-1))},{passive:true})}

/* Contratar: o numero so aparece na janela */
const jan=$('#contratar'),cop=$('[data-copiar]');
if(jan.showModal){$$('[data-contratar]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();jan.showModal()}));
 $('.fecha',jan).addEventListener('click',()=>jan.close());jan.addEventListener('click',e=>{if(e.target===jan)jan.close()});
 cop.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(cop.dataset.copiar);cop.textContent='Número copiado'}catch{const r=document.createRange();r.selectNodeContents($('.numero'));getSelection().removeAllRanges();getSelection().addRange(r);cop.textContent='Número selecionado'}setTimeout(()=>cop.textContent='Copiar número',2500)})}

/* Medidas e trajeto da lua: cada parada e [rolagem, x, y, raio] */
let W,H,R=[],cenas={},faixas=[],paradas=[];const cab=$('header');
const topoDe=e=>e.getBoundingClientRect().top+scrollY;
function mede(){W=document.documentElement.clientWidth;H=innerHeight;const mob=W<=800;
 $$('[data-cena]').forEach(e=>cenas[e.dataset.cena]={t:topoDe(e),h:e.offsetHeight});
 faixas=$$('.faixa').map(e=>({e,d:mob?+e.dataset.dir:-1,t:topoDe(e),h:e.offsetHeight,sobra:(mob?e.scrollWidth:e.parentNode.offsetWidth)-W}));
 const po=$('.portal'),pw=po.offsetWidth,py=po.offsetTop;
 const c=cenas.capa,cf=c.t+c.h-H,bio=topoDe($('.bio')),bh=$('.bio').offsetHeight,s=cenas.som,en=cenas.ensaio,ef=en.t+en.h-H,ca=topoDe($('.cabine')),co=topoDe($('.contato'));
 const rs=disco.offsetWidth*.187,dx=disco.offsetLeft+disco.offsetWidth/2,dy=disco.offsetTop+disco.offsetHeight/2;
 const capa=mob?[W*.56,py-tetti.offsetWidth*.533,Math.min(W*.44,tetti.offsetWidth*.32)]:[W*.5,py-pw*.1,pw*.27];
 const cheio=Math.hypot(W,H)*.56;
 paradas=calmo?[[0,...capa]]:[[0,...capa],[cf*.35,W/2,capa[1],capa[2]*1.15],[cf*.72,W/2,H/2,cheio],[cf*.95,W/2,H/2,cheio*1.05],[bio+bh*.1,mob?W*.85:W*.93,H*.12,mob?W*.3:H*.24]];
 if(!calmo){if(mob)paradas.push([s.t-H*.5,dx,dy+H*.5,rs],[s.t+dy+H*.1,dx,-H*.1,rs]);else paradas.push([s.t-H*.35,dx,dy+H*.35,rs],[s.t,dx,dy,rs],[s.t+s.h-H,dx,dy,rs]);
 paradas.push([en.t,W/2,mob?H*.42:H*.44,mob?W*.46:H*.4],[ef,W/2,mob?H*.42:H*.42,mob?W*.62:H*.52],[ca+H*.1,W*.86,H*.16,mob?W*.18:H*.17],[topoDe($('.galeria'))-H*.05,mob?W*.8:W*.82,H*.2,mob?W*.2:H*.2],[co-H*.6,W*.75,H*1.3,H*.2],[co+H*.1,mob?W*.7:W*.76,mob?H*.66:H*.36,mob?W*.3:H*.27]);}
 paradas.sort((a,b)=>a[0]-b[0]);const dpr=Math.min(2,devicePixelRatio||1);pc.width=W*dpr;pc.height=H*dpr;px.setTransform(dpr,0,0,dpr,0,0)}
const lua=y=>{const P=paradas;if(y<=P[0][0])return P[0].slice(1);for(let i=1;i<P.length;i++)if(y<P[i][0]){const a=P[i-1],b=P[i],l=(y-a[0])/(b[0]-a[0]);
 /* no trecho em que o vinil rola junto, o trajeto precisa ser linear */
 const t=Math.abs(a[3]-b[3])<.5?l:l*l*(3-2*l);return[1,2,3].map(k=>mix(a[k],b[k],t))}return P[P.length-1].slice(1)};

/* Petalas */
const pc=$('#petalas'),px=pc.getContext('2d');const pet=Array.from({length:innerWidth<800?12:34},()=>({x:Math.random(),y:Math.random(),z:.4+Math.random(),a:Math.random()*6,v:.4+Math.random()}));
const petalas=(t,dt,vel)=>{px.clearRect(0,0,W,H);for(const p of pet){p.y+=(dt*.035*p.v+vel*-.00012)*p.z;p.x+=dt*.018*Math.sin(t*.6+p.a)+dt*.012;if(p.y>1.05)p.y=-.05;if(p.y<-.06)p.y=1.04;if(p.x>1.05)p.x=-.05;
 px.save();px.translate(p.x*W,p.y*H);px.rotate(p.a+t*.5*p.v);const g=p.z*(W<800?.65:1);px.scale(g,g*(.35+.65*Math.abs(Math.sin(t*p.v+p.a))));px.fillStyle=p.z>.9?'#e3211b':'#8c0f0f';px.beginPath();px.moveTo(0,-8);px.bezierCurveTo(8,-6,7,5,0,8);px.bezierCurveTo(-7,5,-8,-6,0,-8);px.fill();px.restore()}};

const nome=$('.capa .nome'),tetti=$('.tetti'),h1=$('.sociais'),onde=$('.onde'),frase=$('.frase'),fr=$$('span',frase),pinh=$('.pinheiro'),poses=$$('.poses img'),portais=$('.portais'),vinil=$('svg',disco);
let y=scrollY,ant=scrollY,giro=2,ang=0,mx=0,my=0,sx=0,sy=0,ult=0;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/H-.5}},{passive:true});
function quadro(ms){const t=ms/1000,dt=Math.min(.05,t-ult||.016);ult=t;const alvo=scrollY,vel=alvo-y;y=Math.abs(vel)<.3?alvo:y+vel*(1-Math.exp(-dt*14));sx+=(mx-sx)*.06;sy+=(my-sy)*.06;
 if(Math.abs(alvo-ant)>6){cab.classList.toggle('some',alvo>ant&&alvo>H*.5);ant=alvo}
 const c=cenas.capa,p=lim((y-c.t)/(c.h-H));
 if(p<1){const z=Math.exp(fase(p,0,.5)*3.6);const za=fase(p,0,.32);nome.style.transform=`translate(${-.2175*nome.clientWidth*za}px,${-za*H*.12}px) scale(${z})`;nome.style.fill=`rgb(${mix(mix(248,217,fase(p,.01,.1)),46,fase(p,.12,.36))},${mix(mix(240,20,fase(p,.01,.1)),3,fase(p,.12,.36))},${mix(mix(240,16,fase(p,.01,.1)),5,fase(p,.12,.36))})`;nome.style.visibility=p>.5?'hidden':'';
  const f=fase(p,.12,.55);tetti.style.transform=`translate(${sx*-14}px,${sy*-8}px) scale(${1+f*1.3})`;tetti.style.opacity=1-fase(p,.34,.52);
  h1.style.opacity=onde.style.opacity=p>0?1-fase(p,.02,.12):'';h1.style.visibility=onde.style.visibility=p>.13?'hidden':'';
  pinh.style.transform=`translate(${sx*24}px,${sy*14}px) scale(${1.05+fase(p,0,.6)*1.2})`;pinh.style.opacity=1-fase(p,.35,.6);
  frase.style.opacity=p>.55?1:0;fr.forEach((e,i)=>{const k=fase(p,.56+i*.06,.74+i*.06);e.style.transform=`translateY(${(1-k)*50}px)`;e.style.opacity=k})}
 /* a lua acompanha sem atraso para casar com o vinil */
 const[lx,ly,lr]=lua(alvo===y?y:mix(y,alvo,cenas.som&&Math.abs(alvo-cenas.som.t)<H*1.3?1:0));const solta=lr<H*.7&&!(alvo>cenas.som.t-H*.5&&alvo<cenas.som.t+cenas.som.h-H*.6)?1:0;
 caixa.style.transform=`translate3d(${lx+solta*sx*30}px,${ly+solta*(Math.sin(t*.7)*8+sy*20)}px,0) scale(${lr/RAIO})`;
 caixa.style.opacity=1-.42*lim((lr-H*.62)/(H*.3));giro+=dt*(tocando?1.1:.14)+vel*.0004;if(desenha)desenha(giro);petalas(t,dt,vel);
 ang+=dt*(tocando?200:14)+vel*.05;vinil.style.transform=`rotate(${ang}deg)`;
 const e=cenas.ensaio,q=lim((y-e.t)/(e.h-H)),k=Math.min(2,Math.floor(q*3));poses.forEach((im,i)=>{im.classList.toggle('on',i===k)});$('.poses').style.scale=1+((q*3)%1)*.05;
 for(const f of faixas){const g=lim((y+H-f.t)/(H+f.h));f.e.style.transform=`translate3d(${-(f.d<0?g:1-g)*f.sobra}px,0,0)`}
 const pr=portais.parentNode.getBoundingClientRect();if(pr.top<H)portais.style.transform=`scale(${1.35-.35*lim(1-pr.top/H)}) translate(${sx*20}px,${sy*12}px)`;
 requestAnimationFrame(quadro)}
mede();addEventListener('resize',mede);addEventListener('load',mede);document.fonts&&document.fonts.ready.then(mede);new ResizeObserver(mede).observe(document.body);
if(calmo){const[a,b,c]=paradas[0];caixa.style.transform=`translate3d(${a}px,${b}px,0) scale(${c/RAIO})`;poses[0].classList.add('on');addEventListener('scroll',()=>caixa.style.visibility=scrollY>H*.6?'hidden':'',{passive:true})}else requestAnimationFrame(quadro);
})();
