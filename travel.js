import { places, items, landscape, photo, marks, printCard, stamp } from "./travel-art.js";
import { drawShow, modernSets, classicSets } from "./pixel-art.js";

const minute = 60000;
const profiles = ["朋友","情侣","家人","自定义"];
const end = 55;
const times = [5,15,25,35,50];
const headings = ["初到此地","街巷见闻","意外插曲","两人时光","归途"];
export function timeline(t) {
  const events = t.photos.map((p,i)=>({kind:"photo",i,when:p.when,
    deleted:!!p.deleted,msg:"新合影 · "+p.pose}));
  (t.stories||[]).forEach((story,i)=>events.push({kind:"story",i,when:times[i],
    deleted:!story,msg:"新趣闻 · "+headings[i]}));
  events.push({kind:"end",when:end,msg:"带回了"+places[t.place][2]+"！"});
  return events.sort((a,b)=>a.when-b.when);
}
function dueEvents(trip,now){
  return timeline(trip).filter(e=>!e.deleted && trip.at+e.when*minute<=now);
}
function invalid(message){
  throw Object.assign(Error(message), {homeNotice:message});
}
const day = at => new Date(at).toLocaleDateString("zh-CN");
const price = bag => bag.reduce((v,i) => v + items[i][1], 0);
const currentTrip = (home,key) => home.travel?.trips?.find(t => t.key === key);
const away = t => t && Date.now() < t.at + end*minute;
// Only dress a new photo snapshot. The resident and previous trips stay untouched.
function dress(wear, sets, name){
  const [,bottom,shoes,topTone,pantsTone,shoeTone]=sets[name];
  return {...wear,上衣:[name,topTone],下装:[bottom,pantsTone],鞋子:[shoes,shoeTone]};
}
function packingList(classic,place){
  const sets=classic?classicSets:modernSets;
  const cold=places[place][1].includes("冬夜");
  const suits=cold?(classic?["踏雪斗篷","狐裘披风"]:["冬日可可","奶油雪兔","围巾针织衫"])
    :Object.keys(sets).filter(n=>!/(睡衣|浴袍|浴衣|婚服)/.test(n));
  return {sets,suits};
}
function travelWear(wear,list,accessories,choice){
  const name=list.suits.includes(choice.suit)?choice.suit:list.suits[0];
  const result=dress(wear,list.sets,name);
  const accessory=accessories.includes(choice.accessory)?choice.accessory:wear.装饰[0];
  result.装饰=[accessory,accessory===wear.装饰[0]?wear.装饰[1]:
    accessory==="毛球针织帽"?"#914959":accessory==="毛绒耳罩"?"#ef91b0":wear.装饰[1]];
  return result;
}
function couple(relation){
  return relation.split(/[、,，/／+＆&;；|和兼]/).some(label=>{
    const text=label.replace(/\s/g,"");
    return !/(不是|并非|非|不算|未成|假扮|前任|前情侣|前恋人|前男友|前女友|分手|已离婚|解除|拒绝|不要|普通朋友而已)/.test(text)
      && /(情侣|恋人|夫妻|夫妇|爱人|男女朋友|男朋友|女朋友|男友|女友|伴侣|恋爱中|已婚|未婚夫|未婚妻)/.test(text);
  });
}
export function plan(bag, relation, count, place, classic=false, accessories=["无"], userWear=null) {
  const list=packingList(classic,place);
  // Each packed item gets a photo. Reserve an independent slot for a shared pose.
  const shots=bag.map(i=>items[i][2]);
  const shared=["一起跳","散步","并肩合影"];
  const close=couple(relation)?["贴贴","牵手","摸摸头"]:[];
  const pick=pool=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
  shots.push(pick(close.length?close:shared));
  const rest=[...close,...shared];
  while(shots.length<count && rest.length)shots.push(pick(rest));
  count=shots.length;
  const luggage = bag.map(i=>items[i][0]).join("、") || "轻装出门";
  const [name,desc,souvenir] = places[place];
  return {shots,list,instructions:[
    "你和互动对象在"+name+"（"+desc+"）旅行。关系："+relation+"。行李："+luggage+"。",
    "本次只输出旅行手记 JSON，不继续聊天正文。参考当前可见聊天的关系、共同经历、未完的话题和彼此的口癖，把细节自然地带入旅程，不复述聊天，不捏造既往记忆。没有可用上下文时从眼前场景写起。",
    "只为你自己选一套旅行穿搭。按人物性格、目的地、气温和活动选择，整趟照片和趣闻穿着一致。suit 从以下套装中选一个准确名称："+list.suits.join("、")+"。accessory 从以下配饰中选一个："+accessories.join("、")+"。"+
      (classic?"":"奶油雪兔是奶白棉服、粉围巾和加绒格裙，冬日可可是棕色牛角扣大衣、格纹围巾和长裤。")+
      (userWear?"同行者已经选好："+["上衣","下装","鞋子","装饰"].map(k=>userWear[k][0]).join("、")+"，不要替对方换装。":""),
    "stories 必须是五篇不同且连贯的中文旅行趣闻，按初到此地、当地见闻、意外插曲、两人互动、归途的顺序。每篇约500个汉字，分自然段，写具体的当地生活、气味、声音、小动作和可爱的对话。允许依照互动对象的性格替对方说话和行动，亲密程度符合关系。每段都有独立的小事件，不写提纲。",
    "合影单独写配文，不能代替五篇故事。动作顺序："+shots.join("、")+"。"+(shots.includes("摸摸头")?"摸摸头是你轻轻摸同行者的头。":"")+"带回的纪念品是"+souvenir+"，在返程留言里写为什么选它。不要提前剧透后续内容。",
    '严格只输出一个 JSON 对象 {"suit":"套装名","accessory":"配饰名","arrival":"抵达短讯","stories":["第一篇","第二篇","第三篇","第四篇","第五篇"],"captions":["每张配文"],"letter":"返程留言"}。captions 正好'+count+'句，每句不超过24字。短讯和留言各不超过80字。字符串内部用转义换行，人物说话用中文引号，不要代码块或其他指令。'
  ].join("\n")};
}
export function parseTrip(raw, shots) {
  const text=raw.replace(/<think>[\s\S]*?<\/think>/gi,"");
  const data=JSON.parse(text.slice(text.indexOf("{"),text.lastIndexOf("}")+1));
  function line(v,n){
    if(typeof v!=="string"||!v.trim()) invalid("旅行内容不完整，请重试");
    return [...v.trim().replace(/\s+/g," ")].slice(0,n).join("");
  }
  if(!Array.isArray(data?.captions)||data.captions.length!==shots.length)invalid("照片配文数量不对，请重试");
  if(!Array.isArray(data.stories) || data.stories.length!==5)
    invalid("没收到完整的五篇趣闻，请检查酒馆回复长度");
  const stories=data.stories.map(v=>typeof v==="string"?v.trim():"");
  if(new Set(stories).size!==5 || stories.some(v=>v.replace(/\s/g,"").length<220 || v.length>1800))
    invalid("趣闻过短、过长或重复，请检查回复长度后重试");
  return {
    choice:{suit:data.suit,accessory:data.accessory},
    stories,
    arrival:line(data.arrival,100),letter:line(data.letter,100),
    photos:shots.map((pose,i)=>({pose,when:[1,20,40,48][i],caption:line(data.captions[i],32),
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
    const events=[{when:0,msg:"出发啦！"+places[t.place][0]}, ...timeline(t)];
    const now=Date.now(), due=events.filter(e=>t.at+e.when*minute<=now);
    const last=seen.get(t.id)??t.seen??0;
    if(due.length>last){
      const fresh=due.slice(last).filter(e=>!e.deleted);
      const photos=fresh.filter(e=>e.kind==="photo").length;
      const notes=fresh.filter(e=>e.kind==="story").length;
      const summary=[photos?"合影 ×"+photos:"",notes?"趣闻 ×"+notes:"",!away(t)?places[t.place][2]:""].filter(Boolean);
      if(fresh.length)say(fresh.length===1?fresh[0].msg:summary.join(" · "));
      const h=read(), latest=currentTrip(h,key);
      if(latest?.id===t.id){
        latest.seen=due.length;
        if(commit(h))seen.set(t.id,due.length);
      }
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
    const expanded=new Set();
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
    tab("出发",depart);tab("捏形象",dresser);tab("旅程",journal);tab("旅行册",album);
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
      const sets=self.classic?classicSets:modernSets;
      form.append(group(el("span","","套装"),select(["一键搭配",...Object.keys(sets)],"一键搭配",name=>{
        if(!Object.hasOwn(sets,name))return;
        self[field]=dress(wear,sets,name);
        dresser();
      })));
      for(const [k,choices] of Object.entries(wardrobe(self))){
        const tone=input(wear[k][1],7,()=>{wear[k][1]=tone.value;drawShow(preview,wear)});
        tone.type="color";tone.setAttribute("aria-label",k+"颜色");
        form.append(group(el("span","",k),select(choices,wear[k][0],v=>{wear[k][0]=v;drawShow(preview,wear)}),tone));
      }
      page.append(hint("你可以一键搭配后再调色。同行角色出发时自己选衣服，不影响聊天里的 QQ 秀。"),group(side,form),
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
        caption.replaceChildren(select(places.map(p=>p[0]),places[loc][0],name=>place(places.findIndex(p=>p[0]===name))),hint(places[loc][1]),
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
      page.append(bill,goods,hint("每件行李一张照片，另有互动照，共 1～4 张。角色出发时自行选装。按酒馆当前上下文发送聊天，一次生成五篇约 500 字的趣闻和合影配文。物品仅本次使用，成功才扣款，55 分钟返程。"),msg,go);
      async function start(){
        const relation=(rel==="自定义"?custom:rel).trim();
        if(!relation){msg.textContent="请填写关系";return}
        if(pending.has(key)||shown()!==key||!resident(key))return;
        const who=await identity().catch(()=>null);
        if(!d.open||pending.has(key)||shown()!==key)return;
        if(who?.id!==person.id){msg.textContent="身份已变化，请重新打开旅行面板";return}
        const count=1+Math.floor(Math.random()*3), luggage=bag.slice(), destination=loc;
        const companion=resident(key);
        if(!companion)return;
        const classic=api.isClassic(key), accessories=wardrobe({classic}).装饰;
        const wearer=outfit(self);
        const {shots,list,instructions}=plan(luggage,relation,count,destination,classic,accessories,wearer);
        const trip={id:uid(),key,place:destination,bag:luggage,relation,classic:self.classic,
          names:[person.name,api.name(key)],wear:[wearer,companion],seed:Math.floor(Math.random()*1e8)};
        const ctrl=request=new AbortController();
        pending.set(key,ctrl);
        const timer=setTimeout(()=>ctrl.abort(),300000);
        const progress=hint("正在生成五篇旅行趣闻和合影配文…请等待出发成功，关闭面板将取消。本次尚未扣款。");
        tabs.hidden=true;page.replaceChildren(progress);
        try{
          const raw=await Promise.race([
            generate(key,{identity:person.id,relation,travel:true},instructions,ctrl.signal),
            new Promise((_,reject)=>ctrl.signal.addEventListener("abort",()=>reject(Error("已取消或超时")),{once:true}))
          ]);
          if(!d.open||ctrl.signal.aborted||shown()!==key)return;
          const {choice,...content}=parseTrip(raw,shots);
          trip.wear[1]=travelWear(companion,list,accessories,choice);
          Object.assign(trip,content,{at:Date.now()});
          if(!commit(storeTrip(read(),trip,person.id)))throw Error("保存失败");
        }catch(e){
          if(d.open){
            const reason=e instanceof SyntaxError?"返回格式不完整，若被截断请调高酒馆回复长度":e?.homeNotice||"旅行请求失败，请检查连接或重试";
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
    function remove(trip,event=null){
      const label=event?(event.kind==="story"?"这篇趣闻":"这张合影"):"整趟旅行的趣闻、合影和纪念品";
      if(!confirm("确定删除"+label+"？"+(!event&&away(trip)?"将结束本次旅行，物品不退款。":"")+"已下载的图片不受影响。"))return;
      const home=read(), trips=home.travel?.trips||[];
      const pos=trips.findIndex(t=>t.id===trip.id&&t.key===key);
      if(pos<0)return album();
      const latest=trips[pos];
      if(event){
        if(event.kind==="story")latest.stories[event.i]=null;
        else latest.photos[event.i]={when:event.when,deleted:true};
      }else trips.splice(pos,1);
      if(!commit(home))return;
      if(!event){seen.delete(trip.id);expanded.delete(trip.id)}
      sync();
      album();
    }
    function renderEvent(section,trip,event){
      if(event.kind==="photo")section.append(thumbnail(trip,event.i));
      if(event.kind==="story"){
        const story=el("details","vt-note");
        const text=trip.stories[event.i];
        story.append(el("summary","",headings[event.i]+" · 第 "+event.when+" 分钟"),
          el("p","",text),b("删除这篇趣闻",()=>remove(trip,event),"vt-remove"));
        section.append(story);
      }
      if(event.kind==="end")section.append(el("strong","","带回了"+places[trip.place][2]),el("p","",trip.letter));
    }
    function journal(){
      reset(journal,"旅行手记");
      const trip=currentTrip(read(),key);
      if(!trip){page.append(hint("还没有旅行记录。"),b("去挑地点",depart));return}
      const clock=hint(""), section=el("div","vt-story");
      page.append(el("strong","",places[trip.place][0]+" · "+trip.names.join(" × ")),
        hint(trip.relation+" · "+(trip.bag.map(i=>items[i][0]).join("、")||"轻装出行")),clock,
        group(dollView(trip.wear[1]),hint(trip.names[1]+" · "+trip.wear[1].上衣[0]+
          (trip.wear[1].装饰[0]==="无"?"":" · "+trip.wear[1].装饰[0]))),
        el("p","",trip.arrival),section);
      let rendered=0;
      function update(){
        const now=Date.now(), received=dueEvents(trip,now);
        const next=timeline(trip).find(e=>!e.deleted&&trip.at+e.when*minute>now);
        if(next){
          const seconds=Math.ceil((trip.at+next.when*minute-now)/1000);
          clock.textContent=({photo:"下一张合影",story:"下一篇趣闻",end:"距离返程"})[next.kind]+
            " "+Math.floor(seconds/60)+"分"+seconds%60+"秒 · 可以关闭酒馆";
        }else clock.textContent="已返程";
        while(rendered<received.length)renderEvent(section,trip,received[rendered++]);
        if(!next){
          section.append(b("再去旅行",depart,"vt-go"));
          clearInterval(countTimer);
        }
      }
      countTimer=setInterval(update,1000);update();
    }
    function thumbnail(trip,i){
      const p=trip.photos[i],n=b(p.pose,()=>edit(trip,i),"vt-shot");
      n.replaceChildren(photo(trip,i),el("span","",p.caption),hint("装饰 ›"));return n;
    }
    function album(){
      reset(album,"我的旅行册");
      const trips=(read().travel?.trips||[]).filter(t=>t.key===key);
      if(!trips.length)page.append(hint("旅行后，这里会留下你们的故事和合影。"));
      const refresh=[];
      for(const trip of trips.slice(0,limit)){
        const card=el("details","vt-trip"), cover=el("summary","vt-cover");
        const info=el("span","vt-info"), counts=hint(""), body=el("div","vt-story"), events=el("div","vt-story");
        const preview=el("span","vt-preview-shot");
        info.append(el("strong","",places[trip.place][0]+" · "+day(trip.at)),
          hint(trip.names.join(" × ")+" · "+trip.relation),counts);
        cover.append(preview,info);
        card.append(cover,body);
        card.open=expanded.has(trip.id);
        let first, rendered=0;
        function showContents(){
          if(!card.open)return;
          if(!body.children.length){
            body.append(el("p","",trip.arrival),events,
              b("删除整趟旅行",()=>remove(trip),"vt-remove"));
          }
          const visible=dueEvents(trip,Date.now());
          while(rendered<visible.length)renderEvent(events,trip,visible[rendered++]);
        }
        card.ontoggle=()=>{
          if(card.open){
            expanded.add(trip.id);
            showContents();
          }else expanded.delete(trip.id);
        };
        refresh.push(now=>{
          const visible=dueEvents(trip,now), photos=visible.filter(e=>e.kind==="photo");
          const stories=visible.filter(e=>e.kind==="story").length;
          counts.textContent=photos.length+" 张合影 · "+stories+" 篇趣闻";
          const index=photos[0]?.i ?? -1;
          if(first!==index){
            first=index;
            const pic=index<0?canvas(192,144):photo(trip,index);
            if(index<0)landscape(pic.getContext("2d"),trip.place,7);
            preview.replaceChildren(pic);
          }
          showContents();
          const next=timeline(trip).find(e=>!e.deleted&&trip.at+e.when*minute>now);
          return next?trip.at+next.when*minute:Infinity;
        });
        page.append(card);
      }
      function update(){
        const now=Date.now(), next=Math.min(...refresh.map(fn=>fn(now)));
        if(Number.isFinite(next))countTimer=setTimeout(update,Math.max(50,next-now+50));
      }
      update();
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
        n.setAttribute("aria-label",m);n.title=m;
        const c=canvas(26,24);stamp(c.getContext("2d"),m,1,1,2);n.replaceChildren(c);return n;
      }),b("清除",()=>{draft.decor[corner]="";paint()}));
      const tip=hint("GIF 循环 2.4 秒，保留边框和贴纸，仅导出时在本地生成。");
      const gif=b("保存 GIF",async()=>{
        if(gif.disabled)return;
        gif.disabled=true;
        const snapshot={...draft,decor:draft.decor.slice()};
        const active=()=>d.open&&page.contains(pic);
        try{
          const {makeGif}=await import("./travel-gif.js");
          const blob=await makeGif(trip,i,snapshot,(frame,total)=>{
            if(!active())return false;
            gif.textContent="生成 "+(frame+1)+"/"+total;
          });
          if(!blob||!active())return;
          const url=await new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result);
            reader.onerror=()=>reject(reader.error);
            reader.readAsDataURL(blob);
          });
          if(active())download(url,"gif");
        }catch{
          if(active())tip.textContent="动图生成失败，请重试或保存静态图片。";
        }finally{
          gif.disabled=false;gif.textContent="保存 GIF";
        }
      },"vt-main");
      function download(url,ext){
        const a=el("a");a.href=url;a.download="双人旅行-"+trip.at+"-"+(i+1)+"."+ext;
        const img=el("img");img.src=url;img.className="vt-print";img.alt="长按保存拍立得";
        tip.replaceChildren("若未自动下载，可长按图片或点击下方链接保存。",img);
        const link=el("a","","下载 "+ext.toUpperCase());link.href=url;link.download=a.download;
        tip.append(link);
        document.body.append(a);a.click();a.remove();
        img.scrollIntoView?.({block:"nearest"});
      }
      stickers.className="vt-row vt-stickers";
      page.append(pic,group(...fields),group(el("span","","日期"),date,paper),group(el("span","","寄语"),note),
        group(el("span","","贴纸位置"),select(locations,locations[0],v=>corner=locations.indexOf(v))),stickers,tip,
        group(b("返回旅行册",album),b("保存图片",()=>download(pic.toDataURL("image/png"),"png"),"vt-main"),gif));
      page.append(b("删除这张合影",()=>remove(trip,{kind:"photo",i,when:trip.photos[i].when}),"vt-remove"));
      paint();
    }
    if(currentTrip(h,key))journal();else depart();
  }
  return {open:key=>open(key).catch(e=>{panel?.close();notice(e.message||"旅行面板加载失败")}),
    change(){panel?.close();requestAnimationFrame(sync)}};
}
