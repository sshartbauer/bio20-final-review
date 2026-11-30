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
  var SPEEDS=[["Slow",1.6],["Normal",1],["Fast",.6],["Continuous",1]];
  function $(id){return document.getElementById(id)}
  function el(tag,attrs,txt){var e=document.createElement(tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;return e}
  window.Anim={reduced:reduced,speed:1,cont:false,
  start:function(cfg){
    if(sysRed&&!forceOn){var tp=document.querySelector(".top");if(tp){var mb=document.createElement("button");mb.type="button";mb.className="motionbtn";mb.textContent="Motion is off on this device. Tap to turn it on";mb.addEventListener("click",function(){try{sessionStorage.setItem("bio20-anim-motion","on")}catch(e){}location.href=location.pathname+"?motion=on"});tp.appendChild(mb)}}
    
    var S=cfg.steps,cur=0,playing=false,timer=null,wrapping=false;
    document.title=cfg.title;
    $("ttl").textContent=cfg.title;
    var back=$("back");back.href=cfg.back||"./";
    /* controls */
    var ctl=$("ctl");
    var bPrev=el("button",{type:"button",id:"prev"},"Back"),bPlay=el("button",{type:"button",id:"play"},"Play"),bNext=el("button",{type:"button",id:"next"},"Next");
    var sel=el("select",{id:"spd","aria-label":"Speed. Continuous plays straight through with short captions."});
    SPEEDS.forEach(function(s,i){var o=el("option",{value:s[1]},s[0]);if(i===1)o.selected=true;sel.appendChild(o)});
    [bPrev,bPlay,bNext,sel].forEach(function(b){ctl.appendChild(b)});
    var dots=$("dots"),dotEls=[];
    S.forEach(function(s,i){var b=el("button",{type:"button","aria-label":"Go to step "+(i+1)+": "+s.t},String(i+1));b.addEventListener("click",function(){pause();go(i)});dots.appendChild(b);dotEls.push(b)});
    /* text version */
    var ol=$("textver");
    S.forEach(function(s){var li=el("li",{});var b=el("b",{},s.t+". ");li.appendChild(b);li.appendChild(document.createTextNode(s.c+(s.x?" "+s.x:"")));ol.appendChild(li)});
    function mark(){dotEls.forEach(function(b,i){b.className=i===cur?"on":"";if(i===cur)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});bPrev.disabled=cur===0}
    var cap=$("cap"),stg=document.querySelector(".stage"),ft=null,ot=null;
    if(stg&&cap&&cap.parentNode!==stg){stg.appendChild(cap)}
    var sov=el("button",{type:"button",class:"startbtn","aria-label":"Play the animation"},"\u25B6  Press Play to start");
    if(stg)stg.appendChild(sov);
    function hideStart(){if(sov.parentNode){sov.parentNode.removeChild(sov)}}
    sov.addEventListener("click",function(){hideStart();play()});
    cap.setAttribute("data-pos",cfg.capPos||"top");
    cap.title="Tap to move the caption";
    cap.addEventListener("click",function(){cap.setAttribute("data-pos",cap.getAttribute("data-pos")==="top"?"bottom":"top")});
    function setText(i){
      $("t").textContent=(i+1)+" of "+S.length+": "+S[i].t;
      var c=$("c");c.textContent=Anim.cont?"":S[i].c;
      if(!Anim.cont&&S[i].x){var x=el("span",{class:"extra"}," "+S[i].x);c.appendChild(x)}
      cap.classList.remove("flash");void cap.offsetWidth;cap.classList.add("flash")
    }
    function show(i,instant){
      clearTimeout(ft);clearTimeout(ot);
      if(instant||reduced||Anim.cont){setText(i);cap.style.opacity=1}
      else{cap.style.opacity=0;ft=setTimeout(function(){setText(i);cap.style.opacity=1},380)}
      cfg.apply(i,!!instant)
    }
    function delay(i){if(Anim.cont)return S[i].cms||Math.min(S[i].ms||5200,2600);return (S[i].ms||5200)*Anim.speed}
    function schedule(){clearTimeout(timer);clearTimeout(ot);if(!playing)return;var dl=delay(cur);if(!reduced&&!Anim.cont&&dl>2500)ot=setTimeout(function(){if(playing)cap.style.opacity=0},dl-700);timer=setTimeout(function(){timer=null;if(!playing)return;if(cur<S.length-1)go(cur+1);else wrap()},delay(cur))}
    function go(i){hideStart();clearTimeout(timer);timer=null;wrapping=false;cur=i;show(i,false);mark();schedule()}
    function wrap(){wrapping=true;var st=document.querySelector(".stage");st.style.transition="opacity .4s";st.style.opacity=0;
      setTimeout(function(){if(!wrapping)return;cur=0;show(0,true);mark();st.style.opacity=1;wrapping=false;schedule()},reduced?20:450)}
    function pause(){playing=false;clearTimeout(timer);timer=null;bPlay.textContent="Play";if(cfg.onPlay)cfg.onPlay(false)}
    function play(){hideStart();playing=true;bPlay.textContent="Pause";schedule();if(cfg.onPlay)cfg.onPlay(true)}
    bPlay.addEventListener("click",function(){playing?pause():play()});
    bNext.addEventListener("click",function(){pause();if(cur<S.length-1)go(cur+1);else go(0)});
    bPrev.addEventListener("click",function(){pause();if(cur>0)go(cur-1)});
    sel.addEventListener("change",function(){Anim.cont=sel.options[sel.selectedIndex].text==="Continuous";Anim.speed=+sel.value;setText(cur);cap.style.opacity=1;h.style.setProperty("--spd",String(Anim.speed));if(cfg.onSpeed)cfg.onSpeed(Anim.speed);if(playing)schedule()});
    document.addEventListener("keydown",function(e){
      if(e.target&&/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))return;
      if(e.key==="ArrowRight"){e.preventDefault();bNext.click()}else if(e.key==="ArrowLeft"){e.preventDefault();bPrev.click()}
      else if(e.key===" "&&!/^(BUTTON|SUMMARY|A)$/.test(e.target.tagName)){e.preventDefault();bPlay.click()}});
    show(0,true);mark();if(playing)schedule();if(cfg.onPlay)cfg.onPlay(playing);
    Anim.go=go;Anim.pause=pause;
  }};
})();
