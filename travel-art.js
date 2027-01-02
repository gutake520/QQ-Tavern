import { drawShow } from "./pixel-art.js";

export const places = [
  ["樱吹雪车站","春日 · 末班电车","樱花车票"],
  ["橘子灯塔","日落 · 海边栈桥","贝壳风铃"],
  ["萤火森林","夏夜 · 溪畔露营","发光松果"],
  ["极光木屋","冬夜 · 雪原","雪花玻璃球"],
  ["烟雨水巷","黄昏 · 乌篷小船","荷花灯"],
];
export const items = [
  ["纸飞机",0,"放飞纸飞机"],["野餐布",0,"并肩野餐"],
  ["草莓冰棒",5,"一起吃冰棒"],["气球",5,"牵气球"],
  ["雏菊花束",8,"送花"],["星星仙女棒",8,"点仙女棒"],
  ["透明雨伞",15,"合撑一把伞"],["爱心烟花",20,"烟花合影"],
];
export const marks = {
  心形:[".pp..pp.","prrpprrp","pwrprrrp","prrrrrrp",".prrrrp.","..prrp..","...pp..."],
  星星:["....b....","...byb...","...byb...","bbbyyybbb","bywwyyyyb",".byyyyyb.","..byyyb..",".byybyyb.",".bb...bb."],
  蝴蝶结:["pp.....pp","prp...prp","pwpppppwp","prrprprrp","pppprpppp","..pr.pr..",".prp.prp."],
  花朵:["...pp...","..pwwp..",".ppwwpp.","pwwyywwp","pwwyywwp",".ppwwpp.","..pwwp..","...pp..."],
  猫咪:["k.....k","kk...kk","kwkkkwk","kwwwwwk","kwkwkwk","kwwrwwk",".kkkkk."],
  胶带:["gggggggggggg","gwwggwwggwwg","gwggwwggwwgg","gggwwggwwggg","gggggggggggg"],
};
export function stamp(g,name,x,y,s=1){
  const rows=marks[name], colors={p:"#be4866",r:"#ff91aa",w:"#fff8e5",k:"#53384a",y:"#ffdb63",b:"#b7753e",g:"#88c7b4"};
  if(!rows)return;
  rows.forEach((row,j)=>[...row].forEach((v,i)=>{
    if(colors[v]){ g.fillStyle=colors[v];g.fillRect(x+i*s,y+j*s,s,s); }
  }));
}
function sheet(w,h){
  const c=document.createElement("canvas");
  c.width=w;c.height=h;return c;
}
export function landscape(g,id,seed=1){
  let n=seed|0;
  const rand=m=>Math.floor(((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)*m);
  const r=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const dot=(c,x,y,a,b=a)=>{
    for(let j=-b;j<=b;j++){let w=Math.round(a*Math.sqrt(1-j*j/(b*b)));r(c,x-w,y+j,w*2+1)}
  };
  function star(x,y,c="#fff6bd"){r(c,x-1,y,3);r(c,x,y-1,1,3)}
  function line(c,x,y,a,b){
    const m=Math.max(Math.abs(a-x),Math.abs(b-y),1);
    for(let i=0;i<=m;i++)r(c,x+i*(a-x)/m,y+i*(b-y)/m);
  }
  const sky=[
    ["#86bedb","#c5e5eb","#ffe0de"],["#9b78ac","#f9a578","#ffde91"],
    ["#282051","#395479","#64ac9d"],["#201e51","#385381","#95c5cb"],
    ["#aa819b","#ebaea1","#fbd49f"],
  ][id];
  for(let j=0;j<86;j++){
    const t=Math.min(1.999,j/39),k=Math.floor(t);
    const rgb=sky[k].slice(1).match(/../g).map((v,i)=>Math.round(parseInt(v,16)*(1-t+k)+parseInt(sky[k+1].slice(1).match(/../g)[i],16)*(t-k)));
    r("rgb("+rgb.join(",")+")",0,j,192);
  }
  if(id===3){
    for(let x=0;x<192;x++){
      const y=27+12*Math.cos(x*.04)+5*Math.sin(x*.082);
      for(let j=0;j<29;j++){
        g.globalAlpha=(1-j/29)*(.44+.18*Math.sin(x*.24));
        r(j<10?"#72ffcf":"#a394fd",x,y-j);
      }
    }g.globalAlpha=1;
  }
  if(id===2||id===3){
    for(let i=0;i<100;i++)r("#faf1ce",rand(192),rand(61));
    for(let i=0;i<9;i++)star(rand(192),rand(41));
    dot("#fff7cc",141,23,9); if(id===2)dot("#304067",137,20,8);
  }else{
    dot("#fff4c4",id===1?61:126,id===1?52:30,id===1?18:11);
    for(let i=0;i<14;i++){
      const x=rand(185),y=9+rand(45);
      r("#ffedde99",x,y,10+rand(30),2);r("#fff3e9bb",x+4,y-2,8+rand(10),2);
    }
  }
  for(let j=0;j<2;j++)for(let x=0;x<192;x++){
    const y=Math.round(60+j*11+7*Math.sin(x*.052+id+j*4)+4*Math.sin(x*.112+j)+rand(2));
    r([["#92b9af","#63958b"],["#c78789","#8d6780"],["#325971","#204358"],["#7186ab","#51567f"],["#bd8790","#85677a"]][id][j],x,y,1,100);
  }
  const pond=["#a5cebf","#bd8191","#287379","#a0bcea","#769199"][id];
  r(pond,0,79,192,65);
  for(let i=0;i<200;i++){
    let x=rand(192),y=79+rand(60);
    r(Math.abs(x-(id===1?59:132))<rand(31)?"#ffe3a1":"#fff6dc4d",x,y,1+rand(8));
  }
  function pine(x,y,h,c,snow=false){
    r("#393249",x-1,y-h,3,h);
    for(let i=0;i<h-6;i++){
      let w=Math.floor((i%12)*.52+i*.12);
      r(c,x-w,y-h+i,w*2+1);
      if(snow&&i%12>=9)r("#dbeaff",x-w,y-h+i,w*2+1);
    }
  }
  function house(x,y,w,h,snow=false){
    r("#563b51",x,y-h,w,h);r("#ae6755",x+2,y-h,w-4,h-2);
    for(let i=0;i<w-6;i+=8){r("#623d4b",x+i+3,y-h+2,7,h-5);r("#ffd977",x+i+4,y-h+3,5,h-8);r("#ff9b53",x+i+6,y-h+3,1,h-8)}
    for(let i=0;i<10;i++){
      r("#363248",x+6-i,y-h-10+i,w-12+2*i,2);
      if(snow||i===8)r(snow?"#edf5ff":"#756070",x+6-i,y-h-10+i,w-12+2*i);
    }
  }
  if(id===0){
    r("#62516a",0,86,192,19);
    for(let x=0;x<192;x+=9)r("#b17a71",x,88,4,17);
    r("#f3cfb1",0,91,192,2);r("#f3cfb1",0,100,192,2);
    for(let x=13;x<192;x+=104){r("#615369",x,24,3,63);r("#665167",x-8,28,19,2)}
    for(let x=0;x<192;x++)r("#665167",x,30+5*Math.abs(Math.sin((x-14)*Math.PI/104)));
    r("#73505a",31,50,165,38);r("#fff5dd",32,51,165,28);r("#c63d53",32,75,165,10);
    for(let x=36;x<192;x+=19){r("#655565",x,54,16,18);r("#75aeb9",x+1,55,14,14);r("#ceecdf",x+2,55,3,14);r("#605a64",x+8,55,1,15)}
    r("#ffef81",33,77,5,4);r("#89748a",34,47,155,3);
    r("#dcb5a9",0,105,192,39);r("#ffebb0",0,105,192,3);
    for(let i=0;i<2;i++){
      const x=i?181:10;r("#654052",x-4,24,9,90);
      for(let j=0;j<55;j++){
        let a=x+rand(83)-41,b=rand(43);
        dot("#d67899",a,b,10,7);dot("#ffa8bf",a,b-4,10,7);dot("#ffd8dd",a,b-8,8,4);
      }
    }
    for(let i=0;i<120;i++)r("#ffe4ef",rand(192),rand(144),2,1);
  }
  if(id===1){
    dot("#51465b",153,82,37,10);
    for(let j=0;j<41;j++){let w=5+Math.floor(j/10);r(j%20<9?"#ffeed1":"#bd4b54",152-w,37+j,w*2)}
    r("#42354e",143,34,18,4);r("#704357",146,25,12,9);r("#ffe979",148,26,8,7);
    r("#743b53",152,15,1,9);
    for(let i=0;i<8;i++)r("#523a53",152-i,18+i,i*2+1);
    for(let i=0;i<6;i++){let x=29+rand(90),y=14+rand(22);line("#5c3e57",x-3,y,x,y+2);line("#5c3e57",x,y+2,x+3,y)}
    r("#754052",0,109,192,35);
    for(let j=110;j<144;j+=6){r("#be6e5a",0,j,192,5);r("#eea16d",0,j,192);for(let x=rand(42);x<192;x+=45)r("#724157",x,j,1,5)}
    for(let i=0;i<192;i+=37){r("#513856",i,88,6,26);r("#ffd099",i,88,6,2)}
    r("#794454",0,92,192,4);r("#ffcb8f",0,92,192);
  }
  if(id===2||id===3){
    const snow=id===3;
    for(let x=0;x<192;x+=6)pine(x,83,16+rand(24),"#243e58",snow);
    for(let x of [0,12,183,191])pine(x,115,78+rand(38),"#142e42",snow);
    if(snow){
      r("#c5d7f2",0,100,192,44);house(24,88,43,21,true);
      r("#764662",53,49,5,12);for(let j=0;j<8;j++)dot("#edd9ff66",55-j*2,45-j*4,2+j%3);
      for(let j=0;j<135;j++)r("#fffaff",rand(192),rand(144),1+rand(2),1);
    }else{
      r("#184149",0,107,192,37);
      for(let j=0;j<32;j++)r("#ffb04e",124-j,75+j,j*2,2);
      for(let j=0;j<25;j++)r("#673844",124-j/2,83+j,j+1);
      line("#fff2c1",18,30,164,47);
      for(let i=0;i<12;i++){let x=22+i*12,y=31+i*1.4;dot("#ffcc6240",x,y+4,6);r("#ffdd84",x,y,2,6)}
      for(let i=0;i<92;i++){let x=rand(192),y=57+rand(87);dot("#ebff5833",x,y,3);r("#ffff89",x,y)}
    }
  }
  if(id===4){
    for(let i=0;i<6;i++)house(i*34,81,31,12+rand(15));
    for(let i=0;i<192;i+=23){r("#633545",i,38,1,12);dot("#a2354c",i,55,5,7);r("#ff9363",i-2,49,4,12);r("#ffdb8f",i,61,1,6)}
    for(let i=0;i<56;i++)r("#482b46",115+i,96+Math.floor(Math.sin(i*.057)*6),1,3);
    dot("#553548",143,96,14,9);r("#241e3c",131,94,11,7);
    for(let i=0;i<21;i++){let x=rand(40);for(let j=0;j<28+rand(36);j++)r("#476057",x+Math.sin(j*.16)*3,j,2)}
    r("#937479",0,109,192,35);
    for(let j=109;j<144;j+=9){r("#c8a09b",0,j,192);for(let x=rand(30);x<192;x+=31)r("#765b6a",x,j,1,9)}
    for(let j=0;j<80;j++){let x=rand(192),y=rand(124);line("#fbeae860",x,y,x-2,y+5)}
  }
}

export function photo(trip, index) {
  const c=sheet(192,144),g=c.getContext("2d"), shot=trip.photos[index];
  g.imageSmoothingEnabled=false;
  landscape(g,trip.place,trip.seed+index*1729);
  const pose=shot.pose, sit=pose==="并肩野餐", jump=pose==="一起跳", close=["贴贴","合撑一把伞","牵手"].includes(pose);
  const ink="#4c344c",cream="#fff1b4";
  const r=(color,x,y,w=1,h=1)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const line=(color,x,y,a,b,w=1)=>{
    let m=Math.max(Math.abs(a-x),Math.abs(b-y),1);
    for(let i=0;i<=m;i++)r(color,Math.round(x+(a-x)*i/m),Math.round(y+(b-y)*i/m),w,w);
  };
  const x=96+[0,-22,21][index], y=122;
  if(sit)for(let a=0;a<18;a++)for(let b=0;b<4;b++)r((a+b)%2?"#e08690":"#fff6d8",x-45+a*5,110+b*5,5,5);
  if(pose==="合撑一把伞"){
    line(ink,x,y-76,x,y-18,2);
    for(let i=-45;i<=45;i++){let top=46+Math.round(i*i/96);r("#b8fbffab",x+i,top,1,69-top);r(cream,x+i,top,1,2);r(ink,x+i,69-(i%15===0?1:0))}
    for(let a of [-30,-12,12,30])line("#ffeff3",x,46,x+a,68);
  }
  if(pose==="烟花合影"){
    for(const [a,b] of [[x-38,34],[x+32,24]]){
      for(let i=0;i<32;i++){let t=i*Math.PI/16,dx=16*Math.sin(t)**3,dy=-13*Math.cos(t)+5*Math.cos(t*2)+2*Math.cos(t*3)+Math.cos(t*4);
        for(let j=7;j<=12;j+=2)r(j===11?cream:"#ff84af",Math.round(a+dx*j/10),Math.round(b+dy*j/10),2,2)}
    }
  }
  const span=close?15:22;
  for(let j=0;j<2;j++){
    const a=x+(j?span:-span),wear=trip.wear[j],h=y-(jump?(j?9:14):0),sprite=sheet(40,56);
    drawShow(sprite,wear,shot.blink===j,"",false,sit?"sit":jump?"lift":pose==="散步"?"walk":"",j?2:6);
    r("#362b4c44",a-14,y-1,28,3);r("#362b4c33",a-10,y+2,20);
    g.drawImage(sprite,a-20,h-56);
    if(pose==="一起吃冰棒"){
      r(ink,a+6,h-24,6,10);r("#ffa1ab",a+7,h-23,4,8);r("#fff0dc",a+8,h-22,1,4);
      r("#cd8654",a+8,h-14,2,3);
    }
  }
  const hand=(side,dx,dy)=>{
    const w=trip.wear[side===1?0:1],p=x-side*(span-7);
    line(ink,p-2,y-20,x+dx-2,y+dy-2,6);
    line(w.上衣[1],p-1,y-19,x+dx-1,y+dy-1,4);
    r(ink,x+dx-2,y+dy-2,6,6);r(w.肤色[1],x+dx-1,y+dy-1,4,4);
  };
  if(pose==="牵手"||pose==="送花"||pose==="合撑一把伞"){hand(1,-1,-14);hand(-1,1,-14)}
  if(pose==="贴贴")stamp(g,"心形",x-8,47,2);
  if(pose==="送花"){
    for(let a of [-7,0,7]){line("#427f59",x,y-12,x+a,y-24,2);stamp(g,"花朵",x+a-4,y-31+(a?3:0))}
    stamp(g,"蝴蝶结",x-4,y-18);
  }
  if(pose==="牵气球"){
    line(cream,x+31,106,x+46,54);
    stamp(g,"心形",x+30,28,4);r("#ce506e",x+44,55,5,3);
  }
  if(pose==="放飞纸飞机"){
    hand(1,-4,-26);
    for(let j=0;j<10;j++)r("#fff9dd",x+8+j,44-j,17-j);
    line("#8e7397",x+12,44,x+31,35);line(cream,x+12,44,x+13,49);
    for(let i=0;i<9;i++)r("#fffdeb",x+6-i*3,47+Math.round(i*i*.18),2,1);
  }
  if(pose==="点仙女棒"){
    for(let s of [-1,1]){line(ink,x+s*32,106,x+s*44,79,2);stamp(g,"星星",x+s*44-9,69,2);
      for(let i=0;i<15;i++)r(cream,x+s*44+Math.round(Math.cos(i)*14),78+Math.round(Math.sin(i)*14),2,2)}
  }
  return c;
}

export function printCard(out,trip,index,draft){
  out.width=1152;out.height=1056;
  const g=out.getContext("2d");
  g.imageSmoothingEnabled=false;
  g.fillStyle=draft.paper;g.fillRect(0,0,1152,1056);
  g.drawImage(photo(trip,index),48,48,1056,792);
  g.fillStyle="#492f40";g.textAlign="center";
  g.font="bold 46px sans-serif";g.fillText(draft.names,576,917,940);
  g.fillStyle="#775565";g.font="32px sans-serif";g.fillText(draft.note,576,975,970);
  g.font="23px monospace";g.fillText(draft.date+"   /   "+places[trip.place][0],576,1021,930);
  const corners=[[12,8],[1042,8],[15,941],[1043,941]];
  draft.decor.forEach((m,i)=>{if(m)stamp(g,m,...corners[i],m==="胶带"?8:11)});
}
