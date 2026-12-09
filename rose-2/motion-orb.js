/* Rose / Lumen — dependency-free motion graphic. No microphone or network access. */
(() => {
  'use strict';
  const VERTEX = 'attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
  const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform vec2 resolution;
uniform float time;
uniform float energy;
uniform float mode;
uniform vec3 tint;
uniform vec3 tint2;
uniform vec3 tint3;
uniform float multicolor;
uniform vec4 motion;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float wave(vec3 p,float t){
 p.xz=turn(t*.11)*p.xz;
 p.xy=turn(.28*sin(t*.14))*p.xy;
 vec3 q=p+vec3(sin(p.y*2.9+t*.21),sin(p.z*3.1-t*.19),cos(p.x*2.7+t*.16))*.24;
 return sin(q.x*3.7+sin(q.y*2.8+t*.26)*1.4)+sin(q.y*3.1-q.z*2.8-t*.21)*.73+cos(q.z*3.6+q.x*1.4+t*.17)*.65;
}
vec3 flowingPalette(vec3 point,float clock){
 float phase=point.x*2.6+point.y*2.05+point.z*1.8+sin(point.y*2.4-clock*.16)*.65+clock*.19;
 vec3 weights=pow(.5+.5*cos(vec3(phase,phase-2.094395,phase-4.188790)),vec3(3.));
 weights/=max(.0001,weights.x+weights.y+weights.z);
 return tint*weights.x+tint2*weights.y+tint3*weights.z;
}
void main(){
 vec2 p=(uv-.5)*2.;p.x*=resolution.x/resolution.y;
 p/=1.+motion.x*.035*sin(time*1.8);
 float r=length(p),R=.935;
 float halo=exp(-max(0.,r-R)*23.)*.038;
 if(r>R+.025){gl_FragColor=vec4(multicolor>.5?flowingPalette(vec3(p,0.),time):tint,halo*(1.-smoothstep(R,1.08,r)));return;}
 float edge=1.-smoothstep(R-.008,R+.002,r);
 float z=sqrt(max(0.,R*R-dot(p,p)));
 vec3 n=normalize(vec3(p,z));
 float clock=time*(1.+energy*.3);
 float voice=1.+smoothstep(2.,3.,mode)*energy*.2*sin(time*4.3)*sin(time*1.7+.3);
 vec3 ray=normalize(vec3(p*.18,-1.));
 vec3 origin=vec3(p,z);
 vec3 accumulated=vec3(0.);float opacity=0.;
 float lengthThrough=z*2.;
 for(int i=0;i<18;i++){
  float f=(float(i)+.5)/18.;
  vec3 samplePoint=origin+ray*(f*lengthThrough);
  samplePoint.xy+=n.xy*(1.-f)*.2;
  samplePoint.xz=turn(mode*.11*sin(clock*.18))*samplePoint.xz;
  samplePoint.y+=sin(clock*.48+samplePoint.x*2.)*.045*energy;
  samplePoint*=1.+motion.x*.07*sin(clock*1.8);
  samplePoint.xz=turn(motion.y*clock*.75)*samplePoint.xz;
  samplePoint.xy=turn(motion.y*clock*.27+motion.w*(samplePoint.z*2.6-clock*.65))*samplePoint.xy;
  float field=wave(samplePoint,clock);
  field+=motion.z*.58*sin(length(samplePoint.xy)*13.-clock*2.1);
  field+=motion.w*.5*sin(atan(samplePoint.y+.0001,samplePoint.x+.0001)*2.+length(samplePoint.xy)*8.-clock*.7);
  float ribbon=exp(-pow(field*voice+.12,2.)*35.);
  float thin=exp(-pow(field-.91,2.)*80.)*.65;
  float rim=pow(clamp(1.-length(samplePoint)/R,0.,1.),.35);
  float density=(ribbon*.38+thin*.17)*rim*(.75+energy*.35);
  float palette=clamp(.5+samplePoint.z*.62+samplePoint.y*.28+sin(samplePoint.x*4.+clock*.16)*.16,0.,1.);
  vec3 sampleTint=tint;
  if(multicolor>.5)sampleTint=flowingPalette(samplePoint,clock);
  vec3 deep=sampleTint*mix(vec3(.55,.32,.28),vec3(.38),multicolor);
  vec3 ember=mix(sampleTint,vec3(1.,.56,.27),.37*(1.-multicolor));
  vec3 warm=mix(deep,ember,smoothstep(.06,.66,palette));
  warm=mix(warm,vec3(.89,.945,1.),smoothstep(.58,.97,palette)*.9);
  accumulated+=(1.-opacity)*warm*density*1.55;
  opacity+=(1.-opacity)*density;
 }
 // A translucent lit body beneath the moving volume; not a flat gradient disc.
 vec3 bodyTint=tint;
 vec3 bodyPoint=vec3(n.xy*.8,n.z*.35);
 bodyPoint.xy=turn(motion.y*clock*.27+motion.w*(bodyPoint.z*2.6-clock*.65))*bodyPoint.xy;
 if(multicolor>.5)bodyTint=flowingPalette(bodyPoint,clock);
 vec3 base=mix(bodyTint*mix(vec3(.42,.28,.25),vec3(.34),multicolor),bodyTint*mix(vec3(1.05,.82,.67),vec3(.97),multicolor),clamp(.48+n.y*.22+n.z*.23,0.,1.));
 vec3 color=base*(1.-opacity*.84)+accumulated*.98;
 float glassRim=pow(1.-max(n.z,0.),3.1);
 color=mix(color,bodyTint*.44,glassRim*.22);
 // Broad studio reflection and a restrained pinpoint give the liquid a glass envelope.
 vec3 light=normalize(vec3(-.52+motion.y*.38*cos(time*.9),.69,.55+motion.y*.15*sin(time*.9)));
 float soft=pow(max(0.,dot(n,light)),24.);
 float pin=pow(max(0.,dot(n,normalize(vec3(-.38,.62,.69)))),120.);
 color+=vec3(.86,.93,1.)*(soft*.34+pin*.6);
 float crescent=pow(max(0.,dot(n,normalize(vec3(.63,-.35,.17)))),16.)*pow(1.-n.z,1.25);
 color+=mix(mix(vec3(1.,.78,.57),vec3(.85,.93,1.),multicolor),bodyTint,.22)*crescent*.7;
 float fineRim=exp(-pow((r-(R-.009))*220.,2.))*.25;
 color+=mix(vec3(1.,.89,.76),vec3(.92,.96,1.),multicolor)*fineRim;
 color*=1.+motion.x*.08*sin(time*1.8);
 color+=vec3(.86,.93,1.)*motion.z*.1*pow(.5+.5*sin(r*18.-time*2.3),16.)*clamp(1.-r/R,0.,1.);
 color=pow(clamp(color,0.,1.),vec3(.92));
 gl_FragColor=vec4(color,edge*.995);
}`;
  const ANIMATIONS = {flow:[0,0,0,0],breathe:[1,0,0,0],orbit:[0,1,0,0],ripple:[0,0,1,0],vortex:[0,0,0,1]};
  const STATES = {idle:{mode:0,energy:.10,pace:.65},listening:{mode:1,energy:.30,pace:.95},thinking:{mode:2,energy:.48,pace:1.35},speaking:{mode:3,energy:.76,pace:1.12}};
  function rgb(hex){const clean=String(hex).replace('#','');if(!/^[0-9a-f]{6}$/i.test(clean))throw Error('Use a six-digit hex color.');return [0,2,4].map(i=>parseInt(clean.slice(i,i+2),16)/255);}
  class RoseMotionOrb {
    constructor(container,options={}){
      if(typeof container==='string')container=document.querySelector(container);
      if(!container)throw Error('RoseMotionOrb needs a container.');
      this.container=container;this.canvas=document.createElement('canvas');this.canvas.className='rose-motion-canvas';this.canvas.setAttribute('aria-hidden','true');container.classList.add('rose-motion-orb');container.append(this.canvas);
      this.color=options.color||'#d77952';this.tint=rgb(this.color);this.palette=(options.palette||['#9475ee','#38cbd4','#f28aa4']).slice();if(this.palette.length!==3)throw Error('Use three palette colors.');this.paletteRGB=this.palette.map(rgb);this.colorMode=options.colorMode||'single';if(!['single','multicolor'].includes(this.colorMode))throw Error('Color mode must be single or multicolor.');this.speed=Math.max(0,Math.min(3,Number(options.speed??1)));this.amplitude=Math.max(0,Math.min(1,Number(options.amplitude??.65)));this.animation=options.animation||'flow';if(!ANIMATIONS[this.animation])throw Error('Unknown orb animation.');this.currentAnimation=ANIMATIONS[this.animation].slice();this.state='idle';this.currentEnergy=.1;this.currentMode=0;this.drawCount=0;this.elapsed=0;this.last=0;this.inView=true;this.destroyed=false;this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.gl=this.canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
      if(this.gl){try{this.initGL();}catch{this.gl=null;}}
      if(!this.gl){this.canvas.remove();this.fallback=document.createElement('div');this.fallback.className='rose-motion-fallback';container.append(this.fallback);container.dataset.renderMode='css-fallback';}else container.dataset.renderMode='webgl';
      this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(container);
      if('IntersectionObserver'in window){this.intersectionObserver=new IntersectionObserver(entries=>{this.inView=entries[0].isIntersecting;this.schedule();});this.intersectionObserver.observe(container);}
      this.visibility=()=>this.schedule();document.addEventListener('visibilitychange',this.visibility);
      this.motionChange=()=>{this.draw();this.schedule();};this.motion.addEventListener?.('change',this.motionChange);
      this.contextLost=event=>{event.preventDefault();cancelAnimationFrame(this.frame);this.frame=null;};
      this.contextRestored=()=>{this.initGL();this.resize();this.schedule();};
      this.canvas.addEventListener('webglcontextlost',this.contextLost);this.canvas.addEventListener('webglcontextrestored',this.contextRestored);
      this.setState(options.state||'idle');this.setAnimation(this.animation);this.setColor(this.color);this.setPalette(this.palette);this.setColorMode(this.colorMode);this.resize();this.schedule();
    }
    initGL(){const gl=this.gl;const shader=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
      const program=gl.createProgram(),vertex=shader(gl.VERTEX_SHADER,VERTEX),fragment=shader(gl.FRAGMENT_SHADER,FRAGMENT);gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Orb shader could not link.');gl.useProgram(program);this.program=program;
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const location=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);this.uniforms={};for(const name of['resolution','time','energy','mode','tint','tint2','tint3','multicolor','motion'])this.uniforms[name]=gl.getUniformLocation(program,name);this.buffer=buffer;}
    resize(){if(this.destroyed)return;const box=this.container.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.max(1,Math.round(box.width*dpr));this.canvas.height=Math.max(1,Math.round(box.height*dpr));this.draw();}
    setState(state){if(!STATES[state])throw Error('Orb state must be idle, listening, thinking or speaking.');this.state=state;if(this.motion.matches){this.currentEnergy=STATES[state].energy;this.currentMode=STATES[state].mode;}this.container.dataset.orbState=state;this.draw();this.schedule();return this;}
    setAnimation(animation){if(!ANIMATIONS[animation])throw Error('Animation must be flow, breathe, orbit, ripple or vortex.');this.animation=animation;if(this.motion.matches||!this.speed)this.currentAnimation=ANIMATIONS[animation].slice();this.container.dataset.animation=animation;this.draw();this.schedule();return this;}
    setColor(color){this.tint=rgb(color);this.color=color;this.container.style.setProperty('--orb-color',this.colorMode==='multicolor'?this.palette[0]:color);this.draw();return this;}
    setPalette(colors){if(!Array.isArray(colors)||colors.length!==3)throw Error('Use three palette colors.');const values=colors.map(rgb);this.palette=colors.slice();this.paletteRGB=values;this.palette.forEach((color,index)=>this.container.style.setProperty('--orb-palette-'+(index+1),color));if(this.colorMode==='multicolor')this.container.style.setProperty('--orb-color',this.palette[0]);this.draw();return this;}
    setColorMode(mode){if(!['single','multicolor'].includes(mode))throw Error('Color mode must be single or multicolor.');this.colorMode=mode;this.container.dataset.colorMode=mode;this.container.style.setProperty('--orb-color',mode==='multicolor'?this.palette[0]:this.color);this.draw();return this;}
    setOptions({speed,amplitude}={}){if(speed!==undefined)this.speed=Math.max(0,Math.min(3,Number(speed)||0));if(amplitude!==undefined)this.amplitude=Math.max(0,Math.min(1,Number(amplitude)||0));this.draw();this.schedule();return this;}
    draw(){if(this.destroyed||!this.gl||this.gl.isContextLost())return;const gl=this.gl,u=this.uniforms;gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.useProgram(this.program);gl.uniform2f(u.resolution,this.canvas.width,this.canvas.height);gl.uniform1f(u.time,this.elapsed);gl.uniform1f(u.energy,this.currentEnergy*this.amplitude);gl.uniform1f(u.mode,this.currentMode);gl.uniform3fv(u.tint,this.colorMode==='multicolor'?this.paletteRGB[0]:this.tint);gl.uniform3fv(u.tint2,this.paletteRGB[1]);gl.uniform3fv(u.tint3,this.paletteRGB[2]);gl.uniform1f(u.multicolor,this.colorMode==='multicolor'?1:0);gl.uniform4fv(u.motion,this.currentAnimation);gl.drawArrays(gl.TRIANGLES,0,6);this.drawCount++;}
    schedule(){cancelAnimationFrame(this.frame);this.frame=null;this.last=0;if(this.destroyed||document.hidden||!this.inView||this.motion.matches||!this.speed||!this.gl||this.gl.isContextLost()){this.draw();return;}this.frame=requestAnimationFrame(now=>this.tick(now));}
    tick(now){if(this.destroyed||document.hidden||!this.inView)return;const delta=this.last?Math.min((now-this.last)/1000,.08):0;this.last=now;const state=STATES[this.state];this.currentEnergy+=(state.energy-this.currentEnergy)*(1.-Math.exp(-delta*3.2));this.currentMode+=(state.mode-this.currentMode)*(1.-Math.exp(-delta*3.2));for(let i=0;i<4;i++)this.currentAnimation[i]+=(ANIMATIONS[this.animation][i]-this.currentAnimation[i])*(1.-Math.exp(-delta*3.2));this.elapsed+=delta*this.speed*state.pace;if(!this.lastDraw||now-this.lastDraw>32){this.draw();this.lastDraw=now;}this.frame=requestAnimationFrame(next=>this.tick(next));}
    getStatus(){return {renderer:this.gl?'webgl':'css-fallback',state:this.state,animation:this.animation,speed:this.speed,color:this.color,colorMode:this.colorMode,palette:this.palette.slice(),reducedMotion:this.motion.matches,paused:this.destroyed||document.hidden||!this.inView||this.motion.matches||!this.speed||!this.gl||this.gl.isContextLost(),framesRendered:this.drawCount,canvasWidth:this.canvas.width,canvasHeight:this.canvas.height};}
    destroy(){if(this.destroyed)return;this.destroyed=true;cancelAnimationFrame(this.frame);this.resizeObserver.disconnect();this.intersectionObserver?.disconnect();document.removeEventListener('visibilitychange',this.visibility);this.motion.removeEventListener?.('change',this.motionChange);this.canvas.removeEventListener('webglcontextlost',this.contextLost);this.canvas.removeEventListener('webglcontextrestored',this.contextRestored);if(this.gl){this.gl.deleteBuffer(this.buffer);this.gl.deleteProgram(this.program);}this.canvas.remove();this.fallback?.remove();this.container.classList.remove('rose-motion-orb');delete this.container.dataset.orbState;delete this.container.dataset.renderMode;delete this.container.dataset.colorMode;delete this.container.dataset.animation;}
  }
  window.RoseMotionOrb=RoseMotionOrb;
})();
