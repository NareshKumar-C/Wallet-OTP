/* Compact, theme-aware interface artwork. Markup here contains no account data. */
const WalletUI=(()=>{
  const marks={
    today:'<path d="m3.5 9.8 7-6a2.3 2.3 0 0 1 3 0l7 6v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/><path d="M9 16.5h6"/>',
    history:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 4h.2m3.8 0h.2m3.8 0h.2m-8.2 3.5h.2m3.8 0h.2"/>',
    report:'<rect x="3" y="12" width="4" height="9" rx="1.5"/><rect x="10" y="4" width="4" height="17" rx="1.5"/><rect x="17" y="8" width="4" height="13" rx="1.5"/>',
    plan:'<circle cx="11.5" cy="12.5" r="9"/><circle cx="11.5" cy="12.5" r="5"/><path d="m11.5 12.5 7-7m-1 1V4l3-3v2.5H23l-3 3Z"/>',
    account:'<circle cx="12" cy="7.5" r="4.2"/><path d="M4 20.5c0-4 3.4-6.5 8-6.5s8 2.5 8 6.5Z"/>',
    swap:'<path d="M4 7h16l-4-4M20 17H4l4 4"/>',
    edit:'<path d="m14.5 5.4 4.1 4.1M3.5 20.5l5.2-1 12-12a1.9 1.9 0 0 0 0-2.7l-1.5-1.5a1.9 1.9 0 0 0-2.7 0l-12 12-1 5.2Z"/>',
    in:'<path d="M18 6 6 18M6 7v11h11"/>',
    out:'<path d="M6 18 18 6M7 6h11v11"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5v6l4 2"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
    bolt:'<path d="M13 2 4 14h7l-1 8 10-13h-8l1-7Z" fill="currentColor"/>',
    sound:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 1 0 14 0m-7 7v4m-3 0h6"/>',
    phone:'<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M10 5h4m-3.5 14h3"/>',
    info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-8.5v.1"/>',
    wallet:'<path d="M18 8V4c0-1.3-.7-1.8-2-1.5L5 5.5C3.8 5.8 3 6.7 3 8v10c0 1.7 1.3 3 3 3h12a3 3 0 0 0 3-3v-8c0-1.2-.8-2-2-2H3m18 4h-5a2.5 2.5 0 0 0 0 5h5M16.5 14.5h.1"/>',
    list:'<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21Zm4 5h6m-6 4h4"/>',
    pie:'<path d="M10.5 3a9 9 0 1 0 10.4 10.5H10.5Z"/><path d="M14 2.5v7.4h7.4A9 9 0 0 0 14 2.5Z"/>',
    star:'<path d="M12 1c1.1 7.9 3.1 9.9 11 11-7.9 1.1-9.9 3.1-11 11C10.9 15.1 8.9 13.1 1 12 8.9 10.9 10.9 8.9 12 1Z" fill="currentColor" stroke="none"/>',
    moon:'<path d="M21 14.6A9.5 9.5 0 0 1 9.4 3a9.4 9.4 0 1 0 11.6 11.6Z"/>',
    sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
    hills:'<path d="M2 17h20m-15 4h10M6.5 14a5.5 5.5 0 1 1 11 0M12 2v3M3 6l2 2m16-2-2 2M2 13h1m18 0h1"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 6 6"/>'
  };
  function icon(name){
    const wrap=document.createElement('span');
    wrap.className='symbol s-'+name;wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+marks[name]+'</svg>';
    return wrap;
  }
  function art(cls,viewBox,content){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class',cls);svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox',viewBox);svg.setAttribute('preserveAspectRatio',cls==='horizon'?'xMaxYMid slice':'none');
    svg.innerHTML=content;return svg;
  }
  function horizon(phase){
    const night=phase==='moon';
    const sky=night?['#281a64','#936ac1','#f997a6']:phase==='hills'?['#7357bf','#fc9395','#ffc883']:['#595bc8','#8eacf8','#ffe1a2'];
    const sun=night?'<path fill="#fff4cd" d="M137 16a19 19 0 1 0 20 24 20 20 0 0 1-20-24Z"/>':
      '<circle cx="142" cy="43" r="19" fill="#ffefae"/><path d="M68 30q6-2 10 3 2-6 9-7m-36-5q4-1 7 2 1-3 5-4" stroke="#402551" fill="none" stroke-width="1.5"/>';
    return art('horizon','0 0 205 106',
      '<defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+sky[0]+'"/><stop offset=".54" stop-color="'+sky[1]+'"/><stop offset=".85" stop-color="'+sky[2]+'"/></linearGradient></defs>'+
      '<path fill="url(#sky)" d="M0 0h205v106H0Z"/><g fill="#ffedb0" opacity=".12"><circle cx="142" cy="43" r="44"/><circle cx="142" cy="43" r="31"/></g>'+sun+
      '<path fill="#fff" opacity=".8" d="m100 12 1.3 4.7 4.7 1.3-4.7 1.3L100 24l-1.3-4.7L94 18l4.7-1.3Zm77 9 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>'+
      '<path fill="#fff" opacity=".27" d="M74 45h39a5 5 0 0 0-8-4c-2-7-12-8-15 0-7-4-13 0-16 4Zm88-7h39c-2-3-7-5-12-4-3-5-10-6-14 1-5-1-9 0-13 3Z"/>'+
      '<path d="M0 65 Q36 58 66 62T146 60T205 50V106H0Z" fill="#e196b9"/>'+
      '<path d="M0 54Q31 68 64 59T121 60Q155 77 205 60v46H0Z" fill="#9d76b2"/>'+
      '<path d="M0 70Q25 82 81 80C142 78 162 49 205 47v59H0Z" fill="#594083"/>'+
      '<path d="M0 52C83 49 101 102 183 95L205 90v16H0Z" fill="#42366e"/>'+
      '<path d="M77 106Q123 87 165 83T205 68v38Z" fill="#27274d"/>'+
      '<g fill="#27274d"><path id="pine" d="m172 82 7-12h-4l5-9h-2l4-10 5 10h-2l5 9h-4l7 12Z"/><use href="#pine" transform="translate(56 24) scale(.68)"/><use href="#pine" transform="translate(98 37) scale(.54)"/></g>');
  }
  function contours(){
    let paths='';
    for(let i=0;i<16;i++){
      paths+='<path d="M-10 '+(60+i*7)+' C130 '+(198+i*7)+' 263 '+(-65+i*8)+' 465 '+(83+i*8)+'"/>';
    }
    return art('contours','0 0 440 270','<g fill="none" stroke="white" stroke-width=".75">'+paths+'</g>');
  }
  function orbit(){
    return art('orbit','0 0 380 224',
      '<g fill="none" stroke="currentColor" transform="rotate(-13 190 112)"><ellipse cx="190" cy="112" rx="169" ry="63" opacity=".27"/><ellipse cx="190" cy="112" rx="153" ry="49" opacity=".18" stroke-dasharray="3 6"/></g>'+
      '<g fill="currentColor"><circle cx="28" cy="150" r="2.8"/><circle cx="307" cy="39" r="3"/><circle cx="326" cy="120" r="4"/><circle cx="83" cy="178" r="3"/></g>'+
      '<g fill="#ffd072"><path d="M82 49q2 12 12 13-10 1-12 13-1-12-12-13 11-1 12-13Zm222 87q1 11 11 12-10 1-11 12-2-11-11-12 9-1 11-12Zm-17-84q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z"/></g>'+
      '<path fill="#ec8cc4" d="M113 19q2 7 8 8-6 1-8 8-1-7-7-8 6-1 7-8Zm-53 91q2 7 8 8-6 1-8 8-1-7-7-8 6-1 7-8Z"/>');
  }
  // Palette-independent colours keep the five pictograms recognisable on every device.
  const navMarks={
    today:'<defs><linearGradient id="paper" x2="0" y2="1"><stop stop-color="#fffaff"/><stop offset="1" stop-color="#cecfe9"/></linearGradient></defs>'+
      '<path fill="url(#paper)" d="M4 1h16l5 5v24H4z"/><path d="M20 1v6h5" fill="#afb8e5"/>'+
      '<path stroke="#9da9cb" stroke-linecap="round" stroke-width="1.5" d="M8 9h11M8 13h11M8 17h8M8 21h6M8 25h4"/>'+
      '<g transform="rotate(42 22 20)"><rect x="19" y="8" width="6" height="17" rx="1" fill="#ffae46"/><path fill="#ff596d" d="M19 13v-3q0-2 2-2h2q2 0 2 2v3Z"/><path fill="#ffc8a2" d="M19 25h6l-3 6z"/><path fill="#854744" d="m20.8 28.4 1.2 2.6 1.2-2.6z"/><path fill="#ffda70" d="M19 13h2v12h-2z"/></g>',
    history:'<defs><linearGradient id="dates" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#cbc3dd"/></linearGradient></defs>'+
      '<rect x="1.5" y="4" width="29" height="26.5" rx="4.5" fill="url(#dates)"/><path d="M1.5 11V8q0-5 5-5h19q5 0 5 5v3Z" fill="#92c2ff"/>'+
      '<path stroke="#6578ca" stroke-width="2.5" stroke-linecap="round" d="M8 2v4m16-4v4"/><path fill="#9b8eba" d="M6 14h4v3.5H6zm8 0h4v3.5h-4zm8 0h4v3.5h-4zM6 19.5h4V23H6zm8 0h4V23h-4zm8 0h4V23h-4zM6 25h4v3H6zm8 0h4v3h-4z"/>',
    report:'<defs><linearGradient id="graph" x2=".2" y2="1"><stop stop-color="#fffded"/><stop offset="1" stop-color="#cecee7"/></linearGradient></defs>'+
      '<rect x="1" y="1" width="30" height="30" rx="4" fill="url(#graph)"/><path stroke="#bfc5df" stroke-width=".85" d="M2 9h28M2 16h28M2 23h28M10 2v28m10-28v28"/>'+
      '<path fill="#92db6d" d="M4 9h6v22H4z"/><path fill="#f55a93" d="M13 17h6v14h-6z"/><path fill="#4897ee" d="M22 5h6v26h-6z"/><path fill="#fff" opacity=".35" d="M4 9h2v21H4zm9 8h2v14h-2zm9-12h2v26h-2z"/>',
    plan:'<circle cx="14" cy="18" r="13.4" fill="#ee4886"/><circle cx="14" cy="18" r="9.6" fill="#fce0e3"/><circle cx="14" cy="18" r="6.1" fill="#e9386d"/><circle cx="14" cy="18" r="2.4" fill="#fdf2bf"/>'+
      '<path stroke="#666aa8" stroke-width="3" stroke-linecap="round" d="M14 18 27 5"/><path fill="#5aa9ff" d="M21 10V6l6-6 .5 5L32 6l-6 6h-5z"/><path stroke="#88e0ff" stroke-width="1.5" d="M21 11 29 3"/>',
    account:'<defs><linearGradient id="person" x2=".7" y2="1"><stop stop-color="#b892f9"/><stop offset=".5" stop-color="#8555c9"/><stop offset="1" stop-color="#654394"/></linearGradient></defs>'+
      '<path fill="url(#person)" stroke="#ffffff35" stroke-width=".7" d="M16 1c-5.1 0-8 3.8-8 9 0 4 1.7 7.2 4.3 9v1.5C5 22 2 25.3 2 30h28c0-4.7-3-8-10.3-9.5V19C22.3 17.2 24 14 24 10c0-5.2-2.9-9-8-9Z"/>'
  };
  function navIcon(key){
    return art('nav-art','0 0 32 32',navMarks[key]);
  }
  return {icon,horizon,contours,orbit,navIcon};
})();
