// Проста логіка гри-опитувальника

const screenStart = document.getElementById("screen-start");
const screenQuestion = document.getElementById("screen-question");
const screenResult = document.getElementById("screen-result");

const btnStart = document.getElementById("btn-start");
const btnBack = document.getElementById("btn-back");
const btnNext = document.getElementById("btn-next");
const btnRestart = document.getElementById("btn-restart");

const questionTitle = document.getElementById("question-title");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers");

const progressBar = document.getElementById("progress-bar");
const progressLabel = document.getElementById("progress-label");

const resultSummary = document.getElementById("result-summary");
const resultDomains = document.getElementById("result-domains");
const resultEducation = document.getElementById("result-education");
const resultActions = document.getElementById("result-actions");

let currentIndex = 0;
let selectedOptions = new Array(QUESTIONS.length).fill(null);

function showScreen(target) {
  [screenStart, screenQuestion, screenResult].forEach((s) =>
    s.classList.remove("screen--active"),
  );
  target.classList.add("screen--active");
}

function updateProgress() {
  const total = QUESTIONS.length;
  const current = currentIndex + 1;
  const percent = Math.round((current / total) * 100);
  progressBar.style.width = `${percent}%`;
  progressLabel.textContent = `${current} / ${total}`;
}

function renderQuestion() {
  const q = QUESTIONS[currentIndex];
  questionTitle.textContent = q.title;
  questionText.textContent = q.text;
  answersContainer.innerHTML = "";

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn";
    btn.textContent = opt.text;

    if (selectedOptions[currentIndex] === idx) {
      btn.classList.add("answer-btn--selected");
    }

    btn.addEventListener("click", () => {
      selectedOptions[currentIndex] = idx;
      Array.from(answersContainer.children).forEach((c) =>
        c.classList.remove("answer-btn--selected"),
      );
      btn.classList.add("answer-btn--selected");
      btnNext.disabled = false;
    });

    answersContainer.appendChild(btn);
  });

  btnBack.disabled = currentIndex === 0;
  btnNext.disabled = selectedOptions[currentIndex] === null;
  btnNext.textContent =
    currentIndex === QUESTIONS.length - 1 ? "Показати результат" : "Далі";

  updateProgress();
}

function calculateScores() {
  const totals = {
    tech: 0,
    social: 0,
    creative: 0,
    practical: 0,
    business: 0,
  };

  selectedOptions.forEach((optIndex, qIndex) => {
    if (optIndex === null) return;
    const scores = QUESTIONS[qIndex].options[optIndex].scores;
    Object.entries(scores).forEach(([key, value]) => {
      totals[key] += value;
    });
  });

  return totals;
}

function buildResultText(scores) {
  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const topScore = entries[0][1];
  const topProfiles = entries.filter(([_, v]) => v === topScore);

  const strongProfiles = entries.filter(([_, v]) => v >= PROFILE_THRESHOLD);

  let mainHtml = "";

  if (topScore === 0) {
    mainHtml =
      "<p>Поки що складно визначити виражені нахили — можна спробувати пройти гру ще раз, відповідаючи інтуїтивно, не замислюючись надто довго.</p>";
  } else if (topProfiles.length === 1) {
    const [key] = topProfiles[0];
    mainHtml = `<p>Найбільше у твоїх відповідях проявляється напрям <strong>"${PROFILE_LABELS[key]}"</strong>.</p>`;
  } else {
    const labels = topProfiles.map(
      ([k]) => `<strong>"${PROFILE_LABELS[k]}"</strong>`,
    );
    mainHtml = `<p>У тебе добре поєднуються одразу кілька напрямів: ${labels.join(
      ", ",
    )}. Це нормально — у 13 років не обовʼязково обирати щось одне.</p>`;
  }

  let extraHtml = "";
  if (strongProfiles.length > 1) {
    const labels = strongProfiles.map(([k]) => PROFILE_LABELS[k]);
    extraHtml = `<p>Також помітні сильні сторони у сферах: ${labels.join(
      ", ",
    )}. Це означає, що ти можеш поєднувати різні типи діяльності.</p>`;
  }

  return mainHtml + extraHtml;
}

function buildDomains(scores) {
  resultDomains.innerHTML = "";
  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  entries.forEach(([key, value]) => {
    if (value === 0) return;
    const pill = document.createElement("div");
    pill.className = "pill";
    pill.textContent = `${PROFILE_LABELS[key]} (${value} балів)`;
    resultDomains.appendChild(pill);
  });
}

function buildEducationAdvice(scores) {
  const { tech, social, creative, practical, business } = scores;
  let html = "";

  const strongTech = tech >= PROFILE_THRESHOLD;
  const strongPractical = practical >= PROFILE_THRESHOLD;
  const strongSocial = social >= PROFILE_THRESHOLD;
  const strongCreative = creative >= PROFILE_THRESHOLD;
  const strongBusiness = business >= PROFILE_THRESHOLD;

  if (strongPractical && !strongTech && !strongBusiness) {
    html =
      "Тобі може підійти шлях із великою кількістю <strong>практики</strong>: після 9-го класу розглянути <strong>професійно-технічний заклад, коледж чи ліцей</strong> з практичними спеціальностями (ремесла, технічне обслуговування, сфера послуг).";
  } else if (strongTech || (strongTech && strongBusiness)) {
    html =
      "Можна орієнтуватися на <strong>поглиблене навчання</strong> в старшій школі (10–11 клас) з ухилом на математику, інформатику, природничі науки, а потім — <strong>коледж або університет</strong> у технічному чи ІТ-напрямі.";
  } else if (strongCreative && !strongTech) {
    html =
      "Варто придивитися до програм, де багато <strong>творчих проєктів</strong>: школи/ліцеї з мистецьким ухилом, медіа- та дизайн-напрями, творчі студії. Після 9 або 11 класу — <strong>коледжі мистецтв, дизайну, медіа</strong>.";
  } else if (strongSocial) {
    html =
      "Тобі можуть бути близькі професії, повʼязані з <strong>людьми й комунікацією</strong>: педагогіка, психологія, соціальна робота, мовні й гуманітарні напрями. Підійдуть школи/ліцеї з акцентом на мови та суспільні науки, а далі — коледж/університет у цих галузях.";
  } else if (strongBusiness) {
    html =
      "Можливо, тобі буде цікаво поєднувати навчання з <strong>реальними проєктами, підприємництвом, менеджментом</strong>. Зверни увагу на програми з економіки, бізнесу, проєктної діяльності, а також молодіжні бізнес- або стартап-клуби.";
  } else {
    html =
      "Зараз у тебе <strong>широкі інтереси</strong>, і це нормально. У 13 років головне — пробувати різне: гуртки, малі проєкти, волонтерство. Поки що не обовʼязково чітко вирішувати, ким бути — важливіше помічати, що дає тобі енергію та інтерес.";
  }

  resultEducation.innerHTML = html;
}

function buildActionList(scores) {
  resultActions.innerHTML = "";
  const items = [];

  if (scores.tech >= PROFILE_THRESHOLD) {
    items.push(
      "Спробуй онлайн-курси або міні-проєкти з програмування, робототехніки чи 3D-моделювання.",
    );
  }
  if (scores.social >= PROFILE_THRESHOLD) {
    items.push(
      "Долучись до шкільного самоврядування, волонтерських активностей або дебатного клубу.",
    );
  }
  if (scores.creative >= PROFILE_THRESHOLD) {
    items.push(
      "Почни свій невеликий творчий проєкт: комікс, блог, YouTube/TikTok-канал, музичний чи дизайн-проєкт.",
    );
  }
  if (scores.practical >= PROFILE_THRESHOLD) {
    items.push(
      "Запропонуй вдома допомогу в реальних справах: щось полагодити, зібрати, зробити ремонт у кімнаті, доглянути за технікою.",
    );
  }
  if (scores.business >= PROFILE_THRESHOLD) {
    items.push(
      "Спробуй організувати невеликий проєкт: шкільний захід, благодійну акцію або міні-бізнес разом із друзями (з дозволу дорослих).",
    );
  }

  if (items.length === 0) {
    items.push(
      "Поспостерігай за собою протягом тижня: що приносить найбільше задоволення та відчуття «у мене виходить» — запиши 3–5 таких моментів.",
    );
    items.push(
      "Обговори результати гри з дорослим, якому довіряєш: батьками, класним керівником або шкільним психологом.",
    );
  }

  items.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    resultActions.appendChild(li);
  });
}

function showResult() {
  const scores = calculateScores();
  resultSummary.textContent = "";
  resultSummary.innerHTML = buildResultText(scores);
  buildDomains(scores);
  buildEducationAdvice(scores);
  buildActionList(scores);
  showScreen(screenResult);
}

btnStart.addEventListener("click", () => {
  currentIndex = 0;
  selectedOptions = new Array(QUESTIONS.length).fill(null);
  showScreen(screenQuestion);
  renderQuestion();
});

btnBack.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex -= 1;
    renderQuestion();
  }
});

btnNext.addEventListener("click", () => {
  if (selectedOptions[currentIndex] === null) return;

  if (currentIndex < QUESTIONS.length - 1) {
    currentIndex += 1;
    renderQuestion();
  } else {
    showResult();
  }
});

btnRestart.addEventListener("click", () => {
  currentIndex = 0;
  selectedOptions = new Array(QUESTIONS.length).fill(null);
  showScreen(screenStart);
});


