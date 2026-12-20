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
      /* phones/PCs call .mpeg/.mpg "video/mpeg"; the bucket only accepts audio types, so pick the type from the extension */
      const T={mp3:'audio/mpeg',mpeg:'audio/mpeg',mpg:'audio/mpeg',mpga:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',weba:'audio/webm'};
      const type=T[ext]||file.type||undefined;
      const r=await sb.functions.invoke('heart-upload',{body:{slug,edit:Cloud.edit,ext}});
      if(r.error)throw new Error('Upload service is not reachable');
      if(!r.data||r.data.error)throw new Error((r.data&&r.data.error)||'Upload failed');
      const up=await sb.storage.from('heart-media').uploadToSignedUrl(r.data.path,r.data.token,new File([file],file.name,{type:type||file.type}),{contentType:type});
      if(up.error)throw new Error(up.error.message);
      return r.data.publicUrl;
    }
  };
  window.Cloud=Cloud;
})();
