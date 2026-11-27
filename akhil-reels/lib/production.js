import {studio,bindSeek} from './cinematic3d.js';
import {captions,loadTeluguFont} from './captions.js';
import {branding} from './branding.js';
import {registerBuild} from './assets3d.js';
export function production({root,canvas,captionLayer,words,fontUrl,logoUrl,duration,buildScenes}){
 return registerBuild('production', (async()=>{
 if(!Number.isFinite(duration)||duration<=0)throw Error('Invalid duration');
 if(!fontUrl||!logoUrl)throw Error('Telugu font and original logo required');
 if(!words?.length||words.at(-1).end>duration+.05)throw Error('Word timings missing or outside duration');
 root.dataset.duration=String(duration);
 const stage=studio(canvas);
 await loadTeluguFont(fontUrl);
 const seekCaptions=captions(captionLayer,words);
 await branding(root,logoUrl);
 const scenes=await buildScenes(stage);
 if(!Array.isArray(scenes)||!scenes.length)throw Error('Story scenes required');
 let end=0;
 for(const s of scenes){if(Math.abs(s.start-end)>.001||s.end<=s.start||typeof s.seek!=='function'||!s.group)throw Error('Invalid scene sequence');end=s.end;stage.scene.add(s.group);}
 if(Math.abs(end-duration)>.001)throw Error('Scenes must cover narration duration');
 function render(t){t=Math.max(0,Math.min(duration-.00001,t));for(const s of scenes){s.group.visible=t>=s.start&&t<s.end;if(s.group.visible)s.seek(t-s.start,stage);}seekCaptions(t);stage.render();}
 bindSeek(render);return stage;
 })());
}
