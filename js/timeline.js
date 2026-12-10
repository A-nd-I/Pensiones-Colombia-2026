const byId = id => document.getElementById(id);
const historyView = byId('history');
const historySummary = byId('history-summary');
const trail2003 = byId('trail-2003');
trail2003.innerHTML = byId('footstep-trail').innerHTML;
const trail2012 = byId('trail-2012');
trail2012.innerHTML = byId('footstep-trail').innerHTML;
const trail2023 = byId('trail-2023');
trail2023.innerHTML = byId('footstep-trail').innerHTML;
const milestones = [
  {date: byId('date-1990'), content: byId('history-content'), ages: byId('age-table'), ageButton: byId('show-ages'), weeks: byId('weeks-panel'), weeksButton: byId('show-weeks'), continueRow: byId('continue-row'), advance: byId('continue-1990'), next: byId('next-stop'), summary: byId('summary-1990'), trail: byId('footstep-trail')},
  {event: byId('event-1993'), date: byId('date-1993'), content: byId('content-1993'), ages: byId('age-table-1993'), ageButton: byId('show-ages-1993'), weeks: byId('weeks-1993'), weeksButton: byId('show-weeks-1993'), continueRow: byId('continue-row-1993'), advance: byId('continue-1993'), next: byId('next-stop-1993'), summary: byId('summary-1993'), trail: trail2003},
  {event: byId('event-2003'), date: byId('date-2003'), content: byId('content-2003'), ages: byId('age-table-2003'), ageButton: byId('show-ages-2003'), weeks: byId('weeks-2003'), weeksButton: byId('show-weeks-2003'), advance: byId('continue-2003'), summary: byId('summary-2003'), archiveSource: byId('event-2003').querySelector('.special-layout'), next: byId('next-stop-2003'), trail: trail2012},
  {event: byId('event-2012'), date: byId('date-2012'), content: byId('content-2012'), ages: byId('age-table-2012'), ageButton: byId('show-ages-2012'), weeks: byId('weeks-2012'), weeksButton: byId('show-weeks-2012'), continueRow: byId('continue-row-2012'), advance: byId('continue-2012'), next: byId('next-stop-2012'), summary: byId('summary-2012'), trail: trail2023},
  {event: byId('event-2023'), date: byId('date-2023'), content: byId('content-2023'), ages: byId('age-table-2023'), ageButton: byId('show-ages-2023'), weeks: byId('weeks-2023'), weeksButton: byId('show-weeks-2023'), continueRow: byId('continue-row-2023'), advance: byId('continue-2023'), summary: byId('summary-2023'), archiveSource: byId('impact-2023')}
];
let historyIndex = 0, historyPhase = 'active';
let historyTimer, trailTimer, flightAnimation, flightNode, historyGeneration = 0;
const reducedHistoryMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function cancelHistoryWork() {
  historyGeneration++;
  clearTimeout(historyTimer);
  clearTimeout(trailTimer);
  flightAnimation?.cancel();
  flightNode?.remove();
  flightAnimation = null;
  flightNode = null;
}
function setExpanded(button, panel, visible) {
  panel.hidden = !visible;
  button.setAttribute('aria-expanded', String(visible));
}
function revealEvent(m) {
  setExpanded(m.date, m.content, true);
  m.ageButton.classList.remove('is-inviting');
  void m.ageButton.offsetWidth;
  m.ageButton.classList.add('is-inviting');
}
function signalEvent(m) {
  clearTimeout(historyTimer);
  historyTimer = setTimeout(() => revealEvent(m), reducedHistoryMotion() ? 0 : 3000);
}
function updateSummary(count) {
  historySummary.hidden = count === 0;
  byId('summary-1993').hidden = count < 2;
  byId('summary-2003').hidden = count < 3;
  byId('summary-2012').hidden = count < 4;
  byId('summary-2023').hidden = count < 5;
  if (count < 5) byId('summary-risk').hidden = true;
  document.body.classList.toggle('has-history-summary', count > 0);
}
function resetMilestone(m) {
  if (m.date.id === "date-2003") resetSpecialPensions();
  if (m.date.id === 'date-2023') resetRiskBridge();
  m.date.disabled = false;
  setExpanded(m.date, m.content, false);
  setExpanded(m.ageButton, m.ages, false);
  setExpanded(m.weeksButton, m.weeks, false);
  m.ageButton.classList.remove('is-inviting');
  if (m.next) m.next.hidden = true;
  if (m.continueRow) m.continueRow.hidden = true;
  if (m.trail) {
    m.trail.hidden = true;
    m.trail.classList.remove('is-clearing');
  }
  if (m.event) m.event.hidden = true;
  m.summary?.classList.remove('is-destination');
}
function resetHistory() {
  cancelHistoryWork();
  historyIndex = 0;
  historyPhase = 'active';
  historyView.hidden = true;
  milestones.forEach(resetMilestone);
  historySummary.classList.remove('is-destination');
  updateSummary(0);
}
function showHistory() {
  resetHistory();
  historyView.hidden = false;
  signalEvent(milestones[0]);
}
async function archiveMilestone(m, index) {
  if (historyIndex !== index || historyPhase !== 'active' || m.ages.hidden) return;
  historyPhase = 'archiving';
  const generation = ++historyGeneration;
  clearTimeout(historyTimer);
  const source = m.archiveSource || m.ages;
  const origin = source.getBoundingClientRect();
  const clone = source.cloneNode(true);
  clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  clone.querySelectorAll('button').forEach(el => el.remove());
  clone.classList.add('history-flight');
  clone.setAttribute('aria-hidden', 'true');
  Object.assign(clone.style, {left: origin.left+'px', top: origin.top+'px', width: origin.width+'px', height: origin.height+'px'});
  flightNode = clone;
  document.body.append(clone);
  setExpanded(m.date, m.content, false);
  m.date.disabled = true;
  updateSummary(index + 1);
  m.summary.classList.add('is-destination');
  if (historySummary.scrollHeight > historySummary.clientHeight) {
    historySummary.scrollTop += m.summary.getBoundingClientRect().top - historySummary.getBoundingClientRect().top - 8;
  }
  const target = m.summary.getBoundingClientRect();
  if (!reducedHistoryMotion()) {
    flightAnimation = clone.animate([
      {transform:'translate(0,0) scale(1,1)', opacity:1},
      {transform: `translate(${target.left-origin.left}px,${target.top-origin.top}px) scale(${target.width/origin.width},${target.height/origin.height})`, opacity:.45}
    ], {duration:1100, easing:'cubic-bezier(.2,.75,.25,1)', fill:'forwards'});
    await flightAnimation.finished.catch(() => {});
  }
  if (generation !== historyGeneration) return;
  clone.remove();
  flightNode = flightAnimation = null;
  m.summary.classList.remove('is-destination');
  if (m.next) m.next.hidden = false;
  historyPhase = 'archived';
  if (m.date.id === 'date-2023') syncRiskTeaser();
}
// Conserva únicamente el tramo más reciente.
function restoreCompletedTrails(index) {
  milestones.forEach((milestone, i) => {
    if (!milestone.trail) return;
    milestone.trail.classList.remove('is-clearing');
    milestone.trail.hidden = i !== index - 1;
  });
}
function walkToNext(m, index) {
  if (historyIndex !== index || historyPhase !== 'archived') return;
  historyPhase = 'walking';
  m.next.hidden = true;
  const reduced = reducedHistoryMotion();
  const oldTrail = index >= 1 ? milestones[index - 1].trail : null;
  function drawNextTrail() {
    if (oldTrail) {
      oldTrail.hidden = true;
      oldTrail.classList.remove('is-clearing');
    }
    m.trail.hidden = false;
    trailTimer = setTimeout(() => {
      historyIndex = index + 1;
      historyPhase = 'active';
      const next = milestones[historyIndex];
      next.event.hidden = false;
      signalEvent(next);
    }, reduced ? 0 : 1300);
  }
  if (oldTrail && !oldTrail.hidden && !reduced) {
    oldTrail.classList.add('is-clearing');
    trailTimer = setTimeout(drawNextTrail, 650);
  } else {
    drawNextTrail();
  }
}
milestones.forEach((m, index) => {
  m.date.addEventListener('click', () => {
    if (historyIndex !== index || historyPhase !== 'active') return;
    clearTimeout(historyTimer);
    if (m.content.hidden) revealEvent(m);
  });
  m.ageButton.addEventListener('click', () => {
    setExpanded(m.ageButton, m.ages, m.ages.hidden);
    m.ageButton.classList.remove('is-inviting');
    if (m.continueRow) m.continueRow.hidden = m.ages.hidden;
    if (index === 2) syncSpecialPensions();
    if (m.date.id === 'date-2023') syncRiskTeaser();
  });
  m.weeksButton.addEventListener('click', () => {
    setExpanded(m.weeksButton, m.weeks, m.weeks.hidden);
    if (index === 2) syncSpecialPensions();
    if (m.date.id === 'date-2023') syncRiskTeaser();
  });
  m.advance?.addEventListener('click', () => archiveMilestone(m, index));
  m.next?.addEventListener('click', () => walkToNext(m, index));
});
function previousHistoryStep() {
  if (historyIndex === 0 && historyPhase === 'active') return false;
  cancelHistoryWork();
  const m = milestones[historyIndex];
  if (historyPhase === 'walking') {
    restoreCompletedTrails(historyIndex);
    m.next.hidden = false;
    historyPhase = 'archived';
    return true;
  }
  if (historyPhase === 'archived' || historyPhase === 'archiving') {
    m.summary.classList.remove('is-destination');
    m.date.disabled = false;
    if (m.next) m.next.hidden = true;
    setExpanded(m.date, m.content, true);
    setExpanded(m.ageButton, m.ages, true);
    if (m.continueRow) m.continueRow.hidden = false;
    if (historyIndex === 2) syncSpecialPensions();
    updateSummary(historyIndex);
    historyPhase = 'active';
    if (m.date.id === 'date-2023') syncRiskTeaser();
    return true;
  }
  resetMilestone(m);
  historyIndex--;
  const previous = milestones[historyIndex];
  restoreCompletedTrails(historyIndex);
  previous.next.hidden = false;
  historyPhase = 'archived';
  updateSummary(historyIndex + 1);
  return true;
}
