'use strict';
function paperText(markup) {
  const box = document.createElement('template');
  box.innerHTML = String(markup);
  for (const node of box.content.querySelectorAll('sup,sub')) {
    node.replaceWith((node.tagName === 'SUP' ? '^' : '_') + node.textContent);
  }
  for (const br of box.content.querySelectorAll('br')) br.replaceWith('\n');
  return box.content.textContent.trim();
}

function recordChoice(id, pick, stem, options, answer, feedback) {
  return window.frameElement?.apma?.record(id, pick, {
    stem: paperText(stem),
    options: options.map(paperText),
    answer,
    miss: options.map((_, i) => i === pick ? paperText(feedback) : '')
  });
}

function offerRevision(container) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.textContent = 'Open clue revision';
  button.onclick = () => window.frameElement?.apma?.openRevision();
  container.append(button);
}

const visualPractice = (() => {
  const EXP = {};
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
  function line(x1,y1,x2,y2,color='#34594e',width=2,dash='') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${escape(color)}" stroke-width="${width}" stroke-dasharray="${dash || 'none'}"/>`;
  }
  function txt(x,y,string,size=14,anchor='middle',color='#263e35') {
    return `<text x="${x}" y="${y}" font-family="Segoe UI,Arial,sans-serif" text-anchor="${anchor}" fill="${escape(color)}" font-size="${size}">${escape(string)}</text>`;
  }
  function rect(x,y,w,h,fill,stroke='none',rx=0) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${escape(fill)}" stroke="${escape(stroke)}" rx="${rx}"/>`;
  }
  function circ(cx,cy,r,fill,stroke='none') {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${escape(fill)}" stroke="${escape(stroke)}"/>`;
  }
  function path(d,stroke='#34594e',fill='none',width=2) {
    return `<path d="${escape(d)}" stroke="${escape(stroke)}" fill="${escape(fill)}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }
  function arrow(x1,y1,x2,y2,color='#356752',width=2) {
    const length = Math.hypot(x2-x1,y2-y1);
    if (!length) return '';
    const dx=(x2-x1)/length, dy=(y2-y1)/length;
    const head = Math.min(length*.45, 6 + width);
    const hx=x2-head*dx, hy=y2-head*dy, wing=head*.5;
    return line(x1,y1,hx,hy,color,width)+path(`M${x2} ${y2} L${hx-wing*dy} ${hy+wing*dx} L${hx+wing*dy} ${hy-wing*dx} Z`,color,color,1);
  }
  {
  const green = '#27634e', orange = '#a74922', blue = '#285d91', ink = '#283c37', faint = '#d5e3da';
  const C = (label,value,result,description,choices,answer,why) =>
    choices ? {label,value,result,description,choices,answer,why} : {label,value,result,description};
  const t = (x,y,s,size=14,anchor='middle',color=ink) => txt(x,y,s,size,anchor,color);
  const h = (x1,y1,x2,y2,color=green,width=2,dash='') => line(x1,y1,x2,y2,color,width,dash);
  const note = s => t(200,190,s,13);
  const add = (id,title,control,prompt,cases,draw) => { EXP[id]={title,control,prompt,cases,draw}; };

  add(1,'Give three metals the same stretch','Wire material',
    'Try three example metals at the same 0.1% strain. Use the stiffness printed on each setting. What stress does the selected metal need?',[
    C('Brass · Y = 100 GPa',100,'100 MPa','The brass line reaches 100 MPa at a strain of 0.1%.'),
    C('Steel · Y = 200 GPa',200,'200 MPa','The steel line is twice as steep as the brass line and reaches 200 MPa at the same strain.',
      ['50 MPa','100 MPa','200 MPa'],2,'This sample of steel is twice as stiff as the brass. To give it the same small stretch takes twice as much stress: 2 × 100 = 200 MPa.'),
    C('Aluminium · Y = 70 GPa',70,'70 MPa','The aluminium line is less steep than the brass line and reaches 70 MPa at the same strain.',
      ['70 MPa','100 MPa','143 MPa'],0,'Use stress = stiffness × strain. The aluminium stiffness is 70/100 of the brass value. At the same strain its stress is 0.7 × 100 = 70 MPa.')
  ], c=>{
    const sy=v=>156-v*.54, ex=255;
    let s=arrow(58,156,338,156,ink)+arrow(58,156,58,24,ink)+t(64,18,'Stress (MPa)',14,'start');
    [0,100,200].forEach(v=>{s+=h(54,sy(v),60,sy(v),ink)+t(48,sy(v)+5,String(v),13,'end');});
    s+=h(ex,155,ex,42,'#899c96',1.5,'4 4')+t(ex,171,'0.1% strain');
    [[200,'Steel',blue],[100,'Brass',green],[70,'Aluminium',orange]].filter(([v])=>v===100||v===c.value).forEach(([v,n,col])=>{
      s+=h(58,156,ex,sy(v),col,v===c.value?4:1.6,v===c.value?'':'5 3')+
        t(ex+10,sy(v)+4,n,13,'start',col);
    });
    return s+circ(ex,sy(c.value),5,'#fff',ink)+note('Compare the heights at the dotted line.');
  });

  add(2,'Stop heating at the requested state','Final state',
    'Start with 10 g of ice at −10°C at ordinary air pressure. How much heat is needed to reach the chosen state?',[
    C('Steam at 100°C',4,'7,250 cal','Four highlighted stages end with all the boiling water converted to steam.'),
    C('Liquid water at 100°C',3,'1,850 cal','The highlighted path stops just as the liquid reaches 100°C, before boiling changes it into steam.',
      ['7,250 cal','1,850 cal','1,000 cal'],1,'Stop after warming the ice (50 cal), melting it (800 cal) and warming the water (1,000 cal). These add to 1,850 cal. The steam stage would use another 5,400 cal.'),
    C('Liquid water at 0°C',2,'850 cal','The path ends on the first flat section after all 10 g of ice have melted.',
      ['850 cal','800 cal','50 cal'],0,'The ice first warms through ten degrees: 10 × 0.5 × 10 = 50 cal. Melting it adds 10 × 80 = 800 cal. The final water is already at the requested temperature, so the total is 850 cal.')
  ],c=>{
    const points=[[59,150],[96,129],[169,129],[241,55],[337,55]];
    let s=arrow(51,161,365,161,ink)+arrow(51,161,51,27,ink)+t(55,18,'Temperature',13,'start');
    [[150,'−10°'],[129,'0°'],[55,'100°']].forEach(([y,n])=>{s+=t(44,y+4,n,13,'end');});
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1], [x,y]=points[i];s+=h(a,b,x,y,i<=c.value?orange:'#97aaa1',i<=c.value?5:2,i<=c.value?'':'5 4');
    }
    const [x,y]=points[c.value];
    return s+circ(x,y,6,'white',ink)+t(127,151,'melt',13)+t(288,44,'boil',13)+
      t(163,87,'warm water',13)+note('Stages in order; horizontal spacing is schematic.');
  });

  add(3,'Spread a fixed pull across a wire','Cross-sectional area',
    'In this example a 2 mm² wire stretches by 2 mm. Keep the length, material and pulling force fixed. How far does the changed wire stretch?',[
    C('2 mm²',2,'2 mm','The original wire stretches 2 mm beyond its unloaded end.'),
    C('4 mm²',4,'1 mm','The wider wire ends closer to its unloaded position, with 1 mm of stretch.',
      ['4 mm','2 mm','1 mm'],2,'Twice the area shares the same pull. The stress and the stretch both halve, giving 2 ÷ 2 = 1 mm.'),
    C('1 mm²',1,'4 mm','The narrower wire stretches 4 mm beyond its unloaded end.',
      ['1 mm','4 mm','2 mm'],1,'The area is half the original area. Each square millimetre carries twice the pull, so the extension doubles from 2 mm to 4 mm.')
  ],c=>{
    const thick=14*Math.sqrt(c.value), extension=4/c.value, end=223+extension*18;
    return rect(41,64,13,69,'#687e72')+h(223,54,223,158,ink,1.5,'4 4')+
      rect(53,96-thick/2,end-53,thick,'#b5d6c7',green,3)+arrow(end+4,96,end+51,96,orange,3)+
      t(74,44,'Same pull and unloaded length',14,'start')+t(end+27,80,'pull',13)+
      h(223,148,end,148,blue,3)+h(end,139,end,154,blue)+t((223+end)/2,169,extension+' mm',14)+
      t(67,140,'Area '+c.value+' mm²',14,'start')+note('Dotted line = unloaded end. Stretch is enlarged.');
  });

  add(4,'Add the two parallel branch currents','Supply frequency',
    'For this experiment, choose a fixed supply voltage that gives 3 A rms in each ideal branch at resonance. How large is the supply current after changing frequency, and which branch sets its direction?',[
    C('At resonance',1,'0 A','Equal 3 A capacitor and coil arrows point opposite ways. They cancel at the supply.'),
    C('Half the resonant frequency',.5,'4.5 A · coil dominates','The coil arrow is 6 A and the opposing capacitor arrow is 1.5 A. The remainder follows the coil.',
      ['4.5 A, coil dominates','4.5 A, capacitor dominates','7.5 A, branches add'],0,'At half the frequency the coil’s opposition halves, so its current doubles to 6 A. Capacitor current halves to 1.5 A. The currents oppose: 6 − 1.5 = 4.5 A, following the coil.'),
    C('Twice the resonant frequency',2,'4.5 A · capacitor dominates','The 6 A capacitor arrow outweighs the opposing 1.5 A coil arrow.',
      ['7.5 A, branches add','4.5 A, coil dominates','4.5 A, capacitor dominates'],2,'Doubling frequency doubles capacitor current to 6 A. The coil’s opposition doubles, halving its current to 1.5 A. Their difference is 4.5 A in the capacitor current’s direction.')
  ],c=>{
    const a=3*c.value,b=3/c.value,n=a-b;
    let s=h(41,91,355,91,'#91a29a',1.5,'4 4')+t(96,17,'Capacitor')+t(203,17,'Coil')+t(313,17,'Supply');
    s+=arrow(96,91,96,91-9*a,orange,4)+arrow(203,91,203,91+9*b,blue,4);
    s+=n===0?circ(313,91,4,green):arrow(313,91,313,91-9*n,green,4);
    return s+t(96,164,a+' A',15)+t(203,164,b+' A',15)+t(313,164,Math.abs(n)+' A',15)+note('Opposite current arrows cancel. Length shows rms size.');
  });

  add(5,'Compare the two ends of a diode','Voltage on the p-side',
    'In this example the n-side stays at +2.0 V. How does the strip with very few mobile charges change from its width with no applied voltage difference?',[
    C('+2.0 V',2,'Usual width','Both sides are at +2.0 V. The depletion layer has its usual zero-bias width.'),
    C('+2.3 V',2.3,'Narrower · forward bias','The central depletion layer narrows because p is 0.3 V above n.',
      ['Wider','Narrower','Same width'],1,'Compare the two sides: 2.3 − 2.0 = +0.3 V. The p-side is higher. This forward bias helps mobile charges approach the junction and narrows the depletion layer.'),
    C('+1.7 V',1.7,'Wider · reverse bias','The central depletion layer widens because p is 0.3 V below n.',
      ['Same width','Narrower','Wider'],2,'Both numbers have plus signs, yet 1.7 V is below 2.0 V. This reverse bias draws mobile charges away from the junction, widening the layer.')
  ],c=>{
    const w=c.value>2?26:c.value<2?90:54,l=200-w/2;
    let s=rect(35,60,165,69,'#f7d9c5',orange)+rect(200,60,165,69,'#dce9f7',blue)+
      rect(l,60,w,69,'#fbf7e4','#846d30')+t(93,45,'p: +'+c.value.toFixed(1)+' V',15)+t(307,45,'n: +2.0 V',15);
    [63,100,137].forEach(x=>{s+=circ(x,93,9,'white',orange)+t(x,98,'+',15,'middle',orange);});
    [263,300,337].forEach(x=>{s+=circ(x,93,9,blue)+t(x,98,'−',15,'middle','#fff');});
    return s+h(l,145,l+w,145,'#846d30',3)+t(200,168,'depletion layer',14)+note('Central strip width is shown schematically.');
  });

  add(6,'Nudge a particle near its balance point','Position after a nudge',
    'Use the force F = 2x² − 3x − 2. Positive force pushes right. Near x = −0.5, which way will the particle be pushed?',[
    C('x = −0.5',-.5,'Zero force','The particle sits exactly at −0.5 with zero force. The dashed line marks equilibrium.'),
    C('x = −0.6',-.6,'Right · towards equilibrium','A particle just left of −0.5 feels a rightward force of +0.52 in the given force units.',
      ['Left','Zero force','Right'],2,'At −0.6, (2x + 1)(x − 2) = (−0.2)(−2.6) = +0.52. The positive sign means a rightward push, back towards −0.5.'),
    C('x = −0.4',-.4,'Left · towards equilibrium','A particle just right of −0.5 feels a leftward force of −0.48 in the given force units.',
      ['Left','Right','Zero force'],0,'At −0.4, the first bracket is +0.2 and the second is −2.4. Their product is −0.48, giving a leftward push back towards −0.5.')
  ],c=>{
    const pos=v=>200+(v+.5)*820,x=pos(c.value);
    let s=arrow(26,123,374,123,ink)+h(200,49,200,150,green,2,'4 4')+t(200,32,'Equilibrium at −0.5',15);
    [-.6,-.5,-.4].forEach(v=>{const X=pos(v);s+=h(X,118,X,130,ink)+t(X,155,'−'+Math.abs(v).toFixed(1));});
    s+=circ(x,98,11,'#e7b482',orange);
    if(c.value!==-.5)s+=arrow(x,74,x+(c.value<-.5?66:-66),74,blue,3);
    return s+note('Ball = test position. Arrow = force after the nudge.');
  });

  add(7,'Look at the cut end of a wire','Wire diameter',
    'For this set of wires, a 2 mm diameter wire breaks at a load of 100 N. How much load can the same material support at the selected diameter?',[
    C('2 mm',2,'100 N','The original circular end and the dotted comparison circle coincide.'),
    C('3 mm',3,'225 N','The new circle encloses 2.25 times the original area, with a breaking load of 225 N.',
      ['150 N','225 N','300 N'],1,'The diameter grows by 3/2. Area grows by (3/2)² = 2.25, so the load needed to reach the same breaking stress is 2.25 × 100 = 225 N.'),
    C('1 mm',1,'25 N','The new circle encloses one quarter of the original area, with a breaking load of 25 N.',
      ['25 N','50 N','100 N'],0,'The diameter halves. A circle half as wide and half as tall has a quarter of the original area. Its breaking load is 100/4 = 25 N.')
  ],c=>{
    const r=19*c.value;
    return circ(129,95,r,'#bbd8c9',green)+'<circle cx="129" cy="95" r="38" fill="none" stroke="#283c37" stroke-width="2" stroke-dasharray="4 4"/>'+
      h(129-r,95,129+r,95,blue,2)+t(235,79,'Cut end',16,'start')+t(235,108,'Diameter: '+c.value+' mm',14,'start')+
      note('Dotted circle = original 2 mm diameter.');
  });

  add(8,'Lower a rubber ball into a lake','Required volume loss',
    'The bulk modulus is 9.1 × 10⁸ Pa. How deep in fresh water must the ball go to lose the selected fraction of its surface volume?',[
    C('0.10% loss',.1,'About 93 m','The ball is about 93 m below the lake surface for a 0.10% loss in volume.'),
    C('0.05% loss',.05,'About 46 m','The ball sits about halfway down to the original 93 m depth.',
      ['About 46 m','About 93 m','About 186 m'],0,'Half the fractional squeeze needs half the extra pressure. Each metre of this lake adds the same pressure, so the depth halves to about 46 m.'),
    C('0.20% loss',.2,'About 186 m','The ball sits near the 186 m level, twice its original depth.',
      ['About 93 m','About 186 m','About 372 m'],1,'A 0.20% loss needs twice the pressure for a 0.10% loss. The required depth therefore doubles: 2 × 92.9 ≈ 186 m.')
  ],c=>{
    const y=43+c.value/.2*112;
    let s=rect(83,43,222,126,'#dceef4')+h(83,43,305,43,blue,3)+t(194,29,'Lake surface',15);
    [0,50,100,150,200].forEach(n=>{const Y=43+n/186*112;s+=h(82,Y,95,Y,ink)+t(76,Y+4,n+' m',13,'end');});
    return s+h(192,45,192,y,'#537186',1.5,'3 3')+circ(192,y,8,'#e7aa63',orange)+
      t(211,y+4,Math.round(c.value/.1*92.857)+' m',14,'start')+note('Fresh water: each metre adds about 9,800 Pa.');
  });

  add(9,'Build the AC voltage triangle','Capacitor reactance',
    'In this example the source keeps the current at 1 A rms. The resistor is 12 Ω and the coil reactance is 7 Ω. When only the capacitor setting changes, what supply voltage is needed?',[
    C('7 Ω',7,'12 V rms','At resonance the opposing reactive voltages cancel and the supply arrow spans only the 12 V resistor drop.'),
    C('2 Ω',2,'13 V rms','The coil exceeds the capacitor by 5 V, so the supply arrow runs along the diagonal of a 12-by-5 voltage triangle.',
      ['17 V rms','12 V rms','13 V rms'],2,'At 1 A the coil drop is 7 V and the capacitor drop is 2 V. Their difference is 5 V. This is at right angles to the 12 V resistor drop, so the supply reads √(12² + 5²) = 13 V rms.'),
    C('16 Ω',16,'15 V rms','The capacitor exceeds the coil by 9 V. The resulting downward reactive arrow and the 12 V resistor arrow give a 15 V diagonal.',
      ['15 V rms','21 V rms','9 V rms'],0,'At 1 A the capacitor drop is 16 V. It outweighs the 7 V coil drop by 9 V. Combine that 9 V with the 12 V resistor drop using √(12² + 9²) = 15 V rms.')
  ],c=>{
    const net=7-c.value, endY=87-7*net;
    let s=t(200,23,'Voltage arrows (rms)',15)+arrow(65,87,237,87,ink,3)+t(144,net<0?72:113,'R: 12 V',14);
    if(net!==0) s+=arrow(237,87,237,endY,orange,3)+arrow(65,87,237,endY,blue,3)+
      t(251,(87+endY)/2+4,Math.abs(net)+' V '+(net>0?'coil':'capacitor'),13,'start');
    else s+=h(65,81,237,81,blue,2,'6 3')+t(237,60,'Net reactive drop: 0 V',13);
    return s+note('Blue = supply. Vertical = coil minus capacitor.');
  });

  add(10,'Hang the same wire on different worlds','Gravity',
    'For this example wire, use density 8,000 kg/m³ and breaking stress 400 million Pa. At the selected gravity, how long can it hang before its top reaches that stress?',[
    C('10 m/s²',10,'5 km','The limiting wire reaches 5 km at the reference gravity. Its full weight is supported at the top.'),
    C('5 m/s²',5,'10 km','A 10 km length reaches the same top stress because each metre now weighs half as much.',
      ['2.5 km','10 km','5 km'],1,'Each metre weighs half as much in this gravity. The top can support twice the original length: 2 × 5 km = 10 km.'),
    C('20 m/s²',20,'2.5 km','A 2.5 km length reaches the same top stress because each metre now weighs twice as much.',
      ['5 km','10 km','2.5 km'],2,'Each metre adds twice the weight to the top. It takes half as many metres to reach the breaking stress: 5/2 = 2.5 km.')
  ],c=>{
    const length=50/c.value, bottom=44+length*11.3;
    let s=rect(94,33,105,10,'#647a6d')+rect(144,43,8,bottom-43,'#b4c8bd',green)+t(212,47,'Fixed support',14,'start');
    [2.5,5,7.5,10].forEach(k=>{const y=44+k*11.3;s+=h(91,y,104,y,ink)+t(84,y+5,k+' km',13,'end');});
    return s+h(115,bottom,159,bottom,blue,2,'4 3')+arrow(248,78,248,78+2*c.value,orange,3)+
      t(261,88,'gravity',13,'start')+note('Uniform wire. Each piece supports the wire below it.');
  });

  add(11,'Read two thermometer scales','Faulty thermometer reading',
    'The faulty thermometer marks freezing at 10 and boiling at 75. What Celsius temperature corresponds to the selected reading?',[
    C('60',60,'About 77°C','The liquid columns reach the same height at faulty 60 and approximately 77°C.'),
    C('42.5',42.5,'50°C','Both columns end halfway between the freezing and boiling lines.',
      ['42.5°C','50°C','65°C'],1,'42.5 is 32.5 divisions above the faulty freezing mark. That covers 32.5/65 = 1/2 of the whole span. Halfway from 0°C to 100°C is 50°C.'),
    C('23',23,'20°C','Both columns end one fifth of the way above their freezing marks.',
      ['20°C','23°C','35°C'],0,'Remove the faulty starting mark: 23 − 10 = 13. That is 13/65 = 1/5 of the full span. One fifth of 100 Celsius degrees is 20°C.')
  ],c=>{
    const deg=(c.value-10)*100/65,Y=149-deg*1.12;
    let s=t(109,21,'Faulty scale')+t(280,21,'Celsius scale');
    [[116,'75','10'],[275,'100°C','0°C']].forEach(([x,hi,lo])=>{
      s+=rect(x-8,33,16,125,'#f0f2eb',ink,7)+rect(x-4,Y,8,159-Y,'#b85136')+circ(x,159,11,'#b85136',ink)+
        t(x-16,42,hi,13,'end')+t(x-16,153,lo,13,'end');
    });
    return s+h(128,Y,263,Y,green,1.5,'4 4')+t(196,Y-6,c.value+' ↔ '+Math.round(deg)+'°C',13)+
      note('Equal heights mean equal temperatures.');
  });

  add(12,'Mix warm water with very cold ice','Starting warm-water mass',
    'Keep 2 kg of ice at −20°C. Add water at 20°C and let it settle in an insulated vessel. How much liquid water remains?',[
    C('5 kg of warm water',5,'6 kg of liquid','The mixture finishes with 6 kg of liquid water and 1 kg of ice at 0°C.'),
    C('3 kg of warm water',3,'3.5 kg of liquid','The mixture finishes with 3.5 kg of liquid water and 1.5 kg of ice at 0°C.',
      ['5 kg','4 kg','3.5 kg'],2,'Cooling the 3 kg of water to 0°C releases 60 kcal. Warming the ice to 0°C uses 20 kcal. The other 40 kcal melts 40/80 = 0.5 kg, giving 3 + 0.5 = 3.5 kg of liquid.'),
    C('10 kg of warm water',10,'12 kg of liquid','The final vessel contains all 12 kg as water, a little above 0°C.',
      ['12 kg','11 kg','10 kg'],0,'The 10 kg of warm water could release 200 kcal on cooling to 0°C. Warming and melting both kilograms of ice takes 20 + 160 = 180 kcal. All the ice melts, giving 12 kg of water. The leftover 20 kcal warms it to about 1.7°C.')
  ],c=>{
    const melted=Math.min(2,(20*c.value-20)/80),liq=c.value+melted,ice=2-melted;
    let s=path('M64 47 L69 147 Q70 154 79 154 H218 Q227 154 228 147 L233 47',ink,'none',3);
    const waterTop=150-7*liq;
    s+=rect(74,waterTop,150,150-waterTop,'#b6dfea')+h(74,waterTop,224,waterTop,blue,2);
    if(ice>0){const w=20*Math.sqrt(ice);s+=rect(130,waterTop-w*.1,w,w,'#f0faff',blue,3);}
    return s+t(251,83,'Liquid: '+liq+' kg',15,'start',blue)+t(251,112,'Ice: '+ice+' kg',14,'start')+
      note(ice?'Ice and liquid remain together at 0°C.':'All the ice has melted; water reaches about 1.7°C.');
  });

  add(13,'Widen the path carrying heat','Rod radius',
    'At radius r this rod melts 0.1 g of ice per second. Keep its length, material and end temperatures fixed. What is the new melting rate?',[
    C('r',1,'0.1 g/s','The reference rod delivers enough heat to melt 4 g of ice in 40 seconds.'),
    C('1.5r',1.5,'0.225 g/s','A wider circular cross-section carries more heat and melts 9 g in 40 seconds.',
      ['0.15 g/s','0.225 g/s','0.3 g/s'],1,'The new circular area is 1.5 × 1.5 = 2.25 times the old one. Heat delivered per second and ice melted per second both grow by that factor: 0.1 × 2.25 = 0.225 g/s.'),
    C('r/2',.5,'0.025 g/s','A narrower rod carries less heat and melts 1 g in 40 seconds.',
      ['0.05 g/s','0.2 g/s','0.025 g/s'],2,'Halving the radius leaves one quarter of the conducting area. The heat rate falls to one quarter, so the melting rate is 0.1/4 = 0.025 g/s.')
  ],c=>{
    const d=26*c.value, grams=4*c.value*c.value;
    return rect(34,53,50,82,'#eedac5',orange,4)+t(59,152,'steam')+
      rect(84,88-d/2,157,d,'#d6b895',orange)+arrow(106,88,217,88,orange,3)+
      rect(242,58,35,64,'#d4e9f3',blue,4)+t(258,151,'ice')+
      path('M304 95 L307 147 H362 L365 95',ink,'none',2)+rect(309,146-4*grams,51,4*grams,'#84c3d5')+
      t(336,80,'meltwater',13)+note('After 40 s: '+grams+' g of ice has melted.');
  });

  add(14,'Change the extra path for heat','Bent rod conductivity',
    'Use example end temperatures A = 120°C and B = 0°C to give the paper’s 120°C difference. Keep both rods’ dimensions fixed. How much of the drop occurs between P and Q?',[
    C('Same as straight rod',1,'45°C','Two parallel paths connect P and Q. The straight and bent routes carry heat across the same 45°C drop.'),
    C('Three times as conductive',3,'30°C','Heat flows more easily through the bent path. P and Q differ by 30°C.',
      ['30°C','60°C','75°C'],0,'Call the straight P–Q resistance R. The bent path originally had 1.5R; tripling conductivity cuts it to 0.5R. In parallel, R and 0.5R give R/3. The outside pieces together have R, so PQ gets (1/3)/(1 + 1/3) = 1/4 of 120°C, or 30°C.'),
    C('One third as conductive',1/3,'54°C','Less heat can use the bent path. The temperature difference across P and Q rises to 54°C.',
      ['15°C','54°C','90°C'],1,'The bent path’s resistance triples from 1.5R to 4.5R. Beside the straight R path, their combined resistance is (R × 4.5R)/(R + 4.5R) = 9R/11. The outside pieces add R. PQ gets 9/20 of the 120°C drop, or 54°C.')
  ],c=>{
    const drop=c.value===3?30:c.value===1?45:54, ratio=1.5/c.value;
    let s=h(39,119,359,119,green,6)+path('M118 119 V64 H282 V119',orange,'none',4)+
      arrow(152,64,247,64,orange,c.value===3?6:c.value===1?3:2)+arrow(157,119,239,119,green,4)+
      t(200,40,'Bent path: '+ratio+'R',14)+t(197,146,'Straight path: R',13);
    [[39,'A',39],[118,'P',103],[282,'Q',298],[359,'B',359]].forEach(([x,n,labelX])=>{s+=circ(x,119,5,ink)+t(labelX,105,n,15);});
    return s+t(40,145,'120°C',13)+t(360,145,'0°C',13)+
      note('P = '+((120+drop)/2)+'°C     •     Q = '+((120-drop)/2)+'°C');
  });

  add(15,'Choose the starting energy level','Starting level',
    'Every hydrogen jump ends at level 2. Using the paper’s rounded first Lyman wavelength of 1216 Å, what wavelength does the chosen jump produce?',[
    C('Level 4',4,'4,864 Å','The jump from 4 to 2 gives the second Balmer line at 4,864 Å with the supplied reference value.'),
    C('Level 3',3,'About 6,566 Å','The shorter energy drop from 3 to 2 produces a longer wavelength, about 6,566 Å.',
      ['3,648 Å','About 6,566 Å','4,864 Å'],1,'For 3 → 2 the energy-gap factor is 1/4 − 1/9 = 5/36. The given Lyman jump has factor 3/4. Wavelength grows when the gap shrinks, so use 1216 × (3/4)/(5/36) ≈ 6,566 Å.'),
    C('Level 6',6,'4,104 Å','The larger energy drop from 6 to 2 gives a shorter wavelength of 4,104 Å.',
      ['7,296 Å','4,104 Å','2,432 Å'],1,'For 6 → 2 the gap factor is 1/4 − 1/36 = 2/9. Compare this with 3/4 for the given Lyman line. The wavelength is 1216 × (3/4)/(2/9) = 4,104 Å.')
  ],c=>{
    const levels=[[6,36],[4,59],[3,87],[2,163]], y=levels.find(([n])=>n===c.value)[1];
    let s=t(58,20,'Energy levels',14,'start');
    levels.forEach(([n,Y])=>{s+=h(66,Y,313,Y,n===c.value||n===2?green:'#91a198',n===c.value||n===2?3:1.5)+t(53,Y+5,'n='+n,13,'end');});
    return s+circ(189,y,5,blue)+arrow(189,y+6,189,158,blue,3)+
      t(207,(y+163)/2,c.value+' → 2',15,'start',blue)+note('Levels sketched to show the relative energy gaps.');
  });
}


{
  const deep='#34594e', cool='#217059', warm='#a8572b', grid='#9cad9e';
  EXP[16] = {
  "title": "Pass the first overlapping pulse pair through a different gate",
  "control": "Gate between A, B and C",
  "prompt": "What are C’s three levels while A alone, then both, then B alone are high?",
  "cases": [
    {
      "label": "OR",
      "value": 0,
      "result": "1, 1, 1",
      "description": "The A pulse starts first. The B pulse begins before A falls. C stays high across both pulses and their overlap."
    },
    {
      "label": "XOR",
      "value": 1,
      "result": "1, 0, 1",
      "description": "With A alone and B alone, C is high. During their overlap C drops low.",
      "choices": [
        "1, 1, 1",
        "0, 1, 0",
        "1, 0, 1"
      ],
      "answer": 2,
      "why": "XOR switches on for exactly one high input. During the middle interval both inputs are high, so only the middle level changes from the OR trace."
    },
    {
      "label": "AND",
      "value": 2,
      "result": "0, 1, 0",
      "description": "C has one short high pulse only where A and B overlap.",
      "choices": [
        "0, 1, 0",
        "1, 0, 1",
        "1, 1, 1"
      ],
      "answer": 0,
      "why": "AND needs two high inputs together. The overlap is the only interval that supplies both, so the output pulse is narrower than either input pulse."
    }
  ]
,
  draw(c){
    const bitsA = [0,1,1,0,0], bitsB = [0,0,1,1,0];
    const output = bitsA.map((a,i) => c.value===0 ? Number(a || bitsB[i]) : c.value===1 ? Number(a!==bitsB[i]) : Number(a && bitsB[i]));
    const x = i => 55 + 62*i;
    const trace = (bits,base,ink) => {
      let d = 'M '+x(0)+' '+(base-21*bits[0]);
      bits.forEach((b,i)=>{ d += ' V '+(base-21*b)+' H '+x(i+1); });
      return path(d,ink,'none',3);
    };
    return [1,2,3,4].map(i=>line(x(i),18,x(i),164,grid,1,'3 4')).join('')
      + txt(25,50,'A',15)+trace(bitsA,54,cool)+txt(25,99,'B',15)+trace(bitsB,103,warm)
      +txt(25,148,'C',15)+trace(output,152,deep)+txt(x(1)+31,183,'A only',13)
      +txt(x(2)+31,183,'Both',13)+txt(x(3)+31,183,'B only',13);
  }
};

  EXP[17] = {
  "title": "Move away from the resonant frequency",
  "control": "Operating frequency",
  "prompt": "What peak current flows with the same 20 V peak source, 30 Ω resistor, 10 mH coil and 0.1 mF capacitor?",
  "cases": [
    {
      "label": "0.80 × f₀",
      "value": 0.8,
      "result": "0.659 A",
      "description": "At 0.80 times resonance, the coil reactance is 8 Ω. The capacitor reactance is 12.5 Ω, leaving 4.5 Ω of net capacitive reactance."
    },
    {
      "label": "0.50 × f₀",
      "value": 0.5,
      "result": "0.596 A",
      "description": "At half resonance, the coil contributes 5 Ω and the capacitor contributes 20 Ω. The larger difference lowers the current.",
      "choices": [
        "0.667 A",
        "0.596 A",
        "0.333 A"
      ],
      "answer": 1,
      "why": "At resonance both reactances are 10 Ω. Halving the frequency gives 5 Ω and 20 Ω. The 15 Ω difference and 30 Ω resistor give Z = √(30² + 15²) ≈ 33.54 Ω. The peak current is 20/33.54 ≈ 0.596 A."
    },
    {
      "label": "1.25 × f₀",
      "value": 1.25,
      "result": "0.659 A",
      "description": "The coil now contributes 12.5 Ω and the capacitor 8 Ω. The net effect is inductive, with the same magnitude as for 0.80 times resonance.",
      "choices": [
        "0.824 A",
        "0.667 A",
        "0.659 A"
      ],
      "answer": 2,
      "why": "The two reactances swap their 0.80-times-resonance values. Their difference changes from −4.5 Ω to +4.5 Ω. Squaring it gives the same impedance, so the current amplitude stays at 0.659 A."
    }
  ]
,
  draw(c){
    const u=c.value, xl=10*u, xc=10/u;
    const a=55, b=205, y=165, scale=5.8;
    const coilTop = y-xl*scale, capTop=y-xc*scale;
    return txt(199,19,'Reactance at the selected frequency',15)
      +line(35,y,365,y,grid)+rect(a,coilTop,63,y-coilTop,'#b9dace',deep,4)
      +rect(b,capTop,63,y-capTop,'#f0d2b1',warm,4)
      +txt(a+32,coilTop-8,xl+' Ω',15)+txt(b+32,capTop-8,xc+' Ω',15)
      +txt(a+32,188,'Coil',14)+txt(b+32,188,'Capacitor',14)
      +line(282,capTop,307,capTop,warm,1.5,'3 3')+line(a+73,coilTop,307,coilTop,cool,1.5,'3 3')
      +line(308,capTop,308,coilTop,deep,2)+txt(351,(capTop+coilTop)/2+5,Math.abs(xl-xc)+' Ω',14);
  }
};

  EXP[18] = {
  "title": "Tilt the impedance triangle",
  "control": "Phase angle",
  "prompt": "In this series RL circuit R stays at 10 Ω. What inductive reactance gives the selected phase angle?",
  "cases": [
    {
      "label": "45°",
      "value": 45,
      "result": "10 Ω",
      "description": "The 45° triangle has a horizontal resistance side and a vertical reactance side of equal length."
    },
    {
      "label": "30°",
      "value": 30,
      "result": "5.77 Ω",
      "description": "The resultant makes a shallower angle. The vertical reactance side is shorter than the 10 Ω base.",
      "choices": [
        "17.32 Ω",
        "5.77 Ω",
        "10 Ω"
      ],
      "answer": 1,
      "why": "With resistance along the base and reactance along the height, Xₗ/R = tan φ. Thus Xₗ = 10 tan 30° ≈ 5.77 Ω. A smaller angle needs a smaller height."
    },
    {
      "label": "60°",
      "value": 60,
      "result": "17.32 Ω",
      "description": "The resultant rises more steeply. The reactance side is longer than the 10 Ω base.",
      "choices": [
        "17.32 Ω",
        "8.66 Ω",
        "5.77 Ω"
      ],
      "answer": 0,
      "why": "Xₗ = R tan φ = 10 tan 60° = 10√3 ≈ 17.32 Ω. The vertical side now exceeds the base, as expected for an angle above 45°."
    }
  ]
,
  draw(c){
    const angle=c.value, rad=angle*Math.PI/180;
    const ox=95, by=160, right=180, top=by-85*Math.tan(rad), label=(10*Math.tan(rad)).toFixed(angle===45?0:2);
    const ex=ox+32*Math.cos(rad), ey=by-32*Math.sin(rad);
    return path('M '+ox+' '+by+' H '+right+' V '+top+' Z','#587567','#e4f0e9',2)
      +line(ox,by,right,by,cool,4)+line(right,by,right,top,warm,4)
      +path('M '+(ox+32)+' '+by+' A 32 32 0 0 0 '+ex+' '+ey,deep,'none',1.5)
      +txt(ox+42,by-12,angle+'°',13)+txt((ox+right)/2,185,'R = 10 Ω',14)
      +txt(right+14,(by+top)/2+3,'Xₗ = '+label+' Ω',15,'start')
      +path('M '+(right-8)+' '+by+' v -8 h 8',deep,'none',1);
  }
};

  EXP[19] = {
  "title": "Let the force act for longer",
  "control": "Elapsed time",
  "prompt": "The force points along the motion and obeys F = K/v with K = 12 W. How much work does it do in the selected time?",
  "cases": [
    {
      "label": "4 s",
      "value": 4,
      "result": "48 J",
      "description": "Power stays at 12 W. Four seconds of this power encloses an area of 48 J on the power-time graph."
    },
    {
      "label": "2 s",
      "value": 2,
      "result": "24 J",
      "description": "The same 12 W acts for half as long as in the starting case. The shaded area halves.",
      "choices": [
        "48 J",
        "96 J",
        "24 J"
      ],
      "answer": 2,
      "why": "Multiplying F by v cancels v, giving constant power K = 12 J/s. In 2 s the force supplies 12 × 2 = 24 J even if the speed changes."
    },
    {
      "label": "6 s",
      "value": 6,
      "result": "72 J",
      "description": "The 12 W line has the same height, but its shaded interval extends to 6 s.",
      "choices": [
        "72 J",
        "48 J",
        "144 J"
      ],
      "answer": 0,
      "why": "The force supplies 12 J each second. Six seconds gives 12 × 6 = 72 J. On a power-time graph, work is the area under the line."
    }
  ]
,
  draw(c){
    const x=t=>63+45*t, y=65, bottom=157;
    return arrow(58,bottom,365,bottom,deep,2)+arrow(63,161,63,33,deep,2)
      +rect(x(0)+2,y+1,45*c.value-2,bottom-y-2,'#dcece4')
      +line(x(0),y,x(6.4),y,cool,2.5)+line(x(c.value),y,x(c.value),bottom,cool,2,'4 4')
      +txt(26,69,'12 W',14)+txt(67,20,'Power',14,'start')
      +[0,2,4,6].map(t=>line(x(t),bottom,x(t),bottom+4,deep,1)+txt(x(t),180,t+' s',13)).join('')
      +txt((x(0)+x(c.value))/2,115,12*c.value+' J',16);
  }
};

  EXP[20] = {
  "title": "Change the wire’s cross-section",
  "control": "Second wire’s area",
  "prompt": "The reference wire of area A breaks at 80 N. Use equal breaking stress and negligible wire weight. What load breaks the second wire?",
  "cases": [
    {
      "label": "A/2",
      "value": 0.5,
      "result": "40 N",
      "description": "The second wire has half the reference cross-sectional area and supports half its breaking load."
    },
    {
      "label": "A/4",
      "value": 0.25,
      "result": "20 N",
      "description": "The second wire has one quarter of the reference area. The circular face has half the reference diameter.",
      "choices": [
        "20 N",
        "40 N",
        "5 N"
      ],
      "answer": 0,
      "why": "Breaking load = breaking stress × area. Each unit of area can carry the same load as before. One quarter of 80 N is 20 N. The area ratio is already given, so it need not be squared."
    },
    {
      "label": "2A",
      "value": 2,
      "result": "160 N",
      "description": "The second wire has twice the reference area, so twice the reference force produces the same breaking stress.",
      "choices": [
        "80 N",
        "320 N",
        "160 N"
      ],
      "answer": 2,
      "why": "Holding breaking stress fixed, doubling the area doubles the load at failure: 80 × 2 = 160 N. Equal Young’s modulus on its own would only describe elastic stiffness."
    }
  ]
,
  draw(c){
    const r1=32,r2=r1*Math.sqrt(c.value);
    return txt(195,22,'Cut across the wire',15)+circ(112,91,r1,'#dbe9e2',deep)
      +circ(280,91,r2,'#cee2d6',deep)+line(112-r1,91,112+r1,91,deep,1.5,'3 3')
      +line(280-r2,91,280+r2,91,deep,1.5,'3 3')
      +txt(112,155,'Area A',15)+txt(280,155,'Area '+c.label,15)
      +txt(112,180,'80 N at failure',14)+txt(280,180,c.result+' at failure',14);
  }
};

  EXP[21] = {
  "title": "Change the vest thickness",
  "control": "Vest thickness relative to the shirt",
  "prompt": "Keep the measured temperatures at 30°C, 25°C and 22°C and keep the areas equal. What ratio kᵥ : kₛ would give steady heat flow?",
  "cases": [
    {
      "label": "Same thickness",
      "value": 1,
      "result": "3 : 5",
      "description": "The vest drops 5°C while the shirt drops 3°C. Their widths are equal and the two layers carry the same heat per second."
    },
    {
      "label": "Twice as thick",
      "value": 2,
      "result": "6 : 5",
      "description": "The vest is twice the width of the shirt along the direction of heat flow. Its face temperatures are still 30°C and 25°C.",
      "choices": [
        "3 : 10",
        "6 : 5",
        "5 : 6"
      ],
      "answer": 1,
      "why": "For the same heat current, kᵥ × 5/(2d) = kₛ × 3/d. Multiply through by 2d to give 5kᵥ = 6kₛ. The thicker vest must conduct better to give the same thermometer readings."
    },
    {
      "label": "Half as thick",
      "value": 0.5,
      "result": "3 : 10",
      "description": "The vest is half the shirt thickness, while the 5°C and 3°C drops are held fixed.",
      "choices": [
        "6 : 5",
        "10 : 3",
        "3 : 10"
      ],
      "answer": 2,
      "why": "The same 5°C drop now occurs over half the distance. Equating the two heat rates gives kᵥ × 5/(d/2) = kₛ × 3/d, hence 10kᵥ = 3kₛ."
    }
  ]
,
  draw(c){
    const shirtWidth=93, x1=56, x2=x1+shirtWidth*c.value, x3=x2+shirtWidth;
    const y=t=>140-(t-22)*9;
    return rect(x1,43,x2-x1,105,'#f4dec4')+rect(x2,43,x3-x2,105,'#d9e9e0')
      +line(x1,43,x1,149,deep,1)+line(x2,43,x2,149,deep,1)+line(x3,43,x3,149,deep,1)
      +path('M '+x1+' '+y(30)+' L '+x2+' '+y(25)+' L '+x3+' '+y(22),deep,'none',3)
      +[[x1,30],[x2,25],[x3,22]].map(([x,t])=>circ(x,y(t),4,deep)+txt(x,y(t)-10,t+'°C',13)).join('')
      +txt((x1+x2)/2,171,'Vest',15)+txt((x2+x3)/2,171,'Shirt',15)
      +txt(196,22,'Temperature from skin to coat',15);
  }
};

  EXP[22] = {
  "title": "Decide where the water finishes",
  "control": "Final temperature",
  "prompt": "Mix steam at 100°C with 2 g of ice at 0°C in an insulated vessel at normal pressure. How much steam leaves all the water at the selected temperature?",
  "cases": [
    {
      "label": "0°C, just melted",
      "value": 0,
      "result": "0.250 g",
      "description": "The ice just melts. The condensed steam cools all the way to 0°C and supplies 640 cal per gram."
    },
    {
      "label": "50°C",
      "value": 50,
      "result": "0.441 g",
      "description": "The melted ice warms to 50°C. The steam condenses at 100°C and its water then cools only to 50°C.",
      "choices": [
        "0.481 g",
        "0.441 g",
        "0.250 g"
      ],
      "answer": 1,
      "why": "The 2 g of ice needs 2 × (80 + 50) = 260 cal to melt and warm. Each gram of steam supplies 540 + 50 = 590 cal by condensing and cooling. The required mass is 260/590 ≈ 0.441 g."
    },
    {
      "label": "100°C, just condensed",
      "value": 100,
      "result": "0.667 g",
      "description": "The melted ice warms to 100°C. The condensed steam stays at 100°C and gives only its heat of condensation.",
      "choices": [
        "0.667 g",
        "0.563 g",
        "0.296 g"
      ],
      "answer": 0,
      "why": "The ice takes 2 × (80 + 100) = 360 cal. Each gram of steam releases 540 cal as it condenses, with no further cooling. Required steam = 360/540 = 2/3 g. Here the ice mass stays fixed at 2 g."
    }
  ]
,
  draw(c){
    const x=t=>65+2.68*t, end=x(c.value);
    const travel=(a,b,y,color)=>Math.abs(a-b)>1?arrow(a,y,b,y,color,3):circ(a,y,5,color);
    return txt(199,20,'Two paths to the same final temperature',15)
      +txt(64,51,'Ice melts',13,'middle',cool)+txt(334,100,'Steam condenses',13,'middle',warm)
      +travel(x(0),end,69,cool)+travel(x(100),end,118,warm)
      +line(x(0),151,x(100),151,deep,2)+[0,50,100].map(t=>line(x(t),146,x(t),156,deep)+txt(x(t),177,t+'°C',14)).join('')
      +line(end,60,end,152,deep,1,'3 4')+circ(end,69,4,cool)+circ(end,118,4,warm);
  }
};

  EXP[23] = {
  "title": "Stretch the distance between hot and cold",
  "control": "Rod length",
  "prompt": "The ends of a uniform rod stay at 25°C and 125°C. What is the magnitude of its steady temperature gradient?",
  "cases": [
    {
      "label": "50 cm",
      "value": 50,
      "result": "2°C/cm",
      "description": "The temperature rises by 100°C over 50 cm. The line goes from 25°C at the cold end to 125°C at 50 cm."
    },
    {
      "label": "25 cm",
      "value": 25,
      "result": "4°C/cm",
      "description": "The same 100°C change takes place over only 25 cm, giving a steeper temperature line.",
      "choices": [
        "0.25°C/cm",
        "1°C/cm",
        "4°C/cm"
      ],
      "answer": 2,
      "why": "The rise is still 125 − 25 = 100°C. Divide by the new length: 100/25 = 4°C/cm. Halving the length doubles the temperature change per centimetre."
    },
    {
      "label": "100 cm",
      "value": 100,
      "result": "1°C/cm",
      "description": "The 100°C rise is spread over 100 cm, so the temperature line is shallower.",
      "choices": [
        "1°C/cm",
        "4°C/cm",
        "2°C/cm"
      ],
      "answer": 0,
      "why": "The difference at the two ends remains 100°C. Spreading it across 100 cm gives 100/100 = 1°C/cm. Conductivity is needed for heat flow, but the gradient follows directly from the end readings."
    }
  ]
,
  draw(c){
    const x=cm=>66+2.77*cm, y=t=>158-0.86*t;
    return arrow(61,158,363,158,deep,2)+arrow(66,162,66,30,deep,2)+txt(67,19,'Temperature (°C)',14,'start')
      +[25,125].map(t=>line(61,y(t),71,y(t),deep,1)+txt(54,y(t)+4,t,13,'end')).join('')
      +line(x(0),y(25),x(c.value),y(125),warm,3.5)+circ(x(c.value),y(125),4,warm)
      +line(x(c.value),y(125),x(c.value),158,grid,1.5,'4 4')
      +[0,25,50,100].map(t=>line(x(t),158,x(t),163,deep,1)+txt(x(t),182,t+' cm',13)).join('');
  }
};

  EXP[24] = {
  "title": "Move from resonance in either direction",
  "control": "Frequency relative to resonance",
  "prompt": "At resonance both reactances are 12 Ω. At the selected frequency, what is the capacitor reactance divided by the coil reactance?",
  "cases": [
    {
      "label": "2f₀",
      "value": 2,
      "result": "1/4",
      "description": "At twice resonance the coil reaches 24 Ω and the capacitor falls to 6 Ω. The capacitor-to-coil ratio is one quarter."
    },
    {
      "label": "0.5f₀",
      "value": 0.5,
      "result": "4",
      "description": "At half resonance the coil falls to 6 Ω and the capacitor rises to 24 Ω.",
      "choices": [
        "1/4",
        "4",
        "2"
      ],
      "answer": 1,
      "why": "Halving the frequency halves the coil reactance to 6 Ω and doubles the capacitor reactance to 24 Ω. Divide in the requested order: 24/6 = 4."
    },
    {
      "label": "3f₀",
      "value": 3,
      "result": "1/9",
      "description": "At three times resonance the coil reaches 36 Ω while the capacitor falls to 4 Ω.",
      "choices": [
        "1/3",
        "9",
        "1/9"
      ],
      "answer": 2,
      "why": "The coil reactance grows by a factor of 3 while the capacitor reactance shrinks by 3. Dividing the new capacitor reactance by the new coil reactance gives 4/36 = 1/9."
    }
  ]
,
  draw(c){
    const x=f=>57+89*f, y=r=>158-2.55*r;
    function curve(fn,ink){let d='';for(let n=0;n<=94;n++){let f=.35+n*(3.2-.35)/94;d+=(n?' L ':'M ')+x(f)+' '+y(fn(f));}return path(d,ink,'none',2.5);}
    const f=c.value;
    return arrow(54,158,363,158,deep,2)+arrow(57,161,57,26,deep,2)
      +txt(57,17,'Reactance (Ω)',14,'start')+txt(211,24,'Coil',14,'start',cool)+txt(277,24,'Capacitor',14,'start',warm)
      +[12,24,36].map(v=>line(53,y(v),61,y(v),deep,1)+txt(48,y(v)+4,v,13,'end')).join('')
      +curve(f=>12*f,cool)+curve(f=>12/f,warm)
      +line(x(f),40,x(f),158,grid,1,'3 3')+circ(x(f),y(12*f),4,cool)+circ(x(f),y(12/f),4,warm)
      +[.5,1,2,3].map(v=>line(x(v),158,x(v),163,deep,1)+txt(x(v),183,v+'f₀',13)).join('');
  }
};

  EXP[25] = {
  "title": "Find the length of metal A",
  "control": "Measured total expansion",
  "prompt": "A 20 cm all-A rod expands by 0.075 cm, and an all-B rod by 0.045 cm under the same warming. How much of the composite rod is A?",
  "cases": [
    {
      "label": "0.0600 cm",
      "value": 0.06,
      "result": "10 cm",
      "description": "A and B each occupy half the 20 cm composite rod. Its expansion is midway between the all-B and all-A values."
    },
    {
      "label": "0.0525 cm",
      "value": 0.0525,
      "result": "5 cm",
      "description": "A fills the first quarter of the composite rod, leaving three quarters for B.",
      "choices": [
        "15 cm",
        "5 cm",
        "10 cm"
      ],
      "answer": 1,
      "why": "All B would give 0.045 cm. The observed extra expansion is 0.0525 − 0.045 = 0.0075 cm, one quarter of the full 0.030 cm difference. A therefore occupies one quarter of 20 cm, or 5 cm."
    },
    {
      "label": "0.0675 cm",
      "value": 0.0675,
      "result": "15 cm",
      "description": "A fills three quarters of the rod. Its measured expansion is closer to the all-A value.",
      "choices": [
        "5 cm",
        "10 cm",
        "15 cm"
      ],
      "answer": 2,
      "why": "The extra expansion above all B is 0.0675 − 0.045 = 0.0225 cm. Divide by 0.030 to get 0.75. Three quarters of the 20 cm rod is 15 cm."
    }
  ]
,
  draw(c){
    const t=(c.value-.045)/.030,x=48,w=300,end=x+w*t;
    return txt(198,23,'Composite rod before warming',15)
      +rect(x,45,w*t,42,'#c4dfd1',deep,1)+rect(end,45,w*(1-t),42,'#f0d6b9',warm,1)
      +txt((x+end)/2,72,'A',16)+txt((end+x+w)/2,72,'B',16)
      +txt(x,111,'0 cm',13)+txt(end,111,Math.round(20*t)+' cm',14)+txt(x+w,111,'20 cm',13)
      +txt(198,141,'Total expansion (cm)',14)+line(x,163,x+w,163,deep,2)
      +circ(end,163,5,warm)+txt(x,186,'0.045',13)+txt(x+w,186,'0.075',13)
      +txt(end,186,c.value.toFixed(4),13);
  }
};

  EXP[26] = {
  "title": "Compress the same ball",
  "control": "Pressure increase",
  "prompt": "A 100 atm pressure increase shrinks the ball’s volume by 0.01%. With the bulk modulus fixed, what fractional volume change does the selected pressure produce, expressed as a percentage?",
  "cases": [
    {
      "label": "100 atm",
      "value": 100,
      "result": "0.010% decrease",
      "description": "Pressure acts inward on every surface. A volume-change scale marks one hundredth of a percent."
    },
    {
      "label": "25 atm",
      "value": 25,
      "result": "0.0025% decrease",
      "description": "The pressure increase is a quarter as large. The scale marks a quarter of the original small volume decrease.",
      "choices": [
        "0.0025%",
        "0.040%",
        "0.025%"
      ],
      "answer": 0,
      "why": "Volume strain = pressure increase / bulk modulus. The material stays the same, so 25/100 of the pressure change gives 25/100 of 0.01%, or 0.0025%."
    },
    {
      "label": "200 atm",
      "value": 200,
      "result": "0.020% decrease",
      "description": "The inward pressure doubles and the small volume decrease doubles. The ball outline is schematic.",
      "choices": [
        "0.005%",
        "0.020%",
        "0.20%"
      ],
      "answer": 1,
      "why": "Double the pressure change at constant bulk modulus and the fractional volume decrease doubles. Twice 0.01% is 0.02%, or two parts in ten thousand."
    }
  ]
,
  draw(c){
    const cx=112,cy=92,r=36,extra=10+0.11*c.value;
    let arrows='';for(const rad of [0,Math.PI/2,Math.PI,3*Math.PI/2]){let cs=Math.cos(rad),sn=Math.sin(rad);arrows+=arrow(cx+(r+extra)*cs,cy+(r+extra)*sn,cx+(r+4)*cs,cy+(r+4)*sn,cool,2.5);}
    const x=227, edge=x+126*c.value/200;
    return circ(cx,cy,r,'#dae9df',deep)+arrows+txt(cx,183,'Applied pressure',14)
      +txt(289,55,'Volume decrease',15)+line(x,104,353,104,deep,2)
      +[0,1,2].map(i=>line(x+63*i,99,x+63*i,109,deep,1)).join('')
      +txt(x,127,'0%',13)+txt(353,127,'0.02%',13)+circ(edge,104,5,warm)
      +txt(289,156,(c.value/100*0.01).toFixed(c.value===25?4:3)+'%',16);
  }
};

  EXP[27] = {
  "title": "Swap the upper gate only",
  "control": "Gate in the upper branch",
  "prompt": "Keep the lower NAND gate and the final AND. What output pattern will you see for inputs 00, 01, 10 and 11, in that order?",
  "cases": [
    {
      "label": "OR",
      "value": 0,
      "result": "0, 1, 1, 0",
      "description": "The upper OR output and lower NAND output are simultaneously high only for inputs 01 and 10."
    },
    {
      "label": "AND",
      "value": 1,
      "result": "0, 0, 0, 0",
      "description": "The upper AND and lower NAND always produce opposite values. Their outputs meet at the last AND.",
      "choices": [
        "0, 1, 1, 0",
        "1, 1, 1, 1",
        "0, 0, 0, 0"
      ],
      "answer": 2,
      "why": "For 11 the upper AND is 1 and the lower NAND is 0. For every other pair their values swap. One input to the last AND is therefore always 0."
    },
    {
      "label": "NOR",
      "value": 2,
      "result": "1, 0, 0, 0",
      "description": "The upper NOR is high only for 00. For that input the lower NAND is high too.",
      "choices": [
        "1, 0, 0, 0",
        "0, 0, 0, 1",
        "1, 0, 0, 1"
      ],
      "answer": 0,
      "why": "NOR accepts only 00, and NAND also accepts 00. Every other row gives a zero in the upper branch, shutting off the final AND."
    }
  ]
,
  draw(c){
    const upper=['OR','AND','NOR'][c.value], bits=[0,1,2,3].map(i=>{const a=i>>1,b=i&1;const upperBit=c.value===0?(a|b):c.value===1?(a&b):1-(a|b);return upperBit & (1-(a&b));});
    const gate=(x,y,label)=>rect(x,y,71,34,'#e3eee8',deep,6)+txt(x+35.5,y+22,label,14);
    return txt(39,44,'A',15)+txt(39,100,'B',15)+line(51,40,123,40,deep)+line(51,96,123,96,deep)
      +path('M 77 40 V 84 H 123',deep)+path('M 90 96 V 52 H 123',deep)
      +circ(77,40,3,deep)+circ(90,96,3,deep)+gate(123,29,upper)+gate(123,76,'NAND')
      +path('M 194 46 H 216 V 60 H 240',deep)+path('M 194 93 H 216 V 81 H 240',deep)
      +gate(240,53,'AND')+line(311,70,338,70,deep)+txt(351,75,'Y',15)
      +[0,1,2,3].map(i=>txt(93+i*74,149,['00','01','10','11'][i],14)+txt(93+i*74,178,bits[i],16,'middle',cool)).join('')
      +txt(51,149,'AB',13)+txt(51,178,'Y',13);
  }
};

  EXP[28] = {
  "title": "Compare the slope of a wire’s graph",
  "control": "Stress at strain 4 × 10⁻⁴",
  "prompt": "Keep the marked strain fixed. Given the marked stress, what is Young’s modulus of the wire?",
  "cases": [
    {
      "label": "8 × 10⁷ Pa",
      "value": 8,
      "result": "2 × 10¹¹ Pa",
      "description": "The straight elastic line passes through strain 4 × 10⁻⁴ and stress 8 × 10⁷ Pa."
    },
    {
      "label": "4 × 10⁷ Pa",
      "value": 4,
      "result": "1 × 10¹¹ Pa",
      "description": "The marked point drops to half the reference stress for the same strain. The line is shallower.",
      "choices": [
        "1 × 10¹¹ Pa",
        "4 × 10¹¹ Pa",
        "1 × 10³ Pa"
      ],
      "answer": 0,
      "why": "Divide stress by strain: (4 × 10⁷)/(4 × 10⁻⁴) = 1 × 10¹¹ Pa. With the same strain, half the stress means half the stiffness."
    },
    {
      "label": "12 × 10⁷ Pa",
      "value": 12,
      "result": "3 × 10¹¹ Pa",
      "description": "The marked point rises to 12 × 10⁷ Pa at unchanged strain. The steeper line represents a stiffer wire.",
      "choices": [
        "3 × 10³ Pa",
        "3 × 10¹¹ Pa",
        "1.5 × 10¹¹ Pa"
      ],
      "answer": 1,
      "why": "Young’s modulus = (12 × 10⁷)/(4 × 10⁻⁴). Divide 12 by 4 and subtract −4 from 7 to get 3 × 10¹¹ Pa."
    }
  ]
,
  draw(c){
    const x=t=>73+46*t,y=s=>156-8.3*s,px=x(4),py=y(c.value);
    return txt(70,20,'Stress (×10⁷ Pa)',14,'start')+arrow(68,156,361,156,deep,2)+arrow(73,159,73,35,deep,2)
      +[4,8,12].map(v=>line(69,y(v),77,y(v),deep,1)+txt(63,y(v)+4,v,13,'end')).join('')
      +[0,2,4].map(v=>line(x(v),156,x(v),161,deep,1)+txt(x(v),177,v,13)).join('')
      +line(73,156,px,py,cool,3)+line(73,py,px,py,grid,1.5,'4 3')+line(px,py,px,156,grid,1.5,'4 3')
      +circ(px,py,4,cool)+txt(255,194,'Strain (×10⁻⁴)',14);
  }
};

  EXP[29] = {
  "title": "Read two thermometer scales",
  "control": "Celsius temperature",
  "prompt": "Water freezes at 39°W and boils at 239°W on this linear scale. What does it read at the selected Celsius temperature?",
  "cases": [
    {
      "label": "39°C",
      "value": 39,
      "result": "117°W",
      "description": "The marked temperature is 39 Celsius degrees above freezing. The same height corresponds to 117°W."
    },
    {
      "label": "25°C",
      "value": 25,
      "result": "89°W",
      "description": "At one quarter of the way from freezing to boiling, the W reading is one quarter of its 200-degree span above 39°W.",
      "choices": [
        "50°W",
        "89°W",
        "64°W"
      ],
      "answer": 1,
      "why": "Every Celsius degree adds two W degrees because the interval from 39 to 239°W spans 100°C. The rise is 2 × 25 = 50 W degrees. Add the freezing reading: 39 + 50 = 89°W."
    },
    {
      "label": "−10°C",
      "value": -10,
      "result": "19°W",
      "description": "The selected temperature lies below the freezing mark on both scales, even though the W reading stays positive.",
      "choices": [
        "−20°W",
        "29°W",
        "19°W"
      ],
      "answer": 2,
      "why": "Going 10 Celsius degrees below freezing subtracts 20 W degrees. Start from 39°W at freezing and subtract 20 to get 19°W."
    }
  ]
,
  draw(c){
    const y=t=>153-1.12*t,mark=y(c.value);
    function thermo(x,title){ return txt(x,18,title,14)+rect(x-5,32,10,139,'#f6f9f6',deep,4)+rect(x-3,mark,6,170-mark,'#c15d45')+circ(x,173,8,'#c15d45',deep); }
    return thermo(122,'Celsius')+thermo(263,'W scale')+line(130,mark,255,mark,warm,1.5,'4 3')
      +[0,100].map(t=>line(111,y(t),132,y(t),deep,1.4)+line(253,y(t),274,y(t),deep,1.4)
       +txt(101,y(t)+5,t+'°C',13,'end')+txt(282,y(t)+5,(39+2*t)+'°W',13,'start')).join('')
      +txt(193,mark-7,c.value+'°C = '+(39+2*c.value)+'°W',13,'middle',warm);
  }
};

  EXP[30] = {
  "title": "Change the battery in both diode circuits",
  "control": "Signed supply voltage",
  "prompt": "Keep the four ideal diodes and 4 Ω resistors as drawn. What are the magnitudes of the battery currents in A and B, in that order?",
  "cases": [
    {
      "label": "+8 V",
      "value": 8,
      "result": "4 A, 2 A",
      "description": "With the positive terminal on the left, both branches of A conduct. Only the upper branch of B conducts."
    },
    {
      "label": "+4 V",
      "value": 4,
      "result": "2 A, 1 A",
      "description": "The forward branches are unchanged at the lower voltage. A has two conducting paths of 1 A each, while B has one.",
      "choices": [
        "1 A, 2 A",
        "2 A, 1 A",
        "4 A, 2 A"
      ],
      "answer": 1,
      "why": "Across a conducting path, I = 4 V/4 Ω = 1 A. In A, two branches each draw 1 A. In B only the upper branch draws 1 A."
    },
    {
      "label": "−8 V",
      "value": -8,
      "result": "0 A, 2 A",
      "description": "The positive battery terminal moves to the right. Both branches in A are blocked. The lower branch in B conducts toward the left.",
      "choices": [
        "0 A, 2 A",
        "4 A, 2 A",
        "0 A, 0 A"
      ],
      "answer": 0,
      "why": "Reversing the battery blocks both diodes in A. In B it blocks the top diode but forward-biases the lower diode. That path carries |−8|/4 = 2 A. Magnitude means its size regardless of direction."
    }
  ]
,
  draw(c){
    function circuit(left,b){
      const west=left+9,east=left+164,diode=left+54,res=left+97,v=c.value;
      const branchCurrent=Math.abs(v)/4;
      const totalCurrent=b ? branchCurrent : (v>0 ? 2*branchCurrent : 0);
      let d=txt(left+85,20,'Circuit '+(b?'B':'A')+' · '+totalCurrent+' A',15)+line(west,52,west,146,deep)+line(east,52,east,146,deep);
      [52,94].forEach((y,j)=>{const rev=b&&j===1,enabled=rev?(v<0):(v>0),col=enabled?cool:'#84948a',sign=rev?-1:1;
        d+=line(west,y,diode-10,y,col,2)+line(diode+10,y,res,y,col,2)+line(res+32,y,east,y,col,2)
          +path('M '+(diode-8*sign)+' '+(y-8)+' L '+(diode+7*sign)+' '+y+' L '+(diode-8*sign)+' '+(y+8)+' Z',col,'#f9fbf8',2)
          +line(diode+8*sign,y-9,diode+8*sign,y+9,col,2)
          +path('M '+res+' '+y+' l 4 -5 l 5 10 l 5 -10 l 5 10 l 5 -10 l 5 10 l 3 -5',col,'none',2);
        const arrowLength=9*branchCurrent;
        if(enabled)d+=arrow(left+24+(sign<0?arrowLength:0),y-12,left+24+(sign>0?arrowLength:0),y-12,cool,1.7);
      });
      const x=left+87;
      d+=line(west,146,x-4,146,deep)+line(x+4,146,east,146,deep)
        +line(x-4,146-(v>0?12:6),x-4,146+(v>0?12:6),deep,2)
        +line(x+4,146-(v<0?12:6),x+4,146+(v<0?12:6),deep,2)
        +txt(x-17,136,v>0?'+':'−',13)+txt(x+17,136,v<0?'+':'−',13)
        +txt(x,174,'Supply '+c.label,14);
      return d;
    }
    return circuit(10,false)+circuit(214,true)+txt(200,195,'Each resistor is 4 Ω. Arrows show current.',13);
  }
};
}


{
// Diagram helpers for the experiments on questions 31–45.
const ink = '#29463d', green = '#21745a', blue = '#346b95', hot = '#b65336', pale = '#e4eee8', gold = '#99621e';
function original(label, value, result, description) {
  return {label, value, result, description};
}
function prediction(label, value, result, description, choices, answer, why) {
  return {label, value, result, description, choices, answer, why};
}
function trace(x, y, w, height, fn, color) {
  let d = '';
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    d += (i ? ' L' : 'M') + (x + w * u).toFixed(2) + ' ' + (y - height * fn(u)).toFixed(2);
  }
  return path(d, color, 'none', 3);
}
function twoLanes(name1, name2, fn1, fn2, foot) {
  const x = 97, w = 275;
  let art = txt(83,61,name1,14,'end',blue) + txt(83,132,name2,14,'end',green);
  for (let i = 0; i <= 4; i++) art += line(x+w*i/4,20,x+w*i/4,164,'#ccd6ce',1,'3 4');
  art += line(x,58,x+w,58,ink,1) + line(x,129,x+w,129,ink,1);
  art += trace(x,58,w,27,fn1,blue) + trace(x,129,w,27,fn2,green);
  return art + txt(200,188,foot,14);
}
function resistor(x, y, w, label) {
  return rect(x,y-8,w,16,'#fcf7e8',ink,2) + txt(x+w/2,y+27,label,14);
}
const cycle = t => Math.sin(2*Math.PI*t);
EXP[31] = {
  title:'Which wave peaks first?', control:'Capacitive reactance', prompt:'How will the current peak line up with the supply voltage peak?',
  cases:[
    original('25 Ω',25,'Current leads','The current crests earlier than the voltage in each cycle. The two traces are scaled to equal height to compare their timing.'),
    prediction('10 Ω',10,'Peaks coincide','The two crests line up on the same vertical line.', ['Current peaks earlier','Both peak together','Current peaks later'],1,'The coil and capacitor each have 10 Ω of reactance. Their timing effects cancel, leaving the resistor, whose voltage peaks with the current.'),
    prediction('2.5 Ω',2.5,'Current lags','The current crests later than the supply voltage.', ['Current peaks later','Both peak together','Current peaks earlier'],0,'The coil has 10 Ω while the capacitor has 2.5 Ω. The coil wins by 7.5 Ω. Its effect makes the current peak later.')
  ],
  draw(c) {
    const angle = Math.atan((10-c.value)/20);
    return txt(200,16,'R = 20 Ω   •   Coil reactance = 10 Ω',13)
      + twoLanes('Voltage','Current',cycle,u=>Math.sin(2*Math.PI*u-angle),'Both waves scaled to the same peak height   •   time →');
  }
};
EXP[32] = {
  title:'Replace the last logic gate',control:'Final gate',prompt:'As C switches from 0 to 1, what two values will the output X show?',
  cases:[
    original('AND',0,'0 then 1','A and B give 1 at the upper OR gate. The final AND then follows C as C switches from 0 to 1.'),
    prediction('OR',1,'1 then 1','The replaced final OR stays high during both positions of C.', ['0 then 1','1 then 0','1 then 1'],2,'A = 1 and B = 0 make the upper OR output 1. A final OR with a 1 already at its upper input gives 1 for either value of C.'),
    prediction('XOR',2,'1 then 0','The final XOR changes from high to low when C switches on.', ['1 then 0','0 then 1','1 then 1'],0,'The upper OR still sends 1. XOR switches on when its two inputs differ. With C = 0 the pair is 1,0; with C = 1 the pair is 1,1.')
  ],
  draw(c) {
    const names=['AND','OR','XOR'], outputs=['0 → 1','1 → 1','1 → 0'];
    let art=txt(200,22,'A and B stay fixed. C switches once.',14);
    art+=txt(19,67,'A = 1',14,'start')+txt(19,103,'B = 0',14,'start')+line(63,62,98,62)+line(63,98,98,98);
    art+=path('M88 54 Q105 80 88 106 Q139 109 160 80 Q138 54 88 54 Z',green,pale,2)+txt(123,85,'OR',14);
    art+=line(160,80,202,80)+line(202,80,202,102)+line(202,102,222,102);
    art+=txt(79,148,'C: 0 → 1',14,'middle')+line(119,144,193,144)+line(193,144,193,128)+line(193,128,222,128);
    art+=rect(222,91,61,48,'#edf2fa',blue,8)+txt(252,121,names[c.value],15,'middle',blue)+arrow(284,115,307,115);
    art+=txt(345,111,'X',14)+txt(345,134,outputs[c.value],17,'middle',green);
    return art;
  }
};
EXP[33] = {
  title:'Two currents, two heating rates',control:'Steady DC current',prompt:'Two identical resistors are switched on for the same whole number of AC cycles. What will the ratio of heat from DC to heat from AC be?',
  cases:[
    original('2 A',2,'2 : 1','A steady 2 A heats the first resistor twice as much as the sine wave of peak 2 A heats the other.'),
    prediction('1 A',1,'1 : 2','The DC trace sits halfway up the height of the AC peak. DC now supplies half the heat from AC.', ['1 : 1','1 : 2','1 : 4'],1,'Heating uses current squared. For steady 1 A the square is 1. For the sine of peak 2 A the mean square is 2²/2 = 2. The identical resistors give 1 : 2.'),
    prediction('√2 A',Math.SQRT2,'1 : 1','The steady line is at the effective heating current of the AC sine wave.', ['2 : 1','1 : 2','1 : 1'],2,'The AC effective current is 2/√2 = √2 A. With that same steady current through the other identical resistor, equal times give equal heat.')
  ],
  draw(c) {
    return twoLanes('Steady DC','AC sine',()=>c.value/2,cycle,'Same current scale    •    AC peak = 2 A');
  }
};
EXP[34] = {
  title:'Share the same pulling load',control:'Identical parallel wires',prompt:'At what total pull will the wires reach their breaking limit?',
  cases:[
    original('2 wires',2,'2F','Two equally taut wires carry the hanging load together. At the limit each carries F.'),
    prediction('1 wire',1,'F','The single wire alone holds the suspended load and reaches its limit at F.', ['F','2F','F/2'],0,'A single wire carries the entire pull. Its own limit is F, so the load at breaking is F.'),
    prediction('3 wires',3,'3F','The load is spread equally over three wires. Each reaches its single-wire limit F.', ['F/3','2F','3F'],2,'Each wire carries one third of the total. All three reach F together at a total pull of 3 × F.')
  ],
  draw(c) {
    let a=rect(70,25,260,10,'#7d9187')+rect(70,116,260,11,ink);
    for (let j=0;j<c.value;j++) {
      const x=200+(j-(c.value-1)/2)*79;
      a+=line(x,35,x,116,blue,4)+arrow(x+12,99,x+12,62,green,3)+txt(x+23,78,'F',14,'start',green);
    }
    return a+arrow(200,128,200,164,hot,3)+txt(200,187,'Pull supported: '+c.result,15,'middle',hot);
  }
};
EXP[35] = {
  title:'Which stiffness are you measuring?',control:'Test on the same elastic solid',prompt:'Which modulus describes how this solid responds to the applied forces?',
  cases:[
    original('Pull two ends',0,'Young’s modulus','Opposite end faces move apart. The measured strain is the fractional increase in length.'),
    prediction('Squeeze all faces',1,'Bulk modulus','Equal pressure presses on every face of the same solid block, shrinking its volume.', ['Young’s modulus','Bulk modulus','Shear modulus'],1,'All faces experience the same added pressure. Measure the fractional loss of volume. Pressure increase divided by that fraction gives the bulk modulus. This test can also be done on a gas.'),
    prediction('Slide the top face',2,'Shear modulus','The bottom stays fixed while a sideways force slides the top. The block leans over.', ['Bulk modulus','Young’s modulus','Shear modulus'],2,'The sideways force changes the angle between the sides. Shear modulus compares the sideways force per area with that angular distortion. The diagram exaggerates the small change.')
  ],
  draw(c) {
    let a=txt(200,23,'Same solid block • deformation exaggerated',14);
    a+=path('M140 60 H260 V138 H140 Z','#9caea2','none',1);
    if(c.value===0) a+=rect(124,65,152,68,'#daebe4',green)+arrow(120,99,77,99,hot)+arrow(279,99,323,99,hot);
    if(c.value===1) {
      a+=rect(155,70,90,57,'#daebe4',green);
      a+=arrow(80,99,150,99,hot)+arrow(320,99,250,99,hot)+arrow(200,33,200,65,hot)+arrow(200,169,200,133,hot);
    }
    if(c.value===2) a+=path('M140 138 H260 L283 60 H163 Z',green,'#daebe4',2)+arrow(198,48,272,48,hot,3)+line(122,143,277,143,ink,4);
    return a+txt(200,186,c.result,16,'middle',green);
  }
};
EXP[36] = {
  title:'Move the voltmeter leads',control:'Voltmeter connection',prompt:'With the supply and all three components unchanged, what voltage will the meter read?',
  cases:[
    original('Coil and capacitor',0,'0 V RMS','The voltmeter spans both the coil and capacitor. Their equal and opposite AC voltages cancel.'),
    prediction('Capacitor alone',1,'200 V RMS','The leads now touch only the capacitor. The series current remains 8 A.', ['0 V RMS','200 V RMS','240 V RMS'],1,'The current remains 240/30 = 8 A at resonance. Across the capacitor alone the meter sees 8 × 25 = 200 V RMS.'),
    prediction('Resistor alone',2,'240 V RMS','Only the resistor is between the leads. It carries the series current of 8 A.', ['240 V RMS','0 V RMS','200 V RMS'],0,'The 30 Ω resistor carries 8 A RMS. Multiplying gives 8 × 30 = 240 V RMS. At series resonance this is also the supply voltage.')
  ],
  draw(c) {
    const ends=[[145,340],[258,340],[55,145]][c.value], center=(ends[0]+ends[1])/2;
    let a=line(45,91,345,91)+line(45,91,45,162)+line(345,91,345,162)+line(45,162,345,162);
    a+=resistor(73,91,50,'30 Ω')+rect(166,81,73,15,'white')+path('M166 91 Q174 65 182 91 Q190 65 198 91 Q206 65 214 91 Q222 65 230 91 L239 91',ink,'none',2)+txt(200,120,'25 Ω',14);
    a+=rect(279,78,13,28,'white')+line(279,76,279,106)+line(291,76,291,106)+txt(285,120,'25 Ω',14);
    a+=circ(194,162,14,'white',ink)+txt(194,167,'~',18)+txt(194,195,'240 V RMS',13);
    for (const x of ends) a+=line(x,91,x,44,blue,2)+circ(x,91,3,blue);
    return a+line(ends[0],44,ends[1],44,blue,2)+circ(center,44,14,'white',blue)+txt(center,49,'V',15,'middle',blue)+txt(center,20,c.result,14,'middle',blue);
  }
};
EXP[37] = {
  title:'Change the semiconductor’s thickness',control:'Sample thickness',prompt:'How many holes will this pure semiconductor sample contain?',
  cases:[
    original('1 mm',1,'6 × 10¹² holes','A pure semiconductor sample with 1 cm square faces and 1 mm thickness holds six trillion holes.'),
    prediction('0.5 mm',0.5,'3 × 10¹² holes','The two faces keep their area, but the slab becomes half as thick and holds half as many holes.', ['6 × 10¹² holes','3 × 10¹¹ holes','3 × 10¹² holes'],2,'Halving only the thickness halves the volume. The same number of holes per cubic metre gives half of 6 × 10¹², which is 3 × 10¹² holes.'),
    prediction('3 mm',3,'1.8 × 10¹³ holes','The slab is three times as thick. With the same density it contains three times as many holes.', ['1.8 × 10¹³ holes','6 × 10¹³ holes','2 × 10¹² holes'],0,'The face area and carrier density stay fixed. Three times the thickness gives 3 × (6 × 10¹²) = 1.8 × 10¹³ holes.')
  ],
  draw(c) {
    const h=11*c.value;
    let a=path('M93 90 L152 54 L291 54 L232 90 Z',green,'#d7ebe3',2);
    a+=path('M93 90 L232 90 L232 '+(90+h)+' L93 '+(90+h)+' Z',green,'#9bc9b3',2);
    a+=path('M232 90 L291 54 L291 '+(54+h)+' L232 '+(90+h)+' Z',green,'#a8d2bc',2);
    a+=txt(183,43,'1 cm × 1 cm face',15)+line(304,54,304,54+h,blue,2)+line(299,54,309,54,blue)+line(299,54+h,309,54+h,blue);
    a+=txt(318,63+h/2,c.label,14,'start',blue)+txt(200,154,'Hole density = 6 × 10¹⁹ per m³',14);
    return a+txt(200,180,c.result,16,'middle',green);
  }
};
EXP[38] = {
  title:'Give the hot arm a different area',control:'Area of the left arm',prompt:'What steady temperature will the junction reach?',
  cases:[
    original('Same area',1,'50°C','The four arms conduct equally well, with left 100°C, right 0°C and both vertical ends at 50°C.'),
    prediction('Double area',2,'60°C','The wider left arm carries more heat per degree, pulling the centre above 50°C.', ['50°C','60°C','75°C'],1,'Double area lets the hot arm carry twice as much heat per degree. Count the 100°C end twice: (100 + 100 + 0 + 50 + 50)/5 = 60°C.'),
    prediction('Half area',0.5,'About 43°C','The narrower left arm supplies less heat per degree, so the centre falls below 50°C.', ['25°C','50°C','About 43°C'],2,'Give the hot arm half a share: (0.5 × 100 + 0 + 50 + 50)/(0.5 + 1 + 1 + 1) = 150/3.5 ≈ 42.9°C. Length and material stay the same.')
  ],
  draw(c) {
    const cx=200, cy=97, arm=56;
    let a=line(cx-arm,cy,cx,cy,hot,12*c.value)+line(cx,cy,cx+arm,cy,blue,12)+line(cx,cy-arm,cx,cy+arm,'#a9b09a',12);
    a+=txt(110,103,'100°C',15,'middle',hot)+txt(286,103,'0°C',15,'middle',blue)+txt(cx,26,'50°C',15)+txt(cx,176,'50°C',15);
    a+=circ(cx,cy,8,'#f2d99b',ink)+line(cx+8,cy-7,cx+29,cy-28,ink,1)+txt(cx+32,cy-29,c.result,15,'start',green);
    return a;
  }
};
EXP[39] = {
  title:'See which half-cycles reach the output',control:'Ideal rectifier configuration',prompt:'Keep the output meter leads in the same positions. What signed DC voltage will the meter average over one full cycle?',
  cases:[
    original('Positive half-wave',0,'+3.18 V','The positive half of the 10 V peak sine passes, followed by a flat zero interval.'),
    prediction('Positive full-wave',1,'+6.37 V','Both input half-cycles emerge as positive lobes with 10 V peaks.', ['+6.37 V','+3.18 V','+7.07 V'],0,'Each half now contributes a positive lobe. The mean doubles from 10/π to 20/π ≈ 6.37 V.'),
    prediction('Negative half-wave',2,'−3.18 V','The diode is reversed. Only the negative half of the original sine passes.', ['0 V','−3.18 V','−6.37 V'],1,'Reversing the diode passes one negative lobe and blocks the positive half. Its mean has the same size as before and the opposite sign: −10/π ≈ −3.18 V.')
  ],
  draw(c) {
    const avg=[1/Math.PI,2/Math.PI,-1/Math.PI][c.value];
    const fn=u=>{const y=cycle(2*u); return c.value===0?Math.max(0,y):c.value===1?Math.abs(y):Math.min(0,y);};
    let a=line(62,91,365,91,ink,1)+line(62,28,62,153,ink,1)+txt(51,48,'+10 V',13,'end')+txt(51,96,'0 V',13,'end')+txt(51,146,'−10 V',13,'end');
    a+=trace(62,91,300,50,fn,blue)+line(62,91-50*avg,362,91-50*avg,hot,2,'7 5');
    return a+txt(200,178,'Dashed line: cycle mean = '+c.result,15,'middle',hot);
  }
};
EXP[40] = {
  title:'Can the Zener hold the load at 5 V?',control:'Supply voltage',prompt:'What current will the 1 kΩ load draw?',
  cases:[
    original('10 V',10,'5 mA','A 10 V supply sends 10 mA through the 500 Ω resistor. It splits into 5 mA in the load and 5 mA in the Zener.'),
    prediction('6 V',6,'4 mA','The Zener branch is off. All 4 mA from the 6 V source goes through the load.', ['5 mA','2 mA','4 mA'],2,'Holding 5 V would leave only (6 − 5)/500 = 2 mA for a load needing 5 mA. The Zener therefore stays off, and the two resistors carry 6/1,500 A = 4 mA.'),
    prediction('12 V',12,'5 mA','The Zener conducts the extra current, keeping 5 V across the load.', ['5 mA','7 mA','12 mA'],0,'The source now sends (12 − 5)/500 = 14 mA. The load still takes 5/1,000 = 5 mA, leaving 9 mA for the Zener.')
  ],
  draw(c) {
    const off=c.value===6, load=off?4:5, source=off?4:2*(c.value-5), iz=source-load;
    let a=line(57,61,338,61)+line(57,151,338,151)+line(57,61,57,151)+line(219,61,219,151)+line(338,61,338,151);
    a+=resistor(108,61,44,'500 Ω')+circ(57,106,17,'white',ink)+txt(57,102,'+',12)+txt(57,119,'−',12)+txt(23,110,c.label,14);
    a+=rect(327,87,22,39,'#f8f3dc',ink,2)+txt(371,110,'1 kΩ',13);
    const zcol=off?'#919d95':green;
    a+=rect(206,91,26,29,'white')+path('M207 118 L219 94 L231 118 Z',zcol,'none',2)+path('M205 90 L210 94 H229 L234 98',zcol,'none',2);
    a+=txt(196,114,'5 V rating',13,'end',ink)+arrow(73,38,146,38,blue,2)+txt(111,27,source+' mA',14,'middle',blue);
    a+=txt(222,175,off?'Zener off':'Zener: '+iz+' mA',13,'middle',zcol)+txt(331,175,'Load: '+load+' mA',14,'middle',green)+circ(219,61,3,ink);
    return a;
  }
};
EXP[41] = {
  title:'Change resistance at resonance',control:'Series resistance',prompt:'At the same resonance and 100 V peak supply, what peak current will flow?',
  cases:[
    original('20 Ω',20,'5 A peak','At resonance a 100 V voltage peak drives 5 A through 20 Ω.'),
    prediction('10 Ω',10,'10 A peak','The current crest grows to twice its original height while its timing stays the same.', ['2.5 A peak','10 A peak','7.07 A peak'],1,'At series resonance the coil and capacitor cancel. Halving the resistance doubles the peak from 5 A to 100/10 = 10 A.'),
    prediction('40 Ω',40,'2.5 A peak','The current crest shrinks to half its original height.', ['2.5 A peak','5 A peak','10 A peak'],0,'The same 100 V peak acts across twice the original resistance. The new current peak is 100/40 = 2.5 A.')
  ],
  draw(c) {
    let a=line(59,91,365,91,ink,1)+line(59,24,59,153,ink,1);
    a+=txt(49,39,'10 A',13,'end')+txt(49,95,'0 A',13,'end')+txt(49,152,'−10 A',13,'end');
    a+=trace(59,91,301,56,u=>(10/c.value)*cycle(u),green);
    return a+circ(59+301/4,91-56*10/c.value,4,hot)+txt(200,178,'Peak current: '+c.result+'    •    time →',15);
  }
};
EXP[42] = {
  title:'Stretch one 60 cm wire',control:'Strain',prompt:'What length will be added to the original 60 cm wire?',
  cases:[
    original('1%',1,'0.6 cm','The end moves 0.6 cm beyond the original length. The picture exaggerates only the extension.'),
    prediction('0.1%',0.1,'0.06 cm','The far end shifts only one tenth as much as in the original case.', ['0.6 cm','0.06 cm','0.006 cm'],1,'0.1% means 0.001 of the starting length. The added length is 0.001 × 60 = 0.06 cm, or 0.6 mm.'),
    prediction('1.5%',1.5,'0.9 cm','The far end moves one and a half times as far as with a 1% strain.', ['1.5 cm','0.09 cm','0.9 cm'],2,'1.5% means 1.5/100 of the original length. The extension is 0.015 × 60 = 0.9 cm.')
  ],
  draw(c) {
    const left=62,end=235,stretched=end+45*c.value;
    let a=txt(200,24,'Same 60 cm wire in each row',14)+rect(left,59,end-left,12,'#9fafa6')+rect(left,107,end-left,12,green)+rect(end,107,stretched-end,12,hot);
    a+=line(end,47,end,152,ink,1,'4 3')+line(stretched,103,stretched,151,hot,1);
    a+=txt(15,70,'Before',13,'start')+txt(15,118,'After',13,'start')+txt(200,180,'Extra length (magnified): '+c.result,15,'middle',hot);
    return a;
  }
};
EXP[43] = {
  title:'Time a rising wave’s first crest',control:'Frequency',prompt:'Starting at a rising zero crossing, how long until the first positive peak?',
  cases:[
    original('100 Hz',100,'2.5 ms','A 100 Hz sine wave reaches its first crest at 2.5 milliseconds.'),
    prediction('50 Hz',50,'5 ms','At 50 Hz the first crest moves right to 5 milliseconds.', ['1.25 ms','5 ms','10 ms'],1,'50 cycles per second means one cycle takes 1/50 s = 20 ms. The first crest comes a quarter-cycle later, at 5 ms.'),
    prediction('200 Hz',200,'1.25 ms','At 200 Hz the first crest moves left to 1.25 milliseconds.', ['1.25 ms','2.5 ms','5 ms'],0,'At 200 Hz a cycle lasts 5 ms. The positive peak occurs a quarter of that time after the rising zero, so 5/4 = 1.25 ms.')
  ],
  draw(c) {
    const x=44, w=314, peak=x+w*25/c.value;
    let a=line(x,92,361,92,ink,1)+line(x,37,x,146,ink,1)+trace(x,92,w,42,u=>cycle(u*c.value/100),blue);
    for(let t=0;t<=10;t+=5) a+=line(x+w*t/10,142,x+w*t/10,149,ink)+txt(x+w*t/10,165,t+' ms',13);
    a+=circ(peak,50,4,hot)+line(peak,55,peak,141,hot,1,'4 4')+txt(peak,37,'First crest',13,'middle',hot);
    return a+txt(200,188,'Time from rising zero: '+c.result,14);
  }
};
EXP[44] = {
  title:'Change one of two parallel heat paths',control:'Second block’s conductivity',prompt:'The original K and 2K parallel pair takes 2 s. How long will this pair take for the same heat?',
  cases:[
    original('2K',2,'2 s','The K and 2K blocks sit side by side. Both span the same hot and cold ends. The original 9 s end-to-end run supplies the heat quantity for comparison.'),
    prediction('K',1,'3 s','The two parallel blocks now carry equal heat rates. Their combined rate is two thirds of the original.', ['1 s','3 s','4 s'],1,'Call the first block’s heat per second one unit. The original pair carried 1 + 2 = 3 units/s for 2 s, or 6 units. Two K blocks carry 2 units/s, taking 6/2 = 3 s.'),
    prediction('3K',3,'1.5 s','The second block carries three times the first block’s rate. Their combined rate exceeds the original.', ['1.5 s','2/3 s','3 s'],0,'The fixed heat quantity is 6 units on this scale. The K and 3K paths now carry 1 + 3 = 4 units/s together. The time falls to 6/4 = 1.5 s.')
  ],
  draw(c) {
    let a=txt(200,25,'Same heat quantity and end temperatures',14)+rect(42,61,18,91,hot)+rect(341,61,18,91,blue);
    a+=rect(60,65,281,35,'#e5eef5',blue)+rect(60,109,281,35,'#e7f0e7',green);
    a+=txt(77,88,c.label,15,'start')+txt(77,133,'K',15,'start')+arrow(137,82,244,82,blue,3*c.value)+arrow(137,126,244,126,green,3);
    return a+txt(52,172,'Hot',14,'middle',hot)+txt(350,172,'Cold',14,'middle',blue)+txt(205,172,'Time: '+c.result,15);
  }
};
EXP[45] = {
  title:'Pass 4,000 W through a different area',control:'Cross-sectional area',prompt:'What temperature difference must drive the same total heat rate through the copper?',
  cases:[
    original('100 cm²',100,'100°C difference','The 10 cm copper rod carries 4,000 W when its two ends are 100°C apart.'),
    prediction('50 cm²',50,'200°C difference','The narrower cross-section must carry the same total heat each second. It needs a larger temperature drop.', ['50°C difference','200°C difference','100°C difference'],1,'Halving the area halves the heat rate per degree. The rod now carries 20 W per degree, so 4,000/20 = 200°C difference.'),
    prediction('200 cm²',200,'50°C difference','The wider cross-section carries twice as much heat per degree and needs half the old temperature drop.', ['200°C difference','25°C difference','50°C difference'],2,'Doubling the area doubles the heat rate per degree to 80 W per degree. To carry 4,000 W the ends need to differ by 4,000/80 = 50°C.')
  ],
  draw(c) {
    const h=38*Math.sqrt(c.value/100), mid=100, y=mid-h/2;
    let a=txt(200,27,'Same copper • same length • same 4,000 W',14)+rect(82,y,236,h,'#e6b68d','#9c704b',3);
    a+=rect(72,y-4,10,h+8,hot)+rect(318,y-4,10,h+8,blue)+arrow(120,mid,276,mid,hot,3);
    a+=line(83,151,317,151,ink,1)+line(83,146,83,156,ink,2)+line(317,146,317,156,ink,2)+txt(200,169,'10 cm',14);
    return a+txt(200,58,'Area: '+c.label,14)+txt(200,191,'End temperatures: '+c.result,14);
  }
};
}


  const dialog = document.getElementById('visual-dialog');
  const get = id => document.getElementById(id);
  let experiment, experimentId, setting=0, prediction=-1;
  const solo = (() => {
    const items = new Map(JSON.parse(get('solo-bank').textContent).map(item => [item.id, item]));
    const section = get('solo-practice');
    const options = get('solo-options');
    const check = get('solo-check');
    const feedback = get('solo-feedback');
    let item;

    function reset(id) {
      item = items.get(id);
      section.hidden = true;
      feedback.hidden = true;
      feedback.replaceChildren();
      get('solo-stem').textContent = item.stem;
      options.innerHTML = item.options.map((option,i) =>
        `<label class="solo-option"><input type="radio" name="solo-answer" value="${i}"><span><b>(${i+1})</b> ${escape(option)}</span></label>`
      ).join('');
      check.disabled = true;
      check.hidden = false;
    }
    function focusItem(element, region=element, block='nearest') {
      element.focus({preventScroll:true});
      region.scrollIntoView({block});
    }
    function solution() {
      const correct = item.answer;
      const right = options.children[correct];
      right.classList.add('solo-right');
      const work = document.createElement('div');
      work.className = 'solo-work';
      work.innerHTML = `<h4 tabindex="-1">Worked answer</h4><p><strong>Option ${correct+1} · ${escape(item.options[correct])}</strong></p><p>${escape(item.why)}</p>`;
      feedback.querySelector('[data-solo-actions]')?.remove();
      feedback.append(work);
      focusItem(work.querySelector('h4'),work);
    }
    function submit() {
      const picked = options.querySelector('input:checked');
      if (!picked || check.hidden) return;
      const selection = Number(picked.value);
      const correct = selection === item.answer;
      const missed = recordChoice('apma.' + item.id + '.twist', selection, item.stem,
        item.options, item.answer, correct ? '' : item.feedback[selection]);
      for (const input of options.querySelectorAll('input')) input.disabled = true;
      picked.closest('label').classList.add(correct ? 'solo-right' : 'solo-miss');
      check.hidden = true;
      feedback.hidden = false;
      feedback.className = correct ? 'solo-good' : 'solo-review';
      feedback.innerHTML = `<h4 tabindex="-1">${correct?'Correct. Here’s why.':'Look again at the clue'}</h4><p>${escape(correct ? item.why : item.feedback[selection])}</p><p class="solo-clue"><strong>Spot it next time</strong> ${escape(item.twist)}</p>`;
      if (!correct) {
        const chosen = document.createElement('p');
        chosen.className = 'solo-picked';
        chosen.textContent = 'You chose ('+(selection+1)+') '+item.options[selection];
        feedback.querySelector('h4').after(chosen);
        feedback.insertAdjacentHTML('beforeend','<div data-solo-actions><button type="button" class="btn" data-solo-retry>Try again</button><button type="button" class="text-action" data-solo-solution>See worked answer</button></div>');
      }
      if (missed) offerRevision(feedback);
      focusItem(feedback.querySelector('h4'),feedback,'start');
    }
    function retry() {
      for (const input of options.querySelectorAll('input')) {
        input.disabled = false;
        input.checked = false;
        input.closest('label').classList.remove('solo-miss');
      }
      feedback.querySelector('[data-solo-actions]')?.remove();
      check.hidden = false;
      check.disabled = true;
      focusItem(options.querySelector('input'),get('solo-field'),'start');
    }
    section.addEventListener('change',e=>{
      if (e.target.name === 'solo-answer') check.disabled = false;
    });
    section.addEventListener('click',e=>{
      const button = e.target.closest('button');
      if (!button) return;
      if (button === check) submit();
      else if (button.hasAttribute('data-solo-retry')) retry();
      else if (button.hasAttribute('data-solo-solution')) solution();
    });
    return {reset, jump:()=>focusItem(get('solo-stem'),section,'start')};
  })();



  function figure(c) {
    return `<svg class="experiment-drawing" role="img" aria-label="${escape(c.description)}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200">${experiment.draw(c)}</svg>`;
  }
  function caseButton(c,i) {
    return `<button type="button" class="setting-button" data-setting="${i}" aria-pressed="false">${escape(c.label)}</button>`;
  }
  function diagramReading(c) {
    return '<details class="diagram-reading"><summary>Read the diagram</summary><p>'+escape(c.description)+'</p></details>';
  }
  function open(id) {
    experimentId=id;
    experiment=EXP[id];
    solo.reset(id);
    setting=0;
    prediction=-1;
    const before=experiment.cases[0];
    get('visual-number').textContent='Visual experiment · Q'+id;
    get('visual-title').textContent=experiment.title;
    get('visual-start').innerHTML=`<h3>Starting case</h3><p class="setting-name">${escape(before.label)}</p>${figure(before)}<p class="baseline-result">${escape(before.result)}</p>${diagramReading(before)}`;
    get('visual-control').textContent=experiment.control;
    get('visual-settings').innerHTML=experiment.cases.slice(1).map((c,i)=>caseButton(c,i+1)).join('');
    get('visual-prompt').textContent=experiment.prompt;
    get('visual-predict').hidden=true;
    get('visual-result').hidden=true;
    get('visual-result').replaceChildren();
    get('visual-choices').replaceChildren();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function chooseSetting(index) {
    get('solo-practice').hidden=true;
    get('visual-result').hidden=true;
    get('visual-result').replaceChildren();
    setting=index;
    prediction=-1;
    dialog.querySelectorAll('[data-setting]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.setting)===index)));
    get('visual-choices').innerHTML=experiment.cases[index].choices.map((choice,i)=>
      `<label class="prediction-choice"><input name="visual-pick" type="radio" value="${i}"><span>${escape(choice)}</span></label>`).join('');
    get('visual-test').disabled=true;
    get('visual-predict').hidden=false;
  }
  function reveal() {
    if(!setting || prediction<0 || !get('visual-result').hidden) return;
    const before=experiment.cases[0], after=experiment.cases[setting];
    const expected=after.answer===prediction;
    const missed = recordChoice('apma.' + experimentId + '.' + (setting-1), prediction,
      experiment.title + '. ' + after.label + '. ' + experiment.prompt, after.choices, after.answer, after.why);
    get('visual-test').disabled=true;
    dialog.querySelectorAll('input[name=visual-pick]').forEach(input=>{
      input.disabled=true;
      const correct=Number(input.value)===after.answer;
      if(!correct && !input.checked) return;
      const label=input.closest('label');
      label.classList.add(correct?'test-match':'test-miss');
      const note=document.createElement('small');
      note.textContent=correct?'Observed result':'Your prediction';
      label.querySelector('span').append(note);
    });
    const panel=get('visual-result');
    panel.innerHTML=`<div class="result-heading"><h3 id="visual-outcome" tabindex="-1">${expected?'Your prediction matches.':'Let’s see what happened.'}</h3><p>After the change · ${escape(after.label)}</p></div><div class="observations"><figure>${figure(after)}<figcaption>${escape(after.result)}</figcaption></figure><div class="physical-reason"><h4>Why it happens</h4><p>${escape(after.why)}</p><p class="compare-result"><b>Starting case</b> ${escape(before.result)}</p><div class="experiment-next"><button type="button" class="btn" data-solo-jump>Try the practice question</button><button type="button" class="text-action" data-another>Try the other change</button></div></div></div>`;
    panel.querySelector('figure').insertAdjacentHTML('beforeend',diagramReading(after));
    if (missed) offerRevision(panel.querySelector('.experiment-next'));
    panel.hidden=false;
    get('solo-practice').hidden=false;
    get('visual-outcome').focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest'});
  }
  dialog.addEventListener('change',event=>{
    if(event.target.name==='visual-pick') {
      prediction=Number(event.target.value);
      get('visual-test').disabled=false;
    }
  });
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    if(button.hasAttribute('data-setting')) chooseSetting(Number(button.dataset.setting));
    else if(button.id==='visual-test') reveal();
    else if(button.hasAttribute('data-solo-jump')) solo.jump();
    else if(button.hasAttribute('data-another')) {
      chooseSetting(setting===1?2:1);
      const b=dialog.querySelector('[data-setting][aria-pressed=true]');
      b.focus();
    }
  });
  return {open};
})();


const questions = JSON.parse(document.getElementById('question-bank').textContent);
const $ = id => document.getElementById(id);
const storageKey = 'sai_apma_physics_20261206_v1';
const esc = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function lessonText(text) {
  return esc(text).replace(/\b([A-Za-zσ]+′?)_([A-Za-z]+)/g, '$1<sub>$2</sub>');
}
function loadState() {
  let saved = {};
  try {saved = JSON.parse(localStorage.getItem(storageKey)) || {}} catch {}
  const records = {}, stars = {}, notes = {};
  for (const q of questions) {
    const pick = saved.records?.[q.id];
    if (Number.isInteger(pick) && pick >= 0 && pick <= 4) records[q.id] = pick;
    if (saved.stars?.[q.id] === true) stars[q.id] = true;
    if (typeof saved.notes?.[q.id] === 'string') notes[q.id] = saved.notes[q.id].slice(0,1200);
  }
  return {id: questions.some(q => q.id === saved.id) ? saved.id : 1, records, stars, notes};
}
const state = loadState();
let draft = 0, retrying = false, hintCount = 0, variantOpen = false;
function persist() {
  try {localStorage.setItem(storageKey, JSON.stringify(state)); $('storage-msg').hidden = true}
  catch {$('storage-msg').hidden = false}
}
function current() {return questions[state.id - 1]}
function status(q) {
  const pick = state.records[q.id];
  if (pick === undefined) return 'new';
  if (pick === 0) return 'read';
  return pick === q.answer ? 'correct' : 'wrong';
}
const names = {new:'Unanswered', read:'Solution viewed', correct:'Correct', wrong:'Revisit'};
function counts() {
  const result = {correct:0, wrong:0, read:0, new:0};
  questions.forEach(q => result[status(q)]++);
  return result;
}
function caption(q) {
  return [q.caption && esc(q.caption),q.ref && '<a class="source-link" target="_blank" rel="noopener noreferrer" href="'+esc(q.ref.url)+'">'+esc(q.ref.name)+'</a>'].filter(Boolean).join(' · ');
}
function picture(q) {
  if (!q.image) return '';
  const label = caption(q);
  return '<figure class="figure"><button type="button" data-act="diagram" aria-label="Enlarge diagram for question '+q.id+'"><img src="'+q.image+'" alt="'+esc(q.alt)+'"><span class="zoomlabel">Enlarge diagram ↗</span></button>'+(label ? '<figcaption>'+label+'</figcaption>' : '')+'</figure>';
}
function savedButton(q) {
  const active = !!state.stars[q.id];
  return '<button type="button" data-act="save" id="save-q" class="btn save" aria-pressed="'+active+'" aria-label="'+(active?'Remove from':'Add to')+' saved questions"><span aria-hidden="true">'+(active?'★':'☆')+'</span>'+(active?'Saved':'Save')+'</button>';
}
function optionClass(q,n,locked) {
  if (!locked) return '';
  if (n === q.answer) return ' good';
  if (n === state.records[q.id]) return ' bad';
  return '';
}
function pickText(q,n) {
  return q.rows ? q.rows[n-1].map((v,i)=>['A','B','C'][i]+' = '+v).join(', ') : q.options[n-1];
}
function optionList(q,locked) {
  const choice = locked ? state.records[q.id] : draft;
  if (q.rows) {
    return '<table class="choice-table"><thead><tr><th scope="col">Option</th><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col"><span class="sr-only">Result</span></th></tr></thead><tbody>'+q.rows.map((row,i)=>{
      const n=i+1, cls=optionClass(q,n,locked);
      return '<tr '+(locked?'':'data-pick="'+n+'"')+' class="'+cls+(choice===n?' sel':'')+'"><td><label><input class="table-radio" type="radio" name="answer" value="'+n+'" aria-label="'+esc('Option '+n+', '+pickText(q,n))+'" '+(choice===n?'checked ':'')+(locked?'disabled':'')+'><span class="table-n">'+n+'</span></label></td>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'<td class="result-mark">'+(cls===' good'?'✓ Correct':cls===' bad'?'Your choice':'')+'</td></tr>';
    }).join('')+'</tbody></table>';
  }
  return '<div class="options'+(q.short?' short':'')+'">'+q.options.map((opt,i)=>{
    const n=i+1, cls=optionClass(q,n,locked);
    return '<label class="option'+(locked?' locked':'')+cls+'"><input type="radio" name="answer" value="'+n+'" '+(choice===n?'checked ':'')+(locked?'disabled':'')+'><span class="option-n">'+n+'</span><span>'+opt+'</span>'+(cls?'<span class="choice-tag">'+(cls===' good'?'✓ Correct':'Your choice')+'</span>':'')+'</label>';
  }).join('')+'</div>';
}
function hintsPanel(q) {
  return `<div id="hint-box" class="hint-ladder" hidden>
    <div class="hint-header"><strong>Hints</strong><button class="text-action" type="button" data-act="close-hints">Close</button></div>
    <ol id="hint-list" aria-live="polite"></ol>
    <button class="text-action" type="button" data-act="next-hint">Next hint →</button>
  </div>`;
}
function showHint() {
  const q = current();
  if (hintCount === 0) $('hint-list').replaceChildren();
  if (hintCount >= q.hints.length) return;
  const box = $('hint-box');
  box.hidden = false;
  const item = document.createElement('li');
  item.innerHTML = '<span class="hint-index">' + (hintCount + 1) + '</span><span>' + lessonText(q.hints[hintCount]) + '</span>';
  $('hint-list').append(item);
  hintCount++;
  const next = box.querySelector('[data-act="next-hint"]');
  next.hidden = hintCount >= q.hints.length;
  next.textContent = 'Next hint (' + (hintCount + 1) + ' of ' + q.hints.length + ') →';
  const main = document.querySelector('[data-act="hint"]');
  main.setAttribute('aria-expanded', 'true');
  main.textContent = 'Hide hints';
  if (document.activeElement === next && next.hidden) box.querySelector('[data-act="close-hints"]').focus({preventScroll:true});
}
function closeHints() {
  $('hint-box').hidden = true;
  const button = document.querySelector('[data-act="hint"]');
  button.textContent = 'Show hints';
  button.setAttribute('aria-expanded','false');
  button.focus({preventScroll:true});
}
function toggleHints() {
  if (!$('hint-box').hidden) {closeHints(); return}
  if (hintCount === 0) {showHint(); return}
  $('hint-box').hidden = false;
  const button = document.querySelector('[data-act="hint"]');
  button.textContent = 'Hide hints';
  button.setAttribute('aria-expanded','true');
}
function guidedWork(q) {
  const parts = q.guided.map((step,i) => {
    const math = step.math ? '<p class="worked-math">' + lessonText(step.math) + '</p>' : '';
    return `<li tabindex="-1" ${i===0?'':'hidden'}><h4>${lessonText(step.title)}</h4><p>${lessonText(step.text)}</p>${math}</li>`;
  }).join('');
  return `<section class="walkthrough"><div class="walk-head"><h3>Work it out</h3><span id="step-count" aria-live="polite">1 of ${q.guided.length} steps</span></div>
    <ol id="walk-steps" class="steps">${parts}</ol>
    <div class="walk-tools"><button type="button" class="btn primary" data-act="next-step">Next step →</button>
    <button type="button" class="text-action" data-act="all-steps">Read all steps</button></div>
    </section>`;
}
function moreSteps(all) {
  const steps = Array.from($('walk-steps').children);
  const next = steps.find(step => step.hidden);
  if (!next) return;
  if (all) steps.forEach(step => {step.hidden=false}); else next.hidden=false;
  const seen = steps.filter(step => !step.hidden).length;
  $('step-count').textContent = seen + ' of ' + steps.length + ' steps';
  if (seen === steps.length) document.querySelector('.walk-tools').hidden=true;
  next.focus({preventScroll:true});
  next.scrollIntoView({block:'nearest'});
}
function practiceVariation(q) {
  const move = q.move;
  const options = move.options.map((label,i) => `<button type="button" class="move-choice" data-move="${i}" aria-pressed="false">${lessonText(label)}</button>`).join('');
  return `<div class="variant"><h3>Try a similar question</h3><p>${lessonText(q.variant)}</p>
    <details class="move-help"><summary>Help me start this one</summary><p>Which first move fits this version?</p>
      <div class="move-options">${options}</div><p id="move-feedback" role="status" hidden></p></details>
    <label class="working" for="working">Your reasoning <span>(optional)</span></label>
    <textarea id="working" rows="2" maxlength="1200">${esc(state.notes[q.id] || '')}</textarea>
    <button class="link-btn" type="button" data-act="variant" aria-expanded="false" aria-controls="variant-answer">Reveal worked answer</button>
    <p class="var-answer" id="variant-answer" hidden>${lessonText(q.variantSolution)}</p></div>`;
}
function checkMove(index) {
  const move = current().move;
  const correct = index === move.answer;
  document.querySelectorAll('[data-move]').forEach(button => {
    const picked = Number(button.dataset.move) === index;
    button.setAttribute('aria-pressed',String(picked));
    button.classList.toggle('appropriate',picked && correct);
    button.classList.toggle('reconsider',picked && !correct);
  });
  const feedback = $('move-feedback');
  feedback.hidden=false;
  feedback.innerHTML = '<b>' + (correct?'That works. ':'Look again. ') + '</b>' + lessonText(correct?move.why:move.rethink);
}
const models = {
  12: {title:'Change the amount of warm water',label:'Water starting at 20°C',unit:'kg',min:1,max:8,step:0.5,start:5},
  38: {title:'Give the hot arm more influence',label:'Hot arm’s conductance relative to one other arm',unit:'×',min:1,max:4,step:0.5,start:1},
  40: {title:'Change the supply voltage',label:'Supply voltage',unit:'V',min:0,max:12,step:0.5,start:10}
};
function number(n) {return Number(n.toFixed(2)).toString()}
function numericalModel(q) {
  const model = models[q.id];
  if (!model) return '';
  return `<details class="model"><summary>${model.title}</summary>
    <label class="range-label" for="model-input">${model.label}<b id="model-setting">${model.start} ${model.unit}</b></label>
    <input id="model-input" type="range" min="${model.min}" max="${model.max}" step="${model.step}" value="${model.start}">
    <div id="model-output" aria-live="polite">${modelResult(q.id,model.start)}</div></details>`;
}
function modelResult(id,value) {
  if (id===12) {
    const heat=value*20, melt=(heat-20)/80;
    return `<p>Cooling ${number(value)} kg of water to 0°C releases <b>${number(heat)} kcal</b>. Warming the 2 kg of ice from −20°C to 0°C uses the first 20 kcal.</p>
      <div class="heat-bar" aria-hidden="true"><span style="width:${100*20/heat}%"></span></div>
      <p><i class="key-ice"></i> Warm the ice <b>20 kcal</b> &nbsp; <i class="key-melt"></i> Melt ice <b>${number(heat-20)} kcal</b></p>
      <p>${number(heat-20)} ÷ 80 = <b>${number(melt)} kg</b> melts. Final liquid mass = ${number(value)} + ${number(melt)} = <b>${number(value+melt)} kg</b>.</p>`;
  }
  if (id===38) {
    const centre=(100*value+50+50)/(value+3);
    return `<div class="thermal-cross" aria-label="Four ends and the junction temperature"><span class="north">50°C</span><span class="west">100°C</span><b>${number(centre)}°C</b><span class="east">0°C</span><span class="south">50°C</span></div>
      <p>Give the left arm ${number(value)} parts and each other arm one part. The junction settles at (${number(value)} × 100 + 0 + 50 + 50) ÷ (${number(value)} + 3) ≈ <b>${number(centre)}°C</b>.</p>`;
  }
  const vload=Math.min(5,value*2/3), load=vload, source=2*(value-vload), zener=source-load;
  const explanation=value<7.5?'There is too little supply voltage to reach 5 V across the load. The Zener is off, so the two resistors divide the supply voltage.':value===7.5?'The load has just reached 5 V. All the supply current goes through it. A further increase starts Zener conduction.':'The Zener holds the load at 5 V. Current left over after the load takes its share flows through the Zener.';
  return `<p>${explanation.replace(';','.')}</p><table class="currents"><caption>Current at ${number(value)} V supply</caption><thead><tr><th>From supply</th><th>Into load</th><th>Into Zener</th></tr></thead><tbody><tr><td>${number(source)} mA</td><td>${number(load)} mA</td><td>${number(zener)} mA</td></tr></tbody></table><p>Voltage across the 1 kΩ load = <b>${number(vload)} V</b>.</p>`;
}
function feedback(q) {
  const result=status(q), chosen=state.records[q.id];
  const title=result==='read'?'Worked answer':result==='correct'?'Correct':'Correct answer';
  const correction=result==='wrong' ? '<p class="chosen">You chose option '+chosen+'.'+(q.diagnosis?.[chosen]?' '+lessonText(q.diagnosis[chosen]):'')+'</p>' : '';
  const related=q.related?questions[q.related-1]:null;
  const relatedLink=related?`<p class="source-note">Related practice <button class="link-btn" type="button" data-related="${related.id}">Q${related.id} · ${esc(related.concept)}</button></p>`:'';
  const note=q.keyNote?'<p class="source-note">'+lessonText(q.keyNote)+'</p>':'';
  return `<section class="card lesson" id="solution" tabindex="-1" aria-label="Answer and worked solution">
    <div class="feedback ${result}"><small>${title}</small><strong>Option ${q.answer} · ${pickText(q,q.answer)}</strong>${correction}</div>
    <div class="lesson-inner"><h2>${lessonText(q.concept)}</h2><p class="idea">${lessonText(q.idea)}</p>
    ${guidedWork(q)}${note}<button class="btn launch-visual" type="button" data-act="visual" aria-haspopup="dialog">Visual experiment</button>${numericalModel(q)}
    <details class="trap checks" ${result==='wrong'?'open':''}><summary>Check your reasoning</summary>
    <p>${lessonText(q.trap)}</p><h4>When the question changes</h4><p>${lessonText(q.transfer)}</p></details>
    ${practiceVariation(q)}${relatedLink}</div></section>`;
}

function showQuestion(focus=false) {
  const q=current(),locked=status(q)!=='new' && !retrying;
  const warning=q.assumption?'<p class="quiet assumption"><b>Practice assumption.</b> '+esc(q.assumption)+'</p>':'';
  const hint = hintsPanel(q);
  $('workspace').innerHTML='<section class="card question-card"><div class="qtop"><div><span class="qnum">Question '+String(q.id).padStart(2,'0')+'</span><span class="qtopic">'+esc(q.topic)+'</span></div>'+savedButton(q)+'</div><div class="qbody '+(q.image?'figure-layout':'')+'"><h2 class="stem" id="q-stem" tabindex="-1">'+q.stem+'</h2>'+picture(q)+'</div>'+warning+'<fieldset><legend>'+(locked?'Paper options':'Choose one answer')+'</legend>'+optionList(q,locked)+'</fieldset>'+(locked?'<div class="answer-actions"><button class="link-btn" data-act="retry" type="button">Try this question again</button><button class="btn launch-visual" type="button" data-act="visual" aria-haspopup="dialog">Visual experiment</button></div>':hint+'<div class="answer-actions"><button class="btn primary" id="check" data-act="check" type="button" '+(draft?'':'disabled')+'>Check answer</button><button class="btn" data-act="hint" type="button" aria-expanded="false" aria-controls="hint-box">Get a hint</button><button class="link-btn" data-act="study" type="button">Show solution</button><button class="btn launch-visual" type="button" data-act="visual" aria-haspopup="dialog">Visual experiment</button></div>')+'</section>'+(locked?feedback(q):'')+'<nav aria-label="Adjacent paper questions" class="bottom-nav"><button type="button" class="btn" data-act="prev" '+(q.id===1?'disabled':'')+'>← Previous</button><span class="nav-meta">'+q.id+' of '+questions.length+'</span><button type="button" class="btn" data-act="next">'+(q.id===questions.length?'Review progress':'Next question →')+'</button></nav>';
  if (locked && status(q) === 'wrong' && window.frameElement?.apma?.hasMiss(
      'apma.' + q.id + '.paper', paperText(pickText(q, state.records[q.id])))) {
    offerRevision($('solution').querySelector('.feedback'));
  }
  paintNav();
  if (focus) {
    $('q-stem').focus({preventScroll:true});
    const card=$('workspace').getBoundingClientRect();
    if(card.top<0 || card.top>innerHeight*.58) $('workspace').scrollIntoView({block:'start'});
  }
}
function go(id, fresh=false) {
  if (!questions[id-1]) return;
  state.id=id; draft=0; retrying=fresh; hintCount=0; variantOpen=false;
  if ($('index-dialog').open) $('index-dialog').close();
  if ($('review').open) $('review').close();
  persist();showQuestion(true);
}
function reveal(readOnly) {
  if (!readOnly && !draft) return;
  if (!readOnly) {
    const q = current();
    recordChoice('apma.' + q.id + '.paper', draft-1, q.stem,
      [1,2,3,4].map(n => pickText(q,n)), q.answer-1, q.diagnosis?.[draft] || q.transfer);
  }
  if (!readOnly || state.records[state.id]===undefined) state.records[state.id]=readOnly?0:draft;
  retrying=false; variantOpen=false; persist();showQuestion();
  $('solution').focus({preventScroll:true});
  $('solution').scrollIntoView({block:'start'});
}
function choose(n) {
  const q=current();
  if (!Number.isInteger(n) || n<1 || n>4 || (!retrying && status(q)!=='new')) return;
  draft=n; $('check').disabled=false;
  document.querySelectorAll('.choice-table tr[data-pick]').forEach(tr=>tr.classList.toggle('sel',Number(tr.dataset.pick)===n));
}
$('workspace').addEventListener('input',event=>{
  if (event.target.id === 'model-input') {
    const value=Number(event.target.value), id=current().id;
    $('model-setting').textContent=number(value)+' '+models[id].unit;
    $('model-output').innerHTML=modelResult(id,value);
    return;
  }
  if (event.target.id !== 'working') return;
  if (event.target.value) state.notes[state.id]=event.target.value; else delete state.notes[state.id];
  persist();
});
$('workspace').addEventListener('change',event=>{
  if(event.target.name==='answer') choose(Number(event.target.value));
});
$('workspace').addEventListener('click',event=>{
  const moveButton=event.target.closest('[data-move]');
  if (moveButton) {checkMove(Number(moveButton.dataset.move)); return}
  const related=event.target.closest('[data-related]');
  if(related) {go(Number(related.dataset.related));return}
  const row=event.target.closest('[data-pick]');
  if(row) {const n=Number(row.dataset.pick);row.querySelector('input').checked=true;choose(n);return}
  const control=event.target.closest('[data-act]');
  if (!control) return;
  const q=current();
  switch(control.dataset.act) {
    case 'prev': go(q.id-1);break;
    case 'next': if(q.id<questions.length) go(q.id+1);else openReview();break;
    case 'check': reveal(false);break;
    case 'study': reveal(true);break;
    case 'visual': visualPractice.open(q.id);break;
    case 'save':
      if (state.stars[q.id]) delete state.stars[q.id]; else state.stars[q.id]=true;
      persist();control.outerHTML=savedButton(q);$('save-q').focus({preventScroll:true});paintNav();break;
    case 'retry':
      retrying=true;draft=0;hintCount=0;variantOpen=false;showQuestion(true);break;
    case 'hint': toggleHints();break;
    case 'next-hint': showHint();break;
    case 'close-hints': closeHints();break;
    case 'next-step': moreSteps(false);break;
    case 'all-steps': moreSteps(true);break;
    case 'variant':
      variantOpen=!variantOpen;$('variant-answer').hidden=!variantOpen;control.setAttribute('aria-expanded',String(variantOpen));control.textContent=variantOpen?'Hide worked answer':'Reveal worked answer';break;
    case 'diagram':
      $('diagram-title').textContent='Question '+q.id+' · Paper diagram';
      $('big-figure').innerHTML='<img src="'+q.image+'" alt="'+esc(q.alt)+'">'+(caption(q)?'<p>'+caption(q)+'</p>':'');
      $('image-dialog').showModal();break;
  }
});
function paintNav() {
  const c=counts(),attempted=c.correct+c.wrong;
  $('progress-count').textContent=attempted+' / 45';
  $('progress').value=attempted;
  $('progress-summary').textContent= c.correct+' correct · '+c.wrong+' to revisit · '+c.read+' read';
  const topic=$('topic').value,filter=$('collection').value;
  const visible=questions.filter(q=>(!topic || q.topic===topic) && (filter==='all' || (filter==='saved'?state.stars[q.id]:filter==='new'?['new','read'].includes(status(q)):status(q)===filter)));
  $('filter-count').textContent=String(visible.length);
  $('number-grid').innerHTML=visible.map(q=>{
    const saved=!!state.stars[q.id],s=status(q);
    return '<button type="button" class="num '+s+(saved?' saved':'')+'" data-q="'+q.id+'" aria-current="'+(state.id===q.id)+'" aria-label="'+esc('Question '+q.id+', '+q.topic+', '+names[s]+(saved?', saved':''))+'">'+q.id+'</button>';
  }).join('');
  $('empty-index').hidden=visible.length>0;
}
function openReview() {
  if ($('index-dialog').open) $('index-dialog').close();
  const c=counts(),missed=questions.find(q=>status(q)==='wrong'),unanswered=questions.find(q=>status(q)==='new') || questions.find(q=>status(q)==='read');
  $('review-content').innerHTML='<h2 class="review-title">Your paper so far</h2><p class="dialog-copy">Each question counts once, using your latest checked answer. Opening a solution without answering is recorded as read.</p><div class="summary-grid">'+[['Correct',c.correct],['Revisit',c.wrong],['Read',c.read],['Remaining',c.new]].map(([label,v])=>'<div><b>'+v+'</b><span>'+label+'</span></div>').join('')+'</div><div class="dlg-actions">'+(missed?'<button type="button" class="btn primary" data-jump="'+missed.id+'">Retry a mistake</button>':'')+(unanswered?'<button type="button" class="btn" data-jump="'+unanswered.id+'">Practise unanswered</button>':'')+'</div>';
  $('review').showModal();
}
$('review-content').addEventListener('click',event=>{
  const item=event.target.closest('[data-jump]');
  if(item) go(Number(item.dataset.jump),true);
});
$('open-progress').addEventListener('click',openReview);
$('number-grid').addEventListener('click',event=>{const item=event.target.closest('[data-q]');if(item)go(Number(item.dataset.q),$('collection').value==='wrong')});
const topics=Array.from(new Set(questions.map(q=>q.topic))).sort();
$('topic').innerHTML='<option value="">All topics</option>'+topics.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
$('topic').addEventListener('change',paintNav);$('collection').addEventListener('change',paintNav);
const small=window.matchMedia('(max-width:760px)');
function placeNav() {
  if (!small.matches && $('index-dialog').open) $('index-dialog').close();
  $(small.matches?'mobile-nav':'desktop-nav').append($('navigator'));
}
small.addEventListener('change',placeNav);placeNav();
$('open-index').addEventListener('click',()=>$('index-dialog').showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) d.close();
}));
showQuestion();
