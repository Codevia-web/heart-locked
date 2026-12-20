/* ===== EDIT ME ===== */
window.GIFT_CONFIG={
  /* Cloud mode (Supabase): content + passcode live in the database.
     Leave supabaseUrl empty to run fully local with the values below. */
  supabaseUrl:"https://yrwmutsqragrziefbgqo.supabase.co",
  supabaseKey:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlyd211dHNxcmFncnppZWZiZ3FvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NTQ4OTAsImV4cCI6MjExMzAzMDg5MH0.b9qWyzZbHuaD9gdRm9CxiMb9xByQrxQx_FrHCstb_NQ",
  slug:"",   // leave empty: the main link stays closed, each site opens with ?s=name (or /name)

  /* Optional: your own cat picture/GIF (put the file next to index.html), e.g. "cat.gif". Empty = drawn cat. */
  catImage:"",

  /* Optional: a photo of you two (file next to index.html), e.g. "us.jpg".
     Shown next to the code dots and in the middle of the music wheel.
     In cloud mode each site uses ITS OWN first photo instead; this one is only the fallback. */
  couplePhoto:"",

  /* Local mode only */
  passcode:"0000",
  letter:"From the very moment you walked into my life, everything changed for the better.\n\nThank you for being the beautiful soul that you are.",
  sign:"Always yours, Your love",
  photos:[],   // e.g. "photo1.jpg" (file uploaded next to index.html)
  songs:[]     // e.g. {title:"My song",artist:"Me",file:"song1.mp3"}
};
