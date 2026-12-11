import '../rose-2/motion-orb.js';
const holder=document.getElementById('setupOrb');
if(holder){const orb=new window.RoseMotionOrb(holder,{colorMode:'multicolor',palette:['#ff5722','#ffb066','#d76c3c'],state:'idle'});addEventListener('pagehide',()=>orb.destroy(),{once:true});}
