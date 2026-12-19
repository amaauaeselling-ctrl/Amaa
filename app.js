'use strict';
const $ = id => document.getElementById(id);
const n = (key,label,value) => ({key,label,value});
const phase = {key:'phase',label:'Circuit type',value:'3',options:[['1','Single-phase'],['3','Balanced three-phase']]};
const tools = [
  {id:'duct',cat:'HVAC',name:'Duct sizing',desc:'Estimate cross-sectional dimensions from a target airflow and velocity.',fields:[n('flow','Airflow (L/s)',500),n('velocity','Target velocity (m/s)',5),n('ratio','Rectangular width / height',2)],results:[['area','Cross-sectional area','m²',4],['diameter','Round internal diameter','mm',1],['width','Rectangular width','mm',1],['height','Rectangular height','mm',1]],formula:'A = Q / v; D = √(4A / π); H = √(A / ratio); W = H × ratio',limits:'Geometric estimate only. Confirm friction loss, noise, fittings, available space and standard duct dimensions.'},
  {id:'sensible',cat:'HVAC',name:'Sensible air load',desc:'Estimate sensible heat transfer for a known airflow and temperature difference.',fields:[n('flow','Airflow (L/s)',1000),n('delta','Temperature difference (°C)',10),n('density','Air density (kg/m³)',1.2),n('cp','Specific heat (kJ/kg·K)',1.005)],results:[['kw','Sensible capacity','kW',2],['tr','Sensible capacity','TR',2]],formula:'Sensible kW = (Q / 1000) × ρ × cp × ΔT; TR = kW / 3.51685',limits:'Defaults approximate typical indoor air. This excludes latent cooling, solar gain, envelope loads and ventilation humidity; it is not a full cooling-load or equipment-selection calculation.'},
  {id:'current',cat:'Electrical',name:'Circuit current',desc:'Estimate AC load current from electrical input power and power factor.',fields:[phase,n('power','Electrical input power (kW)',10),n('voltage','Supply voltage (V)',400),n('powerFactor','Power factor (0–1)',0.9)],results:[['amps','Calculated current','A',2],['kva','Apparent power','kVA',2]],formula:'I = P × 1000 / (k × V × PF); k = 1 (1φ) or √3 (3φ); kVA = kW / PF',limits:'Three-phase voltage is line-to-line; single-phase voltage is across the load. Enter electrical input, not motor shaft power. This does not select cable size or protection.'},
  {id:'drop',cat:'Electrical',name:'Voltage drop',desc:'Estimate steady-state AC voltage drop using known conductor impedance.',fields:[phase,n('current','Load current (A)',30),n('length','One-way cable length (m)',50),n('resistance','Resistance (Ω/km)',1.83),n('reactance','Reactance (Ω/km)',0.08),n('voltage','Supply voltage (V)',400),n('powerFactor','Lagging power factor (0–1)',0.9)],results:[['v','Voltage drop','V',3],['percent','Voltage drop','%',3]],formula:'ΔV = k × I × (R × PF + X × √(1 − PF²)) × L / 1000; k = 2 (1φ) or √3 (3φ)',limits:'Balanced three-phase or single-phase circuit; lagging PF. Example R and X are placeholders, not a cable selection. Use manufacturer data at operating temperature and verify applicable limits and installation conditions.'},
  {id:'pipe',cat:'Plumbing',name:'Water pipe geometry',desc:'Estimate required internal diameter from water flow and a target velocity.',fields:[n('flow','Water flow (L/s)',2),n('velocity','Target water velocity (m/s)',1.5)],results:[['diameter','Internal diameter','mm',1],['area','Cross-sectional area','m²',5]],formula:'A = Q / v; D = √(4A / π)',limits:'Geometry only. Nominal pipe size differs from internal diameter. Verify pressure loss, flow demand, pipe class, water hammer, applicable codes and fixture requirements.'},
  {id:'boq',cat:'Estimation',name:'BOQ line estimator',desc:'Calculate quantity with waste, direct cost, markup and optional tax.',fields:[n('quantity','Measured quantity (chosen unit)',100),n('rate','Unit rate (chosen currency)',25),n('waste','Waste (%)',5),n('markup','Markup on cost (%)',10),n('tax','Tax (%) — enter applicable rate',0)],results:[['qty','Quantity including waste','',2],['direct','Direct cost','CU',2],['beforeTax','Subtotal with markup','CU',2],['taxAmount','Tax amount','CU',2],['total','Total estimate','CU',2]],formula:'Q = measured × (1 + waste/100); subtotal = Q × rate × (1 + markup/100); total = subtotal × (1 + tax/100)',limits:'CU means the currency unit you choose (SAR, AED, INR, etc.). Use one currency throughout. This is a single-line estimate; include labour and other costs in the unit rate where appropriate.'}
];
let selected = tools[0], lastReport = '';
const el = (tag,text,cls) => {const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
for(const t of tools){
  const button=el('button',t.name);
  button.type='button';button.dataset.tool=t.id;button.append(el('small',t.cat));
  button.addEventListener('click',()=>select(t));$('tools').append(button);
}
function select(t){
  selected=t;lastReport='';$('category').textContent=t.cat;$('tool-title').textContent=t.name;$('description').textContent=t.desc;$('formula').textContent=t.formula;$('limits').textContent=t.limits;
  $('fields').replaceChildren();
  for(const field of t.fields){
    const wrap=el('div',undefined,'field'),label=el('label',field.label),input=el(field.options?'select':'input');
    input.id=field.key;label.htmlFor=input.id;
    if(field.options){for(const [value,text] of field.options){const o=el('option',text);o.value=value;input.append(o);}}
    else{input.type='number';input.step='any';input.required=true;input.inputMode='decimal';}
    input.value=field.value;wrap.append(label,input);$('fields').append(wrap);
  }
  for(const b of $('tools').querySelectorAll('button')) b.setAttribute('aria-current',String(b.dataset.tool===t.id));
  clear(); calculate();
}
function clear(){
  lastReport='';$('results').hidden=true;$('error').textContent='';$('copy-status').textContent='';$('values').replaceChildren();
}
function calculate(){
  clear();
  try{
    const input={};for(const f of selected.fields){const v=$(f.key).value;if(v.trim()==='')throw new Error('Enter '+f.label+'.');input[f.key]=f.options?v:Number(v);}
    const r=MEPCalc[selected.id](input), lines=[selected.name,...selected.fields.map(f=>f.label+': '+input[f.key])];
    for(const [key,label,unit,digits] of selected.results){
      if(!Number.isFinite(r[key]))throw new Error('Result exceeds the supported numeric range.');
      const value=r[key].toLocaleString(undefined,{maximumFractionDigits:digits,minimumFractionDigits:digits})+(unit?' '+unit:'');
      const metric=el('div',undefined,'metric');metric.append(el('span',label),el('strong',value));$('values').append(metric);lines.push(label+': '+value);
    }
    lines.push('Preliminary estimate only. '+selected.limits);
    lastReport=lines.join('\n');$('results').hidden=false;
  }catch(e){$('error').textContent=e.message;}
}
$('calculator').addEventListener('submit',e=>{e.preventDefault();calculate();});
$('calculator').addEventListener('input',clear);
$('reset').addEventListener('click',()=>select(selected));
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(lastReport);$('copy-status').textContent='Results copied.';}catch{$('copy-status').textContent='Clipboard unavailable; select and copy the displayed values.';}});
select(selected);
