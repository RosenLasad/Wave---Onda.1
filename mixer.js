(() => {
  const byId = id => document.getElementById(id);
  const bend = byId('bend');
  let bases = null;
  function bank(id, names) {
    const box = byId(id);
    box.innerHTML = '<div class="choices"></div><div class="steps"></div><div class="strip"><span>MAX</span><div class="lane"><input type="range"></div><span>MIN</span></div>';
    const [choices,steps,strip] = box.children;
    const slider = strip.querySelector('input');
    const keys = Object.keys(names);
    let key = keys[0];
    const current = () => byId(key);
    const amounts = () => key==='freq' ? [1200,500,100] : key==='transpose' ? [12,5,1] : key==='complexity' ? [5,2,1] : [50,25,10];
    function paint() {
      const field = current();
      slider.value = field.value;
      slider.style.setProperty('--level', (field.value-field.min)*100/(field.max-field.min)+'%');
      slider.setAttribute('aria-valuetext',byId(key+'Value').textContent);
      choices.querySelector('[data-key="'+key+'"] strong').textContent = byId(key+'Value').textContent;
    }
    function write(value) {
      current().value = value;
      current().dispatchEvent(new Event('input'));
      paint();
    }
    function select(k) {
      if (bases) return;
      key = k;
      slider.step = current().step || 1;
      slider.min = current().min;
      slider.max = current().max;
      slider.setAttribute('aria-label', names[k]);
      for(const b of choices.children) b.setAttribute('aria-pressed',String(b.dataset.key===k));
      const [a,b,c] = amounts();
      const unit = a===50?'%':'';
      steps.replaceChildren();
      for(const n of [a,b,c,0,-c,-b,-a]){
        const btn = document.createElement('button');
        btn.textContent = n ? (n>0?'+':'')+(key==='freq'?n/100:n)+unit : 'RST';
        btn.setAttribute('aria-label', names[k]+' '+(n?btn.textContent:'Reset'));
        btn.onclick = () => {if(!bases) write(n ? +current().value+n : current().defaultValue)};
        steps.append(btn);
      }
      paint();
    }
    let advanced=false, available=false;
    const remembered=[keys[0],'drive'];
    function displayGroup(){
      for(const b of choices.children){
        const k=b.dataset.key;
        b.hidden=Object.hasOwn(waveFX.names,k)!==advanced || (k==='freq'&&!available);
      }
      choices.classList.toggle('withTone',advanced||available);
    }
    if(id==='audioBank'){
      const tabs=byId('audioTabs').children;
      Array.from(tabs).slice(0,2).forEach((tab,i)=>tab.onclick=()=>{
        if(bases||advanced===!!i)return;
        remembered[+advanced]=key;
        advanced=!!i;
        for(const t of tabs)t.setAttribute('aria-pressed',String(t===tab));
        displayGroup();
        const next=remembered[i];
        select(next==='freq'&&!available?keys[0]:next);
      });
    }
    for(const k of keys){
      const btn = document.createElement('button');
      btn.dataset.key=k;
      btn.innerHTML=names[k]+'<strong>'+byId(k+'Value').textContent+'</strong>';
      btn.onclick=()=>select(k);
      choices.append(btn);
      if(k==='freq'){
        btn.hidden=true;
        byId(k).addEventListener('availability', e=>{
          if (!e.detail && key===k) {release();select(keys[0]);}
          available=e.detail;displayGroup();
        });
        byId(k).addEventListener('input',()=>{
          btn.querySelector('strong').textContent=byId('freqValue').textContent;
          if(key===k)paint();
        });
      }
    }
    if(id==='audioBank')displayGroup();
    slider.oninput=()=>bases ? paint() : write(slider.value);
    select(key);
    return {read:()=>+current().value, write, span:()=>amounts()[0]};
  }
  const standard=[
    bank('audioBank',{tempo:'Tempo', intensity:'Intensità',transpose:'Tonalità',volume:'Volume',bass:'Bassi',treble:'Alti',reverb:'Riverbero',echo:'Eco',freq:'Freq. A',...waveFX.names}),
    bank('visualBank',{movement:'Movimento',speed:'Velocità',scale:'Scala',rotation:'Rotazione',complexity:'Complessità',distortion:'Distorsione',trace:'Scia',glow:'Glow'})
  ];
  let gen=false;
  const mode=byId('linkMode'), amount=byId('linkAmount'), direction=byId('direction');
  const freq=[byId('freq'),byId('freqB')];
  const hz=i=>440*2**(freq[i].value/1200);
  const cents=h=>1200*Math.log2(Math.max(20,Math.min(20000,h))/440);
  const send=(el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))};
  const linked=()=>mode.value!=='free' && !freq.some(el=>el.disabled);
  const opposite=()=>gen && direction.value==='-1';
  const params={interval:[7,-48,48,1,'semitoni'],beat:[2,-2000,2000,.01,'Hz'],ratio:[1.5,.01,100,.01,'× A']};
  function target(){
    const a=hz(0), n=+amount.value;
    switch(mode.value){
      case 'beat':return a+n;
      case 'interval':return a*2**(n/12);
      case 'ratio':return a*n;
      default:return a;
    }
  }
  let syncing=false;
  function sync(){
    if(syncing)return;
    syncing=true;
    const lock=linked();
    byId('audioTabs').lastElementChild.textContent=mode.value==='free'?'GEN':'GEN · L';
    const temporary=bases && opposite() && duo.every(b=>b.pitch());
    if(lock && !temporary && !bases?.restoring)send(freq[1],cents(target()));
    for(const id of ['toneNoteB','toneOctB','exactHzB','freqB']){
      const el=byId(id);
      // A linked channel still reports its pitch to the visualizer.
      el.inert=lock;
      el.style.opacity=lock?'.55':'';
      el.title=lock?'Frequenza guidata dal LINK':'';
    }
    const limited=lock && (target()<20 || target()>20000);
    byId('linkHint').textContent=mode.value==='free'?'A e B indipendenti':
      !lock?'LINK sospeso con il rumore':temporary?'LINK sospeso durante il Bender opposto':
      limited?'B al limite di frequenza':'B segue A · '+Number(hz(1).toFixed(2))+' Hz';
    duo.forEach(b=>b.paint());
    syncing=false;
  }
  function configure(){
    const p=params[mode.value];
    byId('linkParam').hidden=!p;
    if(p){
      [amount.value,amount.min,amount.max,amount.step,byId('linkUnit').textContent]=p;
      amount.setAttribute('aria-label',byId('linkUnit').textContent);
    }
    sync();
  }
  mode.onchange=()=>{release();configure()};
  amount.onchange=()=>{
    release();
    const p=params[mode.value];
    p[0]=amount.value===''?p[0]:Math.max(p[1],Math.min(p[2],Math.round(+amount.value/p[3])*p[3]));
    amount.value=+p[0].toFixed(2);sync();
  };
  direction.onchange=()=>{release();sync()};
  function channel(i){
    const suffix=i?'B':'', letter=i?'B':'A', id=k=>byId(k+suffix);
    const box=byId('gen'+letter);
    box.innerHTML='<div class="choices"></div><div class="steps"></div><div class="strip"><span>MAX</span><div class="lane"><input type="range"></div><span>MIN</span></div>';
    const [choices,steps]=box.children, slider=box.querySelector('input');
    const labels=['Frequenza','Volume','Pulsazione','Panorama','Tonalità'];
    const fields=[id('freq'),id('toneVol'),id('rate'),id('stereo'),id('freq')];
    const increments=[[10,5,1],[50,25,10],[2,1,.1],[50,25,10],[12,5,1]];
    let k=0;
    const pitch=()=>k===0||k===4;
    const field=()=>fields[k];
    const blocked=()=>field().disabled || (i===1 && pitch() && linked());
    const read=()=>+field().value;
    const write=n=>send(field(),n);
    function paint(){
      const power=byId('switch'+letter),on=id('toneOn').getAttribute('aria-pressed')==='true';
      power.textContent=letter+(on?' ON':' OFF');
      power.setAttribute('aria-pressed',String(on));
      const values=[id('freqValue'),id('toneVolOut'),id('rateOut'),id('stereoOut')].map(e=>e.textContent);
      values.push(freq[i].disabled?'—':id('toneNote').selectedOptions[0].text+' '+id('toneOct').value);
      Array.from(choices.children).forEach((b,j)=>{
        b.querySelector('strong').textContent=values[j];
        b.setAttribute('aria-pressed',String(j===k));
      });
      slider.value=read();
      slider.style.setProperty('--level',(read()-field().min)*100/(field().max-field().min)+'%');
      slider.setAttribute('aria-valuetext',values[k]);
      slider.disabled=blocked();
      for(const b of steps.children)b.disabled=blocked();
    }
    function select(j){
      if(bases)return;
      k=j;
      slider.min=field().min;slider.max=field().max;slider.step=field().step||1;
      slider.setAttribute('aria-label',letter+' '+labels[k]);
      const [a,b,c]=increments[k];
      steps.replaceChildren();
      for(const n of [a,b,c,0,-c,-b,-a]){
        const btn=document.createElement('button');
        btn.textContent=n?(n>0?'+':'')+n+([1,3].includes(k)?'%':''):'RST';
        btn.title=letter+' '+labels[k]+' '+btn.textContent+' '+['Hz','','Hz','','semitoni'][k];
        btn.onclick=()=>{
          if(bases||blocked())return;
          write(!n?field().defaultValue:k===0?cents(hz(i)+n):read()+n*(k===4?100:1));
        };
        steps.append(btn);
      }
      paint();
    }
    labels.forEach((name,j)=>{
      const b=document.createElement('button');
      b.innerHTML=name+'<strong></strong>';b.onclick=()=>select(j);choices.append(b);
    });
    slider.oninput=()=>{
      if(bases||blocked())return paint();
      write(k===4?Math.round(slider.value/100)*100:slider.value);
    };
    byId('switch'+letter).onclick=()=>id('toneOn').click();
    for(const el of new Set([...fields,id('syncTone')]))el.addEventListener('input',sync);
    id('freq').addEventListener('availability',sync);
    new MutationObserver(paint).observe(id('rateOut'),{childList:true});
    select(0);
    return {read,write,paint,pitch,span:()=>field().disabled?0:pitch()?1200:k===2?4:50};
  }
  const duo=[channel(0),channel(1)];
  const tabs=Array.from(byId('audioTabs').children);
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
    if(bases)return;
    gen=i===2;
    tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
    for(const id of ['genA','genB','genTools'])byId(id).hidden=!gen;
    for(const id of ['audioBank','visualBank'])byId(id).hidden=gen;
    sync();
  }));
  configure();
  bend.oninput=()=>{
    const banks=gen?duo:standard;
    bases ??= banks.map(b=>b.read());
    banks.forEach((b,i)=>{
      if(gen && i && linked() && b.pitch() && !(opposite() && duo[0].pitch()))return;
      if(!b.span())return;
      const change=b.span()*bend.value/100*(i&&opposite()?-1:1);
      b.write(bases[i]+(gen?change:Math.round(change)));
    });
  };
  function release(){
    bend.value=0;
    if(bases){
      bases.restoring=true;
      (gen?duo:standard).forEach((b,i)=>b.write(bases[i]));
      bases=null;
      sync();
    }
  }
  bend.onpointerdown=e=>bend.setPointerCapture(e.pointerId);
  for(const name of ['pointerup','pointercancel','lostpointercapture','blur','keyup']) bend.addEventListener(name,release);
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
})();
