/* "Fogbound" — twelve original, procedurally drawn coastal prints.
 * Each frame uses the same proportions and a different time-of-day palette.
 * Raw canvas art is discarded after thumbnailing: no packaged bitmap library.
 */
globalThis.drawPlate = function drawPlate(index) {
  "use strict";
  const canvas = document.createElement("canvas");
  const W = canvas.width = 1050, H = canvas.height = 700;
  const g = canvas.getContext("2d",{alpha:false});
  // Sky, horizon, sea, shadow, lit edge, sun, haze, sun x/y, waterline.
  const pal = [
    ["#91505b","#ffbf74","#c06b49","#261f2a","#ba6e48","#ffdd93","#f49459",664,297,409],
    ["#469399","#ead6b2","#438186","#163942","#ea9761","#fae8c2","#e9dcc2",285,260,412],
    ["#a1a1a0","#f7dfb9","#688683","#22383c","#cb6d47","#ffeab8","#dbc3ab",720,277,498],
    ["#587498","#efa379","#625776","#221f32","#d27e57","#ffcd8d","#f0b68a",349,303,467],
    ["#2f5568","#a0bcb8","#3d7884","#132f42","#d66435","#f2ac79","#8aacae",398,157,376],
    ["#e6a073","#f9d690","#be7445","#402b32","#bd5542","#fce2a1","#ebb874",788,271,441],
    ["#253553","#b55b59","#273c62","#191d36","#e9a477","#ffce92","#845269",762,171,380],
    ["#7da096","#f4cd83","#688370","#1d3533","#e78d54","#f6d990","#b7bea1",342,346,460],
    ["#f59e70","#f5d894","#d58466","#442c37","#d76447","#ffe397","#fbaf77",528,304,371],
    ["#578d9d","#d3dfcb","#498591","#203a46","#df7240","#f5e9c2","#b4caca",535,162,384],
    ["#a18d93","#e8b682","#956b64","#3a2b3a","#c9825f","#f0ca88","#d49f83",228,217,451],
    ["#182e49","#526c77","#274763","#111f35","#c57a5a","#c8ddd9","#72868e",707,189,385]
  ];
  const [sky,light,ocean,ink,edge,gold,haze,sx,sy,water] = pal[index];
  let seed = 3279+index*1103;
  const rand = () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const r = (a,b) => a+(b-a)*rand();
  const rect = (x,y,w,h,c) => {g.fillStyle=c;g.fillRect(x,y,w,h)};
  const circle = (x,y,s,c) => {g.fillStyle=c;g.beginPath();g.arc(x,y,s,0,Math.PI*2);g.fill()};
  const path = (pts,c) => {
    g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.closePath();g.fillStyle=c;g.fill();
  };
  const line = (x,y,X,Y,c,n=1) => {
    g.lineWidth=n;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  };
  const gradient = (from,to,a,b) => {
    const grad=g.createLinearGradient(0,from,0,to);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad;
  };
  const local=(x,y,s,fn)=>{g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()};
  function hill(y,a,d,c,freq=1) {
    const phase=r(0,5),phase2=r(.4,4);
    const pts=[-20,H];
    for(let x=-20;x<=W+20;x+=4){
      const t=x/W;
      const h=Math.sin(t*7*freq+phase)*.65+Math.cos(t*13*freq+phase2)*.28+Math.sin(t*37+phase)*.06+Math.cos(t*65)*.04;
      pts.push(x,y+a*h+(t-.5)*d+r(-3,3));
    }
    pts.push(W+20,H);path(pts,c);
  }
  function pine(x,y,s,c=ink) {
    rect(x-s*.014,y-s*.74,s*.028,s*.75,c);
    for(let i=0;i<12;i++){
      const b=s*(.09+i*.07);
      path([x,y-s+Math.max(0,b*.64-s*.05),x+r(.14,.235)*b,y-s+b,x,y-s+b*.91,x-r(.135,.23)*b,y-s+b],c);
    }
  }
  function flock(x,y,n) {
    for(let i=0;i<n;i++)local(x+r(-100,100),y+r(-49,49),r(.35,1),()=>{
      g.rotate(r(-.55,.55));
      path([-19,-5,-9,-5,0,0,8,-5,19,-6,9,-3,0,4,-10,-3],ink);
    });
  }
  function skiff(x,y,s,cloth) {
    local(x,y,s,()=>{
      rect(-3,-135,4,126,ink);
      path([-54,-16,67,-16,45,0,-38,0],ink);
      path([-9,-132,-16,-55,-10,-24,-53,-23],cloth);
      path([6,-109,53,-23,10,-23],light);
      path([6,-109,11,-52,53,-23],edge+"6a");
      line(-53,-16,60,-16,gold,2);
      for(let t=0;t<20;t++)rect(r(-30,0),r(2,61),r(20,59),r(1,3),t%3===0?cloth+"52":ink+"47");
    });
  }
  function tower(x,y,s) {
    local(x,y,s,()=>{
      path([-35,0,-18,-190,18,-190,35,0],light);
      path([9,0,3,-190,18,-190,35,0],ink+"8a");
      path([-26,-102,26,-102,29,-63,-29,-63],edge);
      path([-20,-175,20,-175,24,-138,-24,-138],edge);
      rect(-29,-200,58,11,ink);rect(-20,-232,40,36,ink);
      rect(-16,-226,31,24,gold);rect(-1,-226,3,25,ink);
      path([-30,-231,0,-254,30,-231],ink);rect(-2,-266,3,20,ink);
      for(let i=0;i<4;i++)rect(-5,-170+i*37,9,16,ink);
      rect(-9,-32,18,32,ink);
      rect(-42,-205,84,5,ink);
      line(-42,-218,42,-218,ink,2);
      for(let j=-42;j<=42;j+=14)rect(j,-218,2,14,ink);
      path([-18,-224,-380,-261,-380,-185,-18,-207],gold+"44");
    });
  }
  function cottage(x,y,s) {
    local(x,y,s,()=>{
      path([-73,-50,-38,-84,-3,-50,-3,1,-73,1],light);
      rect(-3,-51,87,52,edge);
      path([-43,-87,46,-88,91,-48,-1,-48],ink);
      path([-80,-49,-40,-91,3,-50,-4,-48,-40,-79,-74,-48],ink);
      rect(53,-96,11,28,ink);rect(-44,-36,16,37,ink);
      for(let i=0;i<3;i++){rect(9+i*24,-39,15,23,ink);rect(12+i*24,-35,9,14,gold)}
    });
  }
  function dock(x,y,s) {
    local(x,y,s,()=>{
      rect(-140,-4,730,12,ink);
      for(let i=0;i<9;i++){
        const X=-130+i*76;
        rect(X,-28,9,98,ink);
        rect(X,68,10,r(22,89),ink+"50");
      }
      cottage(32,0,1.3);
      rect(-100,-97,5,93,ink);rect(-104,-99,12,15,gold);
    });
  }
  function windmill(x,y,s,phase) {
    local(x,y,s,()=>{
      path([-8,0,-3,-169,3,-169,8,0],ink);
      g.translate(0,-169);g.rotate(phase);
      for(let i=0;i<3;i++){path([-3,0,3,0,11,-49,2,-124,-2,-50],ink);g.rotate(Math.PI*2/3)}
      circle(0,0,7,edge);
    });
  }
  rect(0,0,W,H,gradient(0,water,sky,light));
  const halo=g.createRadialGradient(sx,sy,0,sx,sy,330);
  halo.addColorStop(0,gold+"aa");halo.addColorStop(1,gold+"00");rect(0,0,W,water,halo);
  if(index===6||index===11)for(let i=0;i<210;i++)circle(r(0,W),r(0,water),r(.35,1.55),light+"88");
  circle(sx,sy,[96,59,80,89,55,107,61,72,149,58,77,46][index],gold);
  for(let i=0;i<35;i++) {
    const y=r(12,water*.94),x=r(-200,W),w=r(68,295),height=r(1,6);
    for (let j=0;j<20;j++)rect(x+r(-60,40),y+r(-2,2)*height,w*r(.15,1),height*r(.35,1.4),light+"10");
  }
  hill(water-94,82,index%2?54:-36,haze+"da");
  hill(water-41,68,index%3?-80:49,ink+"43",1.24);
  hill(water-15,37,index%2?-26:48,ink+"82",1.9);
  rect(0,water,W,H-water,gradient(water,H,light,ocean));
  rect(0,water,W,H-water,ocean+"76");
  for(let i=0;i<3650;i++) {
    const y=water+rand()**1.25*(H-water),d=(y-water)/(H-water);
    const x=r(-60,W),shine=Math.abs(x-sx)<r(8,70+d*140);
    rect(x,y,r(6,54)*(d+.24),r(.55,2.1)*(d+.4),shine?gold+"85":rand()>.42?ink+"29":light+"42");
  }
  switch(index) {
    case 0:
      skiff(708,520,.52,ink);
      hill(607,55,395,ink);
      path([0,487,126,464,219,468,257,481,291,535,0,532],ink);
      tower(217,479,1.12);
      cottage(110,479,.58);flock(497,183,6);
      break;
    case 1:
      skiff(155,463,.45,edge);skiff(645,544,1.88,edge);
      skiff(795,464,.68,haze);flock(357,174,5);
      break;
    case 2:
      for(let i=0;i<115;i++){
        const x=i*9.5;pine(x,520+31*Math.cos(x/128),r(63,198),ink+"88");
      }
      hill(535,48,-9,ink);
      path([407,568,549,515,673,515,775,553,756,580],ink);
      cottage(606,520,1.25);
      for(let i=0;i<26;i++)pine(r(0,343),r(570,684),r(290,538));
      for(let i=0;i<10;i++)pine(r(861,W),r(502,633),r(198,397));
      flock(470,166,3);break;
    case 3:
      for(let i=0;i<9;i++) {
        const x=i*150-55;
        path([x-25,388,x+25,388,x+14,409,x+10,566,x-10,566,x-14,409],ink);
        path([x-18,565,x+14,565,x+13,627,x-13,621],ink+"65");
      }
      rect(0,368,W,22,ink);
      for(let i=0;i<52;i++){rect(i*22,348,2,20,ink)}
      rect(0,347,W,3,ink);
      for(let i=0;i<4;i++){
        const x=242+i*144;
        rect(x,309,137,57,edge);rect(x+1,303,136,9,ink);
        rect(x,350,137,6,light);
        for(let j=0;j<6;j++)rect(x+9+j*21,319,14,20,(j+i)%3?gold:ink);
        rect(x,360,144,8,ink);
      }
      hill(664,57,-322,ink);
      pine(987,554,309);pine(916,577,256);pine(861,628,212);break;
    case 4:
      skiff(243,460,.33,edge);skiff(369,458,.51,light);
      dock(751,514,1.07);flock(704,202,9);break;
    case 5:
      hill(574,48,116,ink);
      path([0,541,219,477,290,473,508,529,559,530,682,579,744,591,898,670,0,700],ink);
      windmill(267,477,1.47,.56);
      windmill(537,536,.93,.12);windmill(683,586,.61,.8);
      for(let i=0;i<600;i++){
        const x=r(0,W),y=r(590,H+30);line(x,y,x-13,y-r(10,65),edge+"66",1.3);
      }
      flock(623,169,4);break;
    case 6:
      hill(626,49,-557,ink);
      path([705,580,783,505,816,470,954,450,1050,429,1050,690,680,690],ink);tower(851,480,.91);
      skiff(504,503,1.03,edge);flock(210,210,4);break;
    case 7:
      hill(560,53,-140,ink+"90");
      hill(670,48,189,ink);pine(171,628,418);pine(95,630,360);
      pine(312,702,310);pine(825,736,312);
      path([301,701,464,615,490,597,594,601,699,631,834,701],ink);cottage(541,605,.82);break;
    case 8:
      skiff(489,491,1.4,ink);skiff(316,456,.58,light);skiff(912,471,.86,edge);
      flock(756,186,6);break;
    case 9:
      hill(519,51,481,ink);path([12,432,108,356,200,371,345,506,30,535],ink);tower(181,377,.68);
      for(let i=0;i<5;i++){
        const x=704+i*73;pine(x,723-i*31,155+i*67);
      }
      flock(465,237,13);break;
    case 10:
      hill(609,28,-187,ink);
      path([227,700,400,579,552,576,609,551,762,544,825,509,1000,509,1050,540,1050,700],ink);
      cottage(684,552,1.43);cottage(490,581,.98);cottage(901,513,.79);
      for(let i=0;i<5;i++)pine(55+i*48,732,r(301,460));
      flock(627,112,4);break;
    case 11:
      skiff(646,471,.74,haze);dock(79,559,1.04);flock(381,249,3);
      for(let i=0;i<70;i++)rect(r(0,W),r(347,388),r(1.5,4),2,gold+"92");break;
  }
  // Fine, monochromatic grain unifies the layers at both proof and thumbnail sizes.
  const pixels=g.getImageData(0,0,W,H),d=pixels.data;
  for(let i=0;i<d.length;i+=4) {
    const v=(rand()+rand()-1)*23;
    d[i]+=v;d[i+1]+=v;d[i+2]+=v;
  }
  g.putImageData(pixels,0,0);
  return canvas;
};
