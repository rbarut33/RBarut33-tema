/* s310: CLS önleme — liste, hizalama bitene dek gizli. Artık sayfa tamamen (görseller, dış dosyalar) yüklenmeden
   değil, DOM hazır olunca açılır; en geç 800 ms sonra kesin olarak açılır. */
(function(){var h=document.documentElement,done=false;
function go(){if(done)return;done=true;h.classList.remove('rb-pre');}
try{h.classList.add('rb-pre');}catch(e){}
if(document.readyState!=='loading'){setTimeout(go,0);}
else{document.addEventListener('DOMContentLoaded',function(){setTimeout(go,0);});}
setTimeout(go,800);})();
