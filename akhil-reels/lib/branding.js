export async function branding(root,logoUrl){
 const overlay=document.createElement('div');
 Object.assign(overlay.style,{position:'absolute',top:'96px',left:'72px',display:'flex',alignItems:'center',gap:'18px',zIndex:'30',pointerEvents:'none'});
 if(logoUrl){const img=new Image();img.src=logoUrl;await img.decode();img.alt='Akhil X Files';Object.assign(img.style,{width:'96px',height:'96px',objectFit:'contain',opacity:'.85'});overlay.append(img)}
 const name=document.createElement('span');name.textContent='@akhilxfiles';Object.assign(name.style,{fontFamily:'Arial,sans-serif',fontSize:'34px',fontWeight:'600',color:'#fff',opacity:'.35',textShadow:'0 2px 5px #000'});overlay.append(name);root.append(overlay);return overlay;
}
