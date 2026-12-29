function createGenerator(startAudio,bpm,playing){
  const panel=document.getElementById('synth'), toggle=document.getElementById('synthBtn');
  const a=document.getElementById('channelA'), b=a.cloneNode(true);
  b.id='channelB';
  b.querySelectorAll('[id]').forEach(el=>el.id+='B');
  b.querySelector('.channelName').textContent='B';
  b.querySelector('#freqB').defaultValue=1200*Math.log2(442/440);
  a.after(b);
  const channels=[];
  function status(){
    if(channels.length!==2)return;
    const live=channels.map((c,i)=>c.active()?'AB'[i]:'').filter(Boolean);
    toggle.classList.toggle('live',!!live.length);
    toggle.textContent=live.length?'● Generatori':'Generatori';
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    if(playing())live.unshift('MIDI');
    document.getElementById('sourceMode').textContent=live.join(' + ')||'Generatori spenti';
    const [x,y]=channels.map(c=>c.hz());
    document.getElementById('delta').textContent=x&&y?'Δ '+Number(Math.abs(y-x).toFixed(2))+' Hz':'';
  }
  for(const [i,suffix] of ['','B'].entries()){
    const channel=i?b:a;
    channel.setAttribute('aria-label','Generatore '+'AB'[i]);
    channel.querySelector('.channelName').id='name'+suffix;
    channels.push(createChannel(startAudio,bpm,panel,suffix,status));
  }
  const showState=()=>channels.forEach(c=>c.showState());
  toggle.onclick=()=>{panel.hidden=!panel.hidden;showState()};
  showState();
  return {showState,stop:()=>channels.forEach(c=>c.stop()),update:()=>channels.forEach(c=>c.update()),
    sample:()=>channels.map(c=>c.sample()).filter(Boolean)};
}

function createChannel(startAudio,bpm,panel,suffix,notify){
  const $ = id => document.getElementById(id+suffix);
  const stereo=$('stereo'), exact=$('exactHz');
  const power=$('toneOn'), type=$('waveType');
  const freq=$('freq'), note=$('toneNote'), octave=$('toneOct'), vol=$('toneVol');
  const rate=$('rate'), sync=$('syncTone');
  const names=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
  names.forEach((name,i)=>note.add(new Option(name,i)));
  for(let i=0;i<=10;i++) octave.add(new Option(i,i));
  const hz=()=>440*2**(+freq.value/1200);
  const noise=()=>['white','pink'].includes(type.value);
  const speed=()=>sync.checked ? bpm()/60 : +rate.value;
  let voice=null;
  const tails=new Set();
  function showState(){
    power.textContent=voice?'Spegni':'Accendi';
    power.setAttribute('aria-label',power.textContent+' generatore '+(suffix||'A'));
    power.setAttribute('aria-pressed',String(!!voice));
    notify();
    freq.dispatchEvent(new CustomEvent('availability',{detail:(!panel.hidden||!!voice)&&!noise()}));
  }
  function update(){
    const midi=Math.max(16,Math.min(135,Math.round(69+freq.value/100)));
    note.value=midi%12;
    octave.value=Math.floor(midi/12)-1;
    freq.disabled=note.disabled=octave.disabled=noise();
    for(const o of note.options){
      const n=(+octave.value+1)*12 + +o.value;
      o.disabled=n<16||n>135;
    }
    $('freqValue').textContent=noise()?'—':Number(hz().toFixed(2))+' Hz';
    $('toneVolOut').textContent=vol.value+'%';
    exact.disabled=noise();
    if(document.activeElement!==exact) exact.value=noise()?'':Number(hz().toFixed(2));
    const pan=+stereo.value;
    $('stereoOut').textContent=pan?(pan<0?'S ':'D ')+Math.abs(pan)+'%':'Centro';
    notify();
    rate.disabled=sync.checked;
    const r=speed();
    $('rateOut').textContent=sync.checked?Math.round(r*60)+' BPM':r?r+' Hz':'Continua';
    if(!voice)return;
    const {ctx,src,level,lfo,depth}=voice;
    const now=ctx.currentTime;
    voice.panner.pan.setTargetAtTime(pan/100,now,.012);
    if(src.frequency)src.frequency.setTargetAtTime(hz(),now,.009);
    level.gain.setTargetAtTime(.0224*vol.value/100,now,.018);
    if(voice.rate!==r){
      voice.phase+= (now-voice.time)*voice.rate;
      voice.time=now;
      voice.rate=r;
      lfo.frequency.setValueAtTime(r,now);
      depth.gain.setTargetAtTime(r ? .44:0,now,.01);
      voice.mod.gain.setTargetAtTime(r ? .56:1,now,.01);
    }
  }
  function stop(gentle=false){
    if(gentle!==true){
      for(const tail of tails){
        const now=tail.ctx.currentTime;
        tail.level.gain.cancelScheduledValues(now);
        tail.level.gain.setTargetAtTime(0,now,.008);
        tail.src.stop(now+.06);
        tail.lfo.stop(now+.06);
      }
      tails.clear();
    }
    if(voice){
      const old=voice, t=old.ctx.currentTime;
      voice=null;
      old.level.gain.cancelScheduledValues(t);
      const tail=gentle===true?waveFX.release():0;
      old.level.gain.setTargetAtTime(0,t,.008+tail/6);
      if(tail)tails.add(old);
      old.src.onended=()=>{tails.delete(old);old.level.disconnect()};
      old.src.stop(t+.06+tail);
      old.lfo.stop(t+.06+tail);
    }
    showState();
  }
  function start(){
    if(voice)stop();
    const [ctx,bus,tune,meters]=startAudio();
    let src;
    if(noise()){
      src=ctx.createBufferSource();
      const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
      const data=buf.getChannelData(0);
      let a=0,b=0,c=0;
      for(let i=0;i<data.length;i++){
        const w=Math.random()*2-1;
        a=.99765*a+w*.099046; b=.963*b+w*.2965164; c=.57*c+w*1.0526913;
        data[i]=type.value==='pink'?(a+b+c+w*.1848)*.2:w;
      }
      src.buffer=buf; src.loop=true;
    }else{
      src=ctx.createOscillator();
      src.type=type.value;
      src.frequency.value=hz();
    }
    const level=ctx.createGain(),mod=ctx.createGain(),depth=ctx.createGain(),lfo=ctx.createOscillator();
    level.gain.value=depth.gain.value=0;
    lfo.connect(depth).connect(mod.gain);
    tune(src);
    const envelope=ctx.createGain();
    envelope.gain.setValueAtTime(0,ctx.currentTime);
    envelope.gain.linearRampToValueAtTime(1,ctx.currentTime+.005+waveFX.attack());
    const panner=ctx.createStereoPanner();
    panner.pan.value=stereo.value/100;
    src.connect(mod).connect(level).connect(envelope).connect(panner).connect(bus);
    envelope.connect(meters[suffix?1:0]);
    voice={panner,ctx,src,level,mod,depth,lfo,phase:0,time:ctx.currentTime,rate:0};
    update(); lfo.start(); src.start(); showState();
  }
  exact.onchange=()=>{
    if(exact.value && !noise()){
      freq.value=1200*Math.log2(Math.max(20,Math.min(20000,+exact.value))/440);
      freq.dispatchEvent(new Event('input'));
    }
    exact.value=noise()?'':Number(hz().toFixed(2));
  };
  exact.onkeydown=e=>{if(e.key==='Enter')exact.blur()};
  exact.onblur=()=>{exact.value=noise()?'':Number(hz().toFixed(2))};
  power.onclick=()=>voice?stop(true):start();
  type.onchange=()=>{if(voice)start();else{update();showState()}};
  note.onchange=octave.onchange=()=>{
    const n=Math.max(16,Math.min(135,(+octave.value+1)*12 + +note.value));
    freq.value=(n-69)*100;
    freq.dispatchEvent(new Event('input'));
  };
  for(const el of [freq,vol,rate,sync,stereo])el.addEventListener('input',update);
  window.addEventListener('pagehide',stop);
  update();showState();
  return {stop,update,showState,active:()=>!!voice,hz:()=>noise()?null:hz(), sample(){
    if(!voice||!+vol.value)return null;
    const t=voice.phase+(voice.ctx.currentTime-voice.time)*voice.rate;
    const amp=voice.rate ? .56+.44*Math.sin(t*2*Math.PI):1;
    return {note:noise()?60:69+freq.value/100,velocity:127*amp*Math.sqrt(vol.value/100),
      shape:type.selectedIndex,noise:noise(),amp};
  }};
}
