// Local GIF89a writer. One shared palette avoids color flicker between frames.
import {printCard} from "./travel-art.js";

function indexedPalette(pixels){
  const freq=new Map();
  const rgb=(p,i)=>(p[i]<<16)|(p[i+1]<<8)|p[i+2];
  for(let i=0;i<pixels.length;i+=4){
    const key=rgb(pixels,i);
    freq.set(key,(freq.get(key)||0)+1);
  }
  const keys=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a));
  const table=new Uint8Array(768), memo=new Map();
  let used=0;
  function add(c){
    if(memo.has(c)||used>=256)return;
    memo.set(c,used);
    table[used*3]=c>>16;table[used*3+1]=c>>8;table[used*3+2]=c;
    used++;
  }
  // Reserve highlights that may only appear in later frames.
  [0xff84af,0xfff1b4,0xffe4ef,0xff91aa,0xfff8e5,0x72ffcf,0x32283f].forEach(add);
  function nearest(c){
    const r=c>>16,g=c>>8&255,b=c&255;
    let best=Infinity,index=0;
    for(let j=0;j<used;j++){
      const d=(r-table[j*3])**2+(g-table[j*3+1])**2+(b-table[j*3+2])**2;
      if(d<best){best=d;index=j}
    }
    return {best,index};
  }
  for(const threshold of [196,36,0]){
    for(const c of keys){
      if(used===256)break;
      if(!memo.has(c)&&nearest(c).best>=threshold)add(c);
    }
  }
  function map(data){
    const result=new Uint8Array(data.length/4);
    for(let i=0;i<data.length;i+=4){
      const c=rgb(data,i);
      let n=memo.get(c);
      if(n===undefined){n=nearest(c).index;memo.set(c,n)}
      result[i/4]=n;
    }
    return result;
  }
  return {table,map};
}

// LZW codes, least-significant bit first, in GIF sub-blocks.
function compress(pixels){
  const dict=new Map(), bytes=[];
  let next=258,width=9,buffer=0,bits=0;
  function write(code){
    buffer|=code<<bits;bits+=width;
    while(bits>=8){bytes.push(buffer&255);buffer>>>=8;bits-=8}
    if(next===(1<<width)&&width<12)width++;
  }
  write(256);
  let prefix=pixels[0];
  for(let i=1;i<pixels.length;i++){
    const value=pixels[i],key=prefix*256+value,match=dict.get(key);
    if(match!==undefined){prefix=match;continue}
    write(prefix);
    if(next<4096)dict.set(key,next++);
    else{write(256);dict.clear();next=258;width=9}
    prefix=value;
  }
  write(prefix);write(257);
  if(bits)bytes.push(buffer&255);
  const out=new Uint8Array(bytes.length+Math.ceil(bytes.length/255)+2);
  out[0]=8;
  let j=1;
  for(let i=0;i<bytes.length;i+=255){
    const n=Math.min(255,bytes.length-i);
    out[j++]=n;out.set(bytes.slice(i,i+n),j);j+=n;
  }
  return out;
}

export async function makeGif(trip,index,draft,progress){
  const canvas=document.createElement("canvas");
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const word=n=>[n&255,n>>8],ascii=s=>Array.from(s,c=>c.charCodeAt(0));
  const chunks=[],frames=24;
  let palette;
  for(let frame=0;frame<frames;frame++){
    if(progress(frame,frames)===false)return null;
    await new Promise(resolve=>setTimeout(resolve,0));
    printCard(canvas,trip,index,draft,frame/frames);
    const {width,height}=canvas;
    // The paper, text and stickers are stationary. Only redraw the photo.
    const x=frame?24:0,w=frame?528:width,h=frame?396:height;
    const pixels=ctx.getImageData(x,x,w,h).data;
    if(!palette){
      palette=indexedPalette(pixels);
      chunks.push(Uint8Array.of(...ascii("GIF89a"),...word(width),...word(height),247,0,0),
        palette.table,Uint8Array.of(33,255,11,...ascii("NETSCAPE2.0"),3,1,0,0,0));
    }
    chunks.push(Uint8Array.of(33,249,4,4,10,0,0,0,44,...word(x),...word(x),...word(w),...word(h),0),
      compress(palette.map(pixels)));
  }
  return new Blob([...chunks,Uint8Array.of(59)],{type:"image/gif"});
}
