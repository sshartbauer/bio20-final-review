/* Mitosis and meiosis drawing engine (keyframes plus interpolation), shared by the mitosis and meiosis pages. */
(function(){
'use strict';
/* ---------- colors (from the reference picture) ---------- */
const C={cell:'#F6D2D8',cellEdge:'#E39AAB',nuc:'#E8A9BF',nucEdge:'#B86A86',spin:'#F2A12E',cen:'#F5B83A',cenEdge:'#B8741B',
         dr:'#8C1B20',r:'#DC2B31',db:'#2A2D8E',lb:'#2FA6E8',ink:'#2A1A22'};
const FAM=[C.dr,C.dr,C.r,C.r,C.db,C.db,C.lb,C.lb];      /* A1a A1b A2a A2b B1a B1b B2a B2b */
const TIPC=[C.r,null,null,C.dr,C.lb,null,null,C.db];     /* color of the swapped tip */
const L1=[36,36,36,36,25,25,25,25], L2=[44,44,44,44,31,31,31,31];
const LAB=['L1','L1','L2','L2','S1','S1','S2','S2'];

/* ---------- keyframe helpers ---------- */
const rad=d=>d*Math.PI/180;
const T=(cx,cy,phi)=>({cx,cy,phi});
/* chromatid state: [x,y,arm1 angle,arm2 angle,condensation,swapped tip fraction,fiber alpha] */
function put(f,lx,ly,t1,t2,cond,tip,fa){
  const c=Math.cos(rad(f.phi)),s=Math.sin(rad(f.phi));
  return [f.cx+lx*c-ly*s, f.cy+lx*s+ly*c, t1+f.phi, t2+f.phi, cond, tip, fa];
}
const NOTIP=[0,0,0,0,0,0,0,0], XTIP=[.45,0,0,.45,.45,0,0,.45];
function sisX(Cc,f,ia,lx,ly,base,th,cond,tips,fa){
  Cc[ia]  =put(f,lx,ly,base-th,base+180-th,cond,tips[ia],fa);
  Cc[ia+1]=put(f,lx,ly,base+th,base+180+th,cond,tips[ia+1],fa);
}
const build=fn=>{const a=new Array(8);fn(a);return a;};
const frame=o=>Object.assign({K:[0,0],S:[0,0,0],fp:[0,1,0,1,0,1,0,1],N:[0,0,0]},o);

const E1c=[[450,280,230,205],[450,280,230,205],[450,280,230,205],[450,280,230,205]];
const E_ANA=[[415,280,245,195],[485,280,245,195],[415,280,245,195],[485,280,245,195]];
const P_INT=[[355,208,1],[372,222,1],[355,208,0],[372,222,0]];
const P_SIDE=[[255,280,1],[645,280,1],[255,280,0],[645,280,0]];
const P_ANA=[[240,280,1],[660,280,1],[240,280,0],[660,280,0]];

/* ---------- chromatid layouts shared by both processes ---------- */
const cInter=build(a=>{const f=T(450,280,0);
  sisX(a,f,0,-35,-40,25,6,0,NOTIP,0); sisX(a,f,2,38,-28,-30,6,0,NOTIP,0);
  sisX(a,f,4,-30,42,70,6,0,NOTIP,0);  sisX(a,f,6,40,40,8,6,0,NOTIP,0);});
const PL=[[0,-10,-114],[4,8,-34],[2,-6,46],[6,10,126]];

/* ---------- MITOSIS ---------- */
const mU=(a0,a1,a2)=>[[450,280,125,115,a0],[290,280,75,135,a1],[610,280,75,135,a2],[290,280,75,135,0],[610,280,75,135,0]];
const MIT=[
 frame({E:E1c,U:mU(1,0,0),P:P_INT,C:cInter}),
 frame({E:E1c,U:mU(.45,0,0),P:P_SIDE,S:[.55,0,0],C:build(a=>{const f=T(450,280,0);
   sisX(a,f,0,-45,-48,25,10,1,NOTIP,0); sisX(a,f,2,42,-32,-32,10,1,NOTIP,0);
   sisX(a,f,4,-32,42,68,10,1,NOTIP,0);  sisX(a,f,6,38,46,12,10,1,NOTIP,0);})}),
 frame({E:E1c,U:mU(0,0,0),P:P_SIDE,S:[1,0,0],C:build(a=>{const f=T(450,280,0);
   PL.forEach(([ia,st,ly])=>sisX(a,f,ia,st,ly,0,11,1,NOTIP,1));})}),
 frame({E:E_ANA,N:[370,0,0],U:mU(0,0,0),P:P_ANA,S:[1,0,0],C:build(a=>{const f=T(450,280,0);
   PL.forEach(([ia,st,ly])=>{a[ia]=put(f,-125+st,ly,60,120,1,0,1);a[ia+1]=put(f,125+st,ly,-60,240,1,0,1);});})}),
 frame({E:[[345,280,150,180],[555,280,150,180],[345,280,150,180],[555,280,150,180]],N:[110,0,0],U:mU(0,.8,.8),
   P:[[225,280,1],[675,280,1],[225,280,0],[675,280,0]],S:[.3,0,0],C:build(a=>{const f=T(450,280,0);
   [[0,-180,-45,12],[2,-138,-35,-14],[4,-182,38,8],[6,-138,42,-10]].forEach(([ia,x,y,b])=>{
     a[ia]=put(f,x,y,b,b+180,.65,0,.25); a[ia+1]=put(f,-x,y,-b,-b+180,.65,0,.25);});})}),
 frame({E:[[240,280,195,190],[660,280,195,190],[240,280,195,190],[660,280,195,190]],
   U:[[450,280,125,115,0],[240,280,110,100,1],[660,280,110,100,1],[240,280,110,100,0],[660,280,110,100,0]],
   P:[[150,200,1],[750,200,1],[150,200,0],[750,200,0]],C:build(a=>{const fl=T(240,280,0),fr=T(660,280,0);
   [[0,-38,-36,20],[2,38,-28,-30],[4,-34,42,55],[6,40,44,10]].forEach(([ia,x,y,b])=>{
     a[ia]=put(fl,x,y,b,b+180,.35,0,0); a[ia+1]=put(fr,-x,y,-b,-b+180,.35,0,0);});})})
];

/* ---------- MEIOSIS ---------- */
const eU=(a0,a1,a2)=>[[450,280,125,115,a0],[235,280,100,110,a1],[665,280,100,110,a2],[235,420,95,72,0],[665,420,95,72,0]];
const E_TI=[[235,280,195,215],[665,280,195,215],[235,280,195,215],[665,280,195,215]];
const FPII=[0,2,1,3,0,2,1,3];
const ME=[
 frame({E:E1c,U:eU(1,0,0),P:P_INT,C:cInter}),
 /* prophase I: two tetrads, crossing over */
 frame({E:E1c,U:eU(.45,0,0),P:P_SIDE,S:[.55,0,0],C:build(a=>{
   const fa=T(410,235,22), fb=T(492,322,-30);
   a[1]=put(fa,-19,0,0,180,1,0,0); a[0]=put(fa,-6.5,0,0,164,1,.45,0);
   a[3]=put(fa,6.5,0,0,196,1,.45,0); a[2]=put(fa,19,0,0,180,1,0,0);
   a[5]=put(fb,-16,0,0,180,1,0,0); a[4]=put(fb,-5.5,0,0,161,1,.47,0);
   a[7]=put(fb,5.5,0,0,199,1,.47,0); a[6]=put(fb,16,0,0,180,1,0,0);})}),
 /* metaphase I: tetrads on the plate, homologs face opposite poles */
 frame({E:E1c,U:eU(0,0,0),P:P_SIDE,S:[1,0,0],fp:[0,0,1,1,0,0,1,1],C:build(a=>{const f=T(450,280,0);
   sisX(a,f,0,-11,-75,0,14,1,XTIP,1); sisX(a,f,2,11,-75,0,14,1,XTIP,1);
   sisX(a,f,4,-9,75,0,14,1,XTIP,1);   sisX(a,f,6,9,75,0,14,1,XTIP,1);})}),
 /* anaphase I: homologs separate, sisters stay joined */
 frame({E:E_ANA,N:[370,0,0],U:eU(0,0,0),P:P_ANA,S:[1,0,0],fp:[0,0,1,1,0,0,1,1],C:build(a=>{const f=T(450,280,0);
   a[0]=put(f,-125,-75,54,114,1,.45,1); a[1]=put(f,-125,-75,66,126,1,0,1);
   a[4]=put(f,-125,75,54,114,1,.45,1);  a[5]=put(f,-125,75,66,126,1,0,1);
   a[2]=put(f,125,-75,-54,246,1,0,1);   a[3]=put(f,125,-75,-66,234,1,.45,1);
   a[6]=put(f,125,75,-54,246,1,0,1);    a[7]=put(f,125,75,-66,234,1,.45,1);})}),
 /* telophase I and cytokinesis: two haploid cells */
 frame({E:E_TI,U:eU(0,.9,.9),P:[[170,190,1],[730,190,1],[185,206,1],[745,206,1]],C:build(a=>{
   const fl=T(235,280,0),fr=T(665,280,0);
   sisX(a,fl,0,-32,-30,20,9,.85,XTIP,0); sisX(a,fl,4,36,36,-50,9,.85,XTIP,0);
   sisX(a,fr,2,30,-32,-20,9,.85,XTIP,0); sisX(a,fr,6,-36,42,50,9,.85,XTIP,0);})}),
 /* prophase II: new spindles at right angles */
 frame({E:E_TI,U:eU(0,.35,.35),P:[[235,100,1],[665,100,1],[235,460,1],[665,460,1]],S:[0,.55,.55],C:build(a=>{
   const fl=T(235,280,0),fr=T(665,280,0);
   sisX(a,fl,0,-40,-35,25,10,1,XTIP,0); sisX(a,fl,4,45,40,-45,10,1,XTIP,0);
   sisX(a,fr,2,45,-32,-25,10,1,XTIP,0); sisX(a,fr,6,-45,46,40,10,1,XTIP,0);})}),
 /* metaphase II */
 frame({E:E_TI,U:eU(0,0,0),P:[[235,100,1],[665,100,1],[235,460,1],[665,460,1]],S:[0,1,1],fp:FPII,C:build(a=>{
   const fl=T(235,280,90),fr=T(665,280,90);
   sisX(a,fl,0,0,-40,0,11,1,XTIP,1); sisX(a,fl,4,0,50,0,11,1,XTIP,1);
   sisX(a,fr,2,0,-40,0,11,1,XTIP,1); sisX(a,fr,6,0,50,0,11,1,XTIP,1);})}),
 /* anaphase II */
 frame({E:[[235,240,190,205],[665,240,190,205],[235,320,190,205],[665,320,190,205]],N:[0,361,361],
   U:[[450,280,125,115,0],[235,140,95,72,0],[665,140,95,72,0],[235,420,95,72,0],[665,420,95,72,0]],
   P:[[235,60,1],[665,60,1],[235,500,1],[665,500,1]],S:[0,1,1],fp:FPII,C:build(a=>{
   const fl=T(235,280,90),fr=T(665,280,90);
   [[fl,0,-40],[fl,4,50],[fr,2,-40],[fr,6,50]].forEach(([f,ia,ly])=>{
     a[ia]=put(f,-105,ly,60,120,1,XTIP[ia],1); a[ia+1]=put(f,105,ly,-60,240,1,XTIP[ia+1],1);});})}),
 /* telophase II and cytokinesis: four cells */
 frame({E:[[235,140,165,125],[665,140,165,125],[235,420,165,125],[665,420,165,125]],K:[1,1],
   U:[[450,280,125,115,0],[235,140,95,72,1],[665,140,95,72,1],[235,420,95,72,1],[665,420,95,72,1]],
   P:[[150,100,1],[580,100,1],[150,380,1],[580,380,1]],C:build(a=>{
   const f0=T(235,140,0),f2=T(235,420,0),f1=T(665,140,0),f3=T(665,420,0);
   a[0]=put(f0,-28,-2,20,200,.4,.45,0); a[4]=put(f0,30,6,-35,145,.4,.45,0);
   a[1]=put(f2,-28,-2,20,200,.4,0,0);   a[5]=put(f2,30,6,-35,145,.4,0,0);
   a[2]=put(f1,-28,-2,20,200,.4,0,0);   a[6]=put(f1,30,6,-35,145,.4,0,0);
   a[3]=put(f3,-28,-2,20,200,.4,.45,0); a[7]=put(f3,30,6,-35,145,.4,.45,0);})})
];

/* ---------- stage text ---------- */
const MODES={
 mitosis:{tag:'One cell makes 2 identical cells.',frames:MIT,stages:[
  {chip:'Interphase',name:'Interphase, after DNA copying',
   bullets:['DNA has already been copied, so each chromosome is made of two identical sister chromatids.','The chromosomes are loose and thread-like inside the nucleus.','The centrosome has been copied too.'],
   facts:['1','2n','4','2'],
   alt:'One large pink cell with a darker pink nucleus in the middle. Inside the nucleus are thin, wavy threads: two long red chromosomes and two short blue chromosomes, each already doubled. A small orange centrosome sits beside the nucleus.'},
  {chip:'Prophase',name:'Prophase',
   bullets:['Chromosomes condense into X shapes. Each X is two sister chromatids joined at the centromere.','The nuclear envelope starts to break down.','The centrosomes move to opposite sides of the cell and spindle fibers begin to grow.'],
   facts:['1','2n','4','2'],
   alt:'The nucleus is fading. Four X-shaped chromosomes, two long red and two short blue, sit near the middle. Orange fibers begin to grow between two centrosomes at the left and right edges.'},
  {chip:'Metaphase',name:'Metaphase',
   bullets:['Chromosomes line up single file along the middle of the cell.','Spindle fibers attach to each centromere, with one sister chromatid facing each pole.'],
   facts:['1','2n','4','2'],
   alt:'The nucleus is gone. The four X-shaped chromosomes stand in a vertical line down the middle of the cell. Orange spindle fibers run from the left and right centrosomes to the chromosomes.'},
  {chip:'Anaphase',name:'Anaphase',
   bullets:['Sister chromatids separate and are pulled to opposite poles.','Each chromatid now counts as its own chromosome, so the cell briefly has 8.','The whole cell lengthens.'],
   facts:['1','2n','8 for a moment','1'],
   alt:'The chromosomes have split. Four V-shaped chromatids move toward the left pole and four toward the right, centromeres first. The cell is stretching into a wider oval.'},
  {chip:'Telophase',name:'Telophase',
   bullets:['Chromosomes reach the poles and begin to loosen.','A new nuclear envelope forms around each set.','The spindle breaks down and the cell starts to pinch in the middle.'],
   facts:['1, with 2 nuclei','2n','4 per nucleus','1'],
   alt:'Two groups of four chromosomes sit at opposite ends of the cell, each inside a new nucleus. The cell is pinched in the middle like a peanut.'},
  {chip:'Cytokinesis',name:'Cytokinesis',
   bullets:['The cell splits in two.','Each daughter cell has 4 chromosomes and is genetically identical to the parent cell.'],
   facts:['2','2n','4','1'],
   alt:'Two separate round cells side by side. Each has a nucleus holding four single chromosomes: two long red and two short blue.'}
 ]},
 meiosis:{tag:'One cell makes 4 different cells with half the chromosomes.',frames:ME,stages:[
  {chip:'Interphase',name:'Interphase, after DNA copying',
   bullets:['The cell has 2 pairs of homologous chromosomes. In each pair, one came from each parent.','DNA has already been copied, so each chromosome is two sister chromatids.','The chromosomes are loose and thread-like inside the nucleus.'],
   facts:['1','2n','4','2'],
   alt:'One large pink cell with a darker pink nucleus. Inside are thin, wavy threads: two long red and two short blue chromosomes, each already doubled. A small orange centrosome sits beside the nucleus.'},
  {chip:'Prophase I',name:'Prophase I',
   bullets:['Chromosomes condense. Homologous chromosomes pair up side by side, forming tetrads.','Crossing over happens here. Non-sister chromatids swap pieces, so new combinations form. The swapped tips show the exchange.','The nuclear envelope breaks down and the spindle starts to form.'],
   facts:['1','2n','4, in 2 tetrads','2'],
   alt:'The nucleus is fading. There are two tetrads, each a bundle of four chromatids: one long red bundle and one short blue bundle. Where two chromatids cross, the tips have swapped colors.'},
  {chip:'Metaphase I',name:'Metaphase I',
   bullets:['Tetrads line up along the middle of the cell.','Each homolog faces one pole. Which side each homolog lands on is random, which is called independent assortment.'],
   facts:['1','2n','4','2'],
   alt:'Two tetrads stand in a vertical line. In each, one homolog sits left of the line and its partner sits right. Fibers from the left pole reach the left homologs and fibers from the right pole reach the right ones.'},
  {chip:'Anaphase I',name:'Anaphase I',
   bullets:['Homologous chromosomes separate and move to opposite poles.','Sister chromatids stay joined.'],
   facts:['1','2n','4, 2 per pole','2'],
   alt:'The dark red long and dark blue short chromosomes move to the left pole. The red long and light blue short chromosomes move to the right pole. Each is still a doubled chromosome, with a swapped tip on one chromatid.'},
  {chip:'Telophase I',name:'Telophase I and cytokinesis',
   bullets:['Two cells form.','Each cell is haploid (n) with 2 chromosomes, one from each pair. Each chromosome still has 2 chromatids.'],
   facts:['2','n','2','2'],
   alt:'Two cells side by side. Each holds one long and one short doubled chromosome inside a nucleus.'},
  {chip:'Prophase II',name:'Prophase II',
   bullets:['There is no DNA copying between the two divisions.','Chromosomes condense again and new spindles form at right angles to the first spindle.'],
   facts:['2','n','2','2'],
   alt:'Each cell now has a spindle running top to bottom, with a centrosome at the top and one at the bottom. The nucleus fades and the two doubled chromosomes sit near the middle.'},
  {chip:'Metaphase II',name:'Metaphase II',
   bullets:['In each cell, chromosomes line up single file along the middle.','One sister chromatid faces each pole.'],
   facts:['2','n','2','2'],
   alt:'In each cell the two doubled chromosomes lie in a horizontal line across the middle, with fibers running up to the top pole and down to the bottom pole.'},
  {chip:'Anaphase II',name:'Anaphase II',
   bullets:['Sister chromatids finally separate and move to opposite poles.','Each cell briefly has 4 chromosomes.'],
   facts:['2','n','4 for a moment','1'],
   alt:'In each cell, one chromatid of every chromosome moves up and the other moves down. The cells lengthen from top to bottom.'},
  {chip:'Telophase II',name:'Telophase II and cytokinesis',
   bullets:['Four haploid cells form. Each has 2 chromosomes with 1 chromatid each.','A star marks a cell that carries a swapped segment. Those cells differ from the parent cell and from the other cells.'],
   facts:['4','n','2','1'],
   alt:'Four round cells in a two by two grid. Each has a nucleus with one long and one short chromosome. The top left and bottom right cells carry a star because their chromosomes have swapped tips.'}
 ]}
};

/* ---------- interpolation and drawing ---------- */
const lerp=(a,b,u)=>typeof a==='number'?a+(b-a)*u:a.map((v,i)=>lerp(v,b[i],u));
const ease=u=>u*u*(3-2*u);
const r1=v=>Math.round(v*10)/10;
function stateAt(frames,p){
  const n=frames.length; p=Math.max(0,Math.min(n-1,p));
  const i=Math.min(n-2,Math.floor(p)), u=ease(p-i), a=frames[i], b=frames[i+1];
  const s={}; ['E','N','U','P','S','C','K'].forEach(k=>{s[k]=lerp(a[k],b[k],u);});
  s.fp=u<.5?a.fp:b.fp; s.p=p; return s;
}
function cellsSVG(s){
  let u='',f='';
  s.E.forEach(e=>{
    const g=`cx="${r1(e[0])}" cy="${r1(e[1])}" rx="${r1(e[2])}" ry="${r1(e[3])}"`;
    u+=`<ellipse ${g} fill="${C.cellEdge}" stroke="${C.cellEdge}" stroke-width="7"/>`;
    f+=`<ellipse ${g} fill="${C.cell}"/>`;
  });
  [[0,1],[0,2],[1,3]].forEach(([a,b],k)=>{
    const nh=s.N[k], A=s.E[a], B=s.E[b];
    if(nh<1||Math.hypot(A[0]-B[0],A[1]-B[1])<.5) return;
    const g=`x1="${r1(A[0])}" y1="${r1(A[1])}" x2="${r1(B[0])}" y2="${r1(B[1])}"`;
    u+=`<line ${g} stroke="${C.cellEdge}" stroke-width="${r1(nh+7)}"/>`;
    f+=`<line ${g} stroke="${C.cell}" stroke-width="${r1(nh)}"/>`;
  });
  return u+f;
}
function nucSVG(s){
  return s.U.map(n=>{
    const a=n[4]; if(a<.02) return '';
    return `<ellipse cx="${r1(n[0])}" cy="${r1(n[1])}" rx="${r1(n[2])}" ry="${r1(n[3])}" fill="${C.nuc}" fill-opacity="${a}" stroke="${C.nucEdge}" stroke-opacity="${Math.min(1,a*1.3)}" stroke-width="2.2" ${a<.97?'stroke-dasharray="7 5"':''}/>`;
  }).join('');
}
function fibSVG(s){
  let o='';
  [[0,1],[0,2],[1,3]].forEach(([a,b],k)=>{
    const al=s.S[k]; if(al<.02) return;
    const A=s.P[a],B=s.P[b],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
    for(let j=-3;j<=3;j++){const off=j*len*.085;
      o+=`<path d="M${r1(A[0])} ${r1(A[1])} Q${r1(mx+nx*off)} ${r1(my+ny*off)} ${r1(B[0])} ${r1(B[1])}" fill="none" stroke="${C.spin}" stroke-width="1.6" stroke-opacity="${r1(al*.5*100)/100}"/>`;}
  });
  s.C.forEach((c,i)=>{
    if(c[6]<.03) return; const P=s.P[s.fp[i]];
    o+=`<line x1="${r1(P[0])}" y1="${r1(P[1])}" x2="${r1(c[0])}" y2="${r1(c[1])}" stroke="${C.spin}" stroke-width="1.9" stroke-opacity="${r1(c[6]*90)/100}"/>`;
  });
  return o;
}
function arm(x,y,t,L,s0,s1,amp,ph){
  const n=Math.max(2,Math.round(14*(s1-s0))), dx=Math.sin(rad(t)), dy=-Math.cos(rad(t)), px=Math.cos(rad(t)), py=Math.sin(rad(t)), pts=[];
  for(let k=0;k<=n;k++){const s=s0+(s1-s0)*k/n, o=amp*s*Math.sin(s*10+ph); pts.push([x+dx*L*s+px*o,y+dy*L*s+py*o]);}
  return pts;
}
const D=pts=>'M'+pts.map(p=>r1(p[0])+' '+r1(p[1])).join(' L');
function chrSVG(i,c){
  const amp=(1-c[4])*7, w=2.2+4.4*c[4], ph=i*1.9, tip=c[5];
  const a1=arm(c[0],c[1],c[2],L1[i],0,1,amp,ph).reverse();
  const cut=tip>.02?1-tip:1;
  const m2=arm(c[0],c[1],c[3],L2[i],0,cut,amp,ph+1);
  const t2=tip>.02?arm(c[0],c[1],c[3],L2[i],cut,1,amp,ph+1):null;
  const main=a1.concat(m2.slice(1));
  const all=t2?main.concat(t2.slice(1)):main;
  const st=`fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  let o=`<path d="${D(all)}" ${st} stroke="rgba(30,8,18,.34)" stroke-width="${r1(w+2.4)}"/>`;
  o+=`<path d="${D(main)}" ${st} stroke="${FAM[i]}" stroke-width="${r1(w)}"/>`;
  if(t2) o+=`<path d="${D(t2)}" ${st} stroke="${TIPC[i]}" stroke-width="${r1(w)}"/>`;
  return o;
}
function poleSVG(s){
  return s.P.map(p=>p[2]<.02?'':`<g opacity="${r1(p[2]*100)/100}"><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="7.5" fill="${C.cen}" stroke="${C.cenEdge}" stroke-width="1.5"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="2.8" fill="#FFF3CF"/></g>`).join('');
}
function astSVG(x,y,a){
  if(a<.02) return ''; let o='';
  for(let k=0;k<3;k++){const an=rad(k*60+0),dx=Math.cos(an)*12,dy=Math.sin(an)*12;
    o+=`<line x1="${x-dx}" y1="${y-dy}" x2="${x+dx}" y2="${y+dy}" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>`;}
  return `<g opacity="${r1(a*100)/100}">${o}</g>`;
}
function labSVG(s,mode){
  const L=[];const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const add=(t,ax,ay,dx,dy,al,ex)=>{if(al<.05)return;L.push([t,ax,ay,dx,dy,al,ex])};
  const top=(c,i)=>{const e1=[c[0]+Math.sin(rad(c[2]))*L1[i]*.9,c[1]-Math.cos(rad(c[2]))*L1[i]*.9],e2=[c[0]+Math.sin(rad(c[3]))*L2[i]*.9,c[1]-Math.cos(rad(c[3]))*L2[i]*.9];return e1[1]<e2[1]?e1:e2};
  const E0=s.E[0], mei=mode==='meiosis', p=s.p;
  add('Cell membrane',E0[0]-.707*E0[2],E0[1]-.707*E0[3],-55,-38,1);
  const U=s.U; if(U[0][4]>.05)add('Nucleus',U[0][0]+.707*U[0][2],U[0][1]+.707*U[0][3],62,48,Math.min(1,U[0][4]*3));
  else if(U[1][4]>.05)add('Nucleus',U[1][0]-.707*U[1][2],U[1][1]+.707*U[1][3],-40,46,Math.min(1,U[1][4]*3));
  const P0=s.P[0]; add('Centrosome',P0[0],P0[1],0,-38,P0[2]);
  let bk=0,bv=0;s.S.forEach((v,k)=>{if(v>bv){bv=v;bk=k}});
  if(bv>.55&&!(mei&&((p>2.5&&p<4.5)||p>=6.6))){const pr=[[0,1],[0,2],[1,3]][bk],A=s.P[pr[0]],B=s.P[pr[1]],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,off=-3*len*.085,cx=mx+(-dy/len)*off,cy=my+(dx/len)*off,sep=Math.hypot(s.C[0][0]-s.C[1][0],s.C[0][1]-s.C[1][1]),u=cl((sep/len-.25)/.3,0,1),t=.25+.25*u*u*(3-2*u);
    add('Spindle fibers',(1-t)*(1-t)*A[0]+2*t*(1-t)*cx+t*t*B[0],(1-t)*(1-t)*A[1]+2*t*(1-t)*cy+t*t*B[1],0,-34,bv);}
  const c0=s.C[0],c1=s.C[1],c2=s.C[2],c3=s.C[3];
  const apart=Math.hypot(c0[0]-c1[0],c0[1]-c1[1])>28, cond=c0[4];
  if(mei&&p>=.8&&p<=2.7){
    const al=Math.min(1,(p-.8)/.4,(2.7-p)/.4);
    add('Crossing over',c0[0],c0[1],-80,-48,al*(c0[5]>.02?1:0));
    const m=[4,5,6,7].reduce((q,k)=>[q[0]+s.C[k][0]/4,q[1]+s.C[k][1]/4],[0,0]);
    add('Tetrad',m[0],m[1],85,52,al);
  }else if(!apart&&cond>.5){
    const ta=top(c0,0),tb=top(c1,1);add('Sister chromatids',(ta[0]+tb[0])/2,(ta[1]+tb[1])/2,-12,-62,1,{pts:[ta,tb]});
    if(!mei)add('Centromere',c2[0],c2[1],70,14,1);
  }else if(!apart){add('Doubled chromosome',c0[0],c0[1],-85,62,1-cond*2>0?1:0)}
  else add('Chromosome',c0[0],c0[1],70,-50,1);
  if(!apart&&cond>.5&&!(mei&&p>=.8&&p<=2.7)){const q0=s.C[4],q1=s.C[5];
    if(q0&&q1&&Math.hypot(q0[0]-q1[0],q0[1]-q1[1])<28){const cx=(q0[0]+q1[0])/2,cy=(q0[1]+q1[1])/2,R=Math.max(L1[4],L2[4])+10;
      add('Chromosome',cx-.707*R,cy+.707*R,-34,46,1,{ring:[cx,cy,R]})}}
  let o='';
  L.forEach(([t,ax,ay,dx,dy,al,ex])=>{
    const hw=t.length*4.7,lx=cl(ax+dx,hw+8,892-hw),ly=cl(ay+dy,22,548);
    const ey=dy<0?ly+5:ly-15,pts=ex&&ex.pts?ex.pts:[[ax,ay]];
    let ln='',dt='';pts.forEach(q=>{ln+=`<line x1="${r1(q[0])}" y1="${r1(q[1])}" x2="${r1(lx)}" y2="${r1(ey)}" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`;dt+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="3.4" fill="${C.ink}" stroke="#fff" stroke-width="1.2"/>`});
    const rg=ex&&ex.ring?`<circle cx="${r1(ex.ring[0])}" cy="${r1(ex.ring[1])}" r="${r1(ex.ring[2])}" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-dasharray="7 5"/>`:'';
    o+=`<g opacity="${r1(Math.min(1,al)*100)/100}">${rg}${ln}${dt}<text x="${r1(lx)}" y="${r1(ly)}" text-anchor="middle" font-size="17" font-weight="700" fill="${C.ink}" stroke="#fff" stroke-width="4.5" paint-order="stroke" stroke-linejoin="round">${t}</text></g>`;
  });
  o+=astSVG(352,70,s.K[0])+astSVG(782,350,s.K[1]);
  return o;
}

window.Viz={MODES:MODES,stateAt:stateAt,draw:function(s,g,mode){
  g.cells.innerHTML=cellsSVG(s);g.nuc.innerHTML=nucSVG(s);g.fib.innerHTML=fibSVG(s);
  g.chr.innerHTML=s.C.map(function(c,i){return chrSVG(i,c)}).join('');g.pole.innerHTML=poleSVG(s);g.lab.innerHTML=labSVG(s,mode)}};
})();
