// Let the host build the same token-budgeted context it uses for quiet chat.
// Never substitute an unfiltered transcript if native assembly isn't available.
const fail = homeNotice => { throw Object.assign(new Error(homeNotice), {homeNotice}); };
const textOf = m => Array.isArray(m.content)
  ? m.content.filter(v=>v?.type==="text").map(v=>v.text).join("\n")
  : typeof m.content==="string" ? m.content : "";
const normalize = s => s.replace(/\r/g,"").trim();

function displayText(value) {
  if (!/<[a-z!]|\x60\x60\x60html/i.test(value)) return value;
  // A template stays inert. Never insert regex-generated markup into the page.
  const template = document.createElement("template");
  template.innerHTML=value;
  const root=template.content;
  if(root.querySelector("style,script,iframe")) return "";
  for(const n of root.querySelectorAll('[hidden],[aria-hidden="true"],template,noscript,input,textarea,svg'))n.remove();
  for(const n of root.querySelectorAll("[style]")){
    if(/display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0\b|font-size\s*:\s*0\b/i.test(n.getAttribute("style")))n.remove();
  }
  for(const n of root.querySelectorAll("br,p,div"))n.before("\n");
  return root.textContent.trim();
}

export function travelMessages(prompt, chat, engine, marker, names={}) {
  const {getRegexedString: regex,regex_placement: placement}=engine;
  if(typeof regex!=="function" || !placement?.AI_OUTPUT || !placement?.USER_INPUT)
    fail("无法检查酒馆正则，已取消出发");
  if(!Array.isArray(prompt)||!prompt.some(m=>textOf(m).includes(marker)))
    fail("没有取得本轮酒馆上下文，请检查当前预设和上下文长度");
  const filtered = [];
  function filter(from,to){
    if(!from || from===to)return;
    filtered.push([from,to]);
    // First messages and preset macros may already have resolved the speaker names.
    const expand=s=>s.replace(/{{\s*(char|user)\s*}}/gi,(all,k)=>names[k.toLowerCase()]??all);
    const actual=expand(from);
    if(actual!==from && actual)filtered.push([actual,expand(to)]);
  }
  let depth=0;
  for(let i=chat.length-1;i>=0;i--){
    const m=chat[i];
    if(!m)continue;
    const raw=typeof m.mes==="string"?m.mes:"";
    if(m.is_system || m.role==="tool"){
      if(raw.trim())filter(normalize(raw),"");
      continue;
    }
    const level=depth++;
    if(!raw.trim())continue;
    const type=m.is_user?placement.USER_INPUT:placement.AI_OUTPUT;
    const rendered=regex(raw,type,{isMarkdown:true,depth:level,characterOverride:m.name});
    const sent=normalize(regex(raw,type,{isPrompt:true,depth:level}));
    const source=normalize(raw);
    if(rendered===raw && sent===source)continue;
    // Prompt-only rules have already run. Apply display-only removals as well,
    // without ever replacing filtered text with its original or with HTML.
    let safe=sent;
    if(rendered!==raw){
      const visible=normalize(displayText(rendered));
      safe=visible && sent ? normalize(regex(visible,type,{isPrompt:true,depth:level})) : "";
      if(sent!==source && safe && !sent.includes(safe)){
        const shown=regex(sent,type,{isMarkdown:true,depth:level,characterOverride:m.name});
        safe=shown===sent?"":normalize(displayText(shown));
      }
    }
    filter(source,safe);
    if(sent!==source)filter(sent,safe);
  }
  const messages=[];
  const rules=filtered.sort((a,b)=>b[0].length-a[0].length);
  for(const m of prompt){
    if(!["user","assistant","system","developer"].includes(m.role))continue;
    let value=normalize(textOf(m));
    if(!value)continue;
    for(const [from,to] of rules){
      if(!from)continue;
      if(value===from || (value.endsWith(from) && /^[^\n:：]{1,80}[:：]\s*$/.test(value.slice(0,-from.length)))){
        if(!to){value="";break}
        value=value.slice(0,-from.length)+to;
        break;
      }
      if(from.length>=4 && value.includes(from))value=value.replaceAll(from,()=>to);
    }
    value=value.replace(marker,"").trim();
    if(value)messages.push({role:m.role,content:value,...(m.name?{name:m.name}:{})});
  }
  return messages;
}

export async function nativeTrip({ctx, current, zoneId, child, uid},key,config,instructions,signal) {
  const source=child();
  const [host,openai,regex]=await Promise.all([
    import("/script.js"),import("/scripts/openai.js"),import("/scripts/extensions/regex/engine.js")
  ]).catch(()=>fail("酒馆缺少原生上下文或正则接口，已取消出发"));
  const c=ctx(), build=c.generate??host.Generate;
  const event=c.eventTypes?.GENERATE_AFTER_DATA, bus=c.eventSource;
  if(c.mainApi!=="openai" || typeof openai.sendOpenAIRequest!=="function")
    fail("请先连接酒馆聊天补全 API");
  if(typeof build!=="function" || !bus?.on || !(bus.removeListener||bus.off) || !event)
    fail("酒馆不支持预览本轮上下文，已取消出发");
  function check(){
    signal.throwIfAborted();
    if(current()!==key || child()!==source || zoneId()!==config.identity || c.chat!==ctx().chat)
      fail("聊天或身份已变化，请重新出发");
    if(host.isGenerating?.() || host.is_send_press)fail("请等当前聊天回复结束后再出发");
  }
  check();
  const marker="[blue-trip-"+uid()+"]";
  const quiet=marker+"\n"+instructions.replaceAll("{{","｛｛").replaceAll("}}","｝｝");
  let captured;
  function capture(data,dry){
    if(dry===true && Array.isArray(data?.prompt) && data.prompt.some(m=>textOf(m).includes(marker)))
      captured=data.prompt;
  }
  bus.on(event,capture);
  try{
    const result=await build.call(c,"quiet",{quiet_prompt:quiet,force_name2:true,skipWIAN:false,signal},true);
    captured=result?.generateData?.prompt??captured;
  }finally{
    (bus.removeListener??bus.off).call(bus,event,capture);
  }
  check();
  const messages=travelMessages(captured,c.chat,regex,marker,{user:c.name1,char:c.name2});
  const reply=await openai.sendOpenAIRequest("quiet",messages,signal,{allowToolCalls:false});
  check();
  const raw=reply?.choices?.[0]?.message?.content??reply?.choices?.[0]?.text??reply;
  if(typeof raw!=="string"||!raw.trim())fail("未收到旅行内容，请检查聊天补全连接");
  return raw;
}
