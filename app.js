// Quiz data
const quizData = {
  symptoms: [
    "Hair loss, including of the outer third of your eyebrows and/or eyelashes?",
    "Dry skin?", 
    "Dry, strawlike hair that tangles easily?",
    "Thin, brittle fingernails?",
    "Fluid retention or swollen ankles?",
    "Reactivity and/or irritability, or excessively aggressive or authoritarian episodes (also known as 'roid rage)?",
    "Depression? Anxiety?",
    "Menstrual cycles occurring more than every thirty-five days?",
    "Ovarian cysts?",
    "Midcycle pain?",
    "Infertility? Or subfertility?",
    "Polycystic ovary syndrome?",
    "A slow heart rate, or bradycardia (fewer than 60 beats per minute, and not because you're an elite athlete)?",
    "Lethargy (you feel like you're moving through molasses)?",
    "Fatigue, particularly in the morning?",
    "Slow brain, slow thoughts? Difficulty concentrating?",
    "Sluggish reflexes, diminished reaction time, even a bit of apathy?",
    "Low sex drive, and you're not sure why?",
    "Depression or moodiness (the world is not as rosy as it used to be)?",
    "A prescription for the latest antidepressant but you're still not feeling like yourself?",
    "Heavy periods or other menstrual problems?",
    "Infertility or miscarriage? Preterm birth?",
    "An additional few pounds, or 20, that you just can't lose?",
    "High cholesterol?",
    "Bowel movements less often than once a day, or you feel you don't completely evacuate?",
    "Recurrent headaches?",
    "Decreased sweating?",
    "Muscle or joint aches or poor muscle tone (you became an old lady overnight)?",
    "Tingling in your hands or feet?",
    "Cold hands and feet? Cold intolerance? Heat intolerance?",
    "A sensitivity to cold (you shiver more easily than others and are always wearing layers)?",
    "Slow speech, perhaps with a hoarse or halting voice?",
    "An enlarged thyroid/goiter? Difficulty swallowing? Enlarged tongue?",
    "A family history of thyroid problems?"
  ],
  scoring: {
    low: {range: "0-3", message: "Low Risk - Your symptoms suggest minimal thyroid concerns"},
    moderate: {range: "3-5", message: "Moderate Risk - Consider discussing these symptoms with a healthcare provider"},
    high: {range: "5+", message: "High Risk - We recommend consulting with a healthcare professional for thyroid evaluation"}
  }
};

// Quiz state
let selectedSymptoms = new Set();
let currentScore = 0;

// DOM elements
const symptomsGrid = document.querySelector('.symptoms-grid');
const currentScoreElement = document.getElementById('current-score');
const riskIndicator = document.getElementById('risk-indicator');
const progressFill = document.getElementById('progress-fill');
const completeButton = document.getElementById('complete-quiz');
const resultsSection = document.getElementById('results-section');
const quizForm = document.getElementById('quiz-form');
const resultScore = document.getElementById('result-score');
const resultMessage = document.getElementById('result-message');
const resultRecommendation = document.getElementById('result-recommendation');
const retakeButton = document.getElementById('retake-quiz');
const screenshotButton = document.getElementById('screenshot-btn');
const vipButton = document.getElementById('vip-info');
const vipModal = document.getElementById('vip-modal');
const closeModalButton = document.getElementById('close-modal');

// Initialize the quiz
function initializeQuiz() {
  renderSymptoms();
  updateScore();
  setupEventListeners();
  
  // Make symptom items focusable for accessibility
  setTimeout(() => {
    document.querySelectorAll('.symptom-item').forEach(item => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'checkbox');
      item.setAttribute('aria-checked', 'false');
    });
  }, 100);
}

// Render symptoms
function renderSymptoms() {
  symptomsGrid.innerHTML = '';
  
  quizData.symptoms.forEach((symptom, index) => {
    const symptomItem = document.createElement('div');
    symptomItem.className = 'symptom-item';
    symptomItem.setAttribute('data-symptom-id', index);
    
    symptomItem.innerHTML = `
      <div class="symptom-checkbox" data-symptom-id="${index}"></div>
      <label class="symptom-label">${symptom}</label>
    `;
    
    symptomsGrid.appendChild(symptomItem);
  });
}

// Setup event listeners
function setupEventListeners() {
  // Symptom selection
  symptomsGrid.addEventListener('click', handleSymptomClick);
  
  // Complete quiz button
  completeButton.addEventListener('click', completeQuiz);
  
  // Retake quiz button
  if (retakeButton) {
    retakeButton.addEventListener('click', retakeQuiz);
  }
  
  // Screenshot button
  if (screenshotButton) {
    screenshotButton.addEventListener('click', takeScreenshot);
  }
  
  // VIP modal
  if (vipButton && vipModal && closeModalButton) {
    vipButton.addEventListener('click', () => {
      vipModal.classList.remove('hidden');
    });
    
    closeModalButton.addEventListener('click', () => {
      vipModal.classList.add('hidden');
    });
    
    // Close modal when clicking overlay
    vipModal.addEventListener('click', (e) => {
      if (e.target === vipModal || e.target.classList.contains('modal-overlay')) {
        vipModal.classList.add('hidden');
      }
    });
  }
  
  // Keyboard navigation
  document.addEventListener('keydown', handleKeyDown);
}

// Handle symptom click
function handleSymptomClick(e) {
  const symptomItem = e.target.closest('.symptom-item');
  if (!symptomItem) return;
  
  const checkbox = symptomItem.querySelector('.symptom-checkbox');
  const symptomId = parseInt(symptomItem.getAttribute('data-symptom-id'));
  
  if (selectedSymptoms.has(symptomId)) {
    // Unselect symptom
    selectedSymptoms.delete(symptomId);
    symptomItem.classList.remove('checked');
    checkbox.classList.remove('checked');
  } else {
    // Select symptom
    selectedSymptoms.add(symptomId);
    symptomItem.classList.add('checked');
    checkbox.classList.add('checked');
  }
  
  updateScore();
  updateAriaChecked();
}

// Update score and progress - FIXED RISK THRESHOLD LOGIC
function updateScore() {
  currentScore = selectedSymptoms.size;
  currentScoreElement.textContent = currentScore;
  
  // Update progress bar
  const progressPercentage = (currentScore / quizData.symptoms.length) * 100;
  progressFill.style.width = `${progressPercentage}%`;
  
  // Update risk indicator - FIXED: Now correctly shows Moderate at 3 symptoms
  let riskLevel, riskClass;
  if (currentScore < 3) {  // 0-2 symptoms = Low Risk
    riskLevel = 'Low Risk';
    riskClass = 'low';
  } else if (currentScore <= 5) {  // 3-5 symptoms = Moderate Risk
    riskLevel = 'Moderate Risk';
    riskClass = 'moderate';
  } else {  // 6+ symptoms = High Risk
    riskLevel = 'High Risk';
    riskClass = 'high';
  }
  
  riskIndicator.textContent = riskLevel;
  riskIndicator.className = `risk-indicator ${riskClass}`;
  
  // Always enable complete button (even with 0 selections for testing purposes)
  completeButton.disabled = false;
  
  // Update button text based on selection
  if (currentScore === 0) {
    completeButton.textContent = 'Complete Assessment (No symptoms selected)';
  } else {
    completeButton.textContent = 'Complete Assessment';
  }
}

// Complete quiz and show results
function completeQuiz() {
  showLoading();
  
  // Simulate processing time for better UX
  setTimeout(() => {
    hideLoading();
    
    // Hide quiz form with animation
    quizForm.style.transition = 'opacity 0.3s ease-out';
    quizForm.style.opacity = '0';
    
    setTimeout(() => {
      quizForm.style.display = 'none';
      
      // Show results with animation
      resultsSection.classList.remove('hidden');
      resultsSection.style.opacity = '0';
      resultsSection.style.transition = 'opacity 0.3s ease-in';
      
      setTimeout(() => {
        resultsSection.style.opacity = '1';
      }, 50);
      
      // Calculate and display results
      displayResults();
      
      // Scroll to results
      resultsSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  }, 800);
}

// Display results - UPDATED WITH CORRECT THRESHOLDS
function displayResults() {
  let riskLevel, riskClass, message, recommendation;
  
  if (currentScore < 3) {  // 0-2 symptoms = Low Risk
    riskLevel = 'Low Risk';
    riskClass = 'low';
    message = quizData.scoring.low.message;
    recommendation = "While your current symptoms are minimal, it's always good to maintain regular health check-ups and monitor any changes in your health.";
  } else if (currentScore <= 5) {  // 3-5 symptoms = Moderate Risk
    riskLevel = 'Moderate Risk';
    riskClass = 'moderate';
    message = quizData.scoring.moderate.message;
    recommendation = "Your symptoms suggest it would be beneficial to discuss thyroid health with a healthcare provider. Early detection and monitoring can help prevent future complications.";
  } else {  // 6+ symptoms = High Risk
    riskLevel = 'High Risk';
    riskClass = 'high';
    message = quizData.scoring.high.message;
    recommendation = "Your symptoms strongly suggest thyroid dysfunction. We highly recommend scheduling an appointment with a healthcare professional for comprehensive thyroid testing and evaluation.";
  }
  
  resultScore.textContent = `${currentScore}/34 - ${riskLevel}`;
  resultScore.className = `result-score ${riskClass}`;
  resultMessage.textContent = message;
  resultRecommendation.textContent = recommendation;
}

// Retake quiz
function retakeQuiz() {
  // Reset state
  selectedSymptoms.clear();
  currentScore = 0;
  
  // Reset UI
  document.querySelectorAll('.symptom-item').forEach(item => {
    item.classList.remove('checked');
  });
  
  document.querySelectorAll('.symptom-checkbox').forEach(checkbox => {
    checkbox.classList.remove('checked');
  });
  
  // Update score display
  updateScore();
  updateAriaChecked();
  
  // Show quiz form, hide results
  quizForm.style.display = 'block';
  quizForm.style.opacity = '1';
  resultsSection.classList.add('hidden');
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Take screenshot functionality
function takeScreenshot() {
  if (navigator.share) {
    // Use native sharing if available
    navigator.share({
      title: 'My RootFix Thyroid Assessment Results',
      text: `I just completed the RootFix Thyroid Health Assessment and got ${currentScore}/34 symptoms. Check out @rootfixinglab for more health insights!`,
      url: window.location.href
    }).catch(console.error);
  } else {
    // Fallback: copy results to clipboard
    const riskLevel = currentScore < 3 ? 'Low Risk' : currentScore <= 5 ? 'Moderate Risk' : 'High Risk';
    const resultsText = `🔬 RootFix Thyroid Assessment Results\n\nScore: ${currentScore}/34 symptoms\nRisk Level: ${riskLevel}\n\n📱 Follow @rootfixinglab for personalized guidance!\n💬 Share this for personalized chat support\n\n#RootFix #ThyroidHealth #HealthAssessment`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(resultsText).then(() => {
        showNotification('Results copied to clipboard! Share on Instagram and tag @rootfixinglab for personalized guidance.');
      }).catch(() => {
        fallbackCopyTextToClipboard(resultsText);
      });
    } else {
      fallbackCopyTextToClipboard(resultsText);
    }
  }
}

// Fallback copy function
function fallbackCopyTextToClipboard(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    document.execCommand('copy');
    showNotification('Results copied to clipboard! Share on Instagram and tag @rootfixinglab for personalized guidance.');
  } catch (err) {
    showNotification('Please manually copy your results and share on Instagram @rootfixinglab');
  }
  
  document.body.removeChild(textArea);
}

// Show notification
function showNotification(message) {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--color-success);
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    max-width: 300px;
    font-size: 14px;
    line-height: 1.4;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 5000);
}

// Handle keyboard navigation
function handleKeyDown(e) {
  // Close modal with Escape key
  if (e.key === 'Escape' && vipModal && !vipModal.classList.contains('hidden')) {
    vipModal.classList.add('hidden');
  }
  
  // Allow space/enter to toggle symptoms
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('.symptom-item')) {
    e.preventDefault();
    handleSymptomClick(e);
  }
}

// Update aria-checked when symptoms are selected
function updateAriaChecked() {
  document.querySelectorAll('.symptom-item').forEach(item => {
    const symptomId = parseInt(item.getAttribute('data-symptom-id'));
    const isChecked = selectedSymptoms.has(symptomId);
    item.setAttribute('aria-checked', isChecked ? 'true' : 'false');
  });
}

// Add loading state for better UX
function showLoading() {
  completeButton.innerHTML = '<span>Processing Results...</span>';
  completeButton.disabled = true;
}

function hideLoading() {
  completeButton.innerHTML = 'Complete Assessment';
  completeButton.disabled = false;
}

// Initialize the quiz when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeQuiz);