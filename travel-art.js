import { drawShow } from "./pixel-art.js";

export const places = [
  ["樱吹雪车站","春日 · 末班电车","樱花车票"],
  ["橘子灯塔","日落 · 海边栈桥","贝壳风铃"],
  ["萤火森林","夏夜 · 溪畔露营","发光松果"],
  ["极光木屋","冬夜 · 雪原","雪花玻璃球"],
  ["烟雨水巷","黄昏 · 乌篷小船","荷花灯"],
  ["紫藤花廊","暮春 · 花下石径","藤花书签"],
  ["热气球峡谷","黎明 · 红岩观景台","彩虹气球徽章"],
  ["珊瑚水族馆","午后 · 鲸鲨展窗","水母夜灯"],
  ["向日葵风车田","盛夏 · 金色花海","向日葵草帽"],
  ["蜜桃摩天轮","晚霞 · 游乐园","双人票根"],
  ["比萨斜塔","晴午 · 奇迹广场","斜塔摆件"],
  ["万里长城","金秋 · 层峦烽火台","长城纪念砖"],
  ["巴黎铁塔","暮色 · 塞纳河畔","铁塔钥匙扣"],
  ["富士山","春晨 · 河口湖畔","樱花御守"],
  ["圣托里尼","盛夏 · 伊亚蓝顶教堂","蓝白陶瓷小屋"],
  ["伦敦大本钟","细雨 · 泰晤士河畔","钟楼怀表"],
  ["吉萨金字塔","日暮 · 沙漠绿洲","金色圣甲虫"],
  ["威尼斯水城","晴日 · 运河石桥","彩绘面具"],
];
export const items = [
  ["纸飞机",0,"放飞纸飞机"],["野餐布",0,"并肩野餐"],
  ["草莓冰棒",5,"一起吃冰棒"],["气球",5,"牵气球"],
  ["雏菊花束",8,"送花"],["星星仙女棒",8,"点仙女棒"],
  ["透明雨伞",15,"合撑一把伞"],["爱心烟花",20,"烟花合影"],
];
export const marks = {
  兔兔:[".kk.kk.",".kw.kw.",".kr.kr.",".wwwww.","kwwwwwk","kwkwkwk","kwrrrwk",".kkkkk."],
  草莓:["..gg.g..",".gggggg.","ppprrrpp","prwrrwrp","prrrwrrp",".prwrrp.","..prrp..","...pp..."],
  月亮:["..yyyy..",".yyw....","yyw.....","yyw...y.","yyw.....",".yyw...y","..yyyyy."],
  小熊:["bb...bb","bybbbyb","bbbbbbb","bkbkbkb","bbwwwbb","bbwkwbb",".bbbbb."],
  樱桃:["....gggg","...ggg..","..g..g..","ppp..ppp","prp..prp","ppp..ppp"],
  信封:["kkkkkkkkk","kwwwwwwwk","kbwwwwwbk","kwbrrrbwk","kwwprpwwk","kwwwwwwwk","kkkkkkkkk"],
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
export function landscape(g,id,seed=1,phase=0){
  const theta=phase*2*Math.PI;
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
  if(id>=5){
    function bands(colors,height=110){
      colors.forEach((c,i)=>r(c,0,i*height/colors.length,192,Math.ceil(height/colors.length)));
    }
    function hills(c,y,amp){
      for(let x=0;x<192;x++){
        const start=Math.round(y+amp*Math.sin(x/28+y)+3*Math.sin(x/11));
        r(c,x,start,1,144-start);
      }
    }
    function deck(c,d){
      r(c,0,108,192,36);
      for(let y=108;y<144;y+=8){
        r(d,0,y,192);
        for(let x=y%16*3;x<192;x+=48)r(d,x,y,1,8);
      }
    }
    if(id>=10){
      const cloud=(x,y)=>{
        for(let i=0;i<6;i++)dot("#fff5e6",x+rand(24),y-rand(5),8,3+rand(4));
        r("#fff5e6",x-10,y,43,2);
      };
      const water=(y,base,light)=>{
        r(base,0,y,192,144-y);
        for(let i=0;i<120;i++)r(light,rand(192),y+rand(110-y),2+rand(11));
      };
      if(id===15){
        bands(["#423857","#775379","#ba7390","#f6988f","#ffd49d"]);
        dot("#fff0c1",134,27,15);
        for(let i=0;i<34;i++)star(rand(192),rand(43));
        for(let x=0;x<192;x+=8){
          const y=59+rand(11);
          r("#473751",x,y,8,23);r("#53394c",x+3,y-7,2,7);
          for(let j=0;j<3;j++)r("#ffb577",x+rand(7),y+rand(12),2,2);
        }
        r("#583449",0,52,110,28);
        for(let x=0;x<110;x+=6){
          r("#c28157",x,49,2,29);r("#ffce79",x+3,58,2,7);r("#e59757",x+3,69,2,6);
          if(x%18===0)r("#52334a",x,42,2,10);
        }
        r("#613848",31,27,27,55);
        for(let x=32;x<59;x+=5)r("#ce8a55",x,50,2,30);
        for(let j=0;j<22;j++)r("#30334f",44-j*.6,4+j,1+Math.floor(j*1.2));
        for(const y of [17,26,49]){r("#724050",28,y,33,4);r("#ffc568",28,y,33)}
        dot("#e89c48",44,39,11);dot("#fff6be",44,39,9);
        for(let i=0;i<12;i++)r("#875240",44+8*Math.cos(i*Math.PI/6),39+8*Math.sin(i*Math.PI/6));
        line("#43354b",44,39,41,35);line("#43354b",44,39,49,34);
        water(80,"#434266","#ab6779");
        for(let i=0;i<36;i++)r("#ffc974",32+rand(25),81+rand(25),rand(7)+1);
        deck("#756078","#60435f");
        for(let x=0;x<192;x+=10)r("#302639",x,94,2,15);
        r("#302639",0,93,192,3);
        for(const x of [10,180]){
          r("#302639",x,55,3,55);r("#302639",x-4,44,11,15);r("#ffefb9",x-2,46,7,10);
          for(let j=0;j<7;j++)r("#302639",x+1-j,38+j,j*2+1);
        }
        for(let j=0;j<40;j++){
          const x=rand(192),y=(rand(144)+phase*144)%144;
          line("#fce7ff80",x,y,x-1,y+4);
        }
      }else if(id===16){
        bands(["#a26286","#e37e71","#ffab72","#ffcf84","#ffe7af"]);
        dot("#fff1ad",140,30,19);
        hills("#d88454",74,6);
        for(const [x,y,h] of [[148,45,38],[103,31,53],[49,19,70]]){
          for(let j=0;j<h;j++){
            const w=Math.floor(j*.95);
            r(j%5?"#f3ad56":"#da8744",x-w,y+j,w+1);
            r(j%5?"#a34941":"#863a41",x,y+j,w+1);
            if(w>4)r("#ffd482",x-w+rand(w),y+j,3);
          }
        }
        hills("#eea355",88,6);hills("#ffca74",106,6);
        for(let i=0;i<120;i++)r("#e79952",rand(192),101+rand(43),rand(7)+1);
        for(const x of [15,174]){
          for(let j=0;j<66;j++)r("#633544",x+Math.sin(j/23)*6,46+j,4);
          for(let i=-3;i<=3;i++)for(let j=0;j<23;j++)
            r("#543347",x+j*i*.4,46-j+Math.abs(i)*j*.21+j*j*.038,4,4);
        }
        for(let i=0;i<6;i++){
          const x=83+i*7,y=12+rand(7);r("#713b47",x,y,2);r("#713b47",x+2,y+1);r("#713b47",x+3,y,2);
        }
      }else if(id===17){
        bands(["#6baccf","#9fd3e0","#ffdec3","#f8aa9f"]);
        cloud(5,21);cloud(132,27);
        water(65,"#419b9f","#92dace");
        for(const side of [-1,1])for(let i=0;i<5;i++){
          const x=96+side*(34+i*16)-10,y=44-i*6+rand(11),base=71+i*7;
          r(["#ffbf86","#f78069","#ecad74","#ffdfa4","#e67c6b"][i],x,y,22,base-y);
          r("#90445a",x-2,y-2,26,4);
          for(let j=y+6;j<base-8;j+=14)for(const offset of [3,13]){
            r("#fff0c2",x+offset-1,j-1,8,10);r("#354f5b",x+offset,j,6,8);
            r("#698a78",x+offset,j,2,8);r("#e65a65",x+offset-1,j+7,8,2);
          }
        }
        for(let j=-41;j<=41;j++){
          const y=52+Math.round(j*j*.009);
          r("#a35c64",96+j,y,1,10);r("#ffe6c1",96+j,y,1,7);
          if(j%4===0)r("#fff6db",96+j,y-7,2,7);
          r("#fff6db",96+j,y-7,1,2);
        }
        for(let j=-19;j<=19;j++)r("#303045",96+j,80-j*j*.018,1,4);
        deck("#e7b794","#c38376");
        for(const x of [20,166])for(let j=0;j<10;j++){
          r("#fff9df",x,75+j*5,8,5);
          for(let k=0;k<5;k++)r("#b4354e",x+k,75+j*5+k,4);
        }
      }else if(id===10){
        bands(["#68b4d9","#83cdea","#abe1f0","#e4f5df"]);
        cloud(9,26);cloud(90,41);cloud(147,19);
        hills("#83ab9c",72,6);
        hills("#aac764",88,2);
        // Marble arcades, slightly displaced on each storey.
        function arcade(x,y,n,w){
          r("#b59683",x,y,n*w,12);
          for(let i=0;i<n;i++){
            const a=x+i*w;
            r("#665264",a+1,y+3,w-2,8);r("#665264",a+2,y+2,w-4);
            r("#fff3cb",a,y+2,2,9);r("#fff3cb",a-1,y+1,4,2);
          }
          r("#d8b69a",x-2,y-2,n*w+4,3);r("#fffadd",x-2,y-2,n*w+4);
        }
        arcade(86,71,14,8);
        for(let i=0;i<10;i++)r("#f9e1c2",104+i*2,50+i*2,80-i*4,2);
        dot("#e2baa1",144,50,17,16);dot("#fff2ce",140,50,11,16);
        r("#936f61",143,26,2,10);r("#936f61",140,29,8,2);
        for(let j=0;j<7;j++){
          const x=45-Math.round(j*1.5),y=14+j*11;
          arcade(x,y,6,6);
          r("#ad907c88",x+26,y,10,10);
          r("#fae8c8",x-2,y+9,40,2);
        }
        arcade(51,4,4,6);
        r("#f7eaca",30,91,45,3);
        for(const x of [8,19,174,186]){
          r("#765047",x,65,3,26);dot("#356449",x,64,5,24);dot("#59834d",x-2,63,2,17);
        }
        for(let i=0;i<300;i++)r(rand(2)?"#eced99":"#82b344",rand(192),95+rand(49),2);
        for(let j=0;j<39;j++)r("#f1d6ae",56-2*j,105+j,83+4*j);
      }else if(id===11){
        bands(["#ffad84","#ffca89","#ffe1ab","#fff1cf"]);
        dot("#fff6da",147,26,16);
        hills("#d89277",42,12);hills("#b86b56",56,14);hills("#884652",72,16);
        for(let i=0;i<340;i++){
          const x=rand(192),y=64+rand(62)+Math.round(10*Math.sin(x/20));
          dot(["#aa3b33","#ea7332","#ad4730","#ffb940","#773445"][rand(5)],x,y,2+rand(6),3);
        }
        function tower(x,y,w){
          r("#543944",x-w,y,2*w,w+9);r("#ae7150",x-w,y,Math.floor(1.45*w),w+7);
          for(let i=-1;i<=1;i++)r("#402f3e",x+i*Math.floor(w*.55)-2,y+3,3,6);
          for(let i=-w;i<w;i+=5)r("#663e40",x+i,y-4,3,5);
          for(let i=0;i<6;i++)r("#433142",x-w-3+i*2,y-5-i,2*w+6-i*4);
          r("#f3b466",x-w-4,y-6,w*2+8);
        }
        for(let x=0;x<192;x++){
          const y=58+Math.round(13*Math.sin(x/20));
          r("#573644",x,y,1,16);r("#c38258",x,y,1,10);r("#ffe1a0",x,y,1,3);
          if(x%6<3)r("#66404a",x,y-3,1,4);
        }
        tower(94,34,9);tower(161,57,11);tower(29,52,14);
        for(let j=0;j<76;j++){
          const a=Math.round(8+j*1.75);
          r("#b97b60",29+j-a,68+j,a*2);
          if(j%7===0)r("#eab17e",29+j-a,68+j,a*2);
          for(const side of [-1,1]){
            const x=29+j+side*a;
            r("#543742",x-6,60+j,12,12);r("#ecb785",x-6,60+j,12,2);
            if(j%12===0)r("#82504b",x-5,50+j,10,10);
          }
        }
      }else if(id===12){
        bands(["#52447f","#725792","#aa6b9c","#dc829b","#ffa995","#ffcf97"]);
        for(let i=0;i<40;i++)star(rand(192),rand(49));
        dot("#fff0c1",45,36,14);
        for(let x=0;x<192;x+=10){
          const y=57+rand(14);
          r("#574260",x,y,10,28);
          for(let j=0;j<5;j++)r("#ffb873",x+rand(8),y+rand(18),2,2);
        }
        const iron="#412d51",gold="#ffc466";
        r(iron,128,4,2,15);
        for(let j=0;j<68;j++){
          const a=2+Math.floor(j*j/200);
          for(const s of [-1,1]){
            r(iron,129+s*a-2,12+j,6);
            r(gold,129+s*a,12+j);
            if(j%6===0)line(iron,129+s*a,12+j,129-s*a,18+j);
          }
        }
        for(const [y,w] of [[15,4],[42,11],[61,19]]){
          r(iron,129-w,y,w*2+1,5);r(gold,129-w,y+1,w*2+1);
        }
        for(let j=-17;j<=17;j++)r(iron,129+j,65,1,14-Math.floor(Math.sqrt(289-j*j)*.7));
        star(129,4);
        water(80,"#594a82","#ae6897");
        for(let i=0;i<28;i++)r(gold,114+rand(28),81+rand(26),rand(8)+1);
        deck("#94637a","#6c4869");
        for(let x=0;x<192;x+=8)r(iron,x,94,2,15);
        r(iron,0,92,192,3);r(gold,0,92,192);
        for(const x of [15,177]){
          r(iron,x-2,57,4,55);r(iron,x-6,44,12,18);r("#fff0ac",x-4,46,8,13);
          for(let j=0;j<8;j++)r(iron,x-j,37+j,2*j+1);
          dot(gold,x,37,1);
        }
      }else if(id===13){
        bands(["#889bcd","#c7b8da","#ffcfdd","#ffe5cf"]);
        dot("#fff5da",127,31,14);
        for(let x=0;x<192;x++){
          const d=Math.abs(x-85),y=23+Math.round(Math.max(0,d-10)*.76);
          r(x<85?"#7885bc":"#515c99",x,y,1,90-y);
          if(d<34)r(x<85?"#fff6ed":"#c3d1f0",x,y,1,Math.max(1,42-y+rand(8)));
        }
        hills("#415782",66,8);hills("#364973",74,5);
        water(76,"#7297bd","#b6cfe0");
        for(let j=0;j<25;j++){
          const a=8+j*2;
          r("#97b6d0",85-a,100-j,a*2);
        }
        deck("#bd7b76","#965969");
        for(const x of [8,184]){
          const sign=x<96?1:-1;
          for(let i=0;i<10;i++){
            line("#553247",x+i,113,x+sign*7+i,34);
            line("#553247",x+sign*7+i,43,x+sign*49+i,13);
          }
          for(let i=0;i<115;i++){
            const u=rand(64),y=rand(32)-u*.32;
            dot(["#d8749a","#ef93b0","#ffb5ce","#ffe0e8"][rand(4)],x+sign*u,y,4+rand(7),4+rand(4));
          }
        }
        for(let i=0;i<80;i++)r("#ffccdb",rand(192),rand(144),2,2);
      }else{
        bands(["#339ada","#63c7ed","#94e0f8","#d3f3fa"]);
        cloud(87,24);cloud(154,9);
        hills("#6ab0cc",54,6);
        water(60,"#1e8bc2","#6bc4e2");
        for(const x of [100,160]){
          for(let j=0;j<12;j++)r("#fff6dc",x-j/2,56+j,1+Math.floor(j/2));
          r("#423e6e",x-8,69,13,2);
        }
        function house(x,y,w){
          r("#c4d5ef",x,y,w,108-y);r("#fffdf0",x,y,Math.floor(w*.7),108-y);
          r("#fff",x-1,y,w+2,3);r("#295ea6",x+4,y+7,5,10);
          r("#457ab9",x+w-8,y+7,4,6);
        }
        for(let i=0;i<10;i++)house(124+rand(60),43+i*6,18+rand(12));
        house(4,58,77);house(28,42,39);
        dot("#2152a0",47,39,19,19);dot("#2976cb",44,37,15,17);
        r("#fffdf0",27,40,41,18);r("#aac3eb",57,40,11,18);
        for(let x=30;x<57;x+=10)r("#2f5b9b",x,44,5,11);
        r("#f9ebc9",46,9,3,13);r("#fff6de",42,13,11,2);
        deck("#ffeacf","#e2cfc4");
        for(const x of [2,178]){
          r("#b56451",x,103,14,16);
          for(let i=0;i<64;i++)dot(["#bf1973","#ff5091","#ff8ca9","#396f4a"][rand(4)],x+rand(28)-8,80+rand(26),3,2);
        }
      }
      return;
    }
    if(id===5){
      bands(["#989cdc","#bfb8ec","#e1d5fc","#fff2ed"]);
      hills("#8bc2b3",63,9);
      hills("#508980",74,5);
      hills("#75ae78",94,5);
      for(let j=0;j<240;j++)r(["#bde28d","#538b68","#ffe9a7"][rand(3)],rand(192),88+rand(56),2,2);
      for(let j=0;j<58;j++){
        const u=8+j*1.55;
        r("#ceb6b4",96-u,86+j,Math.round(2*u));
        if(j%8!==0)for(let x=96-u;x<96+u-2;x+=23)r("#f5dfce",x,86+j,Math.min(21,Math.floor(96+u-x)));
      }
      for(const offset of [56,39,13]){
        const y=offset-12;
        for(const x of [offset,185-offset]){
          r("#63465a",x,y,7,129-offset*1.48|0);
          r("#af7472",x+1,y,2,126-offset*1.48|0);
          r("#493c56",x-2,y+6,11,4);
        }
        r("#62425a",offset-7,y,206-offset*2,7);
        r("#be8781",offset-7,y,206-offset*2,2);
        for(let x=offset-5;x<198-offset;x+=4){
          dot(rand(2)?"#436961":"#669570",x,y,7,5);
          const length=5+rand(offset===13?33:16);
          for(let j=0;j<length;j+=2){
            const u=x+rand(3)-1;
            dot(["#75529e","#9867c3","#b988db","#eabfff"][Math.floor(4*j/length)],u,y+4+j,3-Math.floor(3*j/length),2);
            r("#ffe3ff",u-1,y+3+j,2);
          }
        }
      }
      for(let i=0;i<95;i++)r("#f6ceff",rand(192),rand(144),2,1);
    }else if(id===6){
      bands(["#a68ac5","#d995b2","#ffa994","#ffc285","#ffe2a1"]);
      dot("#fff3bb",124,51,21);
      for(let i=0;i<28;i++)r("#ffd7ac",rand(192),30+rand(40),rand(28)+4);
      hills("#d88777",73,10);
      for(let i=0;i<16;i++){
        const x=rand(192), y=52+rand(37),w=6+rand(12);
        r("#ae5961",x,y,w,48);r("#eb855f",x,y,Math.ceil(w*.4),48);
        r("#ffae73",x-2,y,w+4,3);
        for(let j=0;j<4;j++)r("#913f57",x+w-2,y+6+j*9,2,6);
      }
      hills("#934867",92,8);
      hills("#703952",103,6);
      function balloon(x,y,a,c,d){
        for(const side of [-1,1])line("#693c58",x+side*a/2,y+a,x+side*2,y+a*1.6);
        r("#673c51",x-3,y+a*1.6,7,5);r("#cd7554",x-3,y+a*1.6,6,2);
        for(let j=-a;j<=a*1.4;j++){
          const w=Math.max(2,Math.round(a*Math.sqrt(1-Math.pow(j/(j<0?a:a*1.5),2))));
          r(d,x-w,y+j,2*w+1);
          const b=Math.round(w*.74),k=Math.round(w*.34);
          r("#ffda94",x-b,y+j,2*b+1);
          r(c,x-k,y+j,2*k+1);
          if(j>=0&&j<3)r("#fff2c2",x-w,y+j,2*w+1);
        }
        dot("#fff9e1",x-a*.55,y-a*.5,1,3);
      }
      balloon(35,29,19,"#ff6260","#b63b5b");
      balloon(86,20,8,"#849bc6","#59467d");
      balloon(159,39,12,"#5fc2bb","#44778d");
      deck("#ca7763","#965062");
      for(let x=4;x<192;x+=24)r("#562e48",x,90,4,20);
      r("#71334b",0,91,192,4);r("#ffbf82",0,91,192);
    }else if(id===7){
      bands(["#68ddd9","#32bed0","#229ec5","#1a80b1","#205f9a","#224782"]);
      for(let x=12;x<210;x+=46)for(let j=0;j<12;j++)line("#c1fff520",x+j,0,x-33+j*2,96);
      for(let i=0;i<90;i++)r("#99e8ed",rand(192),rand(93));
      // A whale shark gliding across the glass.
      for(let j=-17;j<=17;j++)r("#244879",137+Math.abs(j),36+j,Math.max(1,16-Math.abs(j)*.8|0));
      dot("#244879",106,36,38,6);
      dot("#bde8e8",83,37,32,11);dot("#285989",85,34,34,11);
      for(let j=0;j<15;j++){
        r("#285989",92+j,24-j,15-j);
        r("#214c7b",78+j,41+j,18-j);
      }
      dot("#142b55",59,36,2);r("#fff",58,35);
      for(let i=0;i<46;i++)r("#85bfd4",66+rand(42),27+rand(11),2);
      for(let i=0;i<18;i++){
        const x=rand(186),y=55+rand(29);
        dot("#ffc582",x,y,3,2);r("#f98a7a",x+3,y-1,2,3);r("#fff",x,y-2,1,4);
      }
      for(const x of [21,43,167]){
        const y=15+rand(32);
        for(let j=-6;j<=6;j+=4)for(let t=0;t<16;t++)r("#ffd1ea",x+j+Math.sin(t*.6),y+t);
        dot("#e595cf",x,y,8,6);r("#ffe1ef",x-8,y,17,3);r("#fff",x-4,y-4,4);
      }
      for(let i=0;i<32;i++){
        const x=rand(2)?rand(42):149+rand(44),y=74+rand(30);
        const c=["#fb849e","#b981e4","#44cabf"][rand(3)];
        r(c,x,y,3,109-y);r(c,x-4,y+6,10,3);r(c,x-4,y+2,2,5);r("#fff9cf",x,y,2);
      }
      deck("#334674","#222d5d");
      r("#162552",0,104,192,6);r("#86cad6",0,110,192,2);
    }else if(id===8){
      bands(["#68b9ea","#80d0ee","#a3e6f4","#d8f6f6"]);
      for(const x of [14,79,179]){
        for(let j=0;j<7;j++)dot("#fffdf1",x+rand(40)-20,32+rand(9),13,5+rand(11));
        r("#dcf6fb",x-25,42,52,3);
      }
      hills("#69afa3",68,9);hills("#91c85d",81,8);hills("#cecc54",95,7);
      for(let j=0;j<47;j++){
        const w=10+Math.floor(j/9);
        r("#bb8870",139-w,40+j,2*w);r("#fff3cc",139-w,40+j,w+6);
      }
      for(let j=0;j<19;j++)r("#c44f47",139-j,26+j,2*j+1);
      r("#633b46",134,72,9,15);
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2+.55,c=Math.cos(a),s=Math.sin(a);
        for(let j=-3;j<=3;j+=0.5)line(j===3?"#8d4f42":"#ffe8b4",139+c*9-s*j,42+s*9+c*j,139+c*38-s*j,42+s*38+c*j);
        line("#82473c",139,42,139+c*40,42+s*40);
      }
      dot("#783947",139,42,4);dot("#ffc060",139,42,2);
      for(let j=0;j<43;j++)r("#f8d688",96-j*1.6,101+j,Math.round(j*3.2));
      for(let j=0;j<110;j++){
        const x=rand(192),y=81+Math.floor(j/2),a=2+Math.floor(j/23);
        if(y>95&&Math.abs(x-96)<(y-92)*1.65+12)continue;
        r("#498347",x,y,2,16);dot("#739c32",x-3,y+8,4,2);
        dot("#ec890f",x,y,a+1);dot("#ffda2f",x,y-1,a);
        dot("#85432c",x,y-1,Math.ceil(a*.56));r("#c97935",x-1,y-2,2);
      }
    }else{
      bands(["#594584","#855796","#bc699d","#f38b9d","#ffbb9b"]);
      for(let i=0;i<50;i++)star(rand(192),rand(80));
      for(let x=0;x<192;x+=9)r("#68416d",x,68+rand(23),8,41);
      for(const dx of [-23,23])for(let i=0;i<5;i++)line("#633461",121+i,50,121+i+dx,106);
      for(const a of [26,38,42])for(let i=0;i<360;i++){
        const t=i*Math.PI/180;
        r(a===26?"#ffa5ac":"#ffe3ab",123+a*Math.cos(t),50+a*Math.sin(t),2,2);
      }
      for(let i=0;i<12;i++){
        const t=i*Math.PI/6,x=123+40*Math.cos(t),y=50+40*Math.sin(t);
        line("#ffd9ad",123,50,x,y);
        dot(["#ff7298","#73dace","#f8b258"][i%3],x,y+4,5,5);
        r("#fff3c4",x-4,y+2,9,4);r("#af4d72",x,y+2,1,4);
      }
      dot("#d44a78",123,50,10);stamp(g,"心形",116,44,2);
      for(const x of [23,63,175]){
        r("#a64b70",x-15,83,31,27);r("#ffe2a0",x-12,83,25,16);
        for(let j=0;j<25;j++){
          r("#ec507e",x-j,59+j,j*2+1);
          for(const d of [-1,1])r("#fff0c4",x+d*j*.55-j*.12,59+j,1+Math.floor(j*.24));
        }
        for(let i=-20;i<=20;i+=5)dot("#ffeeb8",x+i,84,2);
      }
      for(let x=0;x<96;x++){
        const y=12+21*Math.sin(x/34);
        r("#5e3d64",x,y);if(x%9===0)dot(x%2?"#ffdf70":"#fff6d4",x,y+3,2,3);
      }
      deck("#b35e88","#934872");
    }
    return;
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
      const y=27+12*Math.cos(x*.04+theta)+5*Math.sin(x*.082-theta);
      for(let j=0;j<29;j++){
        g.globalAlpha=(1-j/29)*(.44+.18*Math.sin(x*.24+theta));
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

export function photo(trip, index, phase=null) {
  const c=sheet(192,144),g=c.getContext("2d"), shot=trip.photos[index];
  g.imageSmoothingEnabled=false;
  const moving=phase!==null, t=phase||0, angle=t*Math.PI*2;
  const wave=Math.sin(angle), rise=Math.round((1-Math.cos(angle))*4);
  landscape(g,trip.place,trip.seed+index*1729,t);
  if(moving&&[0,3,5,13].includes(trip.place)){
    for(let i=0;i<40;i++){
      g.fillStyle=trip.place===3?"#fffafa":trip.place===5?"#ffe4ff":"#ffc0d8";
      g.fillRect(Math.round((i*71+12*Math.sin(angle+i)+192)%192),Math.floor((i*37+t*144)%144),2,2);
    }
  }
  const pose=shot.pose, sit=pose==="并肩野餐", jump=pose==="一起跳", close=["贴贴","合撑一把伞","牵手"].includes(pose);
  const ink="#4c344c",cream="#fff1b4";
  const r=(color,x,y,w=1,h=1)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const line=(color,x,y,a,b,w=1)=>{
    let m=Math.max(Math.abs(a-x),Math.abs(b-y),1);
    for(let i=0;i<=m;i++)r(color,Math.round(x+(a-x)*i/m),Math.round(y+(b-y)*i/m),w,w);
  };
  const x=96+[0,-22,21,0][index], y=122;
  if(sit)for(let a=0;a<18;a++)for(let b=0;b<4;b++)r((a+b)%2?"#e08690":"#fff6d8",x-45+a*5,110+b*5,5,5);
  if(pose==="合撑一把伞"){
    line(ink,x,y-76,x,y-18,2);
    for(let i=-45;i<=45;i++){let top=46+Math.round(i*i/96);r("#b8fbffab",x+i,top,1,69-top);r(cream,x+i,top,1,2);r(ink,x+i,69-(i%15===0?1:0))}
    for(let a of [-30,-12,12,30])line("#ffeff3",x,46,x+a,68);
  }
  if(pose==="烟花合影"){
    for(const [a,b] of [[x-38,34],[x+32,24]]){
      const age=moving?(t+(a < x ? .18 : .65))%1:1;
      if(moving&&age<.16){line(cream,a,Math.round(65-age*180),a,Math.round(60-age*180),2);continue}
      const scale=moving?Math.min(1.3,Math.sqrt(age-.16)*1.5):1;
      if(moving)g.globalAlpha=Math.min(1,(1-age)*4);
      for(let i=0;i<32;i++){let t=i*Math.PI/16,dx=16*Math.sin(t)**3,dy=-13*Math.cos(t)+5*Math.cos(t*2)+2*Math.cos(t*3)+Math.cos(t*4);
        for(let j=7;j<=12;j+=2)r(j===11?cream:"#ff84af",Math.round(a+dx*j*scale/10),Math.round(b+dy*j*scale/10),2,2)}
      g.globalAlpha=1;
    }
  }
  const pat=pose==="摸摸头";
  const span=pose==="贴贴"&&moving?15+Math.round((1+Math.cos(angle))*2):pat?12:close?15:22;
  if(pat){
    r("#542f42",x-27,126,30,6);
    r("#e5a977",x-27,126,30,2);
    stamp(g,"心形",x-29,61-rise,2);
  }
  // The seated partner sits in front, with the other shoulder just behind.
  for(const j of pat?[1,0]:[0,1]){
    const a=x+(j?span:-span),wear=trip.wear[j],h=y+(pat?(j?-6:11):0)-(jump?Math.round((j?9:14)*(moving?4*t*(1-t):1)):0),sprite=sheet(40,56);
    drawShow(sprite,wear,(moving?Math.abs(t-(j ? .7 : .25))<.035:shot.blink===j)||(pat&&!j),"",false,(sit||(pat&&!j))?"sit":jump?"lift":pose==="散步"?"walk":"",moving?Math.floor(t*8)+j*4:j?2:6);
    const ground=pat?h:y;
    r("#362b4c44",a-14,ground-1,28,3);r("#362b4c33",a-10,ground+2,20);
    if(pat&&j)sprite.getContext("2d").clearRect(6,33,6,12);
    const breath=moving&&!jump&&!sit&&pose!=="散步"&&!(pat&&!j)?Math.round(Math.sin(angle+j)):0;
    if(breath){
      g.drawImage(sprite,0,0,40,33,a-20,h-56+breath,40,33);
      g.drawImage(sprite,0,33,40,11,a-20,h-23+breath,40,11-breath);
      g.drawImage(sprite,0,44,40,12,a-20,h-12,40,12);
    }else g.drawImage(sprite,a-20,h-56);
    if(pose==="一起吃冰棒"){
      r(ink,a+6,h-24,6,10);r("#ffa1ab",a+7,h-23,4,8);r("#fff0dc",a+8,h-22,1,4);
      r("#cd8654",a+8,h-14,2,3);
    }
  }
  if(pat){
    const w=trip.wear[1], sleeve=w.上衣[1], skin=w.肤色[1];
    // Bent elbow and palm resting on the crown of the seated companion.
    const top=y-33-Math.round(1-Math.cos(2*angle)), rub=Math.round(wave*2);
    const elbow=x-2+Math.round(wave), wrist=x-1+rub;
    for(const [color,width,offset] of [[ink,8,4],[sleeve,6,3]]){
      line(color,x+5-offset,y-26-offset,elbow-offset,y-25-offset,width);
      line(color,elbow-offset,y-25-offset,wrist-offset,top+3-offset,width);
    }
    g.save();g.translate(6+rub,0);
    line(cream,x-11,top+5,x-5,top+2,2);
    r(ink,x-20,top-3,12,6);r(ink,x-21,top-2,13,4);
    r(skin,x-19,top-2,10,4);r(skin,x-20,top-1,2,2);
    r(ink,x-16,top+2,5,2);r(skin,x-15,top+1,3,2);
    line(cream,x-22,top-5,x-25,top-8,2);
    line(cream,x-18,top-6,x-19,top-10,2);g.restore();
  }
  const hand=(side,dx,dy)=>{
    if(pose==="牵手"){dx+=Math.round(3*wave);dy-=Math.round(2*(1-Math.cos(angle)))}
    const w=trip.wear[side===1?0:1],p=x-side*(span-7);
    line(ink,p-2,y-20,x+dx-2,y+dy-2,6);
    line(w.上衣[1],p-1,y-19,x+dx-1,y+dy-1,4);
    r(ink,x+dx-2,y+dy-2,6,6);r(w.肤色[1],x+dx-1,y+dy-1,4,4);
  };
  if(pose==="牵手"||pose==="送花"||pose==="合撑一把伞"){hand(1,-1,-14);hand(-1,1,-14)}
  if(pose==="贴贴")stamp(g,"心形",x-8,47-rise,2);
  if(pose==="送花"){
    for(let a of [-7,0,7]){line("#427f59",x,y-12,x+a,y-24,2);stamp(g,"花朵",x+a-4,y-31+(a?3:0))}
    stamp(g,"蝴蝶结",x-4,y-18);
  }
  if(pose==="牵气球"){
    line(cream,x+31,106,x+46,54-rise);
    stamp(g,"心形",x+30,28-rise,4);r("#ce506e",x+44,55-rise,5,3);
  }
  if(pose==="放飞纸飞机"){
    hand(1,-4,-26);
    g.save();g.translate(Math.round(wave*8),-rise);
    for(let j=0;j<10;j++)r("#fff9dd",x+8+j,44-j,17-j);
    line("#8e7397",x+12,44,x+31,35);line(cream,x+12,44,x+13,49);
    for(let i=0;i<9;i++)r("#fffdeb",x+6-i*3,47+Math.round(i*i*.18),2,1);g.restore();
  }
  if(pose==="点仙女棒"){
    for(let s of [-1,1]){line(ink,x+s*32,106,x+s*44,79,2);stamp(g,"星星",x+s*44-9,69,2);
      for(let i=0;i<15;i++)r(cream,x+s*44+Math.round(Math.cos(i+angle)*14),78+Math.round(Math.sin(i+angle)*14),2,2)}
  }
  return c;
}

export function printCard(out,trip,index,draft,phase=null){
  const scale=phase===null?1:.5;
  out.width=1152*scale;out.height=1056*scale;
  const g=out.getContext("2d");
  g.imageSmoothingEnabled=false;
  g.scale(scale,scale);
  g.fillStyle=draft.paper;g.fillRect(0,0,1152,1056);
  g.drawImage(photo(trip,index,phase),48,48,1056,792);
  g.fillStyle="#492f40";g.textAlign="center";
  g.font='bold 46px "Noto Sans CJK SC", sans-serif';g.fillText(draft.names,576,917,940);
  g.fillStyle="#775565";g.font='32px "Noto Sans CJK SC", sans-serif';g.fillText(draft.note,576,975,970);
  g.font='23px monospace, "Noto Sans CJK SC"';g.fillText(draft.date+"   /   "+places[trip.place][0],576,1021,930);
  const corners=[[12,8],[1042,8],[15,941],[1043,941]];
  draft.decor.forEach((m,i)=>{if(m)stamp(g,m,...corners[i],m==="胶带"?8:11)});
}
