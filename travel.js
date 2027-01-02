import { places, items, landscape, photo, marks, printCard, stamp } from "./travel-art.js";
import { drawShow } from "./pixel-art.js";

const minute = 60000;
const profiles = ["朋友","情侣","家人","自定义"];
const end = 55;
const unlocked = (trip, now) => trip.photos.filter(p => now >= trip.at + p.when * minute);
const day = at => new Date(at).toLocaleDateString("zh-CN");
const price = bag => bag.reduce((v,i) => v + items[i][1], 0);
const currentTrip = (home,key) => home.travel?.trips?.find(t => t.key === key);
const away = t => t && Date.now() < t.at + end*minute;
export function plan(bag, relation, count, place) {
  const poses = [...bag.map(i=>items[i][2]), ...(relation==="情侣"?["贴贴","牵手"]:[]),"一起跳","散步","并肩合影"];
  const options = poses.slice(0, Math.max(count,bag.length));
  if(!bag.length) {
    const all=poses.slice();
    for(let i=0;i<count;i++)options[i]=all.splice(Math.floor(Math.random()*all.length),1)[0];
  }
  const shots = options.slice(0,count);
  const luggage = bag.map(i=>items[i][0]).join("、") || "轻装出门";
  const [name,desc,souvenir] = places[place];
  return {shots, instructions:[
    "你和互动对象在"+name+"（"+desc+"）旅行。关系："+relation+"。行李："+luggage+"。",
    "按行李和关系写一段你们独有的小插曲，以你的口吻写给对方，亲密程度符合关系。每张照片按顺序写一句有现场细节的配文。",
    "照片动作顺序："+shots.join("、")+"。带回的纪念品是"+souvenir+"，在返程留言里写为什么选它。",
    '严格只输出 JSON，格式 {"arrival":"抵达见闻","captions":["每张配文"],"letter":"返程留言"}。captions 正好'+count+'句，每句不超过24字。见闻和留言各不超过80字，不要代码块。'
  ].join("\n")};
}
export function parseTrip(raw, shots) {
  const text=raw.replace(/<think>[\s\S]*?<\/think>/gi,"");
  const data=JSON.parse(text.slice(text.indexOf("{"),text.lastIndexOf("}")+1));
  function line(v,n){
    if(typeof v!=="string"||!v.trim()) throw Error("旅行内容不完整，请重试");
    return [...v.trim().replace(/\s+/g," ")].slice(0,n).join("");
  }
  if(!Array.isArray(data?.captions)||data.captions.length!==shots.length)throw Error("照片配文数量不对，请重试");
  return {
    arrival:line(data.arrival,100),letter:line(data.letter,100),
    photos:shots.map((pose,i)=>({pose,when:[1,20,40][i],caption:line(data.captions[i],32),
      blink:Math.random()<.07?Math.floor(Math.random()*2):-1}))
  };
}
export function storeTrip(home,trip,identity) {
  const cost=price(trip.bag);
  if(home.damaged)throw Error("请先恢复小家存档");
  if(away(currentTrip(home,trip.key)))throw Error("这个角色已在旅行中");
  if(home.coins<cost)throw Error("小家金币不足");
  const old=home.travel||{};
  return {...home, coins:home.coins-cost, travel:{
    ...old, trips:[trip,...(old.trips||[])],
    looks:{...old.looks,[identity]:{classic:trip.classic,wear:trip.wear[0]}},
  }};
}
export function setupTravel(api) {
  const {el,btn,read,commit,identity,resident,wardrobe,outfit,generate,notice,doll,shown,uid}=api;
  const pending=new Map(), seen=new Map();
  let panel=null, pulse=null, bubbleTimer;
  const bubble=el("span","vt-bubble");
  bubble.hidden=true;
  doll.append(bubble);
  function say(text) {
    clearTimeout(bubbleTimer);
    bubble.hidden=false;
    bubble.textContent=text;
    bubble.style.left="50%";
    const box=doll.getBoundingClientRect(), mid=box.left+box.width/2;
    bubble.style.left=box.width/2 + Math.max(82-mid,Math.min(0,innerWidth-82-mid))+"px";
    bubble.classList.toggle("vt-below",box.top<52);
    bubbleTimer=setTimeout(()=>bubble.hidden=true,6200);
  }
  // The latest trip is the only one that can still have a future event.
  function sync(){
    clearTimeout(pulse);
    bubble.hidden=true;
    const key=shown();
    if(!key || document.hidden)return;
    const t=currentTrip(read(),key);
    if(!t)return;
    const events=[{when:0,msg:"出发啦！"+places[t.place][0]},
      ...t.photos.map((p,i)=>({when:p.when,msg:"新合影 "+(i+1)+" · "+p.pose})),
      {when:end,msg:"带回了"+places[t.place][2]+"！"}];
    const now=Date.now(), due=events.filter(e=>t.at+e.when*minute<=now);
    const last=seen.get(t.id)??t.seen??0;
    if(due.length>last){
      const fresh=due.slice(last);
      seen.set(t.id,due.length);
      const msg=fresh.length===1?fresh[0].msg:
        "合影 ×"+unlocked(t,now).length+(away(t)?" 已寄到":" · "+places[t.place][2]);
      say(msg);
      const h=read(), latest=currentTrip(h,key);
      if(latest?.id===t.id){latest.seen=due.length;commit(h)}
    }
    if(due.length<events.length)
      pulse=setTimeout(sync,Math.max(20,t.at+events[due.length].when*minute-now+20));
  }
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("pageshow",sync);

  async function open(key){
    if(panel?.open||!key||pending.has(key))return;
    const person=await identity();
    if(!person || shown()!==key || panel?.open)return;
    const h=read(), old=h.travel?.looks?.[person.id];
    const self={classic:!!old?.classic};
    if(old)self[self.classic?"classicWear":"wear"]=old.wear;
    const d=el("dialog","vt"), top=el("header"), page=el("section"), tabs=el("nav");
    panel=d;
    const title=el("strong","","双人旅行");
    const b=(s,f,c="")=>btn(s,f,"",c);
    top.append(title,b("关闭",()=>d.close(),"vt-close"));
    d.append(top,tabs,page);
    d.setAttribute("aria-label","QQ秀双人旅行");
    document.body.append(d);
    d.showModal();
    d.onclick=e=>{if(e.target===d && e.clientY<d.getBoundingClientRect().top)d.close()};
    let loc=0, rel="朋友", custom="", bag=[], countTimer, request, limit=6;
    function close(){
      clearInterval(countTimer);
      request?.abort();
      if(panel===d)panel=null;
      d.remove();
    }
    d.onclose=close;
    function tab(label,fn){
      tabs.append(b(label,fn));
    }
    tab("出发",depart);tab("捏形象",dresser);tab("旅程",journal);tab("相册",album);
    function reset(fn,label="双人旅行"){
      title.textContent=label;
      clearInterval(countTimer);
      page.replaceChildren();page.scrollTop=0;
      [...tabs.children].forEach((n,i)=>{n.classList.toggle("sel",[depart,dresser,journal,album][i]===fn)});
    }
    const hint=s=>el("small","",s);
    const group=(...nodes)=>{const row=el("div","vt-row");row.append(...nodes);return row};
    function input(value,max,change){
      const n=el("input");n.value=value;n.maxLength=max;
      n.oninput=()=>change(n.value);return n;
    }
    function select(values,value,change){
      const n=el("select");
      for(const v of values)n.append(el("option","",v));
      n.value=value;n.onchange=()=>change(n.value);return n;
    }
    function canvas(w,h){
      const c=el("canvas");c.width=w;c.height=h;return c;
    }
    function dollView(wear){
      const c=canvas(40,56);c.className="vt-person";drawShow(c,wear);return c;
    }
    function dresser(){
      reset(dresser,"我的旅行形象");
      const wear=outfit(self), preview=dollView(wear), field=self.classic?"classicWear":"wear";
      self[field]=wear;
      const side=el("div","vt-preview");
      side.append(preview,b(self.classic?"换现代":"换古风",()=>{self.classic=!self.classic;dresser()}));
      const form=el("div","vt-fields");
      for(const [k,choices] of Object.entries(wardrobe(self))){
        const tone=input(wear[k][1],7,()=>{wear[k][1]=tone.value;drawShow(preview,wear)});
        tone.type="color";tone.setAttribute("aria-label",k+"颜色");
        form.append(group(el("span","",k),select(choices,wear[k][0],v=>{wear[k][0]=v;drawShow(preview,wear)}),tone));
      }
      page.append(hint("只改变你在旅行中的形象，角色沿用出发时的 QQ 秀。"),group(side,form),
        b("保存形象并返回",()=>{
          const h=read(); h.travel??={trips:[]}; h.travel.looks??={};
          h.travel.looks[person.id]={classic:self.classic,wear};
          if(commit(h))depart();
        },"vt-go"));
    }
    function depart(){
      if(away(currentTrip(read(),key)))return journal();
      reset(depart);
      const banner=el("div","vt-banner"), view=canvas(192,144), caption=el("div");
      banner.append(view,caption);
      function place(i){
        loc=(i+places.length)%places.length;
        landscape(view.getContext("2d"),loc,7);
        caption.replaceChildren(el("strong","",places[loc][0]),hint(places[loc][1]),
          hint("地点免费 · "+(loc+1)+" / "+places.length),
          group(b("上一站",()=>place(loc-1)),b("下一站",()=>place(loc+1))));
      }
      place(loc);
      const name=el("strong","",person.name+" × "+api.name(key));
      const pair=group(dollView(outfit(self)),dollView(resident(key)),name,b("换装",dresser));
      const field=input(custom,16,v=>custom=v);field.placeholder="填写关系";
      field.hidden=rel!=="自定义";
      page.append(banner,pair,group(el("span","","关系"),select(profiles,rel,v=>{rel=v;field.hidden=v!=="自定义"}),field));
      const goods=el("div","vt-bag"), bill=hint(""), go=b("出发",start,"vt-go");
      const balance=read().coins;
      const msg=hint("");
      function refresh(){
        const cost=price(bag);
        bill.textContent="行李 "+bag.length+"/3 · 小家余额 "+balance+" 金币";
        go.textContent=balance<cost?"小家金币不足":cost?"花 "+cost+" 金币出发":"免费出发";
        go.disabled=cost>balance||pending.has(key);
        [...goods.children].forEach((node,i)=>{
          node.classList.toggle("sel",bag.includes(i));node.disabled=!bag.includes(i)&&bag.length>=3;
        });
      }
      items.forEach(([label,cost,pose],i)=>{
        const n=b(label,()=>{bag=bag.includes(i)?bag.filter(k=>k!==i):bag.concat(i);refresh()});
        n.append(hint(cost?cost+" 金币":"免费"));n.title=pose;goods.append(n);
      });
      refresh();
      page.append(bill,goods,hint("物品仅本次使用，影响故事与动作。出发时请求一次，成功才扣款，55 分钟返程。"),msg,go);
      async function start(){
        const relation=(rel==="自定义"?custom:rel).trim();
        if(!relation){msg.textContent="请填写关系";return}
        if(pending.has(key)||shown()!==key||!resident(key))return;
        const who=await identity().catch(()=>null);
        if(!d.open||pending.has(key)||shown()!==key)return;
        if(who?.id!==person.id){msg.textContent="身份已变化，请重新打开旅行面板";return}
        const count=1+Math.floor(Math.random()*3), luggage=bag.slice(), destination=loc;
        const {shots,instructions}=plan(luggage,relation,count,destination);
        const trip={id:uid(),key,place:destination,bag:luggage,relation,classic:self.classic,
          names:[person.name,api.name(key)],wear:[outfit(self),resident(key)],seed:Math.floor(Math.random()*1e8)};
        const ctrl=request=new AbortController();
        pending.set(key,ctrl);
        const timer=setTimeout(()=>ctrl.abort(),120000);
        const progress=hint("正在生成旅行见闻和合影配文…请等待出发成功，关闭面板将取消。本次尚未扣款。");
        tabs.hidden=true;page.replaceChildren(progress);
        try{
          const raw=await Promise.race([
            generate(key,{identity:person.id,relation,travel:true},instructions,ctrl.signal),
            new Promise((_,reject)=>ctrl.signal.addEventListener("abort",()=>reject(Error("已取消或超时")),{once:true}))
          ]);
          if(!d.open||ctrl.signal.aborted||shown()!==key)return;
          Object.assign(trip,parseTrip(raw,shots),{at:Date.now()});
          if(!commit(storeTrip(read(),trip,person.id)))throw Error("保存失败");
        }catch(e){
          if(d.open){
            const reason=e instanceof SyntaxError?"返回格式不完整":e?.homeNotice||"旅行请求失败，请检查连接或重试";
            progress.textContent=reason+"，未扣款。";
            page.append(b("返回行李单",depart,"vt-go"));
          }
          return;
        }finally{
          pending.delete(key);request=null;clearTimeout(timer);tabs.hidden=false;
        }
        journal();sync();
      }
    }
    function journal(){
      reset(journal,"旅行手记");
      const trip=currentTrip(read(),key);
      if(!trip){page.append(hint("还没有旅行记录。"),b("去挑地点",depart));return}
      const clock=hint(""), section=el("div","vt-story");
      page.append(el("strong","",places[trip.place][0]+" · "+trip.names.join(" × ")),
        hint(trip.relation+" · "+(trip.bag.map(i=>items[i][0]).join("、")||"轻装出行")),clock,
        el("p","",trip.arrival),section);
      let status="";
      function update(){
        const now=Date.now(), received=unlocked(trip,now);
        const next=trip.photos[received.length]?.when??end;
        const seconds=Math.max(0,Math.ceil((trip.at+next*minute-now)/1000));
        clock.textContent=away(trip)?(next===end?"距离返程 ":"下一张合影 ")+Math.floor(seconds/60)+"分"+seconds%60+"秒 · 可以关闭酒馆":"已返程";
        const tag=received.length+"-"+away(trip);
        if(tag===status)return;
        status=tag;section.replaceChildren();
        received.forEach((p,i)=>section.append(thumbnail(trip,i)));
        if(!away(trip))section.append(el("strong","","带回了"+places[trip.place][2]),el("p","",trip.letter),b("再去旅行",depart,"vt-go"));
      }
      update();countTimer=setInterval(update,1000);
    }
    function thumbnail(trip,i){
      const p=trip.photos[i],n=b(p.pose,()=>edit(trip,i),"vt-shot");
      n.replaceChildren(photo(trip,i),el("span","",p.caption),hint("装饰 ›"));return n;
    }
    function album(){
      reset(album,"拍立得相册");
      const trips=(read().travel?.trips||[]).filter(t=>t.key===key);
      const now=Date.now();
      if(!trips.length)page.append(hint("旅行后，这里会留下你们的合影。"));
      const live=trips[0];
      if(away(live)){
        const next=live.photos[unlocked(live,now).length]?.when??end;
        countTimer=setTimeout(()=>{const y=page.scrollTop;album();page.scrollTop=y},Math.max(50,live.at+next*minute-now+50));
      }
      for(const trip of trips.slice(0,limit)){
        page.append(el("strong","",places[trip.place][0]+" · "+day(trip.at)),hint(trip.names.join(" × ")+" · "+trip.relation));
        const pics=unlocked(trip,now);
        pics.forEach((_,i)=>page.append(thumbnail(trip,i)));
        if(!pics.length)page.append(hint("照片冲洗中…"));
        if(!away(trip))page.append(hint("纪念品 · "+places[trip.place][2]+"　"+trip.letter));
      }
      if(trips.length>limit)page.append(b("更多旅行",()=>{const y=page.scrollTop;limit+=6;album();page.scrollTop=y}));
    }
    function edit(trip,i){
      reset(album,"装饰拍立得");
      const pic=canvas(1,1);pic.className="vt-print";
      const draft={paper:"#fffaf0",names:trip.names.join(" × "),date:day(trip.at),note:trip.photos[i].caption,decor:["胶带","","","心形"]};
      const paint=()=>printCard(pic,trip,i,draft);
      const names=trip.names.slice(), fields=names.map((n,k)=>input(n,16,v=>{names[k]=v;draft.names=names.join(" × ");paint()}));
      const date=input(draft.date,18,v=>{draft.date=v;paint()});
      const note=input(draft.note,34,v=>{draft.note=v;paint()});
      const paper=input(draft.paper,7,()=>{draft.paper=paper.value;paint()});paper.type="color";
      const locations=["左上","右上","左下","右下"];
      let corner=0;
      const stickers=group(...Object.keys(marks).map(m=>{
        const n=b(m,()=>{draft.decor[corner]=m;paint()});
        const c=canvas(26,24);stamp(c.getContext("2d"),m,1,1,2);n.replaceChildren(c);return n;
      }),b("清除",()=>{draft.decor[corner]="";paint()}));
      const tip=hint("装饰只用于本次导出，原片会保留。");
      page.append(pic,group(...fields),group(el("span","","日期"),date,paper),group(el("span","","寄语"),note),
        group(el("span","","贴纸位置"),select(locations,locations[0],v=>corner=locations.indexOf(v))),stickers,tip,
        group(b("返回相册",album),b("保存图片",()=>{
          const a=el("a");a.href=pic.toDataURL("image/png");a.download="双人旅行-"+trip.at+"-"+(i+1)+".png";
          document.body.append(a);a.click();a.remove();
          const img=el("img");img.src=a.href;img.className="vt-print";img.alt="长按保存拍立得";
          tip.replaceChildren("已请求下载。若没有弹出下载，可长按下图保存。",img);
          img.scrollIntoView?.({block:"nearest"});
        },"vt-main")));
      paint();
    }
    if(currentTrip(h,key))journal();else depart();
  }
  return {open:key=>open(key).catch(e=>{panel?.close();notice(e.message||"旅行面板加载失败")}),
    change(){panel?.close();requestAnimationFrame(sync)}};
}
