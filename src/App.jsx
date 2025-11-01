// src/App.jsx
import { useState } from 'react';
import './style.css';
import Avatar from './components/Avatar';
import useAzureTTS from './hooks/useAzureTTS';
import usePronunciationAssessment from './hooks/usePronunciationAssessment';

/**
 * Main Application Component
 * 
 * This is the complete pronunciation tutor application that combines:
 * 1. 3D avatar with lip-sync animation
 * 2. Text-to-Speech for demo playback
 * 3. Pronunciation Assessment for grading user speech
 * 
 * Flow:
 * 1. User clicks "Listen to Avatar" → Avatar speaks and lip-syncs
 * 2. User clicks "Record My Voice" → User repeats the sentence
 * 3. Results display with detailed pronunciation scores
 * 4. User clicks "Next" to move to the next lesson
 */
function App() {
  // ===== AVATAR PROFİLLER =====
  const avatarProfiles = [
    {
      id: 1,
      name: 'Prof. Dr. Ayşe Yılmaz',
      title: 'English Pronunciation Tutor',
      avatar: 'https://models.readyplayer.me/6904acde786317131cc883e1.glb'
    },
    {
      id: 2,
      name: 'Dr. Ahmet Demir',
      title: 'Language Coach',
      avatar: 'https://models.readyplayer.me/6745bc4d39a818b9e566e23f.glb' // Farklı bir Ready Player Me avatar
    }
  ];

  const [activeAvatarIndex, setActiveAvatarIndex] = useState(0);
  const currentProfile = avatarProfiles[activeAvatarIndex];

  // ===== LESSON DATA =====
  const lessons = [
    'Hello world',
    'How are you today?',
    'The weather is beautiful',
    'I love learning new languages',
    'Practice makes perfect',
    'Good morning everyone',
    'Thank you very much',
    'See you tomorrow'
  ];

  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [customText, setCustomText] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Aktif metni belirle (history'den mi, custom'dan mı, yoksa lesson'dan mı)
  const getCurrentText = () => {
    if (historyIndex >= 0 && conversationHistory[historyIndex]) {
      return conversationHistory[historyIndex];
    }
    return customText || lessons[currentLessonIndex];
  };
  
  const currentLesson = getCurrentText();

  // ===== CUSTOM HOOKS =====
  const { allVisemes, speak, isSpeaking, audioElement } = useAzureTTS();
  const { startRecording, stopRecording, isListening, assessmentResult } = usePronunciationAssessment();

  // ===== EVENT HANDLERS =====

  /**
   * Play the current lesson through the avatar with lip-sync
   */
  const handleSpeak = () => {
    const textToSpeak = getCurrentText();
    
    // Conversation history'e ekle (eğer zaten yoksa)
    if (!conversationHistory.includes(textToSpeak)) {
      setConversationHistory(prev => [...prev, textToSpeak]);
      setHistoryIndex(conversationHistory.length); // Yeni eklenen index
    }
    
    speak(textToSpeak);
  };

  /**
   * Start/stop recording user's voice for pronunciation assessment
   */
  const handleRecord = () => {
    console.log('🔴 Record button clicked');
    console.log('Current listening state:', isListening);
    console.log('Current lesson:', currentLesson);
    
    if (isListening) {
      console.log('⏹️ Stopping recording...');
      stopRecording();
    } else {
      console.log('▶️ Starting recording...');
      startRecording(currentLesson);
    }
  };

  /**
   * Navigate to next lesson
   */
  const handleNext = () => {
    setCustomText(''); // Custom text'i temizle
    setHistoryIndex(-1); // History'den çık
    setCurrentLessonIndex((prev) => (prev + 1) % lessons.length);
  };

  /**
   * Navigate to previous lesson
   */
  const handlePrevious = () => {
    setCustomText('');
    setHistoryIndex(-1);
    setCurrentLessonIndex((prev) => (prev - 1 + lessons.length) % lessons.length);
  };

  /**
   * History'de ileri git
   */
  const handleHistoryForward = () => {
    if (historyIndex < conversationHistory.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setCustomText('');
    }
  };

  /**
   * History'de geri git
   */
  const handleHistoryBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setCustomText('');
    } else if (historyIndex === 0) {
      setHistoryIndex(-1); // History'den çık, normal lesson'a dön
      setCustomText('');
    }
  };

  /**
   * Custom text input handler
   */
  const handleCustomTextChange = (e) => {
    setCustomText(e.target.value);
    setHistoryIndex(-1); // Custom text yazarken history'den çık
  };

  /**
   * Avatar değiştir
   */
  const handleAvatarChange = (index) => {
    if (!isSpeaking && !isListening) {
      setActiveAvatarIndex(index);
    }
  };

  /**
   * Custom text'i konuştur
   */
  const handleSpeakCustom = () => {
    if (customText.trim()) {
      handleSpeak();
    }
  };

  // ===== HELPER FUNCTIONS =====

  /**
   * Get color based on score (0-100)
   * Green = Good, Yellow = Okay, Red = Needs Work
   */
  const getScoreColor = (score) => {
    if (score >= 80) return '#34d399'; // Green
    if (score >= 60) return '#fbbf24'; // Yellow
    return '#ef4444'; // Red
  };

  /**
   * Get emoji feedback based on overall score
   */
  const getScoreEmoji = (score) => {
    if (score >= 90) return '🌟';
    if (score >= 80) return '😊';
    if (score >= 70) return '👍';
    if (score >= 60) return '😐';
    return '💪';
  };

  // ===== RENDER =====

  return (
    <div className="app-container">
      {/* Header with Avatar Profile */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1>🎤 Pronunciation Tutor</h1>
        
        {/* Avatar Selection */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '16px',
          marginTop: '16px',
          marginBottom: '12px'
        }}>
          {avatarProfiles.map((profile, index) => (
            <div
              key={profile.id}
              onClick={() => handleAvatarChange(index)}
              style={{
                padding: '12px 20px',
                background: activeAvatarIndex === index 
                  ? 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'
                  : 'rgba(96, 165, 250, 0.15)',
                borderRadius: '12px',
                cursor: (isSpeaking || isListening) ? 'not-allowed' : 'pointer',
                border: activeAvatarIndex === index 
                  ? '3px solid #60a5fa'
                  : '2px solid rgba(96, 165, 250, 0.3)',
                transition: 'all 0.3s ease',
                opacity: (isSpeaking || isListening) ? 0.5 : 1,
                transform: activeAvatarIndex === index ? 'scale(1.05)' : 'scale(1)',
                boxShadow: activeAvatarIndex === index 
                  ? '0 8px 24px rgba(96, 165, 250, 0.4)'
                  : 'none'
              }}
              onMouseEnter={(e) => {
                if (!isSpeaking && !isListening && activeAvatarIndex !== index) {
                  e.currentTarget.style.transform = 'scale(1.03)';
                  e.currentTarget.style.background = 'rgba(96, 165, 250, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeAvatarIndex !== index) {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.background = 'rgba(96, 165, 250, 0.15)';
                }
              }}
            >
              <div style={{ 
                fontSize: '1.1rem', 
                fontWeight: 'bold', 
                color: activeAvatarIndex === index ? '#fff' : '#60a5fa'
              }}>
                {profile.name}
              </div>
              <div style={{ 
                fontSize: '0.85rem', 
                color: activeAvatarIndex === index ? 'rgba(255,255,255,0.9)' : '#9ca3af',
                marginTop: '4px'
              }}>
                {profile.title}
              </div>
              {activeAvatarIndex === index && (
                <div style={{
                  marginTop: '8px',
                  fontSize: '0.75rem',
                  color: '#fff',
                  fontWeight: '600'
                }}>
                  ✓ Active
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <p style={{ textAlign: 'center', color: '#9ca3af', marginBottom: '20px' }}>
        Select an avatar and practice pronunciation with them
      </p>

      {/* 3D Avatar with Real-Time Lip-Sync */}
      <Avatar 
        visemes={allVisemes} 
        audioElement={audioElement}
        modelUrl={currentProfile.avatar}
      />

      {/* Main Controls Section */}
      <div className="controls-container">
        
        {/* Custom Text Input */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            color: '#60a5fa',
            fontWeight: '600'
          }}>
            ✍️ Custom Text (Type anything to practice):
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={customText}
              onChange={handleCustomTextChange}
              placeholder="Type a sentence here..."
              style={{
                flex: 1,
                padding: '12px',
                fontSize: '1rem',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '2px solid rgba(96, 165, 250, 0.3)',
                borderRadius: '8px',
                color: '#e0e0e0',
                outline: 'none'
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleSpeakCustom();
              }}
              disabled={isSpeaking || isListening}
            />
            <button
              className="primary"
              onClick={handleSpeakCustom}
              disabled={!customText.trim() || isSpeaking || isListening}
              style={{ minWidth: '100px' }}
            >
              🔊 Speak
            </button>
          </div>
        </div>

        {/* Conversation History Navigation */}
        {conversationHistory.length > 0 && (
          <div style={{
            padding: '12px',
            background: 'rgba(167, 139, 250, 0.1)',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid rgba(167, 139, 250, 0.3)'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '8px'
            }}>
              <span style={{ color: '#a78bfa', fontWeight: '600' }}>
                📜 Conversation History ({conversationHistory.length} items)
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleHistoryBack}
                  disabled={historyIndex <= -1}
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.9rem',
                    background: historyIndex > -1 ? '#a78bfa' : 'rgba(167, 139, 250, 0.3)',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#1e1e2e',
                    cursor: historyIndex > -1 ? 'pointer' : 'not-allowed',
                    fontWeight: '600'
                  }}
                >
                  ◄ Back
                </button>
                <button
                  onClick={handleHistoryForward}
                  disabled={historyIndex >= conversationHistory.length - 1}
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.9rem',
                    background: historyIndex < conversationHistory.length - 1 ? '#a78bfa' : 'rgba(167, 139, 250, 0.3)',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#1e1e2e',
                    cursor: historyIndex < conversationHistory.length - 1 ? 'pointer' : 'not-allowed',
                    fontWeight: '600'
                  }}
                >
                  Forward ►
                </button>
              </div>
            </div>
            {historyIndex >= 0 && (
              <div style={{ 
                fontSize: '0.85rem', 
                color: '#9ca3af',
                textAlign: 'center'
              }}>
                Viewing: {historyIndex + 1} / {conversationHistory.length}
              </div>
            )}
          </div>
        )}
        
        {/* Lesson Text Display */}
        <div className="lesson-text">
          <small style={{ color: '#9ca3af' }}>
            {historyIndex >= 0 ? (
              `📜 History Item ${historyIndex + 1} of ${conversationHistory.length}`
            ) : customText ? (
              '✍️ Custom Text'
            ) : (
              `Lesson ${currentLessonIndex + 1} of ${lessons.length}`
            )}
          </small>
          <div style={{ marginTop: '8px', fontSize: '1.5rem' }}>
            "{currentLesson}"
          </div>
        </div>

        {/* Listening Indicator */}
        {isListening && (
          <div className="listening-indicator">
            <div className="pulse"></div>
            <span>Listening... Speak now!</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="button-group">
          <button
            className="primary"
            onClick={handleSpeak}
            disabled={isSpeaking || isListening}
          >
            {isSpeaking ? '🔊 Speaking...' : '🔊 Listen to Avatar'}
          </button>

          <button
            className="secondary"
            onClick={handleRecord}
            disabled={isSpeaking}
          >
            {isListening ? '⏹️ Stop Recording' : '🎙️ Record My Voice'}
          </button>
          
          <button
            className="primary"
            onClick={() => {
              // Manual test - trigger mouth animations directly
              console.log('🧪 Testing manual mouth animation...');
              
              // Test mouthOpen
              speak('aaa');
              setTimeout(() => {
                // Test mouthSmile
                speak('eee');
              }, 1000);
            }}
            disabled={isSpeaking || isListening}
          >
            🧪 Test Mouth
          </button>
        </div>

        {/* Navigation Buttons */}
        <div className="button-group">
          <button
            className="next"
            onClick={handlePrevious}
            disabled={isListening || isSpeaking}
          >
            ← Previous
          </button>
          <button
            className="next"
            onClick={handleNext}
            disabled={isListening || isSpeaking}
          >
            Next →
          </button>
        </div>

        {/* Assessment Results Display */}
        {assessmentResult && (
          <div className="results-container">
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Your Results</span>
              <span style={{ fontSize: '1.5rem' }}>
                {getScoreEmoji(assessmentResult.pronScore)}
              </span>
            </h3>

            {/* Overall Scores Grid */}
            <div className="score-grid">
              <div className="score-item">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(assessmentResult.accuracyScore) }}
                >
                  {Math.round(assessmentResult.accuracyScore)}
                </div>
                <div className="score-label">Accuracy</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                  How correct
                </div>
              </div>

              <div className="score-item">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(assessmentResult.fluencyScore) }}
                >
                  {Math.round(assessmentResult.fluencyScore)}
                </div>
                <div className="score-label">Fluency</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                  How smooth
                </div>
              </div>

              <div className="score-item">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(assessmentResult.completenessScore) }}
                >
                  {Math.round(assessmentResult.completenessScore)}
                </div>
                <div className="score-label">Completeness</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                  How much said
                </div>
              </div>

              <div className="score-item">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(assessmentResult.pronScore) }}
                >
                  {Math.round(assessmentResult.pronScore)}
                </div>
                <div className="score-label">Overall</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px' }}>
                  Final score
                </div>
              </div>
            </div>

            {/* What You Said vs Reference */}
            <div style={{ marginTop: '20px' }}>
              <div style={{ marginBottom: '12px' }}>
                <strong style={{ color: '#60a5fa' }}>Expected:</strong>
                <div style={{ 
                  marginTop: '4px', 
                  padding: '12px', 
                  background: 'rgba(0,0,0,0.2)', 
                  borderRadius: '6px',
                  fontStyle: 'italic'
                }}>
                  {assessmentResult.referenceText}
                </div>
              </div>
              <div>
                <strong style={{ color: '#34d399' }}>You said:</strong>
                <div style={{ 
                  marginTop: '4px', 
                  padding: '12px', 
                  background: 'rgba(0,0,0,0.2)', 
                  borderRadius: '6px',
                  fontStyle: 'italic'
                }}>
                  {assessmentResult.recognizedText || '(no speech detected)'}
                </div>
              </div>
            </div>

            {/* Word-by-Word Feedback */}
            {assessmentResult.words && assessmentResult.words.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <strong>Word-by-Word Analysis:</strong>
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: '8px', 
                  marginTop: '8px' 
                }}>
                  {assessmentResult.words.map((word, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '8px 14px',
                        background: 'rgba(0,0,0,0.3)',
                        borderRadius: '6px',
                        borderLeft: `3px solid ${getScoreColor(word.accuracyScore)}`,
                        transition: 'transform 0.2s',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <div style={{ fontSize: '0.95rem', fontWeight: '600' }}>
                        {word.word}
                      </div>
                      <div style={{ 
                        fontSize: '0.75rem', 
                        color: '#9ca3af', 
                        marginTop: '2px' 
                      }}>
                        {Math.round(word.accuracyScore)}%
                        {word.errorType !== 'None' && (
                          <span style={{ color: '#ef4444', marginLeft: '4px' }}>
                            ({word.errorType})
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Phoneme-Level Details (Optional - can be toggled) */}
            {assessmentResult.phonemes && assessmentResult.phonemes.length > 0 && (
              <details style={{ marginTop: '20px' }}>
                <summary style={{ 
                  cursor: 'pointer', 
                  fontWeight: 'bold',
                  padding: '8px',
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: '6px'
                }}>
                  📚 Advanced: Phoneme Analysis (Click to expand)
                </summary>
                <div style={{ 
                  marginTop: '12px', 
                  padding: '12px',
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: '6px',
                  maxHeight: '200px',
                  overflowY: 'auto'
                }}>
                  {assessmentResult.phonemes.map((phoneme, index) => (
                    <div 
                      key={index}
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        padding: '6px 0',
                        borderBottom: '1px solid rgba(255,255,255,0.1)'
                      }}
                    >
                      <span>
                        <strong>{phoneme.phoneme}</strong> in "{phoneme.word}"
                      </span>
                      <span style={{ color: getScoreColor(phoneme.accuracyScore) }}>
                        {Math.round(phoneme.accuracyScore)}%
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;