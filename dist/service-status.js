document.getElementById('check').onclick=async()=>{
 const button=document.getElementById('check'),status=document.getElementById('status');button.disabled=true;status.textContent='Checking…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{const response=await fetch('https://pluckbg-api.rankintelligence.workers.dev/health',{signal:controller.signal,credentials:'omit'});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();status.textContent='API reachable. Scene generation: '+(data.generation?'enabled':'disabled')+'. Paid hosted removal: '+(data.removal?'enabled':'disabled')+'. Provider inference and remaining quota are not tested by this check.';}catch(error){status.textContent='Could not reach the API. '+(error.name==='AbortError'?'The check timed out.':error.message)}finally{clearTimeout(timer);button.disabled=false}
};
