"use strict";
/* keeps a copy on the device, so the book opens without internet after the first visit (only on https, as on GitHub Pages) */
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
