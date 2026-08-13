// 구구단 애플리케이션 상태 관리

let currentMode = 'study'; // 'study' 또는 'quiz'
let currentDan = 2; // 공부방 현재 단

// 퀴즈 관련 상태
let quizQuestions = [];
let currentQuestionIndex = 0;
let quizScore = 0;
let quizAnswersGiven = 0;
let canClickOption = true;

// DOM 요소 캐싱
const btnStudyTab = document.getElementById('btn-study-tab');
const btnQuizTab = document.getElementById('btn-quiz-tab');
const studyModeSection = document.getElementById('study-mode');
const quizModeSection = document.getElementById('quiz-mode');

const danButtonsContainer = document.getElementById('dan-buttons-container');
const cardsGrid = document.getElementById('cards-grid');
const currentDanTitle = document.getElementById('current-dan-title');

// 앱 초기화
window.addEventListener('DOMContentLoaded', () => {
  initStudyMode();
  showQuizIntro();
});

// ==========================================
// 1. 공통 모드 전환 기능
// ==========================================
function switchMode(mode) {
  if (currentMode === mode) return;
  currentMode = mode;

  if (mode === 'study') {
    btnStudyTab.classList.add('active');
    btnQuizTab.classList.remove('active');
    studyModeSection.classList.add('active');
    quizModeSection.classList.remove('active');
    // 공부방 로드
    renderStudyCards(currentDan);
  } else {
    btnQuizTab.classList.add('active');
    btnStudyTab.classList.remove('active');
    quizModeSection.classList.add('active');
    studyModeSection.classList.remove('active');
    // 퀴즈 소개 화면으로 리셋
    showQuizIntro();
  }
}

// ==========================================
// 2. 공부방 모드 기능
// ==========================================
function initStudyMode() {
  // 2단부터 9단까지 버튼 생성
  danButtonsContainer.innerHTML = '';
  for (let dan = 2; dan <= 9; dan++) {
    const btn = document.createElement('button');
    btn.className = `dan-btn ${dan === currentDan ? 'active' : ''}`;
    btn.textContent = `${dan}단`;
    btn.onclick = () => selectDan(dan);
    danButtonsContainer.appendChild(btn);
  }
  
  // 첫 진입 시 카드 렌더링
  renderStudyCards(currentDan);
}

function selectDan(dan) {
  currentDan = dan;
  
  // 버튼 활성화 스타일 업데이트
  const buttons = danButtonsContainer.querySelectorAll('.dan-btn');
  buttons.forEach((btn, idx) => {
    if (idx + 2 === dan) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  renderStudyCards(dan);
}

function renderStudyCards(dan) {
  currentDanTitle.textContent = `${dan}단 공부하기 📖`;
  cardsGrid.innerHTML = '';
  
  // 단별 레인보우 테마 클래스 추가
  cardsGrid.className = 'cards-grid';
  cardsGrid.classList.add(`dan-${dan}`);

  for (let i = 1; i <= 9; i++) {
    const card = document.createElement('div');
    card.className = 'study-card';
    
    // 카드를 클릭했을 때 뒤집어지는 로직
    card.onclick = () => {
      card.classList.toggle('revealed');
    };

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">
          <div class="expression">${dan} × ${i}</div>
          <div class="hint">클릭해서 정답보기 ❓</div>
        </div>
        <div class="card-back">
          <div class="answer-text">${dan * i}</div>
        </div>
      </div>
    `;
    
    cardsGrid.appendChild(card);
  }
}

// ==========================================
// 3. 퀴즈 모드 기능
// ==========================================

// 퀴즈 안내 화면 보여주기
function showQuizIntro() {
  setQuizStep('quiz-intro');
}

// 특정 퀴즈 단계 화면만 활성화
function setQuizStep(stepId) {
  const steps = document.querySelectorAll('.quiz-step');
  steps.forEach(step => {
    if (step.id === stepId) {
      step.classList.add('active');
    } else {
      step.classList.remove('active');
    }
  });
}

// 퀴즈 시작하기
function startQuiz() {
  quizScore = 0;
  currentQuestionIndex = 0;
  quizQuestions = generateQuizQuestions(10);
  
  updateScoreUI();
  setQuizStep('quiz-play');
  loadQuestion();
}

// 무작위 10개 문제 생성
function generateQuizQuestions(count) {
  const questions = [];
  const usedPairs = new Set();

  while (questions.length < count) {
    const dan = Math.floor(Math.random() * 8) + 2; // 2 ~ 9
    const num = Math.floor(Math.random() * 9) + 1; // 1 ~ 9
    const key = `${dan}x${num}`;

    if (!usedPairs.has(key)) {
      usedPairs.add(key);
      questions.push({
        dan: dan,
        num: num,
        answer: dan * num
      });
    }
  }
  return questions;
}

// 문제 로드하기
function loadQuestion() {
  canClickOption = true;
  
  // 피드백 영역 리셋
  const feedbackEl = document.getElementById('quiz-feedback');
  feedbackEl.textContent = '';
  feedbackEl.className = 'quiz-feedback';

  // 강아지 댄스 숨기기
  document.getElementById('dancing-dogs-container').classList.remove('show-dogs');

  const currentQuestion = quizQuestions[currentQuestionIndex];
  
  // 진행 정보 업데이트
  document.getElementById('quiz-progress-text').textContent = `문제 ${currentQuestionIndex + 1}/10`;
  const progressPercent = ((currentQuestionIndex + 1) / 10) * 10; // 첫문제는 10%
  document.getElementById('quiz-progress-bar').style.width = `${progressPercent * 10}%`;

  // 문제 출제
  const questionEl = document.getElementById('quiz-question');
  questionEl.textContent = `${currentQuestion.dan} × ${currentQuestion.num} = ?`;

  // 보기 생성 (4지선다)
  const optionsContainer = document.getElementById('quiz-options');
  optionsContainer.innerHTML = '';

  const options = generateOptions(currentQuestion.answer);
  options.forEach(optionVal => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = optionVal;
    btn.onclick = () => selectOption(btn, optionVal);
    optionsContainer.appendChild(btn);
  });
}

// 오답 보기 목록 생성
function generateOptions(correctAnswer) {
  const optionsSet = new Set();
  optionsSet.add(correctAnswer);

  // 구구단 결과 범위 내에서 그럴듯한 오답 생성 (정답과 유사한 값이나 구구단 결과값 위주)
  while (optionsSet.size < 4) {
    let wrongVal;
    const randomType = Math.random();
    
    if (randomType < 0.4) {
      // 정답 근처의 값
      const offset = (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * 3) + 1);
      wrongVal = correctAnswer + offset;
    } else {
      // 무작위 다른 구구단 정답들
      const randomDan = Math.floor(Math.random() * 8) + 2;
      const randomNum = Math.floor(Math.random() * 9) + 1;
      wrongVal = randomDan * randomNum;
    }

    // 양수이면서 정답이 아닐 때 추가
    if (wrongVal > 0 && wrongVal !== correctAnswer) {
      optionsSet.add(wrongVal);
    }
  }

  // 배열로 전환 후 섞기
  return Array.from(optionsSet).sort(() => Math.random() - 0.5);
}

// 답안 선택 시 처리
function selectOption(selectedBtn, selectedVal) {
  if (!canClickOption) return;
  canClickOption = false;

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const feedbackEl = document.getElementById('quiz-feedback');
  const optionsContainer = document.getElementById('quiz-options');

  if (selectedVal === currentQuestion.answer) {
    // 정답 처리
    selectedBtn.classList.add('correct');
    quizScore++;
    updateScoreUI();
    
    // 폭죽 효과 터뜨리기 🎉
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.7 }
    });
    
    // 강아지 댄스 활성화
    document.getElementById('dancing-dogs-container').classList.add('show-dogs');
    
    // 피드백 메시지 설정
    feedbackEl.textContent = '혜리님 대단하십니다! 🌟🐶';
    feedbackEl.className = 'quiz-feedback correct-text';
  } else {
    // 오답 처리
    selectedBtn.classList.add('wrong');
    feedbackEl.textContent = '아쉬워요! 다음 문제에서 힘내요! 💡';
    feedbackEl.className = 'quiz-feedback wrong-text';
    
    // 퀴즈 문제 컨테이너 흔들림 효과
    const playContainer = document.getElementById('quiz-play');
    playContainer.classList.add('shake-effect');
    setTimeout(() => {
      playContainer.classList.remove('shake-effect');
    }, 400);

    // 정답인 버튼을 찾아 초록색으로 표시해주기 (학생 학습용)
    const optionButtons = optionsContainer.querySelectorAll('.option-btn');
    optionButtons.forEach(btn => {
      if (parseInt(btn.textContent) === currentQuestion.answer) {
        btn.classList.add('correct');
      }
    });
  }

  // 1.5초 후 다음 문제로 넘어가거나 결과 화면 보기
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
      loadQuestion();
    } else {
      showQuizResult();
    }
  }, 1500);
}

// 칭찬 메시지 리스트
function getRandomCelebration() {
  const messages = [
    '정답이에요! 🎉 멋져요!',
    '우와! 맞았어요! 👍 최고 최고!',
    '천재가 아닐까요? 🌟 대단해요!',
    '딩동댕! 아주 잘했어요! 🏆',
    '구구단 마스터네요! 🌈 정답!'
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

function updateScoreUI() {
  document.getElementById('quiz-score').textContent = quizScore;
}

// 결과 화면 보여주기
function showQuizResult() {
  setQuizStep('quiz-result');
  
  const resultEmoji = document.getElementById('result-emoji');
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');
  const starsDisplay = document.getElementById('stars-display');

  resultText.textContent = `10문제 중 ${quizScore}문제를 맞췄어요!`;
  
  // 점수에 따른 피드백 다양화
  if (quizScore === 10) {
    resultEmoji.textContent = '👑';
    resultTitle.textContent = '구구단 완전 정복!';
    triggerGrandConfetti();
  } else if (quizScore >= 7) {
    resultEmoji.textContent = '🎉';
    resultTitle.textContent = '정말 잘했어요!';
    triggerGrandConfetti();
  } else if (quizScore >= 4) {
    resultEmoji.textContent = '👍';
    resultTitle.textContent = '참 잘했어요! 조금만 더 해봐요!';
  } else {
    resultEmoji.textContent = '💡';
    resultTitle.textContent = '한 번 더 연습해볼까요?';
  }

  // 별점 시각화 (맞춘 개수만큼 노란별, 남은건 하얀별)
  starsDisplay.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const starSpan = document.createElement('span');
    starSpan.className = 'star';
    starSpan.style.animationDelay = `${i * 0.1}s`;
    
    if (i < quizScore) {
      starSpan.textContent = '⭐️';
    } else {
      starSpan.textContent = '☆';
      starSpan.style.color = '#ccc';
    }
    
    starsDisplay.appendChild(starSpan);
  }
}

// 최종 퀴즈 완료 시 그랜드 폭죽 효과
function triggerGrandConfetti() {
  const duration = 2 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 999 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // 좌우에서 번갈아 터지는 폭죽
    confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
    confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
  }, 250);
}
