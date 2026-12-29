function createInterference(ctx){
  const family={label:'Interferenze',icon:'≋',hue:172,bg:[3,10,19],accent:'#55e6ca',scenes:[
    ['scope','Oscilloscopio','Tre tracce','A e B prima degli effetti, con la loro somma al centro.'],
    ['xy','Lissajous','Piano XY','A guida l’asse orizzontale, B quello verticale. Prova il LINK Rapporto.'],
    ['beats','Battimenti','Inviluppo','La corona segue il livello della somma. Prova 440 e 442 Hz.'],
    ['field','Interferenza','Due sorgenti','Due fronti circolari combinano campioni ritardati delle sorgenti.'],
    ['fft','Spettro','Analisi FFT','Frequenze dell’uscita stereo dopo gli effetti.']
  ].map(([variant,label,engine,description])=>({id:'if-'+variant,variant,label,engine,description}))};
  const meters=[],N=4096,tau=2*Math.PI;
  const buffers=Array.from({length:3},()=>new Float32Array(N));
  const spectra=[new Float32Array(4096),new Float32Array(4096)];
  let rate=48000;
  function attach(audio,out,midi){
    rate=audio.sampleRate;
    for(let i=0;i<5;i++){
      const meter=audio.createAnalyser();
      meter.fftSize=i<3?N:8192;
      meter.smoothingTimeConstant=.68;
      meters.push(meter);
    }
    midi.connect(meters[2]);
    const split=audio.createChannelSplitter(2);
    out.connect(split);
    split.connect(meters[3],0);split.connect(meters[4],1);
  }
  const raster=document.createElement('canvas'),rc=raster.getContext('2d');
  let pixels,distances;
  function field(m,a,b,g){
    const w=208,h=Math.max(40,Math.min(220,Math.round(w*m.H/m.W)));
    if(!pixels||raster.height!==h){
      raster.width=w;raster.height=h;
      pixels=rc.createImageData(w,h);
      distances=[-.19,.19].map(offset=>Float32Array.from({length:w*h},(_,i)=>
        Math.hypot(i%w-w*(.5+offset),Math.floor(i/w)-h/2)/w));
    }
    // Trigger on a rising edge so carrier motion does not strobe at frame rate.
    const reference=Math.abs(a[N-1])+Math.abs(a[N-2])>1e-8?a:b;
    let end=N-1;
    for(let i=N-1;i>N-512;i--){
      if(reference[i-1]<0&&reference[i]>=0){end=i;break}
    }
    const delay=Math.min(3200,rate*.021*(.55+m.complexity*.075)/Math.max(.5,m.speedScale));
    const data=pixels.data;
    for(let i=0;i<w*h;i++){
      const u=a[end-Math.floor(delay*distances[0][i])]*g;
      const v=b[end-Math.floor(delay*distances[1][i])]*g;
      const s=Math.abs(u+v);
      data[4*i]=s*62+Math.abs(v)*124;
      data[4*i+1]=s*125+Math.abs(u)*42;
      data[4*i+2]=s*88+Math.abs(u)*128;
      data[4*i+3]=160;
    }
    rc.putImageData(pixels,0,0);
    ctx.drawImage(raster,0,0,m.W,m.H);
  }
  function draw(m,phase,color){
    const {W,H,cx,cy}=m, size=Math.min(W,H),v=m.scene.variant;
    const blue='#52d9ff',orange='#ffb15e',mint=color(m,.32,1);
    function path(n,point,c,width=1.5){
      ctx.beginPath();
      for(let j=0;j<n;j++){const [x,y]=point(j);ctx.lineTo(x,y)}
      ctx.strokeStyle=c;ctx.lineWidth=width;ctx.shadowColor=c;ctx.stroke();
    }
    function circle(x,y,r,c,width=1){
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.shadowColor=c;ctx.stroke();
    }
    ctx.lineJoin='round';
    ctx.fillStyle='#a1cef52b';
    for(let x=cx%22;x<W;x+=22)for(let y=cy%22;y<H;y+=22)ctx.fillRect(x,y,1,1);
    ctx.shadowBlur=6*m.glowLevel;
    if(!m.count && !m.playing){
      ctx.fillStyle='#b8d5ea';ctx.font='12px system-ui';ctx.textAlign='center';
      ctx.fillText('Attiva A e B oppure premi Play',cx,cy-18);
      ctx.textAlign='start';
    }
    if(v==='fft'){
      spectra.forEach((s,i)=>meters[i+3]?meters[i+3].getFloatFrequencyData(s):s.fill(-Infinity));
      const bars=Math.min(Math.floor(W/4),Math.round(42+m.complexity*9)),step=W*.9/bars;
      const bin=i=>Math.max(1,Math.floor(20*Math.pow(1000,i/bars)*8192/rate));
      for(let i=0;i<bars;i++){
        let peak=-Infinity;
        for(let j=bin(i);j<Math.min(4096,Math.max(bin(i)+1,bin(i+1)));j++)peak=Math.max(peak,spectra[0][j],spectra[1][j]);
        const h=Math.max(1,Math.min(.69,(peak+98)*.0085)*H);
        const x=W*.05+i*step;
        ctx.fillStyle=ctx.shadowColor=color(m,i/bars,.95,185+130*i/bars);
        ctx.fillRect(x,H*.84-h,step*.68,h);
      }
      ctx.shadowBlur=0;ctx.fillStyle='#c1d9e7';ctx.font='10px monospace';
      for(const f of [50,200,1000,5000,10000])ctx.fillText(f>=1000?f/1000+'k':f,W*(.05+.9*Math.log10(f/20)/3)-6,H*.84+14);
      return;
    }
    buffers.forEach((buf,i)=>meters[i]?.getFloatTimeDomainData(buf));
    let [a,b,midi]=buffers;
    const peak=buf=>{let p=0;for(let i=N-1024;i<N;i++)p=Math.max(p,Math.abs(buf[i]));return p};
    const pa=peak(a),pb=peak(b),pm=peak(midi);
    if(pm>1e-6){
      if(pa<1e-6)a=midi;
      else if(pb<1e-6)b=midi;
      if(pa<1e-6&&pb<1e-6){b.set(midi.subarray(0,N-37),37);b.fill(0,0,37)}
    }
    const g=.82/Math.max(.00336,pa,pb,pm)*(1+.15*m.distortion);
    const len=Math.min(N-1,Math.round(rate*.024*Math.max(.45,m.speedScale)));
    if(v==='scope'){
      const sum=(i)=>a[i]+b[i];
      let first=N-len;
      for(let i=first;i>Math.max(1,first-300);i--)if(sum(i)>=0&&sum(i-1)<0){first=i;break}
      for(const [k,c] of [[0,blue],[1,mint],[2,orange]]){
        const y=H*(.24+.26*k);
        ctx.fillStyle='#b8d8ee33';ctx.fillRect(0,y,W,1);
        path(len,j=>[j*W/(len-1),y-H*.125*g*(k===0?a[first+j]:k===2?b[first+j]:sum(first+j)/2)],c,k===1?2:1.3);
      }
    }else if(v==='xy'){
      const r=size*.42*g;
      circle(cx,cy,size*.36,'#96cdeb44');
      ctx.fillStyle='#9dcfff36';ctx.fillRect(cx,0,1,H);ctx.fillRect(0,cy,W,1);
      const n=Math.min(N,Math.max(512,len));
      for(let j=0;j<8;j++){
        const start=N-n+Math.floor(n*j/8);
        path(Math.ceil(n/8)+1,i=>{const t=Math.min(N-1,start+i);return [cx+r*a[t],cy-r*b[t]]},color(m,j/8,.88,184+128*j/8),1.6);
      }
    }else if(v==='beats'){
      let power=0;
      for(let j=N-512;j<N;j++)power+=(a[j]+b[j])**2;
      const level=Math.min(1,Math.sqrt(power/512)*g*.85);
      const rings=Math.max(3,Math.round(m.complexity+3));
      for(let k=0;k<rings;k++){
        const r=size*(.095+level*.17+k/rings*.145);
        path(241,j=>{
          const angle=tau*j/240;
          const radius=r+size*.025*level*m.movement*Math.sin(6*angle+phase+k*.48);
          return [cx+radius*Math.cos(angle),cy+radius*Math.sin(angle)];
        },color(m,k/rings,.35+.6*level,175+110*k/rings));
      }
      circle(cx,cy,size*(.045+.035*level),mint,3);
    }else{
      field(m,a,b,g);
      for(const [x,c] of [[W*.31,blue],[W*.69,orange]])circle(x,cy,5,c,2);
    }
  }
  return {family,attach,meters,draw};
}
