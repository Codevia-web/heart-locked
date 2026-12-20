/* Supabase client wrapper (needs the supabase-js script tag in index.html). */
(function(){
  const C=window.GIFT_CONFIG||{};
  const on=!!(C.supabaseUrl&&C.supabaseKey&&window.supabase);
  const q=new URLSearchParams(location.search);
  const slug=(q.get('s')||C.slug||'').toLowerCase();
  const sb=on?window.supabase.createClient(C.supabaseUrl,C.supabaseKey):null;
  window.Cloud={
    enabled:on,slug,sb,
    unlock:code=>sb.rpc('heart_unlock',{p_slug:slug,p_code:code}).then(r=>r.error?null:r.data),
    async upload(file){
      const {data:{session}}=await sb.auth.getSession();
      if(!session)throw new Error('Please log in again');
      const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
      const id=crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(36).slice(2);
      const path=session.user.id+'/'+id+'.'+ext;
      const {error}=await sb.storage.from('heart-media').upload(path,file,{contentType:file.type||undefined});
      if(error)throw error;
      return sb.storage.from('heart-media').getPublicUrl(path).data.publicUrl;
    }
  };
})();
