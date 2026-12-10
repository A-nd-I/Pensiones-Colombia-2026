// Transición a alto riesgo sin borrar los hitos acumulados.
const riskTeaser = document.getElementById('risk-teaser');
const riskScreen = document.getElementById('risk-screen');
const riskDecision = document.getElementById('age-table-2023');
const riskWeeks = document.getElementById('weeks-2023');
const riskBridge = document.getElementById('risk-bridge');
const impactPanel = document.getElementById('impact-2023');
const impactButton = document.getElementById('show-impact-2023');
function resetImpact() {
  impactPanel.hidden = true;
  impactButton.setAttribute('aria-expanded','false');
}
impactButton.addEventListener('click', () => {
  if (currentView !== 'history' || historyPhase !== 'active' || riskDecision.hidden || riskWeeks.hidden) return;
  impactPanel.hidden = false;
  impactButton.setAttribute('aria-expanded','true');
  document.getElementById('continue-row-2023').hidden = true;
});
let riskBridgeOpened = false;
function resetRiskBridge() {
  resetImpact();
  riskBridgeOpened = false;
  riskBridge.hidden = true;
  riskTeaser.hidden = true;
}
function syncRiskTeaser() {
  const isArchived = historyIndex === milestones.length - 1 && historyPhase === 'archived';
  const isReady = historyIndex === milestones.length - 1 && historyPhase === 'active' && !riskDecision.hidden && !riskWeeks.hidden;
  if (!isArchived) riskBridgeOpened = false;
  riskBridge.hidden = !isArchived || riskBridgeOpened;
  riskTeaser.hidden = !isArchived || !riskBridgeOpened;
  if (!isReady) resetImpact();
  document.getElementById('continue-row-2023').hidden = !isReady || !impactPanel.hidden;
}
document.getElementById('risk-but').addEventListener('click', () => {
  if (currentView !== 'history' || historyPhase !== 'archived' || historyIndex !== milestones.length - 1) return;
  riskBridgeOpened = true;
  syncRiskTeaser();
});
const riskRevealPrompt = document.getElementById('risk-reveal-prompt');
const riskRevealButton = document.getElementById('reveal-risk-details');
const riskClosingActions = document.getElementById('risk-closing-actions');
function resetRiskReveal() {
  riskRevealPrompt.hidden = false;
  riskRevealButton.setAttribute('aria-expanded', 'false');
  document.getElementById('risk-details').hidden = true;
  riskClosingActions.hidden = true;
  document.getElementById("play-quiz").hidden = true;
}
riskRevealButton.addEventListener('click', () => {
  if (currentView !== 'risk') return;
  riskRevealButton.setAttribute('aria-expanded', 'true');
  riskRevealPrompt.hidden = true;
  document.getElementById('risk-details').hidden = false;
  riskClosingActions.hidden = false;
});
function hideRiskScreen() {
  riskScreen.hidden = true;
  document.body.classList.remove('risk-focus');
}
document.getElementById('risk-question').addEventListener('click', async () => {
  if (currentView !== 'history' || historyPhase !== 'archived' || historyIndex !== milestones.length - 1) return;
  currentView = 'risk';
  const token = ++transitionToken;
  historyView.hidden = true;
  document.body.classList.add('risk-focus');
  window.scrollTo(0,0);
  if (!reducedHistoryMotion()) await new Promise(resolve => setTimeout(resolve, 220));
  if (token !== transitionToken || currentView !== 'risk') return;
  if (document.getElementById("summary-risk").hidden) {
    resetRiskReveal();
    riskScreen.querySelector(".risk-timeline").hidden = false;
  }
  riskScreen.hidden = false;
});
