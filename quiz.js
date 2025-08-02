// Main logic for the GMAT Verbal Quiz application.  This script
// attaches behaviour to the UI defined in quiz.html.  It expects
// a global `quizData` array to be defined (loaded from quiz_data.js),
// where each element has the following shape:
// {
//   question: String,
//   options: { A: String, B: String, ... },
//   answer: String,               // correct option letter (e.g. "A")
//   explanation: String,          // explanation text for the correct answer
//   type: String                  // 'rc' for reading comprehension or 'cr' for critical reasoning
//   passage: String               // full passage text for RC questions (undefined for CR questions)
// }

(() => {
  // Helper: random shuffle using Fisher–Yates
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  // Cache DOM elements
  const configDiv = document.getElementById('config');
  const sectionSelect = document.getElementById('sectionSelect');
  const timerModeSelect = document.getElementById('timerMode');
  const feedbackModeSelect = document.getElementById('feedbackMode');
  const startBtn = document.getElementById('startBtn');
  const quizContainer = document.getElementById('quizContainer');
  const passageDiv = document.getElementById('passage');
  const questionBlock = document.getElementById('questionBlock');
  const timerEl = document.getElementById('timer');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const finishBtn = document.getElementById('finishBtn');
  const resultsDiv = document.getElementById('results');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const resultsDetail = document.getElementById('resultsDetail');
  const restartBtn = document.getElementById('restartBtn');

  // State variables
  let questions = [];
  let currentIndex = 0;
  let userAnswers = [];
  let timerInterval = null;
  let timerMode = 'none';
  let feedbackMode = 'immediate';
  let remainingSeconds = 0;

  // Initialize event listeners
  startBtn.addEventListener('click', startQuiz);
  prevBtn.addEventListener('click', prevQuestion);
  nextBtn.addEventListener('click', nextQuestion);
  submitBtn.addEventListener('click', submitAnswer);
  finishBtn.addEventListener('click', finishQuiz);
  restartBtn.addEventListener('click', restartQuiz);

  function restartQuiz() {
    resultsDiv.classList.add('hidden');
    configDiv.classList.remove('hidden');
  }

  function startQuiz() {
    // Determine data source: prefer global quizData loaded via script, else empty array
    const dataSrc = (typeof window !== 'undefined' && Array.isArray(window.quizData)) ? window.quizData : [];
    // Read configuration
    const section = sectionSelect.value;
    timerMode = timerModeSelect.value;
    feedbackMode = feedbackModeSelect.value;

    // Filter questions by section
    if (section === 'all') {
      questions = [...dataSrc];
    } else {
      questions = dataSrc.filter(q => q.type === section);
    }
    if (questions.length === 0) {
      alert('No questions available for the selected section.');
      return;
    }
    // Randomize order
    shuffle(questions);
    // Reset state
    currentIndex = 0;
    userAnswers = new Array(questions.length).fill(null);
    // Reset and start timer
    stopTimer();
    remainingSeconds = timerMode === 'question' ? 120 : 0;
    if (timerMode === 'section') {
      // section timer counts up
      remainingSeconds = 0;
      timerInterval = setInterval(() => {
        remainingSeconds++;
        updateTimerDisplay();
      }, 1000);
    } else if (timerMode === 'question') {
      timerInterval = setInterval(() => {
        remainingSeconds--;
        updateTimerDisplay();
        if (remainingSeconds <= 0) {
          // time expired for this question; automatically move on
          clearInterval(timerInterval);
          timerInterval = null;
          userAnswers[currentIndex] = null;
          nextQuestion();
        }
      }, 1000);
    } else {
      updateTimerDisplay();
    }

    // Show quiz container
    configDiv.classList.add('hidden');
    resultsDiv.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    document.querySelector('.controls').classList.remove('hidden');
    // Render first question
    renderQuestion();
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    if (timerMode === 'none') {
      timerEl.textContent = '';
      return;
    }
    const min = Math.floor(remainingSeconds / 60);
    const sec = remainingSeconds % 60;
    const prefix = timerMode === 'question' ? 'Time left: ' : 'Time: ';
    timerEl.textContent = `${prefix}${min}:${sec.toString().padStart(2, '0')}`;
  }

  function renderQuestion() {
    // Cancel any per-question timer; restart if needed
    if (timerMode === 'question') {
      stopTimer();
      remainingSeconds = 120;
      timerInterval = setInterval(() => {
        remainingSeconds--;
        updateTimerDisplay();
        if (remainingSeconds <= 0) {
          clearInterval(timerInterval);
          timerInterval = null;
          userAnswers[currentIndex] = null;
          nextQuestion();
        }
      }, 1000);
    }
    updateTimerDisplay();
    // Current question object
    const q = questions[currentIndex];
    // Show passage if reading comprehension.  The dataset includes the actual
    // passage text (with line breaks) on a `passage` property.  Use textContent
    // to avoid injecting HTML and preserve white‑space via CSS.
    if (q.type === 'rc' && q.passage) {
      passageDiv.textContent = q.passage;
      passageDiv.classList.remove('hidden');
    } else {
      passageDiv.classList.add('hidden');
      passageDiv.textContent = '';
    }
    // Build question HTML
    let html = `<h3>Question ${currentIndex + 1} of ${questions.length}</h3>`;
    html += `<p>${q.question}</p>`;
    Object.entries(q.options).forEach(([key, text]) => {
      const checked = userAnswers[currentIndex] === key ? 'checked' : '';
      html += `<label class="option"><input type="radio" name="option" value="${key}" ${checked}> ${key}. ${text}</label>`;
    });
    questionBlock.innerHTML = html;
    // Update navigation button states
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === questions.length - 1;
  }

  function submitAnswer() {
    const selected = questionBlock.querySelector('input[name="option"]:checked');
    if (!selected) {
      alert('Please select an answer.');
      return;
    }
    const answer = selected.value;
    userAnswers[currentIndex] = answer;
    const q = questions[currentIndex];
    if (feedbackMode === 'immediate') {
      if (answer === q.answer) {
        alert('✅ Correct!\n\n' + (q.explanation || ''));
      } else {
        alert('❌ Incorrect.\n\nCorrect answer: ' + q.answer + '\n\n' + (q.explanation || ''));
      }
    }
    // Stop per-question timer after answering
    if (timerMode === 'question') {
      stopTimer();
    }
  }

  function nextQuestion() {
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderQuestion();
    }
  }

  function prevQuestion() {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  }

  function finishQuiz() {
    // Stop any timer
    stopTimer();
    quizContainer.classList.add('hidden');
    resultsDiv.classList.remove('hidden');
    document.querySelector('.controls').classList.add('hidden');
    // Tally results
    let correctCount = 0;
    let detailHTML = '';
    questions.forEach((q, idx) => {
      const userA = userAnswers[idx];
      const isCorrect = userA === q.answer;
      if (isCorrect) correctCount++;
      const uaText = userA ? userA + '. ' + (q.options[userA] || '') : 'No answer';
      const correctText = q.answer + '. ' + (q.options[q.answer] || '');
      detailHTML += `<div class="question-result"><strong>Question ${idx + 1}:</strong> ${isCorrect ? '✅' : '❌'}<br/>Your answer: ${uaText}<br/>Correct answer: ${correctText}<br/><em>${q.explanation || ''}</em></div>`;
    });
    
    scoreDisplay.textContent = `You answered ${correctCount} out of ${questions.length} questions correctly.`;
    resultsDetail.innerHTML = detailHTML;
  }

})();