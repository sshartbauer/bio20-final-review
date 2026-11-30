/* Data-driven scene helper for the animation pages.
   Scene.run({title,back,steps:[{t,c,x,ms,s:{id:{x,y,o,r,sc,d,fill,txt}}}], init:{id:{...}}})
   State carries forward from step to step, so each step lists only what changes.
   Elements are SVG nodes with an id. x,y translate; o opacity; r rotate (deg); sc scale; d transition delay (s). */
(function(){
  var NS="http://www.w3.org/2000/svg";
  function $(i){return document.getElementById(i)}
  window.Scene={
    NS:NS,
    col:{A:"#bfe3bf",T:"#f4c4c4",U:"#f4c4c4",G:"#c2d8f5",C:"#f6e6a8"},
    box:function(par,id,label,w,h,fill,fs,stroke,cls){var g=Scene.mk("g",{id:id,class:cls||"m"},par);Scene.mk("rect",{x:-w/2,y:-h/2,width:w,height:h,rx:Math.min(6,h/3),fill:fill,stroke:stroke||"#475569","stroke-width":1.5},g);if(label!=null){var t=Scene.mk("text",{x:0,y:0,"text-anchor":"middle","dominant-baseline":"central","font-size":fs||14,"font-weight":700,fill:"#111"},g);t.textContent=label}return g},
    mk:function(tag,at,par){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e},
    txt:function(par,x,y,s,cls,anchor,id){var t=Scene.mk("text",{x:x,y:y,class:cls||"lab","text-anchor":anchor||"start"},par);if(id)t.id=id;t.textContent=s;return t},
    ion:function(par,id,label,fill,stroke,r,fs){var g=Scene.mk("g",{id:id,class:"m ion"},par);Scene.mk("circle",{r:r||11,fill:fill,stroke:stroke,"stroke-width":2},g);var t=Scene.mk("text",{fill:"#fff"},g);t.textContent=label;if(fs)t.style.fontSize=fs;return g},
    run:function(cfg){
      var steps=cfg.steps,svg=cfg.svg||$("svg"),R=Anim.reduced,states=[],acc={},k,i;
      var base=cfg.init||{};
      for(k in base)acc[k]=Object.assign({},base[k]);
      steps.forEach(function(s){var d=s.s||{};for(var id in d)acc[id]=Object.assign({},acc[id]||{},d[id]);var snap={};for(id in acc)snap[id]=Object.assign({},acc[id]);states.push(snap)});
      function put(id,v){
        var e=$(id);if(!e)return;
        var tr="translate("+(v.x||0)+"px,"+(v.y||0)+"px)"+(v.r?" rotate("+v.r+"deg)":"")+(v.sc!=null?" scale("+v.sc+")":"");
        if(v.f!=null){e.style.transition="none";e.style.opacity=v.f;void e.getBoundingClientRect();e.style.transition=""}
        e.style.transform=tr;e.style.opacity=v.o==null?1:v.o;e.style.transitionDelay=(v.d||0)+"s"+(v.od!=null?","+v.od+"s":"");
        if(v.fill)e.setAttribute("fill",v.fill);if(v.stroke)e.style.stroke=v.stroke;if(v.sw)e.style.strokeWidth=v.sw;
        if(v.txt!=null&&e.textContent!==v.txt)e.textContent=v.txt;
        if(v.w!=null)e.setAttribute("width",v.w);
      }
      Anim.start({title:cfg.title,back:cfg.back||"../",key:cfg.key,steps:steps,
        apply:function(i,inst){svg.classList.toggle("nt",!!inst||R);var st=states[i];for(var id in st)put(id,st[id]);if(cfg.after)cfg.after(i,inst)}});
    }
  };
})();
