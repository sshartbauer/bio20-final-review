/* Shared player for the BIOSC-020 animation pages.
   Anim.start({title, back, scene:svgElementId, steps:[{t,c,ms}], apply(i,instant), onSpeed(k)})
   Page supplies the drawing in <div class="stage"> and apply(); the player supplies everything else. */
(function(){
  var KEY="bio20-final-v1",SET={};
  try{SET=(JSON.parse(localStorage.getItem(KEY)||"{}")||{}).set||{}}catch(e){}
  var h=document.documentElement;
  if(SET.theme&&SET.theme!=="auto")h.setAttribute("data-theme",SET.theme);
  if(SET.size)h.setAttribute("data-size",SET.size);
  var sysRed=(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||SET.motion==="reduce"||SET.theme==="lowstim";
  var forceOn=false;try{forceOn=sessionStorage.getItem("bio20-anim-motion")==="on"||/[?&]motion=on/.test(location.search)}catch(e){forceOn=/[?&]motion=on/.test(location.search)}
  var reduced=sysRed&&!forceOn;document.documentElement.setAttribute("data-motion",reduced?"reduce":"on");
  var SPEEDS=[["\uD83D\uDC22 Slow",1.6],["\uD83D\uDEB6 Normal",1],["\uD83D\uDC07 Fast",.6],["\u221E Continuous",1]];
  function $(id){return document.getElementById(id)}
  function el(tag,attrs,txt){var e=document.createElement(tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;return e}
  window.Anim={reduced:reduced,speed:1,cont:false,loop:false,dir:1,
  start:function(cfg){
    if(sysRed&&!forceOn){var tp=document.querySelector(".top");if(tp){var mb=document.createElement("button");mb.type="button";mb.className="motionbtn";mb.textContent="Motion is off. Tap to turn it on";mb.addEventListener("click",function(){try{sessionStorage.setItem("bio20-anim-motion","on")}catch(e){}location.href=location.pathname+"?motion=on"});tp.appendChild(mb);window.__mb=mb}}
    
    var S=cfg.steps,cur=0,playing=false,timer=null,wrapping=false;Anim.info={n:S.length,sec:Math.round(S.reduce(function(t,x){return t+(x.ms||5200)},0)/1000)};
    document.title=cfg.title;
    $("ttl").textContent=cfg.title;
    var back=$("back");back.href=cfg.back||"./";try{var rr=JSON.parse(localStorage.getItem("bio20-ret")||"null");if(rr&&rr.h&&Date.now()-rr.t<432e5)back.href=(cfg.back||"./")+rr.h}catch(e){}
    /* controls */
    var ctl=$("ctl");
    var IC={prev:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 5h3v14H6zM20 5v14L10 12z" fill="currentColor"/></svg>',next:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5h3v14h-3zM4 5v14l10-7z" fill="currentColor"/></svg>',play:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',loop:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 11V9a3 3 0 0 1 3-3h10M14 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H7M10 21l-3-3 3-3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',pause:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>'};
    function ib(id,k,label){var b=el("button",{type:"button",id:id,"aria-label":label,title:label});b.innerHTML=IC[k];return b}
    function setPlayIcon(p){bPlay.innerHTML=IC[p?"pause":"play"];var l=p?"Pause":"Play";bPlay.setAttribute("aria-label",l);bPlay.setAttribute("title",l)}
    var bPrev=ib("prev","prev","Back one step"),bPlay=ib("play","play","Play"),bNext=ib("next","next","Next step"),bLoop=ib("loop","loop","Loop: off. Tap to repeat the animation.");bLoop.setAttribute("aria-pressed","false");
    var SX=[-.25,.25,.5,.75,1,1.25,1.5,1.75,2,"c"],SI=4,sel=el("button",{type:"button",id:"spd","aria-haspopup":"menu","aria-expanded":"false"});
    function sxl(v){return v==="c"?"\u221E":(v+"x")}
    function sxn(v){return v==="c"?"Continuous (no pauses)":(v<0?"Reverse, "+(-v)+"x speed":v+"x speed")}
    function paintSpd(){sel.textContent=sxl(SX[SI]);var l="Speed: "+sxn(SX[SI])+". Tap to change.";sel.setAttribute("aria-label",l);sel.setAttribute("title",l)}
    paintSpd();
    var menu=el("div",{class:"spdmenu",role:"menu",hidden:""});
    SX.forEach(function(v,k){var it=el("button",{type:"button",role:"menuitemradio","aria-checked":String(k===SI)},sxn(v));it.addEventListener("click",function(){chooseSpd(k)});menu.appendChild(it)});
    document.body.appendChild(menu);
    function closeMenu(){menu.hidden=true;sel.setAttribute("aria-expanded","false")}
    function openMenu(){var r=sel.getBoundingClientRect();menu.hidden=false;sel.setAttribute("aria-expanded","true");var w=menu.offsetWidth,l=Math.max(6,Math.min(innerWidth-w-6,r.left));menu.style.left=l+"px";menu.style.top=(r.bottom+4)+"px";[].forEach.call(menu.children,function(c,k){c.setAttribute("aria-checked",String(k===SI))});var cur=menu.children[SI];if(cur)cur.focus()}
    function chooseSpd(k){SI=k;var v=SX[k];Anim.cont=v==="c";Anim.dir=(v!=="c"&&v<0)?-1:1;Anim.speed=v==="c"?1:1/Math.abs(v);paintSpd();closeMenu();sel.focus();reserve();setText(cur);cap.style.opacity=1;h.style.setProperty("--spd",String(Anim.speed));if(cfg.onSpeed)cfg.onSpeed(Anim.speed);if(playing)schedule()}
    sel.addEventListener("click",function(e){e.stopPropagation();if(menu.hidden)openMenu();else closeMenu()});
    document.addEventListener("click",function(e){if(!menu.hidden&&!menu.contains(e.target)&&e.target!==sel)closeMenu()});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden){closeMenu();sel.focus()}});
    [bPrev,bPlay,bLoop,bNext,sel].forEach(function(b){ctl.appendChild(b)});
    var dots=$("dots"),dotEls=[];var bar=el("div",{class:"bar"});ctl.parentNode.insertBefore(bar,ctl);bar.appendChild(ctl);bar.appendChild(dots);
    S.forEach(function(s,i){var b=el("button",{type:"button","aria-label":"Go to step "+(i+1)+": "+s.t},String(i+1));b.addEventListener("click",function(){pause();go(i)});dots.appendChild(b);dotEls.push(b)});
    var dt0=document.querySelector("details");if(dt0)dt0.parentNode.removeChild(dt0);
    function mark(){dotEls.forEach(function(b,i){b.className=i===cur?"on":"";if(i===cur)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});bPrev.disabled=cur===0;var ad=dotEls[cur];if(ad&&ad.scrollIntoView&&dots.scrollWidth>dots.clientWidth+2){dots.scrollLeft=ad.offsetLeft-dots.clientWidth/2+ad.offsetWidth/2}}
    var cap=$("cap"),stg=document.querySelector(".stage"),ft=null,ot=null;
    var body=el("div",{class:"body"});if(stg){var sv0=stg.querySelector("svg");if(sv0&&sv0.viewBox&&sv0.viewBox.baseVal&&sv0.viewBox.baseVal.height)stg.style.setProperty("--ar",String(cfg.aspect||sv0.viewBox.baseVal.width/sv0.viewBox.baseVal.height))}if(stg&&cap){stg.parentNode.insertBefore(body,stg);body.appendChild(cap);body.appendChild(stg)}
    var sov=el("button",{type:"button",class:"startbtn","aria-label":"Play the animation"},"\u25B6  Press Play to start");
    if(stg)stg.appendChild(sov);
    function hideStart(){if(sov.parentNode){sov.parentNode.removeChild(sov)}}
    sov.addEventListener("click",function(){hideStart();play()});
    cap.setAttribute("data-pos",cfg.capPos||"top");
    cap.setAttribute("data-pos","top");cap.style.cursor="default";
    function bullets(c){if(Array.isArray(c))return c.filter(Boolean);return String(c||"").split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean)}
    function fillCap(tt,c,i){tt.textContent="";tt.appendChild(el("span",{class:"stepoval"},(i+1)+" of "+S.length));tt.appendChild(document.createTextNode(" "+S[i].t));c.textContent="";if(Anim.cont)return;var ul=el("ul",{class:"capl"});bullets(S[i].c).forEach(function(b){ul.appendChild(el("li",{},b))});c.appendChild(ul);if(S[i].x)c.appendChild(el("p",{class:"extra"},S[i].x))}
    /* keep the top of the stage free for the caption, sized to the tallest caption, so it never covers the diagram and nothing shifts between steps */
    function reserve(){if(!stg)return;cap.style.minHeight="";if(innerWidth>=900)return;var cl=cap.cloneNode(false);cl.style.cssText="visibility:hidden;pointer-events:none;opacity:1;animation:none;min-height:0";cl.className="";var a=el("p",{class:"capt"}),b=el("p",{class:"capc"});cl.appendChild(a);cl.appendChild(b);body.insertBefore(cl,cap);var m=0;S.forEach(function(st,ix){fillCap(a,b,ix);m=Math.max(m,cl.offsetHeight)});body.removeChild(cl);cap.style.minHeight=m+"px"}
    
    function setText(i){
      fillCap($("t"),$("c"),i);
      cap.classList.remove("flash");void cap.offsetWidth;cap.classList.add("flash")
    }
    function show(i,instant){
      clearTimeout(ft);clearTimeout(ot);
      if(instant||reduced||Anim.cont){setText(i);cap.style.opacity=1}
      else{cap.style.opacity=0;ft=setTimeout(function(){setText(i);cap.style.opacity=1},380)}
      cfg.apply(i,!!instant)
    }
    function delay(i){if(Anim.cont)return S[i].cms||Math.min(S[i].ms||5200,2600);return (S[i].ms||5200)*Anim.speed}
    function schedule(){clearTimeout(timer);clearTimeout(ot);if(!playing)return;var dl=delay(cur);if(!reduced&&!Anim.cont&&dl>2500)ot=setTimeout(function(){if(playing)cap.style.opacity=0},dl-700);timer=setTimeout(function(){timer=null;if(!playing)return;if(Anim.dir<0){if(cur>0)go(cur-1);else if(Anim.loop)go(S.length-1);else pause()}else if(cur<S.length-1)go(cur+1);else if(Anim.loop)wrap();else pause()},delay(cur))}
    function go(i){hideDef();hideStart();clearTimeout(timer);timer=null;wrapping=false;cur=i;show(i,false);mark();schedule()}
    function wrap(){wrapping=true;var st=document.querySelector(".stage");st.style.transition="opacity .4s";st.style.opacity=0;
      setTimeout(function(){if(!wrapping)return;cur=0;show(0,true);mark();st.style.opacity=1;wrapping=false;schedule()},reduced?20:450)}
    function pause(){playing=false;clearTimeout(timer);timer=null;setPlayIcon(false);if(cfg.onPlay)cfg.onPlay(false)}
    function play(){hideDef();hideStart();playing=true;setPlayIcon(true);schedule();if(cfg.onPlay)cfg.onPlay(true)}
    bPlay.addEventListener("click",function(){if(playing){pause();return}if(Anim.dir<0){if(cur===0)go(S.length-1)}else if(cur===S.length-1&&!Anim.loop)go(0);play()});
    bLoop.addEventListener("click",function(){Anim.loop=!Anim.loop;bLoop.setAttribute("aria-pressed",String(Anim.loop));var l="Loop: "+(Anim.loop?"on. Tap to stop repeating.":"off. Tap to repeat the animation.");bLoop.setAttribute("aria-label",l);bLoop.setAttribute("title",l)});
    bNext.addEventListener("click",function(){pause();if(cur<S.length-1)go(cur+1);else go(0)});
    bPrev.addEventListener("click",function(){pause();if(cur>0)go(cur-1)});
    document.addEventListener("keydown",function(e){
      if(e.target&&/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))return;
      if(e.key==="ArrowRight"){e.preventDefault();bNext.click()}else if(e.key==="ArrowLeft"){e.preventDefault();bPrev.click()}
      else if(e.key===" "&&!/^(BUTTON|SUMMARY|A)$/.test(e.target.tagName)){e.preventDefault();bPlay.click()}});
    var mnote=el("p",{class:"mnote"},"Do you see a yellow \u201CMotion is off\u201D button? The animation still works, but it shows one frame at a time and looks choppy. Tap the yellow button to turn motion on. Then the pieces move smoothly.");var keyEl=el("div",{class:"akey"});if(cfg.key&&cfg.key.length){var kh=el("div",{class:"akh"},"Key (not on the exam)");keyEl.appendChild(kh);cfg.key.forEach(function(k){var r=el("div",{class:"akr"});var sw=el("span",{class:"aks"});sw.innerHTML=k.sw;var tx=el("span",{class:"akt"});tx.innerHTML="<b>"+k.name+"</b>: "+k.what;r.appendChild(sw);r.appendChild(tx);keyEl.appendChild(r)})}else keyEl.style.display="none";
    var DF=(cfg.defs||Anim.defs||[]).map(function(d){return {re:new RegExp(d[0],"i"),name:d[1],text:d[2]}}),lookup=null,defbox=null,defNode=null;
    if(DF.length){lookup=el("div",{class:"lookup"});var lsel=el("select",{id:"defsel","aria-label":"Look up a part of the picture"});lsel.appendChild(el("option",{value:""},"Look up a part..."));DF.forEach(function(d,i){lsel.appendChild(el("option",{value:String(i)},d.name))});lookup.appendChild(lsel);lookup.title="Pick a part here, or tap a label in the picture.";
      defbox=el("div",{class:"defbox",role:"status","aria-live":"polite",hidden:"hidden"});stg.appendChild(defbox);
      lsel.addEventListener("change",function(){if(lsel.value!==""){showDef(DF[+lsel.value],null);lsel.value=""}});
      stg.classList.add("hasdefs");
      stg.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".defbox"))return;var sv=stg.querySelector("svg");function look(n){while(n&&n!==sv&&n!==stg){var dk=n.getAttribute&&n.getAttribute("data-def");if(dk){for(var q=0;q<DF.length;q++){if(DF[q].re.test(dk)){showDef(DF[q],n);return true}}}var ts=n.tagName==="text"?[n]:[].slice.call(n.querySelectorAll?n.querySelectorAll("text"):[]);if(ts.length&&ts.length<=3){for(var k=0;k<ts.length;k++){var t=ts[k].textContent.replace(/\s+/g," ").trim();for(var j=0;j<DF.length;j++){if(DF[j].re.test(t)){showDef(DF[j],n);return true}}}}n=n.parentNode}return false}
        if(look(e.target))return;var under=document.elementsFromPoint?document.elementsFromPoint(e.clientX,e.clientY):[];for(var u=0;u<under.length;u++){if(under[u]!==e.target&&sv.contains(under[u])&&look(under[u]))return}hideDef()})}
    function showDef(d,node){pause();hideDef();defbox.innerHTML="";var b=el("b",{},d.name);defbox.appendChild(b);defbox.appendChild(document.createTextNode(" "+d.text));var x=el("button",{type:"button",class:"defx","aria-label":"Close definition"},"\u00D7");x.addEventListener("click",hideDef);defbox.appendChild(x);defbox.hidden=false;if(node){node.classList.add("defsel");defNode=node}}
    function hideDef(){if(!defbox)return;defbox.hidden=true;if(defNode){defNode.classList.remove("defsel");defNode=null}}
    var lcol=el("div",{class:"lcol"}),rcol=el("div",{class:"rcol"}),main0=document.querySelector("main");
    var h1=document.getElementById("ttl"),topEl=document.querySelector(".top");
    function layout(){var wide=innerWidth>=900,m=window.__mb;if(h1&&topEl){if(wide){if(h1.parentNode!==topEl)topEl.insertBefore(h1,m&&m.parentNode===topEl?m:null)}else if(h1.parentNode===topEl){topEl.parentNode.insertBefore(h1,topEl.nextSibling)}}
      if(wide){body.classList.add("wide");body.appendChild(lcol);body.appendChild(rcol);lcol.appendChild(dots);lcol.appendChild(cap);lcol.appendChild(mnote);if(lookup)lcol.appendChild(lookup);lcol.appendChild(keyEl);rcol.appendChild(bar);rcol.appendChild(stg);if(m&&m.parentNode!==bar)bar.appendChild(m)}
      else{body.classList.remove("wide");if(lcol.parentNode===body){body.removeChild(lcol);body.removeChild(rcol)}body.appendChild(cap);body.appendChild(mnote);if(lookup)body.appendChild(lookup);body.appendChild(stg);body.appendChild(keyEl);main0.insertBefore(bar,body);bar.appendChild(dots);var tp=document.querySelector(".top");if(m&&tp&&m.parentNode!==tp)tp.appendChild(m)}
      alignTop();placeKey();reserve()}
    function placeKey(){var wide=body.classList.contains("wide");if(!wide||keyEl.style.display==="none"){keyEl.style.position="";keyEl.style.top="";keyEl.style.left="";keyEl.style.right="";keyEl.style.margin="";if(wide)cap.style.maxHeight="";return}lcol.style.position="relative";var lr=lcol.getBoundingClientRect(),sr=stg.getBoundingClientRect();var top=Math.round(sr.top-lr.top+sr.height*0.66);keyEl.style.position="absolute";keyEl.style.left="0";keyEl.style.right="0";keyEl.style.margin="0";keyEl.style.top=top+"px";var cr=cap.getBoundingClientRect(),mh=(mnote.offsetParent?mnote.offsetHeight+6:0)+(lookup&&lookup.offsetParent?lookup.offsetHeight+10:0);var mx=Math.max(90,top-(cr.top-lr.top)-mh-12);cap.style.maxHeight=mx+"px"}
    function alignTop(){lcol.style.paddingTop="";if(!body.classList.contains("wide"))return;var d=stg.getBoundingClientRect().top-lcol.getBoundingClientRect().top;if(d>0)lcol.style.paddingTop=d+"px"}
    var svgE=stg.querySelector("svg");if(svgE){var vb=(svgE.getAttribute("viewBox")||"").trim().split(/\s+/).map(Number);if(vb.length===4&&vb[3]>0)stg.style.setProperty("--ar",vb[2]+"/"+vb[3])}
    var zb=el("button",{type:"button",class:"zoombtn","aria-pressed":"false","aria-label":"Zoom the diagram. Scroll to move around it."},"Zoom in");zb.addEventListener("click",function(){var z=stg.classList.toggle("zoomed");zb.setAttribute("aria-pressed",String(z));zb.textContent=z?"Zoom out":"Zoom in";if(!z){stg.scrollLeft=0;stg.scrollTop=0}});var rh=el("div",{class:"rothint"});rh.appendChild(zb);rh.appendChild(el("span",{},"Or turn your phone sideways for a bigger diagram."));stg.parentNode.insertBefore(rh,stg.nextSibling);
    layout();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){alignTop();placeKey()});window.addEventListener("resize",layout);reserve();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(reserve);show(0,true);mark();if(playing)schedule();if(cfg.onPlay)cfg.onPlay(playing);
    Anim.go=go;Anim.pause=pause;
  }};
})();
