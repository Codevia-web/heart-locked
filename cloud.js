/* Thin Supabase client (no library needed). */
(function(){
  const C=window.GIFT_CONFIG||{};
  const on=!!(C.supabaseUrl&&C.supabaseKey&&C.slug);
  const H={apikey:C.supabaseKey,'Content-Type':'application/json'};
  const KEY='edit:'+C.slug;
  async function rpc(fn,args){
    const r=await fetch(C.supabaseUrl+'/rest/v1/rpc/'+fn,{method:'POST',headers:H,body:JSON.stringify(args)});
    if(!r.ok)throw new Error(await r.text());
    return r.json();
  }
  const Cloud={
    enabled:on,secret:'',
    unlock:code=>rpc('heart_unlock',{p_slug:C.slug,p_code:code}).catch(()=>null),
    save:patch=>rpc('heart_save',{p_slug:C.slug,p_edit:Cloud.secret,p_patch:patch}),
    /* open the page with #edit at the end of the address to add photos/songs */
    async startEdit(){
      if(!on||location.hash!=='#edit')return false;
      const saved=localStorage.getItem(KEY)||'';
      const s=saved||prompt('Edit code:');
      if(!s)return false;
      try{if(await rpc('heart_save',{p_slug:C.slug,p_edit:s,p_patch:{}})){Cloud.secret=s;localStorage.setItem(KEY,s);return true}}catch(e){}
      localStorage.removeItem(KEY);alert('Wrong edit code');return false;
    },
    async upload(file){
      const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
      const path=C.slug+'/'+(crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(36).slice(2))+'.'+ext;
      const r=await fetch(C.supabaseUrl+'/storage/v1/object/heart-media/'+path,{method:'POST',headers:{apikey:C.supabaseKey,'Content-Type':file.type||'application/octet-stream'},body:file});
      if(!r.ok)throw new Error(await r.text());
      return C.supabaseUrl+'/storage/v1/object/public/heart-media/'+path;
    }
  };
  window.Cloud=Cloud;
})();
