// ================================================================ more sounds: portals, weather, switches, creatures, the dragon (all synthesised)
Object.assign(sfx,{
  portalOpen(pos){if(!hear(pos,48))return;const d=FX(pos,0.3),t=aNow();osc(d,{type:'sawtooth',f:90,f2:260,dur:1.4,g:0.14,bp:600,q:1,vib:7,vibd:30,t});nzb(d,{buf:'pink',f:900,f2:2400,dur:1.3,g:0.12,a:0.3,t});},
  portalHum(){if(!AU.ready)return;const d=FX(null,0.2);osc(d,{type:'sine',f:120+Math.random()*30,f2:180,dur:0.9,g:0.06,vib:6,vibd:12,a:0.2});},
  portalTravel(){if(!AU.ready)return;const d=FX(null,0.4),t=aNow();osc(d,{type:'sawtooth',f:60,f2:420,dur:1.6,g:0.16,bp:700,q:1.2,vib:9,vibd:40,t});nzb(d,{buf:'white',f:600,f2:5000,q:0.8,dur:1.4,g:0.1,a:0.4,t});},
  eyePlace(pos){if(!hear(pos))return;const d=FX(pos,0.25),t=aNow();osc(d,{type:'triangle',f:660,f2:990,dur:0.3,g:0.16,t});osc(d,{type:'sine',f:1320,dur:0.5,g:0.06,t:t+0.08});},
  eyeThrow(pos){if(!AU.ready)return;const d=FX(pos,0.2);nzb(d,{buf:'pink',f:1800,f2:600,dur:0.35,g:0.12});osc(d,{type:'sine',f:500,f2:900,dur:0.4,g:0.05});},
  endPortalOpen(pos){if(!hear(pos,64))return;const d=FX(pos,0.5),t=aNow();for(let i=0;i<4;i++)osc(d,{type:'sine',f:[262,330,392,523][i],dur:2.2,g:0.1,a:0.3,t:t+i*0.18,vib:5,vibd:3});nzb(d,{buf:'pink',f:300,f2:3000,dur:2,g:0.06,a:0.6,t});},
  glassBreak(pos){if(!hear(pos))return;const d=FX(pos,0.1),t=aNow();nzb(d,{buf:'white',f:4200,q:2,dur:0.25,g:0.25,t});for(let i=0;i<3;i++)osc(d,{type:'sine',f:2400+Math.random()*2400,dur:0.12,g:0.05,t:t+i*0.04});},
  teleport(pos){if(!hear(pos,24))return;const d=FX(pos,0.25),t=aNow();osc(d,{type:'sine',f:900,f2:160,dur:0.35,g:0.12,vib:30,vibd:200,t});nzb(d,{buf:'pink',f:2000,f2:500,dur:0.3,g:0.06,t});},
  fireShot(pos,big){if(!hear(pos,48))return;const d=FX(pos,0.15),t=aNow();nzb(d,{buf:'brown',type:'lowpass',f:big?600:1200,dur:big?0.6:0.3,g:big?0.35:0.22,t});osc(d,{type:'sawtooth',f:big?120:220,f2:big?60:110,dur:big?0.5:0.25,g:0.08,lp:900,t});},
  slime(pos,size){if(!hear(pos,20))return;const d=FX(pos,0.05),s=size||1;osc(d,{type:'sine',f:260/Math.sqrt(s),f2:120/Math.sqrt(s),dur:0.12+s*0.03,g:0.1+s*0.02,lp:700});},
  shear(pos){if(!hear(pos))return;const d=FX(pos,0.05),t=aNow();for(let i=0;i<2;i++)nzb(d,{buf:'white',f:5200,q:2,dur:0.05,g:0.18,t:t+i*0.09});},
  lever(pos,v){if(!hear(pos,24))return;const d=FX(pos,0.05),t=aNow();nzb(d,{buf:'white',f:2600*(v||1),q:3,dur:0.03,g:0.3,t});osc(d,{type:'square',f:700*(v||1),dur:0.03,g:0.08,lp:2000,t});},
  flint(pos){if(!hear(pos))return;const d=FX(pos,0.05),t=aNow();nzb(d,{buf:'white',f:6000,q:2.5,dur:0.06,g:0.3,t});nzb(d,{buf:'white',f:4000,q:2,dur:0.08,g:0.2,t:t+0.07});},
  thunder(dist){if(!AU.ready)return;const d=FX(null,0.6,1,3),t=aNow(),k=clamp(1-dist/160,0.15,1);
    nzb(d,{buf:'brown',type:'lowpass',f:dist<20?1500:500,dur:0.25,g:0.5*k,t});nzb(d,{buf:'brown',type:'lowpass',f:220,dur:3.5,g:0.42*k,a:0.08,t:t+0.1});osc(d,{type:'sine',f:48,f2:30,dur:3,g:0.18*k,t:t+0.15});},
  rainTick(v){if(!AU.ready||v<=0.01)return;const d=FX(null,0.15);nzb(d,{buf:'pink',type:'highpass',f:1800,dur:0.32,g:0.05*v,a:0.08});nzb(d,{buf:'white',f:5200,q:0.6,dur:0.3,g:0.012*v,a:0.08});},
  netherMoan(pos){if(!AU.ready)return;const d=FX(pos,0.6,1,4),t=aNow();osc(d,{type:'sine',f:70+Math.random()*40,f2:55,dur:3.5,g:0.08,a:1,vib:3,vibd:4,t});nzb(d,{buf:'brown',type:'lowpass',f:160,dur:3,g:0.06,a:1,t});},
  endHum(){if(!AU.ready)return;const d=FX(null,0.6),t=aNow();osc(d,{type:'sine',f:110,dur:4,g:0.035,a:1.4,vib:0.3,vibd:2,t});osc(d,{type:'sine',f:165,dur:4,g:0.02,a:1.6,t:t+0.3});},
  dragonRoar(pos){if(!AU.ready)return;const d=FX(pos||null,0.5,1.6,8),t=aNow();osc(d,{type:'sawtooth',f:90,f2:45,dur:2.4,g:0.24,bp:320,q:0.8,vib:7,vibd:14,a:0.15,t});nzb(d,{buf:'brown',type:'lowpass',f:500,dur:2.2,g:0.25,a:0.2,t});},
  dragonHurt(pos){if(!AU.ready)return;const d=FX(pos,0.4,1.6,8),t=aNow();osc(d,{type:'sawtooth',f:180,f2:90,dur:0.7,g:0.2,bp:500,q:1,t});nzb(d,{buf:'brown',type:'lowpass',f:800,dur:0.5,g:0.2,t});},
  dragonDie(pos){if(!AU.ready)return;const d=FX(pos,0.6,2,10),t=aNow();osc(d,{type:'sawtooth',f:140,f2:30,dur:5,g:0.22,bp:400,q:0.8,vib:5,vibd:20,a:0.2,t});nzb(d,{buf:'pink',f:400,f2:3000,dur:5,g:0.1,a:1,t});},
  dragonBreath(pos){if(!AU.ready)return;const d=FX(pos,0.3,1.4,6);nzb(d,{buf:'pink',f:700,f2:300,dur:1.4,g:0.22,a:0.1});},
  flap(pos){if(!hear(pos,90))return;const d=FX(pos,0.2,1.4,8);nzb(d,{buf:'brown',type:'lowpass',f:300,dur:0.45,g:0.3,a:0.08});},
  victory(){if(!AU.ready)return;const d=FX(null,0.4),t=aNow();[523,659,784,1047].forEach((f,i)=>osc(d,{type:'triangle',f,dur:0.6+i*0.1,g:0.12,t:t+i*0.16}));},
  levelUp(){if(!AU.ready)return;const d=FX(null,0.2),t=aNow();[523,659,784].forEach((f,i)=>osc(d,{type:'triangle',f,dur:0.25,g:0.12,t:t+i*0.09}));},
  note(pos){if(!AU.ready)return;const d=FX(pos||null,0.2);osc(d,{type:'triangle',f:440,dur:0.5,g:0.15});},
  clank(pos){if(!AU.ready)return;const d=FX(pos||null,0.1);osc(d,{type:'square',f:180,f2:90,dur:0.25,g:0.1,lp:900});nzb(d,{buf:'white',f:3000,q:2,dur:0.08,g:0.2});},
});

Object.assign(sfx,{
  tone(f,dur,pos,type,vol){if(!hear(pos,40))return;const d=FX(pos,0.18),t=aNow(),v=vol===undefined?1:vol;osc(d,{type:type||'triangle',f,dur:dur||0.4,g:0.12*v,t});osc(d,{type:'sine',f:f*2,dur:(dur||0.4)*0.5,g:0.03*v,t});},
  door(pos,open){if(!hear(pos,24))return;const d=FX(pos,0.08),t=aNow();nzb(d,{buf:'brown',type:'lowpass',f:open?700:500,dur:0.18,g:0.3,t});osc(d,{type:'triangle',f:open?190:150,f2:open?140:90,dur:0.12,g:0.12,t});
    nzb(d,{buf:'white',f:2400,q:4,dur:0.05,g:0.08,t:t+(open?0.02:0.1)});},
});
