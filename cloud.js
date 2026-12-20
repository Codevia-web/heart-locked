/* Supabase client wrapper (needs the supabase-js script tag in index.html). */
(function(){
  const C=window.GIFT_CONFIG||{};
  const on=!!(C.supabaseUrl&&C.supabaseKey&&window.supabase);
  const q=new URLSearchParams(location.search);
  const slug=(q.get('s')||C.slug||'').toLowerCase();
  const sb=on?window.supabase.createClient(C.supabaseUrl,C.supabaseKey):null;
  const Cloud={
    enabled:on,slug,sb,edit:'',admin:'',
    /* first photo of the site, shown before unlocking (needs schema-v4.sql; returns null without it) */
    cover:()=>sb.rpc('heart_cover',{p_slug:slug}).then(r=>r.error?null:r.data),
    unlock:code=>sb.rpc('heart_unlock',{p_slug:slug,p_code:code}).then(r=>r.error?null:r.data),
    /* upload through a one-time signed URL; needs the edit password */
    async upload(file){
      const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
      const r=await sb.functions.invoke('heart-upload',{body:{slug,edit:Cloud.edit,ext}});
      if(r.error)throw new Error('Upload service is not reachable');
      if(!r.data||r.data.error)throw new Error((r.data&&r.data.error)||'Upload failed');
      const up=await sb.storage.from('heart-media').uploadToSignedUrl(r.data.path,r.data.token,file,{contentType:file.type||undefined});
      if(up.error)throw new Error(up.error.message);
      return r.data.publicUrl;
    }
  };
  window.Cloud=Cloud;
})();
