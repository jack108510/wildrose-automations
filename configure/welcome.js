import '../rose-2/motion-orb.js';
import {markup,styles} from './welcome-shell.js';
const holder=document.getElementById('setupOrb');
if(holder){
 holder.inert=true;
 const root=holder.attachShadow({mode:'open'});
 root.innerHTML='<style>'+styles+':host{display:block;width:280px;max-width:100%}main{margin:0!important;padding:0!important}#budget-note,#status,#call-info,#transcript-panel,#sound{display:none!important}button:disabled{opacity:.65!important;cursor:default!important}.companion{box-shadow:0 20px 50px #40302014!important}</style>'+markup;
 root.getElementById('agent-display-name').textContent='Your Rose';
 root.getElementById('call-state').textContent='Add your website to begin';
 root.getElementById('info').hidden=true;
 root.querySelectorAll('button').forEach(button=>{button.disabled=true;});
 const orb=new window.RoseMotionOrb(root.getElementById('motion-orb'),{colorMode:'multicolor',palette:['#ff5722','#ffb066','#d76c3c'],state:'idle'});
 let stopped=false;
 function stop(){if(stopped)return;stopped=true;orb.destroy();observer.disconnect();}
 const observer=new MutationObserver(()=>{if(document.body.classList.contains('has-preview'))stop();});
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 if(document.body.classList.contains('has-preview'))stop();
 addEventListener('pagehide',stop,{once:true});
}
