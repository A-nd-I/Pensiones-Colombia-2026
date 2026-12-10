const stage = document.querySelector("#stage");
    const revealButton = document.querySelector("#reveal");
    const paths = document.querySelector("#paths");
    const choices = document.querySelector("#choices");
    const nextRow = document.querySelector("#next-row");
    const firstScreen = document.querySelector("#stage");
    const comparison = document.querySelector("#comparison");
    const okButton = document.querySelector("#ok");
    const homeButton = document.querySelector("#home-button");
    const backPrevious = document.querySelector("#back-previous");
    const backRow = document.querySelector("#back-row");
    const pinButton = document.querySelector("#pin-regimes");
    const regimeNavbar = document.querySelector("#regime-navbar");
    const startScreen = document.querySelector("#start-screen");
    const main = document.querySelector("main");
    let stageAnimation;
    let currentView = "intro";
    let transitionToken = 0;
    let activeCardAnimations = [];

    function returnToIntro() {
      hideRiskScreen();
      resetClosing();
      resetHistory();
      document.body.classList.remove("clean-transition");
      main.classList.remove("history-mode");
      transitionToken++;
      activeCardAnimations.forEach(animation => animation.cancel());
      activeCardAnimations = [];
      stage.getAnimations().forEach(animation => animation.cancel());
      comparison.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      stageAnimation = null;
      firstScreen.style.transform = "";
      firstScreen.style.transformOrigin = "";
      firstScreen.hidden = false;
      stage.classList.remove("open", "has-compared", "is-departing");
      comparison.classList.remove("visible", "pinning");
      comparison.hidden = true;
      startScreen.classList.remove("is-visible");
      startScreen.hidden = true;
      regimeNavbar.classList.remove("is-transitioning", "is-pinned");
      regimeNavbar.hidden = true;
      document.body.classList.remove("has-pinned-regimes");
      main.classList.remove("comparison-mode", "start-mode");
      paths.hidden = true;
      choices.hidden = true;
      nextRow.hidden = true;
      backRow.hidden = true;
      paths.setAttribute("aria-hidden", "true");
      revealButton.setAttribute("aria-expanded", "false");
      currentView = "intro";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function returnToComparison() {
      hideRiskScreen();
      resetClosing();
      resetHistory();
      document.body.classList.remove("clean-transition");
      main.classList.remove("history-mode");
      transitionToken++;
      activeCardAnimations.forEach(animation => animation.cancel());
      activeCardAnimations = [];
      stage.classList.remove("is-departing");
      comparison.classList.remove("pinning");
      comparison.hidden = false;
      comparison.classList.add("visible");
      stage.hidden = false;
      startScreen.classList.remove("is-visible");
      startScreen.hidden = true;
      regimeNavbar.classList.remove("is-transitioning", "is-pinned");
      regimeNavbar.hidden = true;
      document.body.classList.remove("has-pinned-regimes");
      main.classList.remove("start-mode");
      main.classList.add("comparison-mode");
      backRow.hidden = false;
      currentView = "comparison";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    revealButton.addEventListener("click", () => {
      if (currentView !== "intro") return;
      paths.hidden = false;
      choices.hidden = false;
      nextRow.hidden = false;
      paths.setAttribute("aria-hidden", "false");
      revealButton.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => stage.classList.add("open"));
    });

    okButton.addEventListener("click", () => {
      if (currentView !== "intro") return;
      currentView = "comparison";
      backRow.hidden = false;
      const start = firstScreen.getBoundingClientRect();
      comparison.hidden = false;
      main.classList.add("comparison-mode");
      stage.classList.add("has-compared");
      const end = firstScreen.getBoundingClientRect();
      const dx = start.left - end.left;
      const dy = start.top - end.top;
      const sx = start.width / end.width;
      const sy = start.height / end.height;

      comparison.classList.add("visible");
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        firstScreen.style.transformOrigin = "top left";
        stageAnimation = firstScreen.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, transformOrigin: "top left" },
          { transform: "translate(0, 0) scale(1, 1)", transformOrigin: "top left" }
        ], {
          duration: 1650,
          easing: "cubic-bezier(.2,.72,.22,1)",
          fill: "both"
        });
      }
    });

    homeButton.addEventListener("click", returnToIntro);

    backPrevious.addEventListener("click", () => {
      if (currentView === "quiz") {
        cancelCountdown();
        quizScreen.hidden = true;
        currentView = "risk";
        document.body.classList.add('risk-focus');
        riskScreen.hidden = false;
        window.scrollTo(0,0);
        return;
      }
      if (currentView === "risk") {
        transitionToken++;
        hideRiskScreen();
        historyView.hidden = false;
        currentView = "history";
        document.getElementById('event-2023').scrollIntoView({block:'nearest'});
        return;
      }
      if (currentView === "history") {
        if (previousHistoryStep()) return;
        resetHistory();
        main.classList.remove("history-mode");
        main.classList.add("start-mode");
        startScreen.hidden = false;
        startScreen.classList.add("is-visible");
        currentView = "pinned";
      } else if (currentView === "pinned") returnToComparison();
      else if (currentView === "pinning") returnToComparison();
      else if (currentView === "comparison") returnToIntro();
    });

    pinButton.addEventListener("click", async () => {
      if (currentView !== "comparison") return;
      currentView = "pinning";
      const pinToken = ++transitionToken;
      stageAnimation?.cancel();
      stage.hidden = true;
      comparison.hidden = true;
      comparison.classList.remove("visible", "pinning");
      backRow.hidden = true;
      startScreen.hidden = true;
      main.classList.remove("comparison-mode");
      main.classList.add("start-mode");
      document.body.classList.add("clean-transition");
      window.scrollTo(0, 0);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 180));
      if (pinToken !== transitionToken) return;
      regimeNavbar.hidden = false;
      regimeNavbar.classList.add("is-pinned");
      document.body.classList.add("has-pinned-regimes");
      if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 900));
      if (pinToken !== transitionToken) return;
      startScreen.hidden = false;
      startScreen.classList.add("is-visible");
      backRow.hidden = false;
      currentView = "pinned";
    });

    document.querySelector("#start-button").addEventListener("click", () => {
      if (currentView !== "pinned") return;
      startScreen.hidden = true;
      startScreen.classList.remove("is-visible");
      main.classList.remove("start-mode");
      main.classList.add("history-mode");
      currentView = "history";
      showHistory();
    });
