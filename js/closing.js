// PDF ligero y autónomo: texto, paginación y descarga local.
const downloadButton = document.getElementById('download-summary');
const playQuizButton = document.getElementById('play-quiz');
const riskSummary = document.getElementById('summary-risk');
const quizScreen = document.getElementById('quiz-screen');
const riskDetails = riskScreen.querySelector('.risk-details');
const riskTimeline = riskScreen.querySelector('.risk-timeline');
let downloadBusy = false;
function pdfText(value) {
  return value.replace(/👩/gu, 'Mujer').replace(/👨/gu,'Hombre').replace(/≥/g, '>=').replace(/→/g,' a ').replace(/[−–—]/g,'-').replace(/[·•]/g,' - ').replace(/[^\x20-\xff\n]/gu,'').replace(/[\\()]/g, '\\$&');
}
function wrapPdf(text, max = 91) {
  const words = text.trim().split(/\s+/); const lines=[]; let line='';
  for (const word of words) {
    if (line && (line+' '+word).length > max) { lines.push(line); line=word; }
    else line += (line?' ':'')+word;
  }
  if (line) lines.push(line); return lines;
}
function downloadSummaryPdf() {
  const sections = [{title:'Regímenes pensionales', text:'RPM: edad y semanas, fondo común. RAIS: capital suficiente (art. 64) o garantía mínima (art. 65), rendimientos en cuenta individual.'}];
  historySummary.querySelectorAll('.summary-entry:not([hidden])').forEach(entry => {
    const title = entry.querySelector('strong').innerText;
    const text = entry.innerText.slice(title.length).trim();
    sections.push({title,text});
  });
  const pages = [[]];
  let page=pages[0], y=780;
  function line(value, size=10, bold=false) {
    if (y < 48) { page=[];pages.push(page); y=780; }
    page.push(`BT /${bold?'F2':'F1'} ${size} Tf 48 ${y} Td (${pdfText(value)}) Tj ET`);
    y -= size+5;
  }
  line('Resumen del recorrido pensional en Colombia',18,true);
  line('Material académico · Fuentes legales y jurisprudenciales',10);
  y-=12;
  sections.forEach(section => {
    if (y < 100) { page=[]; pages.push(page); y=780; }
    line(section.title,12,true);
    section.text.split(/\n+/).forEach(part=>wrapPdf(part).forEach(item=>line(item)));
    y-=8;
  });
  const objects=[null, '<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  const pageRefs=[];
  pages.forEach((commands,index)=>{
    const pageId=objects.length, streamId=pageId+1;
    pageRefs.push(pageId+' 0 R');
    const stream=commands.concat(`BT /F1 9 Tf 48 25 Td (Página ${index+1} de ${pages.length}) Tj ET`).join('\n');
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamId} 0 R >>`);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });
  objects[2]=`<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pages.length} >>`;
  let pdf='%PDF-1.4\n', offsets=[0];
  for(let i=1;i<objects.length;i++){offsets.push(pdf.length);pdf+=`${i} 0 obj\n${objects[i]}\nendobj\n`;}
  const xref=pdf.length;
  pdf+=`xref\n0 ${objects.length}\n0000000000 65535 f \n`+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes=Uint8Array.from(pdf,c=>c.charCodeAt(0)&255);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const anchor=document.createElement('a'); anchor.href=url; anchor.download='resumen-pensiones.pdf'; document.body.append(anchor); anchor.click(); anchor.remove(); setTimeout(()=>URL.revokeObjectURL(url),2000);
}
downloadButton.addEventListener('click', async()=>{
  if(downloadBusy || currentView !== 'risk')return;
  if(!riskSummary.hidden){downloadSummaryPdf();playQuizButton.hidden=false;return;}
  downloadBusy=true; downloadButton.disabled=true;
  const token=transitionToken;
  const source=riskScreen.querySelector('.risk-rule');
  const from=source.getBoundingClientRect();
  const clone=source.cloneNode(true); clone.classList.add('history-flight'); clone.setAttribute('aria-hidden','true');
  Object.assign(clone.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
  document.body.append(clone);
  riskSummary.hidden=false; riskSummary.classList.add('is-destination');
  historySummary.scrollTop=historySummary.scrollHeight;
  const to=riskSummary.getBoundingClientRect();
  if(!reducedHistoryMotion()){
    const flight=clone.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${to.width/from.width},${to.height/from.height})`,opacity:.2}],{duration:1000,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'});
    await flight.finished.catch(()=>{});
  }
  clone.remove(); riskSummary.classList.remove('is-destination'); downloadBusy=false; downloadButton.disabled=false;
  if(token !== transitionToken || currentView !== 'risk')return;
  riskDetails.hidden=true; riskTimeline.hidden=true;
  downloadSummaryPdf();
  playQuizButton.hidden=false;
});
function resetClosing() {
  resetRiskReveal(); riskTimeline.hidden=false; riskSummary.hidden=true;
  quizScreen.hidden=true;
  resetQuiz();
}
// Votación sin límites por opción: cada pulsación registra un voto.
const answers=[...document.querySelectorAll('#quiz-options button')];
const voteHistory=[]; let revealed=false;
const undoButton=document.getElementById('undo-vote');
const revealButtonQuiz=document.getElementById('reveal-answer');
const result=document.getElementById('quiz-result');
const confetti=document.getElementById('quiz-confetti');
let confettiTimer, countdownTimer;
let countingDown=false;
const countdown=document.getElementById('quiz-countdown');
const countdownNumber=document.getElementById('countdown-number');
function cancelCountdown(){
  clearInterval(countdownTimer);
  countingDown=false;
  countdown.hidden=true;
}
function voteTotals(){return answers.map((_,i)=>voteHistory.filter(v=>v===i).length);}
function renderVotes(){
  const totals=voteTotals();
  answers.forEach((b,i)=>{b.querySelector('.vote-count').textContent=totals[i];b.disabled=revealed||countingDown;b.classList.toggle('correct',revealed&&i===1);b.classList.toggle('incorrect',revealed&&i!==1);});
  document.getElementById('quiz-total').textContent=voteHistory.length;
  undoButton.disabled=revealed||countingDown||!voteHistory.length;
  revealButtonQuiz.disabled=revealed||countingDown;
}
function addVote(i){if(revealed||countingDown)return;voteHistory.push(i);renderVotes();}
function resetQuiz(){cancelCountdown();voteHistory.length=0;revealed=false;result.hidden=true;clearTimeout(confettiTimer);confetti.replaceChildren();renderVotes();}
answers.forEach((b,i)=>b.addEventListener('click',()=>addVote(i)));
undoButton.addEventListener('click',()=>{if(!revealed&&!countingDown)voteHistory.pop();renderVotes();});
document.getElementById('reset-quiz').addEventListener('click',resetQuiz);
function revealQuizResult(){
  cancelCountdown();
  revealed=true;
  renderVotes();
  result.hidden=false;
  const count=voteTotals()[1]; const total=voteHistory.length;
  document.getElementById('vote-summary').textContent=total?`${count} de ${total} votos correctos (${Math.round(count*100/total)} %).`:'Respuesta revelada sin votos registrados.';
  if(!reducedHistoryMotion()){
    for(let i=0;i<30;i++){const piece=document.createElement('span');piece.style.left=(i*37%100)+'%';piece.style.background=['#fcd116','#91e1c7','#b8cdfb','#ce1126'][i%4];piece.style.animationDelay=(i%7)*.04+'s';confetti.append(piece);}
    confettiTimer=setTimeout(()=>confetti.replaceChildren(),2500);
  }
}
revealButtonQuiz.addEventListener('click',()=>{
  if(revealed||countingDown||currentView!=='quiz')return;
  countingDown=true;
  renderVotes();
  let remaining=3;
  countdownNumber.textContent=remaining;
  countdown.hidden=false;
  countdownTimer=setInterval(()=>{
    if(currentView!=='quiz'){cancelCountdown();return;}
    remaining--;
    if(remaining===0){revealQuizResult();return;}
    countdownNumber.textContent=remaining;
    countdownNumber.classList.remove('countdown-tick');
    void countdownNumber.offsetWidth;
    countdownNumber.classList.add('countdown-tick');
  },1000);
});
playQuizButton.addEventListener('click',()=>{
  if(currentView!=='risk'||playQuizButton.hidden)return;
  hideRiskScreen();quizScreen.hidden=false;currentView='quiz';resetQuiz();window.scrollTo(0,0);
});
document.addEventListener('keydown',event=>{
  if(currentView!=='quiz'||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
  const i='abcd'.indexOf(event.key.toLowerCase());
  if(event.key.length===1&&i>=0){event.preventDefault();addVote(i);}
});
resetQuiz();
