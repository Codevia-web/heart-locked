/* Supabase client wrapper (needs the supabase-js script tag in index.html). */
(function(){
  const C=window.GIFT_CONFIG||{};
  const on=!!(C.supabaseUrl&&C.supabaseKey&&window.supabase);
  const q=new URLSearchParams(location.search);
  const slug=(q.get('s')||C.slug||'').toLowerCase();
  const sb=on?window.supabase.createClient(C.supabaseUrl,C.supabaseKey):null;
  /* every audio type by extension; video containers (.mp4 .webm .mpeg...) count only when they hold sound alone */
  const T={mp3:'audio/mpeg',mpeg:'audio/mpeg',mpg:'audio/mpeg',mpga:'audio/mpeg',mp2:'audio/mpeg',m4a:'audio/mp4',m4b:'audio/mp4',mp4:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',weba:'audio/webm',webm:'audio/webm',flac:'audio/flac',amr:'audio/amr','3ga':'audio/3gpp',aif:'audio/aiff',aiff:'audio/aiff',caf:'audio/x-caf',wma:'audio/x-ms-wma',mid:'audio/midi',midi:'audio/midi'};

  /* true when the file has a picture track */
  async function isVideo(file){
    const h=new Uint8Array(await file.slice(0,4).arrayBuffer());
    if(h[0]===0&&h[1]===0&&h[2]===1&&(h[3]===0xBA||h[3]===0xB3))return true; /* MPEG video */
    return new Promise(res=>{
      const v=document.createElement('video'),u=URL.createObjectURL(file);
      const done=x=>{clearTimeout(t);URL.revokeObjectURL(u);res(x)};
      const t=setTimeout(()=>done(false),4000);
      v.preload='metadata';v.onloadedmetadata=()=>done(v.videoWidth>0);v.onerror=()=>done(false);v.src=u;
    });
  }

  /* resize to max 1600px and save as JPEG before uploading; GIFs stay as they are (animation) */
  async function shrink(file){
    if(file.type==='image/gif')return file;
    const u=URL.createObjectURL(file);
    try{
      const im=new Image();im.src=u;await im.decode();
      const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
      const c=document.createElement('canvas');
      c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));
      if(!b)throw new Error('Could not resize this photo');
      const ok=['image/jpeg','image/png','image/webp'].includes(file.type);
      if(ok&&b.size>=file.size)return file;
      return new File([b],file.name.replace(/\.[^.]*$/,'')+'.jpg',{type:'image/jpeg'});
    }catch(e){throw new Error('This photo type cannot be read here, use JPG or PNG')}
    finally{URL.revokeObjectURL(u)}
  }
  const Cloud={
    enabled:on,slug,sb,edit:'',admin:'',
    /* first photo of the site, shown before unlocking (needs schema-v4.sql; returns null without it) */
    cover:()=>sb.rpc('heart_cover',{p_slug:slug}).then(r=>r.error?null:r.data),
    unlock:code=>sb.rpc('heart_unlock',{p_slug:slug,p_code:code}).then(r=>r.error?null:r.data),
    /* upload through a one-time signed URL; needs the edit password */
    async upload(file){
      const image=/^image\//.test(file.type)||/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name);
      if(image)file=await shrink(file);
      const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
      let type=file.type;
      if(!image){
        type=T[ext]||(/^audio\//.test(file.type)?file.type:'');
        if(!type||await isVideo(file))throw new Error('Only audio files are allowed (no video)');
      }
      if(file.size>15*1024*1024)throw new Error('File is bigger than 15 MB');
      const r=await sb.functions.invoke('heart-upload',{body:{slug,edit:Cloud.edit,ext}});
      if(r.error)throw new Error('Upload service is not reachable');
      if(!r.data||r.data.error)throw new Error((r.data&&r.data.error)||'Upload failed');
      const up=await sb.storage.from('heart-media').uploadToSignedUrl(r.data.path,r.data.token,new File([file],file.name,{type}),{contentType:type});
      if(up.error)throw new Error(up.error.message);
      return r.data.publicUrl;
    }
  };
  window.Cloud=Cloud;
})();
