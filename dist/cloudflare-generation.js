// Independent hosted backgrounds: sends only a scene prompt, never the uploaded photo.
const PLUCKBG_API='https://pluckbg-api.rankintelligence.workers.dev';
async function requestGeneratedBackground(prompt,{signal}={}){
 const response=await fetch(PLUCKBG_API+'/v1/background',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt}),credentials:'omit',signal});
 if(!response.ok){let detail;try{detail=(await response.json()).error}catch{}throw Error(detail||'Background generation returned HTTP '+response.status)}
 if(!response.headers.get('Content-Type')?.startsWith('image/'))throw Error('The generator did not return an image.');
 const image=await response.blob();if(!image.size)throw Error('The generator returned an empty image.');return image;
}
window.PluckBGGeneration={request:requestGeneratedBackground,api:PLUCKBG_API};
