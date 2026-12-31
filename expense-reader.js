/* Local PDF and workbook readers. Never submit files or open embedded links. */
window.ExpenseReader=(()=>{
'use strict';
const libraries=new Map();
function load(name){
  if(!libraries.has(name))libraries.set(name,new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='vendor/'+name+'.js';
    script.onload=resolve;
    script.onerror=()=>{libraries.delete(name);reject(new Error('Reader unavailable. Check the vendor folder and reload the app.'))};
    document.head.append(script);
  }));
  return libraries.get(name);
}
const clean=v=>String(v??'').replace(/[\u200b-\u200f\ufeff]/g,'').replace(/\s+/g,' ').trim();
const norm=v=>clean(v).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const pad=v=>String(v).padStart(2,'0');
const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const dateRE=/\b(?:(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})|(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})|(\d{1,2})(?:st|nd|rd|th)?[-/ ]+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?:[ ,/-]+(\d{4}|\d{2})(?!\d|:))?|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[-/ ]+(\d{1,2})(?:st|nd|rd|th)?(?:[ ,/-]+(\d{4}|\d{2})(?!\d|:))?)\b/i;
const timeRE=/\b([01]?\d|2[0-3]):([0-5]\d)(?::\d\d)?\s*(am|pm)?\b/i;
function dateInfo(value,year){
  const found=clean(value).match(dateRE);
  if(!found)return null;
  let y=found[1]||found[6]||found[9]||found[12]||year;
  if(y.length===2)y='20'+y;
  let m=Number(found[2]||found[5])||months.indexOf((found[8]||found[10]||'').toLowerCase())+1;
  let d=Number(found[3]||found[4]||found[7]||found[11]);
  if(found[4]&&m>12&&d<=12)[d,m]=[m,d];
  const date=y+'-'+pad(m)+'-'+pad(d);
  const dt=new Date(date+'T00:00');
  return {date:!isNaN(dt)&&dt.getDate()===d?date:'',text:found[0],partial:!found[1]&&!found[6]&&!found[9]&&!found[12]};
}
function timeValue(value){
  const t=clean(value).match(timeRE);
  if(!t)return '';
  const h=+t[1],ampm=(t[3]||'').toLowerCase();
  return pad(ampm?h%12+(ampm==='pm'?12:0):h)+':'+t[2];
}
function money(value){
  if(typeof value==='number')return Number.isFinite(value)?value:null;
  let s=clean(value).replace(/[−–]/g,'-').replace(/^(?:dr|cr)\.?\s*/i,'').replace(/\s*(?:dr|cr|debit|credit)\.?$/i,'')
    .replace(/(rs\.?|inr|₹|\$|€|£)/gi,'').replace(/\s+/g,'').replace(/\/-$/,'');
  if(/^\(.*\)$/.test(s))s='-'+s.slice(1,-1);
  if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{2,3})*,\d{3})(?:\.\d{1,2})?$/.test(s))return null;
  return Number(s.replace(/,/g,''));
}
function column(value){
  const s=norm(value).replace(/\b(inr|rs|rupees|usd|dd mm yyyy|dd mm yy|yyyy mm dd)\b/g,'').replace(/\s+/g,' ').trim();
  if(/^(?:txn |trans |transaction |value |payment |expense |posting |posted |booking |entry |purchase |bill |voucher )?date(?: time| and time)?$|^dt$/.test(s))return 'date';
  if(/^(txn |transaction )?time$/.test(s))return 'time';
  if(/^(?:transaction |expense |payment |item |txn )?(?:description|detail[s]?|particulars?|narration|narrative|merchant(?: name)?|spent on|description of expense|details of expense|product(?: name)?|expense head|payee|name|notes?|remarks?|memo|item[s]?|purpose|reason|paid to|vendor|title|details of transaction|edhukku)$/.test(s))return 'note';
  if(/^(?:expense )?categor(?:y|ies)$|^head$/.test(s))return 'cat';
  if(/^(?:payment|pay|mode|payment mode|payment type|payment method|paid by|pay mode|method|mode of payment|account)$/.test(s))return 'pay';
  if(/^(?:type|status|transaction type|txn type|dr cr|cr dr|debit credit|credit debit|transaction status|income expense|expense income|d c|c d|flow|direction|nature)$/.test(s))return 'type';
  if(/^(?:debits?|dr|withdrawals?|withdrawn|paid out|spent|money out|outflow|selavu|expenses?|payments made)(?: amount| amt| rs)?$/.test(s)||/^(?:amount|amt) (dr|debit)$|^debit amount dr$|^withdrawal amount dr$/.test(s))return 'debit';
  if(/^(?:credits?|cr|deposits?|money in|inflow|income|varavu|received|paid in)(?: amount| amt)?$/.test(s)||/^(?:amount|amt) (cr|credit)$|^credit amount cr$|^deposit amount cr$/.test(s))return 'credit';
  if(/^(?:amount|amt|price|total|cost|value|sum|total price|net amount|total amount|amount paid|paid|transaction amount|txn amount|bill amount|payment amount|expense amount|expense amt|total cost|line total|amount dr cr|amount cr dr|amount spent|total expenses?|total spent|expense value|spent amount)$/.test(s))return 'amount';
  if(/\bbalance\b|^bal$|^meedhi$/.test(s))return 'balance';
  return '';
}
function header(cells){
  if(cells.some(v=>money(v)!=null||dateRE.test(clean(v))))return null;
  const map={};
  cells.forEach((cell,i)=>{const k=column(cell);if(k&&(!(k in map)||k==='amount'&&/^(?:price|value|cost)$/.test(norm(cells[map[k]]))))map[k]=i});
  if(map.amount!=null&&map.debit!=null&&/^(?:expenses?|selavu)$/.test(norm(cells[map.debit]))&&map.credit==null){
    if(map.note==null)map.note=map.debit;
    delete map.debit;
  }
  if(map.amount==null&&map.debit==null&&map.credit==null)return null;
  if(map.balance!=null&&map.note==null&&map.date==null&&map.type==null)return null;
  if(Object.keys(map).length<2&&!/^(?:amount|amt|debit|withdrawal|expense amount)$/.test(norm(cells[0])))return null;
  return map;
}
const summaryRE=/^(?:(?:grand |net |sub ?|daily |monthly |overall |page |expense |expenses |total |debit |credit |bill )?total[s]?|balance|opening bal(?:ance)?|closing bal(?:ance)?|carried forward|brought forward|amount due|amount payable|summary|statement period|page \d+|meedhi|motha selavu|total selavu|available balance|account no|account number|customer id|phone number|mobile no|invoice no|invoice number|gstin|ifsc|tax invoice|entries)(?:\b|$)/i;
const creditRE=/^(?:c|cr|credit(?:ed)?|deposit[s]?|varavu|income|received|in|money in|refund(?:ed)?|reversal|cashback|salary|interest received|payment received|transfer in|failed|pending|reversed|cancelled|declined|unsuccessful)\b/i;
function excluded(type,note,raw){
  return creditRE.test(norm(type))||/\b(?:failed|pending|cancelled|reversed|declined|unsuccessful|credited|refunded)\b/i.test(type)
    ||/^(?:salary|income|varavu|received from|payment received|money received|credited|deposit|refund|cashback|reversal|interest received)\b/i.test(norm(note))
    ||/\b(?:credited|refunded|failed|cancelled|reversed|declined)\b|\b(?:credit|cr)\s*$|\bUPI[/-]CR[/-]/i.test(note)
    ||/(?:\d\s*(?:cr|credit)\.?$|^cr\b|^\s*\+)/i.test(clean(raw));
}
function tableRow(ctx,cells,map,src){
  const get=k=>clean(cells[map[k]]),date=get('date'),amount=get('debit')||get('amount');
  if(summaryRE.test(norm(get('note')))||summaryRE.test(norm(get('cat')))||summaryRE.test(norm(cells.find(x=>clean(x)))))return;
  if(map.debit!=null&&map.credit!=null&&money(get('credit'))>0&&!money(get('debit')))return;
  if(!amount||!money(amount)){
    if(dateInfo(date,ctx.year)&&get('note')&&!get('credit'))ctx.skipped++;
    return;
  }
  const note=get('note')||get('cat')||'Expense';
  if(excluded(get('type'),note,amount)||creditRE.test(norm(get('cat'))))return;
  const parsed=dateInfo(date,ctx.year);
  const explicit=map.debit!=null||/^(?:dr|d|debit|expense|out|selavu|withdrawal)\b/i.test(get('type'))||/dr\.?$/i.test(amount);
  push(ctx,{date:parsed?.date||'',time:timeValue(get('time')||date),amount:money(amount),note,category:get('cat'),payment:get('pay'),source:src,explicit,
    invalid:!!date&&!parsed?.date,assumed:!!parsed?.partial});
}
function push(ctx,row){
  if(!row.amount||Math.abs(row.amount)>=1e12||!Number.isFinite(row.amount)){ctx.skipped++;return}
  const value=Math.round(Math.abs(row.amount)*100)/100;
  if(!value)return;
  ctx.rows.push({...row,amount:value,negative:row.amount<0,note:clean(row.note).slice(0,120),scan:ctx.scan});
}
function lineRow(ctx,text,source){
  const full=clean(text);
  if(!full||summaryRE.test(norm(full)))return;
  if(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(?:19|20)\d{2}$/i.test(full)||/^(?:.*\s)?(?:statement|period|report|year|expenses?|transactions?)\b.*\d{4}$/i.test(full))return;
  let s=full.replace(/^(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*[ ,]+/i,'');
  const date=dateInfo(s,ctx.year);
  if(date)s=s.replace(date.text,' ');
  const time=timeValue(s);
  s=clean(s.replace(timeRE,' ').replace(/^[\s,;|:-]+/,''));
  if(/(?:^|\s)(?:cr|credit|varavu|income|received|refund|failed|pending|reversed)(?:\b|$)/i.test(s))return;
  const hit=s.match(/(?:^|\s|[,;:=|–-])((?:[+-]\s*)?(?:(?:₹|Rs\.?|INR|\$)\s*)?\(?[+-]?\d[\d,]*(?:\.\d{1,2})?\)?(?:\/-)?(?:\s*(?:dr|cr|debit|credit)\.?)?)\s*$/i);
  if(!hit){if(date&&s.length>2)ctx.skipped++;return}
  const amt=money(hit[1]);
  let note=clean(s.slice(0,hit.index).replace(/^[#]?\d{1,3}[.)]\s+|[\s,;:/|=-]+$/g,''));
  if(!note||!amt||summaryRE.test(norm(note))||excluded('',note,hit[1])||!/\p{L}/u.test(note))return;
  if(/\d[.,]\d\d\s*(?:dr|cr)?\s*$/i.test(note)&&!/\b(?:qty|kg|pcs)\b/i.test(note)){ctx.skipped++;return}
  if(!date&&!/[₹$]|rs\.?|inr/i.test(hit[1])&&/\b(?:ref|id|no|code|card ending|pin|upi ref|order|phone|mobile|date|a c|account)\b/i.test(norm(note)))return;
  const category=note.match(/\(([^,()]+),\s*(?:cash|upi|bank|card)\)$/i);
  const payment=note.match(/\b(cash|upi|bank|card)\b/i)?.[1]||'';
  if(category)note=note.slice(0,category.index).trim();
  push(ctx,{date:date?.date||'',time,amount:amt,note,category:category?.[1]||'',payment,source,explicit:/\b(?:debit|dr|paid|selavu)\b/i.test(s),
    invalid:!!date&&!date.date,assumed:!!date?.partial});
}
function signedRows(ctx,start){
  // A generic Amount column containing negative debits often uses positive numbers for credits.
  const block=ctx.rows.slice(start);
  if(block.some(r=>r.negative&&!r.explicit)){
    for(const row of block)if(!row.negative&&!row.explicit)row.ambiguous=true;
  }
}
async function workbook(file,ctx){
  await load('xlsx');
  if(ctx.signal.aborted)return;
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(!((bytes[0]===0x50&&bytes[1]===0x4b)||(bytes[0]===0xd0&&bytes[1]===0xcf)||bytes[0]===0x09))
    throw new Error('Please choose a real Excel workbook (.xlsx or .xls).');
  let wb;
  try{wb=XLSX.read(bytes,{type:'array',cellDates:true,cellHTML:false,cellFormula:false,cellStyles:false,dense:true})}
  catch{throw new Error('Unable to read this workbook. Save an unlocked Excel copy and try again.')}
  for(const [i,name] of wb.SheetNames.entries()){
    if(wb.Workbook?.Sheets?.[i]?.Hidden)continue;
    const ws=wb.Sheets[name],start=ctx.rows.length;
    if(!ws?.['!ref'])continue;
    const cells=ws['!data']||[];
    let columns=null;
    for(const index of Object.keys(cells)){
      const row=cells[index];
      if(!row)continue;
      const a=[];
      for(const j of Object.keys(row)){
        const c=row[j];if(!c||c.t==='e')continue;
        const v=c.v;
        if(v instanceof Date){
          const t=pad(v.getHours())+':'+pad(v.getMinutes());
          a[j]=v.getFullYear()<1901?t:v.getFullYear()+'-'+pad(v.getMonth()+1)+'-'+pad(v.getDate())+(t==='00:00'?'':' '+t);
        }else a[j]=typeof v==='number'?Math.round(v*100)/100:clean(v);
      }
      const src=name+' · Row '+(+index+1),h=header(a);
      if(h){
        if(!columns&&Object.keys(h).length>1)ctx.rows.splice(start);
        columns=h;continue;
      }
      if(columns){
        const k=columns.date;
        if(typeof a[k]==='number'&&a[k]>=20000&&a[k]<90000){
          const d=XLSX.SSF.parse_date_code(a[k],{date1904:wb.Workbook?.WBProps?.date1904});
          if(d)a[k]=d.y+'-'+pad(d.m)+'-'+pad(d.d);
        }
        tableRow(ctx,a,columns,src);
      }else lineRow(ctx,a.filter(v=>v!==undefined).join(' '),src);
    }
    signedRows(ctx,start);
  }
}

/* Keep column positions so a bank statement's balance never replaces its debit. */
function linesOf(words){
  const rows=[];
  for(const word of words.sort((a,b)=>a.y-b.y||a.x-b.x)){
    const last=rows[rows.length-1];
    if(last&&Math.abs(last.y-word.y)<Math.max(2,Math.min(word.h,last.h)*.55))last.cells.push(word);
    else rows.push({y:word.y,h:word.h,cells:[word]});
  }
  return rows.map(r=>r.cells.sort((a,b)=>a.x-b.x));
}
// Older Selavu exports contain only a picture of the four-column ledger.
// Use its date/time positions and ignore the large balance/summary tiles.
function walletScan(ctx,lines,page){
  const text=lines.map(row=>row.map(w=>w.s).join(' ')).join('\n');
  const ledger=lines.some(row=>/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/i.test(row[0]?.s)&&row.some(w=>w.x>800));
  if(!ledger||(!ctx.wallet&&!/\b(?:selavu|meedhi|varavu|payanam|kanakku)\b/i.test(text)))return false;
  ctx.wallet=true;
  const year=text.match(/\b(?:19|20)\d{2}\b/);
  if(year)ctx.year=year[0];
  let index=0;
  for(const row of lines){
    index++;
    const segment=(lo,hi)=>clean(row.filter(w=>w.x>=lo&&w.x<hi).map(w=>w.s).join(' '));
    const date=dateInfo(segment(0,231),ctx.year),time=timeValue(segment(231,375));
    if(!date||!time)continue;
    let note=segment(375,778);
    const raw=segment(778,1000);
    if(/^\+/.test(raw)||/\bVaravu\b/i.test(note)||excluded('',note,raw))continue;
    const amount=money(raw.replace(/^[^\d+-]+\s*/,''));
    if(!amount){ctx.skipped++;continue}
    const parts=note.match(/^(.*?)\s*\(([^,()]*),\s*([^()]*)\)$/);
    push(ctx,{date:date.date,time,amount,note:parts?.[1]||note||'Expense',category:parts?.[2]||'',payment:parts?.[3]||'',
      source:'Page '+page+' · Line '+index,explicit:true,invalid:!date.date});
  }
  return true;
}
function pdfRows(ctx,lines,page,layout){
  if(ctx.scan&&walletScan(ctx,lines,page))return null;
  let n=0;
  const firstHeader=lines.findIndex(items=>Object.keys(header(items.map(w=>w.s))||{}).length>1);
  if(firstHeader>=0){
    for(const row of lines.slice(0,firstHeader)){
      const year=row.map(w=>w.s).join(' ').match(/\b(?:19|20)\d{2}\b/);
      if(year)ctx.year=year[0];
    }
  }
  for(const items of lines){
    n++;
    if(n<=firstHeader)continue;
    const words=items.map(item=>item.s),joined=clean(words.join(' ')),src='Page '+page+' · Line '+n;
    if(!joined||summaryRE.test(norm(joined)))continue;
    const map=header(words);
    if(map&&Object.keys(map).length>1){
      layout={map,items};
      continue;
    }
    if(!layout||items.length===1){
      if(layout?.map.balance!=null&&items.length===1&&dateInfo(joined,ctx.year)){ctx.skipped++;continue}
      lineRow(ctx,joined,src);continue;
    }
    const cells=[],head=layout.items,columns=layout.map;
    for(const word of items){
      let k=0;
      for(let j=1;j<head.length;j++){
        const boundary=head[j].x-Math.min(head[j].h*1.6,(head[j].x-head[j-1].x)*.33);
        if(word.x>=boundary)k=j;
      }
      cells[k]=clean((cells[k]||'')+' '+word.s);
    }
    const hasDate=dateInfo(cells[columns.date],ctx.year);
    if(columns.date!=null&&!hasDate&&!dateInfo(joined,ctx.year)){
      if(cells[columns.date]||!cells[columns.note]||!money(cells[columns.debit??columns.amount]))continue;
    }
    const idx=columns.debit??columns.amount;
    if(ctx.scan&&cells[idx])cells[idx]=cells[idx].replace(/^[¥%?£₹$FT]\s*(?=\d)/,'');
    const amount=cells[idx];
    if(columns.balance!=null&&columns.debit==null&&columns.amount==null)continue;
    if((!amount||money(amount)==null)&&columns.balance==null&&columns.credit==null&&columns.type==null){
      lineRow(ctx,joined,src);continue;
    }
    tableRow(ctx,cells,columns,src);
  }
  return layout;
}
async function ocr(page,ctx){
  if(!ctx.ocr){
    // Blob workers also work when index.html is opened directly from an extracted folder.
    await Promise.all([load('tesseract.min'),load('ocr-assets')]);
    ctx.signal.throwIfAborted();
    const engine=window.SelavuOCR,workerPath=URL.createObjectURL(engine.worker);
    let worker;
    try{
      const bytes=Uint8Array.from(atob(engine.english),c=>c.charCodeAt(0));
      worker=await Tesseract.createWorker([{code:'eng',data:bytes}],1,{
        workerPath,cacheMethod:'none',workerBlobURL:false,errorHandler:()=>{}
      });
    }finally{URL.revokeObjectURL(workerPath)}
    if(ctx.signal.aborted){worker.terminate();ctx.signal.throwIfAborted()}
    ctx.ocr=worker;
    await ctx.ocr.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
  }
  ctx.signal.throwIfAborted();
  const canvas=document.createElement('canvas');
  const base=page.getViewport({scale:1}),v=page.getViewport({scale:Math.min(1800/base.width,2450/base.height)});
  canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);
  try{
    await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
    const {data}=await ctx.ocr.recognize(canvas,{}, {blocks:true,text:true});
    const words=[];
    for(const b of data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines)for(const w of l.words){
      const {x0,y0,y1}=w.bbox,s=clean(w.text);
      if(s)words.push({s,x:x0/v.width,y:(y0+y1)/2,h:y1-y0});
    }
    return linesOf(words.map(w=>({...w,x:w.x*1000,h:w.h*1000/v.width,y:w.y*1000/v.width})));
  }finally{canvas.width=canvas.height=0}
}
async function pdf(file,ctx){
  await load('pdf');
  if(location.protocol==='file:')await load('pdf.local');
  pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.js',document.baseURI).href;
  const task=pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:true,stopAtErrors:false});
  const stop=()=>{task.destroy().catch(()=>{});ctx.ocr?.terminate()};
  ctx.signal.addEventListener('abort',stop,{once:true});
  task.onPassword=(submit,reason)=>ctx.password(submit,reason===2);
  try{
    const doc=await task.promise;
    let layout=null,wasScan=false;
    for(let index=1;index<=doc.numPages;index++){
      ctx.signal.throwIfAborted();
      const page=await doc.getPage(index),v=page.getViewport({scale:1});
      const content=await page.getTextContent();
      const words=content.items.filter(i=>i.str&&i.str.trim()).map(i=>{
        const t=pdfjsLib.Util.transform(v.transform,i.transform);
        return {s:clean(i.str),x:t[4]*1000/v.width,y:t[5]*1000/v.width,h:Math.max(1,i.height)*1000/v.width};
      });
      ctx.scan=!words.length||words.map(w=>w.s).join('').length<10;
      if(wasScan!==ctx.scan)layout=null;
      wasScan=ctx.scan;
      const label='Page '+index+' of '+doc.numPages;
      ctx.progress((ctx.scan?'Scanning · ':'Reading · ')+label);
      const lines=ctx.scan?await ocr(page,ctx):linesOf(words);
      layout=pdfRows(ctx,lines,index,layout);
      page.cleanup();
    }
    signedRows(ctx,0);
  }finally{
    ctx.signal.removeEventListener('abort',stop);
    if(!ctx.signal.aborted)stop();
  }
}
async function read(file,options){
  if(!/\.(pdf|xlsx|xls)$/i.test(file.name))throw new Error('Choose a PDF or Excel file (.xlsx or .xls).');
  if(!file.size)throw new Error('This file is empty.');
  const ctx={...options,year:options.today.slice(0,4),rows:[],skipped:0,scan:false};
  if(/\.pdf$/i.test(file.name))await pdf(file,ctx);else await workbook(file,ctx);
  return {rows:ctx.rows,skipped:ctx.skipped};
}
return {read};
})();
