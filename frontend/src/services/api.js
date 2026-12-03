let token=null;
export const setToken=value=>{token=value;};
const base=(import.meta.env.VITE_API_URL||'http://localhost:8787').replace(/\/$/,'');
export async function api(path,options={}){
 const response=await fetch(base+'/api'+path,{...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(path.endsWith('/photo')&&response.ok)return response.blob();
 const payload=await response.json();if(!response.ok){const error=new Error(payload.error?.message||'No pudimos conectar.');error.status=response.status;throw error;}return payload.data;
}
