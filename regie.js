/* Regie für Deutsch Buddy: ein Bewegungssystem, zwölf Inszenierungen.
   Nur transform/opacity über WAAPI (läuft neben dem Hauptthread), nichts wartet auf eine Animation.
   Schwache Geräte werden erkannt und bekommen automatisch die leichte Fassung (nur kurze Wege, keine Teilchen). */
(function(){
'use strict';
var R=document.documentElement,W=window,TAU=Math.PI*2,OUT='cubic-bezier(.23,1,.32,1)',INOUT='cubic-bezier(.77,0,.175,1)';
var LIN=!!(W.CSS&&CSS.supports&&CSS.supports('animation-timing-function','linear(0,1)')),spC={};
function spring(b,d){
  var k=b+'/'+d;if(spC[k])return spC[k];
  var z=1-b,w=TAU/d,x=function(t){if(z>=1)return 1-Math.exp(-w*t)*(1+w*t);var q=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(q*t)+z*w/q*Math.sin(q*t))},T=d;
  while(T<d*3){var ok=true;for(var j=0;j<6;j++)if(Math.abs(1-x(T+j*d/12))>.005){ok=false;break}if(ok)break;T+=d/20}
  var p=[];for(var i=0;i<=30;i++)p.push(i===30?1:+x(T*i/30).toFixed(4));
  return spC[k]={e:LIN?'linear('+p.join(',')+')':(b>0?'cubic-bezier(.34,'+(1+b*2).toFixed(2)+',.64,1)':OUT),d:Math.round(T*1000)};
}
var lite=false;try{lite=sessionStorage.getItem('rgLite')==='1'}catch(e){}
var rm=W.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
function on(){return !(rm&&rm.matches)&&!!R.animate&&!document.hidden}
function key(){return R.dataset.skin||'standard'}
var stage=null;
function St(){if(!stage||!stage.isConnected){stage=document.createElement('div');stage.id='rgStage';stage.setAttribute('aria-hidden','true');document.body.appendChild(stage)}return stage}
function prop(css,fr,o){if(lite)return;var e=document.createElement('i');e.style.cssText=css;St().appendChild(e);var a=e.animate(fr,Object.assign({duration:600,easing:OUT,fill:'both'},o));a.onfinish=a.oncancel=function(){e.remove()}}
function rnd(a,b){return a+Math.random()*(b-a)}
var SH={dot:'border-radius:50%;',sq:'border-radius:2px;',bar:'border-radius:1px;',leaf:'border-radius:0 100% 0 100%;',petal:'border-radius:70% 20% 70% 40%;',
 star:'clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);',tri:'clip-path:polygon(50% 0,100% 85%,12% 100%);'};
function burst(x,y,p,mul){
  if(lite)return;var n=Math.round(p.n*(mul||1));
  for(var i=0;i<n;i++){
    var a=(p.a==null?-90:p.a)*Math.PI/180+((i+.5)/n-.5)*(p.sp||360)*Math.PI/180+rnd(-.16,.16),d=rnd(p.d[0],p.d[1])*(mul>1?1.5:1),s=rnd(p.s[0],p.s[1]),h=p.h?s*p.h:s,dx=Math.cos(a)*d+(p.w||0)*rnd(.4,1),dy=Math.sin(a)*d,g=p.g||0,rot=p.r?rnd(-p.r,p.r):0,al=p.al?a*180/Math.PI:0;
    prop('left:'+(x-s/2)+'px;top:'+(y-h/2)+'px;width:'+s+'px;height:'+h+'px;background:'+p.c[i%p.c.length]+';'+SH[p.f||'dot'],[
      {transform:'translate(0,0) rotate('+al+'deg) scale(.4)',opacity:1,easing:OUT},
      {transform:'translate('+dx*.8+'px,'+dy*.8+'px) rotate('+(al+rot*.5)+'deg) scale(1)',opacity:1,offset:.45,easing:g?'cubic-bezier(.4,0,.9,.6)':'ease-out'},
      {transform:'translate('+dx+'px,'+(dy+g)+'px) rotate('+(al+rot)+'deg) scale(.5)',opacity:0}],{duration:rnd(p.t*.8,p.t*1.15),easing:'linear'});
  }
}
function ring(x,y,r,c,w,t,dl){prop('left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border-radius:50%;border:'+w+'px solid '+c,[{transform:'scale(.15)',opacity:.9},{transform:'scale(1)',opacity:0}],{duration:t||460,delay:dl||0})}
function puff(x,y,r,c,t,dl,dy){prop('left:'+(x-r)+'px;top:'+(y-r)+'px;width:'+2*r+'px;height:'+2*r+'px;border-radius:50%;background:radial-gradient(circle,'+c+',transparent 68%)',[{transform:'scale(.3)',opacity:.9},{transform:'translateY('+(dy||0)+'px) scale(1)',opacity:0}],{duration:t||700,delay:dl||0})}
var B='var(--btn)',G='var(--good)';

/* in: Element beim Seitenwechsel · ci/co: Karte kommt/geht · fl: Aufdecken · no: Fehler-Bewegung
   ok: Teilchen am richtigen Feld · fin: Rundenende · sh: Blatt-Feder · rv: Themenwechsel */
var T={
/* Klar: wie Telegram selbst, seitliches Schieben, sofort da */
standard:{sp:[0,.34],st:16,fade:140,pr:.975,in:function(d){return 'translateX('+d*22+'px)'},ci:'translateX(38px)',co:'translateX(-46px) scale(.97)',fl:'scale(.985)',no:7,rv:'circle',
  ok:function(x,y){ring(x,y,26,G,2)},fin:{n:16,c:['#5b8def','#f2a93b','#8b6fe8','#3fbf7f'],f:'sq',d:[60,130],s:[7,11],g:90,r:260,t:1100}},
/* Tinte: Blätter auf einem Stapel, das alte rutscht schräg weg */
chatgpt:{sp:[0,.44],st:26,fade:200,pr:.985,in:function(){return 'translateY(10px)'},ci:'translateY(4px) scale(.965)',co:'translate(-70px,40px) rotate(-7deg)',fl:'perspective(900px) rotateX(-9deg)',no:4,rv:'fade',
  ok:function(x,y,r){prop('left:'+(r.left+16)+'px;top:'+(r.bottom-13)+'px;width:'+(r.width-32)+'px;height:2px;border-radius:2px;background:var(--text);transform-origin:0 50%',[{transform:'rotate(-.4deg) scaleX(0)',opacity:.8},{transform:'rotate(-.4deg) scaleX(1)',opacity:.8,offset:.6},{transform:'rotate(-.4deg) scaleX(1)',opacity:0}],{duration:620,easing:INOUT})},fin:{n:14,c:['#1c1a15','#8a8372','#c9a86a'],d:[40,120],s:[3,8],g:70,t:1100}},
/* Himmel: Karten steigen auf wie Ballons */
macos:{sp:[.16,.52],st:30,fade:220,pr:.96,in:function(){return 'translateY(22px) scale(.97)'},ci:'translateY(46px) scale(.94)',co:'translateY(-90px) scale(.92)',fl:'translateY(-6px)',no:6,rv:'up',
  ok:function(x,y){[20,30,24].forEach(function(r,i){puff(x+(i-1)*18,y,r,'rgba(130,185,255,.75)',720,i*50,-24)})},fin:{n:14,c:['#ffffff','#a9d0ff','#5b9bff','#ffd36b'],d:[60,140],s:[8,16],g:-70,sp:220,t:1300}},
/* Aurora: Lichtvorhänge, alles neigt sich leicht */
glow:{sp:[0,.56],st:34,fade:280,pr:.97,in:function(d){return 'skewY('+d*2+'deg) translateY(16px)'},ci:'skewX(-6deg) translateX(34px)',co:'skewX(6deg) translateX(-40px)',fl:'skewY(1deg)',no:5,rv:'right',
  ok:function(x,y){burst(x,y,{n:8,f:'bar',c:['#a78bfa','#5ef0c0','#7cb4ff'],d:[26,58],s:[3,4],h:7,sp:110,t:760})},fin:{n:18,f:'bar',c:['#a78bfa','#5ef0c0','#7cb4ff','#ff9de2'],d:[70,170],s:[4,6],h:8,sp:120,t:1400}},
/* Glas: Scheiben rasten von vorn ein, ein Glanz läuft darüber */
glas:{sp:[0,.42],st:20,fade:190,pr:.97,in:function(){return 'scale(1.045)'},ci:'scale(1.09)',co:'scale(.9)',fl:'scale(1.02)',no:5,rv:'circle',shine:1,
  ok:function(x,y){ring(x,y,30,'rgba(120,170,255,.8)',5,560)},fin:{n:12,c:['rgba(255,255,255,.95)','rgba(140,185,255,.9)'],d:[60,140],s:[6,16],g:20,t:1200}},
/* Weich: Flächen werden eingedrückt und kommen wieder hoch */
neu:{sp:[.12,.46],st:26,fade:220,pr:.95,in:function(){return 'scale(.955)'},ci:'scale(.9)',co:'scale(.88)',fl:'scale(.96)',no:4,rv:'circle',
  ok:function(x,y){ring(x,y,24,G,3,520);ring(x,y,38,G,1,640,70)},fin:{n:12,c:['#7f9cf5','#b7c4f9','#57c785'],d:[50,120],s:[9,15],g:40,t:1100}},
/* Wald: Karten fallen wie Blätter und schwingen aus */
wald:{sp:[.2,.6],st:34,fade:220,pr:.965,in:function(d,i){return 'translateY(18px) rotate('+(i%2?1.6:-1.6)+'deg)'},ci:'translateY(-34px) rotate(3deg)',co:'translate(46px,120px) rotate(16deg)',fl:'rotate(-1deg)',no:5,rv:'up',
  ok:function(x,y){burst(x,y,{n:8,f:'leaf',c:['#3d9a5f','#8cc79b','#d8b25c'],d:[26,56],s:[8,13],g:56,r:240,t:950})},fin:{n:20,f:'leaf',c:['#2f7d4f','#6db784','#d8b25c','#c9793c'],d:[70,170],s:[10,17],g:140,r:420,t:1700}},
/* Wüste: der Wind schiebt alles von links heran, Sand weht nach */
wueste:{sp:[0,.5],st:28,fade:200,pr:.975,in:function(){return 'translateX(-26px)'},ci:'translateX(-44px)',co:'translateX(80px) scale(1.04,.96)',fl:'translateX(5px)',no:6,rv:'right',
  ok:function(x,y){burst(x,y,{n:14,c:['#e0a458','#c96a2b','#f3d9a8'],d:[6,26],s:[2,4],w:80,t:760})},fin:{n:34,c:['#e0a458','#c96a2b','#f3d9a8'],d:[20,90],s:[3,6],w:170,t:1500}},
/* Sakura: Blüten sinken, Karten setzen sich sanft */
sakura:{sp:[.1,.62],st:36,fade:280,pr:.965,in:function(d,i){return 'translateY(-14px) rotate('+(i%2?-1:1)+'deg)'},ci:'translateY(-30px) rotate(-2deg)',co:'translate(-34px,96px) rotate(-11deg)',fl:'translateY(4px)',no:4,rv:'down',
  ok:function(x,y){burst(x,y,{n:7,f:'petal',c:['#ff9fbf','#ffd0de','#e2557f'],d:[20,46],s:[9,14],g:60,r:200,t:1150})},fin:{n:22,f:'petal',c:['#ff9fbf','#ffd0de','#f7b6cb','#e2557f'],d:[60,170],s:[10,18],g:160,r:320,t:2000}},
/* Mitternacht: Lichter gehen nacheinander an */
mitternacht:{sp:[0,.36],st:46,by:'rand',fade:340,pr:.97,in:function(){return 'scale(.985)'},ci:'scale(.97)',co:'scale(1.02)',fl:'scale(.99)',no:5,rv:'fade',
  ok:function(x,y){burst(x,y,{n:6,f:'star',c:['#ffb21a','#fff1c9'],d:[24,54],s:[8,15],t:760})},fin:{n:18,f:'star',c:['#ffb21a','#fff1c9','#ffffff'],d:[60,180],s:[8,22],t:1700}},
/* Kaffee: langsam, warm, Dampf steigt auf */
kaffee:{sp:[0,.62],st:36,fade:320,pr:.98,in:function(){return 'translateY(12px)'},ci:'translateY(20px)',co:'translateY(-26px)',fl:'translateY(-3px)',no:3,rv:'up',
  ok:function(x,y){[0,1,2].forEach(function(i){puff(x+(i-1)*10,y-6,15+i*4,'rgba(235,205,170,.6)',1000,i*110,-46)})},fin:{n:14,c:['#d09257','#f0dcc2','#8a5a33'],d:[50,120],s:[5,10],g:-60,sp:160,t:1500}},
/* Schiefer: harte Platten, kurzer Schlag, keine Nachschwingung */
schiefer:{sp:[0,.26],st:18,fade:70,pr:.98,in:function(){return 'translateY(-14px)'},ci:'translateY(-30px)',co:'translateY(130px)',fl:'translateY(3px)',no:8,rv:'down',
  ok:function(x,y){burst(x,y,{n:7,f:'tri',c:['#5b6470','#aab2bd','#2e343c'],d:[22,46],s:[7,13],g:36,r:200,t:460})},fin:{n:18,f:'tri',c:['#5b6470','#aab2bd','#2e343c'],d:[60,150],s:[10,20],g:120,r:340,t:1000}}
};
function th(){return T[key()]||T.standard}
function play(el,t,o){
  o=o||{};var c=th(),sp=o.sp||spring(c.sp[0],c.sp[1]),L=[],dl=o.delay||0;
  if(t)L.push(el.animate([{transform:t},{}],{duration:sp.d,easing:sp.e,delay:dl,fill:'backwards'}));
  if(!o.noFade&&c.fade)L.push(el.animate([{opacity:0},{}],{duration:Math.min(o.fade||c.fade,lite?120:999),easing:'ease-out',delay:dl,fill:'backwards'}));
  return L;
}
/* Bildrate mitmessen: zweimal hintereinander zäh → für diese Sitzung leichte Fassung */
var bad=0,watching=false;
function watch(){if(lite||watching)return;watching=true;var n=0,s=0,l=0;requestAnimationFrame(function f(t){if(l&&n>2&&t-l>30)s++;l=t;if(++n<20)requestAnimationFrame(f);else{watching=false;bad=s>6?bad+1:0;if(bad>1){lite=true;try{sessionStorage.setItem('rgLite','1')}catch(e){}}}})}

var ATOM='.dcard,.group,.tile,.topic,.acc-h,.title,.hello,.sticky,.row,.btn,.st,button,svg,form,table,.g-q';
function units(m){var o=[],H=innerHeight,k=key(),flat=k==='chatgpt'||k==='mitternacht';(function w(e,d){for(var c=e.firstElementChild;c&&o.length<34;c=c.nextElementSibling){var r=c.getBoundingClientRect();if(r.height<4||r.bottom<0)continue;if(r.top>H)return;if(d<4&&c.childElementCount>0&&(!c.matches(ATOM)||c.matches('.group')&&r.height>H*.5)&&!(flat&&c.matches('.tiles'))&&(r.height>150||c.matches('.tiles,.topics'))){w(c,d+1);continue}o.push({el:c,k:r.top*2+r.left*.15})}})(m,0);return o}
var run=[],last=0;
function stop(){run.forEach(function(a){try{a.cancel()}catch(e){}});run=[]}
function enter(m,dir){
  if(!on()||!m)return;stop();var c=th(),now=performance.now(),fast=now-last<500;last=now;
  var U=units(m);if(c.by==='rand')U.forEach(function(u){u.k=Math.random()});U.sort(function(a,b){return a.k-b.k});
  var st=Math.min(fast||lite?8:c.st,260/Math.max(1,U.length));
  U.forEach(function(u,i){run=run.concat(play(u.el,lite?'translateY(6px)':c.in(dir||1,i),{delay:Math.round(i*st)}))});
  if(!fast&&!lite)grow(m);watch();
}
function grow(m){var sp=spring(Math.min(.2,th().sp[0]+.06),.6),i=0;m.querySelectorAll('.lb-fill i,.lb-fill,.wk-bar i').forEach(function(e){if(e.matches('.lb-fill')&&e.firstElementChild)return;var r=e.getBoundingClientRect();if(!r.width||r.top>innerHeight)return;var v=!e.closest('.wk-bar');e.style.transformOrigin=v?'50% 100%':'0 50%';run.push(e.animate([{transform:v?'scaleY(.04)':'scaleX(.02)'},{}],{duration:sp.d,easing:sp.e,delay:120+i++*50,fill:'backwards'}))})}

/* Lernkarte: die alte fliegt als Kopie weg, die neue ist sofort bedienbar */
function snap(){var f=document.getElementById('flash'),s=document.getElementById('session');if(!on()||lite||!f||s.hidden||!f.offsetParent)return null;var r=f.getBoundingClientRect(),g=f.cloneNode(true);
  g.removeAttribute('id');g.classList.remove('flip');g.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});g.className+=' rgFly';g.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';return g}
function card(g){
  if(!on())return;var c=th(),f=document.getElementById('flash');if(!f||!f.offsetParent)return;
  if(g){document.getElementById('session').appendChild(g);g.animate([{opacity:1},{opacity:0}],{duration:110,easing:'ease-out',fill:'forwards'});var a=g.animate([{},{transform:c.co}],{duration:240,easing:'cubic-bezier(.2,.4,.6,1)',fill:'forwards'});a.onfinish=a.oncancel=function(){g.remove()}}
  play(f,lite?'translateY(8px)':c.ci,{fade:140,delay:g?70:0});
  var i=0;document.querySelectorAll('#optionen:not([hidden]) .opt,#artikelBox:not([hidden]) .art-btn').forEach(function(e){play(e,lite?null:c.in(1,i),{delay:70+i++*Math.min(28,c.st),fade:140})});
}
function flip(f){if(on())play(f,th().fl,{noFade:true});var a=document.getElementById('antwortText');if(on()&&a)play(a,'translateY(8px)',{fade:180})}
function mid(e){var r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,r:r}}
function answer(ok,combo){
  if(!on())return;var c=th(),e=document.querySelector(ok?'#optionen:not([hidden]) .opt.ok,#artikelBox:not([hidden]) .art-btn.ok,.g-opts .opt.ok':'#optionen:not([hidden]) .opt.no,#artikelBox:not([hidden]) .art-btn.no,.g-opts .opt.no')||document.getElementById('ergebnis')||document.getElementById('flash');
  if(!e||!e.getClientRects().length)e=document.querySelector('#gFb')||document.getElementById('flash');if(!e||!e.getClientRects().length)return;
  if(ok){var p=mid(e),ic=e.querySelector('svg');if(ic)p=Object.assign(mid(ic),{r:p.r});e.animate([{transform:'scale(.97)'},{transform:'none'}],{duration:spring(.35,.4).d,easing:spring(.35,.4).e});if(R.dataset.rgfx!=='aus'&&!lite){c.ok(p.x,p.y,p.r);if(combo&&combo%5===0)burst(innerWidth/2,innerHeight*.35,c.fin,.8)}}
  else{var n=c.no;e.animate([{transform:'none'},{transform:'translateX('+-n+'px)'},{transform:'translateX('+n*.8+'px)'},{transform:'translateX('+-n*.5+'px)'},{transform:'translateX('+n*.25+'px)'},{transform:'none'}],{duration:key()==='schiefer'?240:340,easing:'ease-out'})}
}
/* Nach der Antwort treten falsche Felder zurück, Erklärung und Beispiel rücken ins Bild */
function tidy(box,after){
  var d=[].filter.call(box.querySelectorAll('.opt.dim'),function(e){return e.offsetParent});if(!d.length)return;
  var mv=[].filter.call(box.querySelectorAll('.opt:not(.dim)'),function(e){return e.offsetParent});if(after&&after.offsetParent)mv.push(after);
  var a=mv.map(function(e){return e.getBoundingClientRect().top});d.forEach(function(e){e.classList.add('weg')});
  var b=mv.map(function(e){return e.getBoundingClientRect().top});if(!on())return;var sp=spring(0,.36);
  mv.forEach(function(e,i){if(Math.abs(a[i]-b[i])>1)e.animate([{transform:'translateY('+(a[i]-b[i])+'px)'},{transform:'none'}],{duration:sp.d,easing:sp.e})});
}
function finish(fr,el){if(!on())return;var c=th(),e=document.getElementById('ende'),i=0;[].forEach.call(e.children,function(x){if(x.getClientRects().length)play(x,c.in(1,i),{delay:i++*70})});if(lite||fr<.6)return;var p=mid(el||e);setTimeout(function(){burst(p.x,p.y,c.fin,fr>=.9?1.6:1);if(fr>=.9)setTimeout(function(){burst(p.x-70,p.y+30,c.fin,.7);burst(p.x+70,p.y+30,c.fin,.7)},220)},480)}
function open(s){if(!on()){return}var c=th(),sp=spring(0,Math.min(.46,c.sp[1]));s.animate([{transform:'translateY(36px)',opacity:0},{}],{duration:sp.d,easing:sp.e});var b=s.querySelector('.s-top');if(b)play(b,'translateY(-12px)',{delay:60})}
function pop(e){if(!on()||!e)return;var sp=spring(.45,.42);e.animate([{transform:'scale(.6)'},{transform:'none'}],{duration:sp.d,easing:sp.e});if(e.classList.contains('on')&&!lite){var p=mid(e);burst(p.x,p.y,{n:6,f:'star',c:['#f5b301','#ffe08a'],d:[16,30],s:[5,9],t:480})}}
function tab(b){if(!on()||!b)return;var s=b.querySelector('svg'),c=th();if(s)play(s,key()==='standard'||key()==='schiefer'?'scale(.8)':'translateY(5px) scale(.82)',{noFade:true,sp:spring(Math.max(.3,c.sp[0]),.4)})}

/* Blätter: Feder rein, zurück nach unten, am Griff ziehbar */
function sheetIn(r,s){if(!on())return;var c=th(),sp=spring(0,Math.max(.36,Math.min(.5,c.sp[1])));s.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:sp.d,easing:sp.e});r.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'})}
function sheetOut(r,s,body,from){
  /* Nur eine Kopie bewegt sich: manche Blätter leihen sich echte Elemente der Seite und geben sie beim Schließen zurück */
  if(!on()||lite||!s.offsetHeight||body.getElementsByTagName('*').length>700)return;var h=s.offsetHeight,g=s.cloneNode(false),bg=document.createElement('div');g.removeAttribute('id');g.removeAttribute('role');g.removeAttribute('aria-modal');g.style.cssText='height:'+h+'px;overflow:hidden;max-height:none';
  var st=s.scrollTop,inr=document.createElement('div');inr.style.transform='translateY('+-st+'px)';inr.appendChild(body.cloneNode(true));g.appendChild(inr);inr.querySelectorAll('[id]').forEach(function(e){e.removeAttribute('id')});
  bg.className='backdrop rgGone';bg.setAttribute('aria-hidden','true');bg.inert=true;bg.appendChild(g);document.body.appendChild(bg);
  g.animate([{transform:'translateY('+(from||0)+'px)'},{transform:'translateY(100%)'}],{duration:230,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'});
  var a=bg.animate([{opacity:1},{opacity:0}],{duration:230,easing:'ease-in',fill:'forwards'});a.onfinish=a.oncancel=function(){bg.remove()};
}
function drag(r,s,close){
  var d=null;
  s.addEventListener('touchstart',function(e){var t=e.target;if(e.touches.length!==1||s.scrollTop>0||(t.closest&&!t.closest('.grip,.sheet-h'))||(t.closest&&t.closest('button')))return;d={y:e.touches[0].clientY,t:e.timeStamp,p:0,v:0,l:e.touches[0].clientY,lt:e.timeStamp}},{passive:true});
  s.addEventListener('touchmove',function(e){if(!d)return;var y=e.touches[0].clientY,p=y-d.y;if(p<0)p=p/6;if(e.cancelable)e.preventDefault();d.v=(y-d.l)/Math.max(1,e.timeStamp-d.lt);d.l=y;d.lt=e.timeStamp;d.p=p;s.style.transform='translateY('+p+'px)'},{passive:false});
  function end(){if(!d)return;var q=d;d=null;s.style.transform='';if(q.p>110||q.v>.55&&q.p>16){close(q.p)}else if(on()&&q.p){var sp=spring(0,.34);s.animate([{transform:'translateY('+q.p+'px)'},{transform:'none'}],{duration:sp.d,easing:sp.e})}}
  s.addEventListener('touchend',end);s.addEventListener('touchcancel',end);
}
/* Themenwechsel: das neue Thema zieht in seiner eigenen Art auf */
var pt={x:innerWidth/2,y:innerHeight/2},ready=false,busy=false;
addEventListener('pointerdown',function(e){pt.x=e.clientX;pt.y=e.clientY},{capture:true,passive:true});
function sync(){var c=th(),sp=spring(Math.min(.4,c.sp[0]+.1),.34);R.style.setProperty('--pr',c.pr);R.style.setProperty('--pre',sp.e);R.style.setProperty('--prd',sp.d+'ms')}
function theme(fn){
  if(!ready||!on()||lite||busy||!document.startViewTransition){fn();sync();return}
  var x=pt.x,y=pt.y,w=innerWidth,h=innerHeight,v;busy=true;R.classList.add('rgVT');
  try{v=document.startViewTransition(function(){fn();sync()})}catch(e){busy=false;R.classList.remove('rgVT');fn();sync();return}
  v.ready.then(function(){var r=Math.hypot(Math.max(x,w-x),Math.max(y,h-y)),q={circle:['circle(0px at '+x+'px '+y+'px)','circle('+r+'px at '+x+'px '+y+'px)'],down:['inset(0 0 100% 0)','inset(0 0 0 0)'],up:['inset(100% 0 0 0)','inset(0 0 0 0)'],right:['inset(0 100% 0 0)','inset(0 0 0 0)']}[th().rv],o={duration:q?480:280,easing:q?INOUT:'ease-out',pseudoElement:'::view-transition-new(root)',fill:'both'};R.animate(q?{clipPath:q}:{opacity:[0,1]},o)}).catch(function(){});
  var end=function(){busy=false;R.classList.remove('rgVT')};v.finished.then(end,end);
}
function start(m){sync();ready=true;enter(m,1)}
W.RG={enter:enter,snap:snap,card:card,flip:flip,answer:answer,tidy:tidy,finish:finish,open:open,pop:pop,tab:tab,sheetIn:sheetIn,sheetOut:sheetOut,drag:drag,theme:theme,start:start,themes:Object.keys(T),lite:function(v){if(v!=null)lite=v;return lite}};
})();
