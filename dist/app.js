"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const escapeHTML=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const format=(n,max=2)=>Number(n).toLocaleString('en-IN',{maximumFractionDigits:max});
const bytes=n=>n>=1e6?format(n/1e6,2)+' MB':n>=1000?format(n/1000,2)+' KB':n+' bytes';
const homeSearch=$('#tool-search');
if(homeSearch){
 let cat='All';
 const cards=$$('.all-tools .tool-card'), buttons=$$('.filters button');
 function update(scroll=false){
  const q=homeSearch.value.trim().toLowerCase();
  let count=0;
  for(const card of cards){const show=(cat==='All'||cat===card.dataset.category)&&card.dataset.search.toLowerCase().includes(q);card.hidden=!show;if(show)count++}
  $$('.category').forEach(g=>g.hidden=!$$('.tool-card',g).some(c=>!c.hidden));
  $('#popular').hidden=!!q||cat!=='All';
  $('#no-results').hidden=count!==0;
  $('#count-label').textContent=count+' tool'+(count===1?'':'s');
  if(scroll)$('#tools').scrollIntoView({behavior:'smooth'});
 }
 homeSearch.addEventListener('input',()=>{cat='All';buttons.forEach(b=>{const on=b.dataset.filter===cat;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});update()});
 buttons.forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.filter;buttons.forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',on)});update()}));
 $$('[data-query]').forEach(b=>b.addEventListener('click',()=>{homeSearch.value=b.dataset.query;homeSearch.dispatchEvent(new Event('input'));update(true)}));
 $('#clear-search').addEventListener('click',()=>{homeSearch.value='';homeSearch.dispatchEvent(new Event('input'))});
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();homeSearch.focus()}});
}
const app=$('#tool-app');
const field=(label,id,type='number',attrs='')=>'<label class="field" for="'+id+'">'+label+'<input id="'+id+'" type="'+type+'" '+attrs+' required></label>';
const select=(label,id,options)=>'<label class="field" for="'+id+'">'+label+'<select id="'+id+'">'+options.map(([v,l])=>'<option value="'+escapeHTML(v)+'">'+escapeHTML(l)+'</option>').join('')+'</select></label>';
const area=(label,id,placeholder)=>'<label class="field full" for="'+id+'">'+label+'<textarea id="'+id+'" placeholder="'+escapeHTML(placeholder)+'" spellcheck="false"></textarea></label>';
const form=(fields,label='Calculate',extra='')=>'<form id="tool-form"><div class="form-grid">'+fields+'</div>'+extra+'<div class="actions"><button class="primary" type="submit">'+label+'</button></div></form><div class="result" id="result" role="status" aria-live="polite" hidden></div>';
const value=id=>$('#'+id).value;
const number=id=>Number(value(id));
let downloadURL=null;
function show(content,error=false){const r=$('#result');r.classList.toggle('error',error);r.hidden=false;r.innerHTML=content;}
function fail(e){show('<b>'+escapeHTML(e?.message||String(e))+'</b>',true)}
function showValue(value,meta=''){show('<strong class="big">'+escapeHTML(value)+'</strong><div class="meta">'+escapeHTML(meta)+'</div>')}
function textResult(s){
 show('<pre id="output-text">'+escapeHTML(s)+'</pre><button class="secondary" type="button" id="copy-result">Copy result</button><span class="meta" id="copy-status" aria-live="polite"></span>');
 $('#copy-result').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(s);$('#copy-status').textContent=' Copied!'}catch{const selection=getSelection();const range=document.createRange();range.selectNodeContents($('#output-text'));selection.removeAllRanges();selection.addRange(range);$('#copy-status').textContent=' Text selected. Copy it manually.'}});
}
function submit(fn){$('#tool-form').addEventListener('submit',async e=>{e.preventDefault();const b=$('button[type=submit]',e.target);b.disabled=true;try{await fn()}catch(error){fail(error)}finally{b.disabled=false}})}
function outputFile(blob,name,meta,preview=false){
 if(downloadURL)URL.revokeObjectURL(downloadURL);
 downloadURL=URL.createObjectURL(blob);
 show('<strong>Ready to download</strong><div class="meta">'+escapeHTML(meta)+'</div>'+(preview?'<img src="'+downloadURL+'" alt="Processed image preview">':'')+'<a class="primary" download="'+escapeHTML(name)+'" href="'+downloadURL+'">Download '+(preview?'image':'PDF')+'</a>');
}
window.addEventListener('pagehide',()=>{if(downloadURL)URL.revokeObjectURL(downloadURL)});
const dateParse=s=>{const d=new Date(s+'T00:00:00Z');if(!s||!Number.isFinite(d.getTime()))throw Error('Choose a valid date.');return d};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const days=(a,b)=>Math.round((b-a)/86400000);
function plusMonths(d,n){const first=new Date(d);first.setUTCDate(1);first.setUTCMonth(first.getUTCMonth()+n);const last=new Date(first);last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0);first.setUTCDate(Math.min(d.getUTCDate(),last.getUTCDate()));return first}
function toCanvas(img,w,h,white=false){if(!w||!h||w*h>32e6||w>10000||h>10000)throw Error('Choose dimensions up to 10,000 pixels per side and 32 megapixels total.');const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(white){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}ctx.drawImage(img,0,0,w,h);return c}
function canvasBlob(canvas,type,q){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Unable to export this image.')),type,q))}
function loadImage(file){
 return new Promise((resolve,reject)=>{if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type)){reject(Error('Select a JPG, PNG or WebP image.'));return}if(file.size>25e6){reject(Error('Choose an image of 25 MB or less.'));return}const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{URL.revokeObjectURL(u);if(im.naturalWidth*im.naturalHeight>64e6)reject(Error('Choose an image with at most 64 megapixels.'));else resolve(im)};im.onerror=()=>{URL.revokeObjectURL(u);reject(Error('This image could not be opened.'))};im.src=u})
}
async function compress(img,target){
 const scale=Math.min(1,Math.sqrt(32e6/(img.naturalWidth*img.naturalHeight)),10000/Math.max(img.naturalWidth,img.naturalHeight));
 let w=Math.max(1,Math.floor(img.naturalWidth*scale)),h=Math.max(1,Math.floor(img.naturalHeight*scale));
 for(let i=0;i<28;i++){
  const c=toCanvas(img,w,h,true);
  let top=await canvasBlob(c,'image/jpeg',.94);
  if(top.size<=target)return {blob:top,w,h};
  let low=await canvasBlob(c,'image/jpeg',.12);
  if(low.size<=target){let best=low,lo=.12,hi=.94;for(let k=0;k<9;k++){const mid=(lo+hi)/2;const b=await canvasBlob(c,'image/jpeg',mid);if(b.size<=target){best=b;lo=mid}else hi=mid}return {blob:best,w,h}}
  if(w===1&&h===1)break;
  const shrink=Math.min(.82,Math.max(.4,Math.sqrt(target/low.size)*.87));w=Math.max(1,Math.floor(w*shrink));h=Math.max(1,Math.floor(h*shrink));
 }
 throw Error('Unable to reach this target. Try a larger file size.')
}
async function makePDF(files){
 const encoder=new TextEncoder(),parts=[],offsets=[0];let offset=0;
 function append(s){const data=typeof s==='string'?encoder.encode(s):s;parts.push(data);offset+=data.byteLength}
 function obj(id,body){offsets[id]=offset;append(id+' 0 obj\n');append(body);append('\nendobj\n')}
 append('%PDF-1.4\n% Toolyara\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+files.length+' /Kids ['+files.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(let i=0;i<files.length;i++){
  const img=await loadImage(files[i]);const scale=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
  const c=toCanvas(img,w,h,true),jpg=await canvasBlob(c,'image/jpeg',.88),data=new Uint8Array(await jpg.arrayBuffer());
  const pageId=3+i*3,imageId=pageId+1,contentId=pageId+2;
  const pw=595.28,ph=841.89,fit=Math.min((pw-40)/w,(ph-40)/h),dw=w*fit,dh=h*fit;
  obj(pageId,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im0 '+imageId+' 0 R >> >> /Contents '+contentId+' 0 R >>');
  offsets[imageId]=offset;append(imageId+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+data.length+' >>\nstream\n');append(data);append('\nendstream\nendobj\n');
  const stream='q\n'+dw.toFixed(3)+' 0 0 '+dh.toFixed(3)+' '+((pw-dw)/2).toFixed(3)+' '+((ph-dh)/2).toFixed(3)+' cm\n/Im0 Do\nQ\n';obj(contentId,'<< /Length '+encoder.encode(stream).length+' >>\nstream\n'+stream+'endstream');
 }
 const xref=offset;append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)append(String(offsets[i]).padStart(10,'0')+' 00000 n \n');append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'})
}
async function imageTool(slug){
 const pdf=slug==='jpg-to-pdf',resizing=slug==='resize-image',compression=slug.startsWith('compress-image'),png=slug==='jpg-to-png';
 let fields='',extra='';
 if(compression)fields=field('Target file size (KB)','target','number','min="1" max="25000" step="1" value="'+(slug.includes('50kb')?50:slug.includes('100kb')?100:200)+'"');
 else if(resizing){fields=field('Width (pixels)','width','number','min="1" max="10000" step="1" value="800"')+field('Height (pixels)','height','number','min="1" max="10000" step="1" value="600"');extra='<div class="check-row"><label><input type="checkbox" id="aspect" checked> Keep aspect ratio</label></div>'}
 else if(!pdf&&!png)fields=field('JPEG quality (%)','quality','number','min="10" max="100" step="1" value="90"');
 app.innerHTML='<form id="tool-form"><label class="upload" id="drop"><span class="upload-mark">↑</span><b>'+ (pdf?'Choose images':'Choose an image')+'</b><span class="small">Drag and drop or browse · JPG, PNG, WebP · '+(pdf?'up to 20 files':'up to 25 MB')+'</span><input id="file" type="file" accept="image/jpeg,image/png,image/webp" '+(pdf?'multiple':'')+' aria-label="Select image files"></label><p class="file-info" id="file-info" aria-live="polite">No file selected.</p><div class="form-grid">'+fields+'</div>'+extra+'<button type="submit" class="primary">'+(pdf?'Create PDF':resizing?'Resize image':compression?'Compress image':'Convert image')+'</button></form><div class="result" id="result" role="status" aria-live="polite" hidden></div>';
 let files=[],img=null,selection=0;
 async function choose(list){const token=++selection;files=Array.from(list);img=null;$('#result').hidden=true;if(!files.length){$('#file-info').textContent='No file selected.';return}if(!pdf)files=files.slice(0,1);$('#file-info').textContent=files.length===1?files[0].name+' · '+bytes(files[0].size):files.length+' images selected';if(!pdf){try{const chosen=await loadImage(files[0]);if(token!==selection)return;img=chosen;$('#file-info').textContent+=' · '+img.naturalWidth+' × '+img.naturalHeight+' px';if(resizing){$('#width').value=img.naturalWidth;$('#height').value=img.naturalHeight}}catch(e){if(token===selection)fail(e)}}}
 $('#file').addEventListener('change',e=>choose(e.target.files));
 const drop=$('#drop');for(const event of ['dragenter','dragover'])drop.addEventListener(event,e=>{e.preventDefault();drop.classList.add('drag')});for(const event of ['dragleave','drop'])drop.addEventListener(event,e=>{e.preventDefault();drop.classList.remove('drag');if(event==='drop')choose(e.dataTransfer.files)});
 if(resizing){$('#width').addEventListener('input',()=>{if(img&&$('#aspect').checked)$('#height').value=Math.max(1,Math.round(number('width')*img.naturalHeight/img.naturalWidth))});$('#height').addEventListener('input',()=>{if(img&&$('#aspect').checked)$('#width').value=Math.max(1,Math.round(number('height')*img.naturalWidth/img.naturalHeight))})}
 submit(async()=>{if(!files.length)throw Error('Choose a file first.');if(files.length>20)throw Error('Select at most 20 images.');show('Processing locally…');
 if(pdf){const blob=await makePDF(files);outputFile(blob,'toolyara-images.pdf',files.length+' page(s) · '+bytes(blob.size));return}
 const f=files[0],image=img||await loadImage(f),stem=f.name.replace(/\.[^.]+$/,'');
 if(compression){const {blob,w,h}=await compress(image,number('target')*1000);outputFile(blob,stem+'-compressed.jpg',bytes(f.size)+' → '+bytes(blob.size)+' · '+w+' × '+h+' px',true)}
 else {const w=resizing?number('width'):image.naturalWidth,h=resizing?number('height'):image.naturalHeight,type=(resizing||png)?'image/png':'image/jpeg';const blob=await canvasBlob(toCanvas(image,w,h,type==='image/jpeg'),type,type==='image/jpeg'?number('quality')/100:undefined);outputFile(blob,stem+(resizing?'-resized':'-converted')+(type==='image/png'?'.png':'.jpg'),bytes(blob.size)+' · '+w+' × '+h+' px',true)}
 })
}
const textInput=()=>area('Your text','text','Type or paste your text here…');
const unitSets={Length:[['m','Metres',1],['cm','Centimetres',.01],['km','Kilometres',1000],['mm','Millimetres',.001],['in','Inches',.0254],['ft','Feet',.3048],['mi','Miles',1609.344]],Mass:[['kg','Kilograms',1],['g','Grams',.001],['mg','Milligrams',.000001],['lb','Pounds',.45359237],['oz','Ounces',.028349523125]],Temperature:[['C','Celsius'],['F','Fahrenheit'],['K','Kelvin']]};
function randomInt(n){const buf=new Uint32Array(1);const limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(buf)}while(buf[0]>=limit);return buf[0]%n}
function generatePassword(length,sets){if(!sets.length)throw Error('Select at least one character type.');if(length<sets.length)throw Error('Length is too short for the selected character types.');const all=sets.join(''),out=sets.map(s=>s[randomInt(s.length)]);while(out.length<length)out.push(all[randomInt(all.length)]);for(let i=out.length-1;i>0;i--){const j=randomInt(i+1);[out[i],out[j]]=[out[j],out[i]]}return out.join('')}
if(app){
 const id=app.dataset.tool;
 if(id.startsWith('compress-image')||['resize-image','jpg-to-pdf','png-to-jpg','jpg-to-png','webp-to-jpg'].includes(id)){imageTool(id)}
 else if(id==='word-counter'){
  app.innerHTML='<div class="form-grid">'+textInput()+'</div><div class="stats" id="stats" aria-live="polite"></div>';
  const update=()=>{const s=value('text'),words=s.trim()?s.trim().split(/\s+/u).length:0,metrics=[['Words',words],['Characters',[...s].length],['No spaces',[...s.replace(/\s/g,'')].length],['Sentences',s.trim()?s.split(/[.!?]+(?:\s|$)/).filter(x=>x.trim()).length:0],['Reading time',words?Math.max(1,Math.ceil(words/200))+' min':'0 min']];$('#stats').innerHTML=metrics.map(([a,b])=>'<div class="stat"><strong>'+escapeHTML(b)+'</strong><span>'+a+'</span></div>').join('')};
  $('#text').addEventListener('input',update);update()
 }
 else if(id==='case-converter'){
  app.innerHTML=form(textInput()+select('Convert to','case',[['upper','UPPERCASE'],['lower','lowercase'],['title','Title Case'],['sentence','Sentence case']]),'Convert text');
  submit(()=>{const s=value('text');const c=value('case');textResult(c==='upper'?s.toUpperCase():c==='lower'?s.toLowerCase():c==='title'?s.toLowerCase().replace(/(^|\s)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()):s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()))})
 }else if(id==='remove-duplicate-lines'){
  app.innerHTML=form(textInput(),'Remove duplicates');submit(()=>textResult([...new Set(value('text').split(/\r?\n/))].join('\n')))
 }else if(id==='age-calculator'){
  app.innerHTML=form(field('Date of birth','birth','date','')+field('Calculate age on','end','date','value="'+today()+'"'),'Calculate age');
  submit(()=>{const a=dateParse(value('birth')),b=dateParse(value('end'));if(b<a)throw Error('The calculation date must be on or after the birth date.');let months=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();if(plusMonths(a,months)>b)months--;const rest=days(plusMonths(a,months),b);showValue(Math.floor(months/12)+' years, '+(months%12)+' months, '+rest+' days',format(days(a,b),0)+' elapsed calendar days')})
 }else if(id==='percentage-calculator'){
  app.innerHTML=form(select('Calculation','mode',[['of','What is X% of Y?'],['ratio','X is what percent of Y?'],['change','Percentage change from X to Y']])+field('X','x','number','step="any" value="15"')+field('Y','y','number','step="any" value="800"'),'Calculate');
  submit(()=>{const x=number('x'),y=number('y'),m=value('mode');if((m==='ratio'&&y===0)||(m==='change'&&x===0))throw Error('A percentage with a zero denominator is undefined.');const n=m==='of'?x*y/100:m==='ratio'?100*x/y:100*(y-x)/x;showValue(format(n,8)+(m==='of'?'':'%'),m==='of'?format(x)+'% of '+format(y):m==='ratio'?format(x)+' as a percentage of '+format(y):'Change from '+format(x)+' to '+format(y))})
 }else if(id==='date-difference-calculator'){
  app.innerHTML=form(field('Start date','start','date','value="'+today()+'"')+field('End date','end','date','value="'+today()+'"'),'Calculate difference','<div class="check-row"><label><input type="checkbox" id="inclusive"> Count both dates (inclusive)</label></div>');
  submit(()=>{const a=dateParse(value('start')),b=dateParse(value('end'));if(b<a)throw Error('End date must be on or after start date.');const n=days(a,b)+($('#inclusive').checked?1:0);showValue(format(n,0)+' days',Math.floor(n/7)+' weeks and '+n%7+' days')})
 }else if(id==='emi-calculator'){
  app.innerHTML=form(field('Loan amount (₹)','amount','number','min="1" step="any" value="500000"')+field('Annual interest rate (%)','rate','number','min="0" max="100" step="any" value="10"')+field('Loan tenure (months)','months','number','min="1" max="1200" step="1" value="60"'),'Calculate EMI');
  submit(()=>{const p=number('amount'),r=number('rate')/1200,n=number('months');const emi=r===0?p/n:p*r/-Math.expm1(-n*Math.log1p(r));show('<span class="meta">Estimated monthly payment</span><strong class="big">₹'+format(emi)+'</strong><div class="stats"><div class="stat"><strong>₹'+format(emi*n-p)+'</strong><span>Total interest</span></div><div class="stat"><strong>₹'+format(emi*n)+'</strong><span>Total repayment</span></div></div><div class="meta">Excludes fees and lender-specific charges.</div>')})
 }else if(id==='gst-calculator'){
  app.innerHTML=form(field('Amount (₹)','amount','number','min="0" step="any" value="1000"')+field('GST rate (%)','rate','number','min="0" max="100" step="any" placeholder="Enter applicable rate"')+select('Calculation','mode',[['add','Add GST'],['remove','Remove GST']]),'Calculate GST');
  submit(()=>{const x=number('amount'),r=number('rate')/100,base=value('mode')==='add'?x:x/(1+r),total=base*(1+r);show('<span class="meta">Total including GST</span><strong class="big">₹'+format(total)+'</strong><div class="stats"><div class="stat"><strong>₹'+format(base)+'</strong><span>Base amount</span></div><div class="stat"><strong>₹'+format(total-base)+'</strong><span>GST amount</span></div></div>')})
 }else if(id==='unit-converter'){
  app.innerHTML=form(select('Measurement','kind',Object.keys(unitSets).map(x=>[x,x]))+field('Value','amount','number','step="any" value="1"')+select('From','from',[])+select('To','to',[]),'Convert');
  const reset=()=>{const opts=unitSets[value('kind')];for(const x of ['from','to'])$('#'+x).innerHTML=opts.map(u=>'<option value="'+u[0]+'">'+u[1]+'</option>').join('');$('#to').selectedIndex=1};$('#kind').addEventListener('change',reset);reset();
  submit(()=>{const n=number('amount'),kind=value('kind'),f=value('from'),t=value('to');let y;if(kind==='Temperature'){let c=f==='F'?(n-32)*5/9:f==='K'?n-273.15:n;if(c<-273.150000001)throw Error('Temperature cannot be below absolute zero.');y=t==='F'?c*9/5+32:t==='K'?c+273.15:c}else{const get=u=>unitSets[kind].find(x=>x[0]===u)[2];y=n*get(f)/get(t)}showValue(format(y,8)+' '+t,format(n,8)+' '+f+' converted to '+t)})
 }else if(id==='json-formatter'){
  app.innerHTML=form(area('JSON','text','{"name": "Toolyara", "free": true}')+select('Output style','style',[['pretty','Format (2-space indentation)'],['min','Minify']]),'Process JSON');submit(()=>{const parsed=JSON.parse(value('text'));textResult(JSON.stringify(parsed,null,value('style')==='pretty'?2:0))})
 }else if(id==='base64-encoder-decoder'){
  app.innerHTML=form(textInput()+select('Mode','mode',[['encode','Encode text to Base64'],['decode','Decode Base64 to text']]),'Convert');
  submit(()=>{const s=value('text');if(value('mode')==='encode'){const raw=new TextEncoder().encode(s);let str='';for(let i=0;i<raw.length;i+=8192)str+=String.fromCharCode(...raw.subarray(i,i+8192));textResult(btoa(str))}else{try{const decoded=atob(s),raw=Uint8Array.from(decoded,c=>c.charCodeAt(0));textResult(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{throw Error('Input is not valid Base64-encoded UTF-8 text.')}}})
 }else if(id==='password-generator'){
  app.innerHTML=form(field('Password length','length','number','min="8" max="128" step="1" value="20"'),'Generate password','<div class="check-row">'+[['upper','Uppercase (A–Z)'],['lower','Lowercase (a–z)'],['digits','Numbers (0–9)'],['special','Symbols (!@#$)']].map(([x,label])=>'<label><input type="checkbox" id="'+x+'" checked>'+label+'</label>').join('')+'</div>');
  submit(()=>{const sets=[['upper','ABCDEFGHIJKLMNOPQRSTUVWXYZ'],['lower','abcdefghijklmnopqrstuvwxyz'],['digits','0123456789'],['special','!@#$%^&*()-_=+[]{}:,.?']].filter(x=>$('#'+x[0]).checked).map(x=>x[1]);textResult(generatePassword(number('length'),sets))})
 }
}
