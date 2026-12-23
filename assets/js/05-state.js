"use strict";
/* ===== Saved state (falls back to memory if the browser blocks storage) ===== */
const Store=(()=>{const K='digital-quran-sharif.v2';let d={};try{d=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
  return{d,save(){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}}}})();
const S=Object.assign({layers:{ar:true,ro:true,hi:true,en:false},script:'ind',left:'mean',mid:'pron',size:{ar:1,ro:1,hi:1,en:1},zoom:'auto',bg:null,cur:null,seen:[],nav:null,pin:false,bismillah:true,pageSound:true,volume:.8,marks:false,night:false,reciter:0,rate:1,repeat:'off',last:null,marksPages:[],favs:[]},Store.d);
const save=()=>{Object.assign(Store.d,S);Store.save()};
