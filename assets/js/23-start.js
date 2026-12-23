"use strict";
/* ===== Start ===== */
(async()=>{
  applySizes();syncLayers();repUI();const scene=Bg.start();
  try{await Promise.all(['27px "Amiri Quran"','500 20px Alegreya','italic 17px Alegreya','17px Alegreya','17px "Alegreya Sans"','24px "Ziyaara Naskh"','20px "Aref Ruqaa"','700 40px "Aref Ruqaa"','700 40px "Amiri Cover"','20px "Amiri Quran"','500 20px Alegreya'].map(f=>document.fonts.load(f,/Amiri|Aref|Naskh/.test(f)?'القرآن':'aāḥʿ')))}catch(e){}
  await new Promise(r=>setTimeout(r));if(S.nav===null?innerWidth>=1600:S.nav)dock(true,false);geometry();G.key=sz=stage.clientWidth+'x'+stage.clientHeight;build();await dressing;setCover(0,1);status();welcome();navButtons();await Promise.race([scene,new Promise(r=>setTimeout(r,1500))]);document.documentElement.classList.add('ready');setTimeout(()=>$('#splash')?.remove(),700);
})();
