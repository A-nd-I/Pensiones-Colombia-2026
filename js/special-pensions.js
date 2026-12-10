// Dos ramas independientes del parágrafo 4 del artículo 33.
const specialActions = document.getElementById('special-actions');
const specialBranches = document.getElementById('special-branches');
const specialControls = [
  [document.getElementById('show-deficiency'), document.getElementById('deficiency-card')],
  [document.getElementById('show-child'), document.getElementById('child-card')]
];
function resetSpecialPensions() {
  specialActions.hidden = true;
  specialBranches.hidden = true;
  specialControls.forEach(([button, panel]) => {
    button.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
  });
}
function syncSpecialPensions() {
  const ordinaryExpanded = !document.getElementById('age-table-2003').hidden && !document.getElementById('weeks-2003').hidden;
  if (!ordinaryExpanded) {
    resetSpecialPensions();
  } else {
    specialActions.hidden = false;
  }
}
specialControls.forEach(([button, panel]) => {
  button.addEventListener('click', () => {
    const shouldOpen = panel.hidden;
    specialControls.forEach(([otherButton, otherPanel]) => {
      const open = otherPanel === panel && shouldOpen;
      otherPanel.hidden = !open;
      otherButton.setAttribute('aria-expanded', String(open));
    });
    specialBranches.hidden = specialControls.every(([, card]) => card.hidden);
  });
});
