export function captions(container,words,{maxWords=5,maxChars=42}={}){
 if(!Array.isArray(words)||!words.length)throw Error('Aligned word timestamps required');
 let previous=0;
 for(const w of words){if(typeof w.text!=='string'||!w.text.trim()||!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start<previous||w.end<=w.start)throw Error('Invalid or overlapping word timing: '+w.text);previous=w.end}
 const groups=[];let group=[];
 for(const w of words){if(group.length&&(group.length>=maxWords||[...group.map(x=>x.text).join(' '),...w.text].length>maxChars||w.start-group.at(-1).end>.45)){groups.push(group);group=[]}group.push(w)}if(group.length)groups.push(group);
 Object.assign(container.style,{position:'absolute',left:'90px',right:'90px',bottom:'310px',textAlign:'center',fontFamily:'"Noto Sans Telugu", sans-serif',fontSize:'62px',fontWeight:'800',lineHeight:'1.5',color:'#fff',textShadow:'0 3px 6px #000, 0 0 12px #000',pointerEvents:'none',zIndex:'20',overflowWrap:'normal'});
 container.lang='te';let current=null,spans=[];
 return function seek(t){const g=groups.find(x=>t>=x[0].start&&t<x.at(-1).end);if(g!==current){container.replaceChildren();current=g;spans=[];if(g)for(const w of g){const s=document.createElement('span');s.textContent=w.text;container.append(s,document.createTextNode(' '));spans.push(s)}}if(g)g.forEach((w,i)=>{const active=t>=w.start&&t<w.end;spans[i].style.color=active?'#ffda36':'#fff';spans[i].style.textShadow=active?'0 0 12px #9a6500, 0 3px 6px #000':''});};
}
export async function loadTeluguFont(url){const font=new FontFace('Noto Sans Telugu','url('+JSON.stringify(url)+')',{weight:'800'});await font.load();document.fonts.add(font);await document.fonts.ready;}
