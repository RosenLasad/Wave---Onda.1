const waveFX = (() => {
  const names = {drive:'Distorsione',vibrato:'Vibrato',tremolo:'Tremolo',pan:'Panorama',
    cutoff:'Filtro',chorus:'Chorus',flanger:'Flanger',attack:'Attacco',release:'Rilascio'};
  const fields = {};
  const value = k => +fields[k].value/100;
  let apply = () => {};
  for(const key of Object.keys(names)){
    const el = document.createElement('input'), out = document.createElement('output');
    fields[key]=el;
    el.type='range'; el.id=key; out.id=key+'Value';
    el.min=key==='pan'?-100:0; el.max=100;
    el.defaultValue=key==='cutoff'?100:0;
    el.value=el.defaultValue;
    document.getElementById('tempo').parentNode.append(el,out);
    el.oninput=()=>{
      out.textContent=(key==='pan'&&value(key)>0?'+':'')+el.value+'%';
      apply();
    };
    el.oninput();
  }
  function init(ctx,destination){
    const gain=n=>{const g=ctx.createGain();g.gain.value=n;return g};
    const input=gain(1), dry=gain(1), wet=gain(0), sum=gain(1);
    const clip=ctx.createWaveShaper();
    clip.curve=Float32Array.from({length:4097},(_,i)=>.095*Math.tanh(42*(i/2048-1)));
    clip.oversample='2x';
    input.connect(dry).connect(sum);
    input.connect(clip).connect(wet).connect(sum);
    const filter=ctx.createBiquadFilter(), bypass=gain(1), filtered=gain(0), mix=gain(1);
    filter.type='lowpass';filter.Q.value=-3;
    sum.connect(bypass).connect(mix);
    sum.connect(filter).connect(filtered).connect(mix);
    function modulate(hz,depth,param){
      const osc=ctx.createOscillator(), amount=gain(depth);
      osc.frequency.value=hz;
      osc.connect(amount).connect(param); osc.start();
      return amount.gain;
    }
    const trem=gain(1),pan=ctx.createStereoPanner();
    trem.channelCountMode="explicit"; trem.channelCount=2;
    mix.connect(trem).connect(pan).connect(destination);
    const tremDepth=modulate(4.5,0,trem.gain);
    // Keep pitch modulation independent of each oscillator's base frequency.
    const pitch=ctx.createOscillator();pitch.frequency.value=5.5;
    const pitchDepth=gain(0);pitch.connect(pitchDepth);pitch.start();
    function delayed(seconds,width,hz,feedback){
      const delay=ctx.createDelay(.1), send=gain(0);
      delay.delayTime.value=seconds;
      modulate(hz,width,delay.delayTime);
      mix.connect(delay).connect(send).connect(trem);
      if(feedback)delay.connect(gain(feedback)).connect(delay);
      return send.gain;
    }
    const chorus=delayed(.022,.004,.8,0), flanger=delayed(.003,.0026,.24,.42);
    const set=(p,n)=>p.setTargetAtTime(n,ctx.currentTime,.012);
    apply=()=>{
      set(dry.gain,1-value('drive'));set(wet.gain,value('drive'));
      set(pitchDepth.gain,100*value('vibrato'));
      const depth=.49*value('tremolo');
      set(trem.gain,1-depth);set(tremDepth,depth);
      set(pan.pan,value('pan'));
      const f=value('cutoff');
      set(filter.frequency,Math.min(ctx.sampleRate*.48,60*Math.pow(330,f)));
      set(bypass.gain,f===1?1:0);set(filtered.gain,f===1?0:1);
      set(chorus,.55*value('chorus'));set(flanger,.48*value('flanger'));
    };
    apply();
    return {input, tune(src){
      if(!src.frequency)return;
      pitchDepth.connect(src.detune);
      src.addEventListener('ended',()=>pitchDepth.disconnect(src.detune),{once:true});
    }};
  }
  return {names,init,attack:()=>value('attack')**2*1.5,release:()=>value('release')**2*3};
})();
