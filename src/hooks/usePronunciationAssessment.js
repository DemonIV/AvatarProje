// src/hooks/usePronunciationAssessment.js
import { useState, useCallback, useRef, useEffect } from 'react';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

/**
 * Custom hook for Azure Pronunciation Assessment
 * 
 * This hook provides pronunciation grading functionality similar to:
 * - Duolingo pronunciation exercises
 * - ELSA Speak
 * - Rosetta Stone speech recognition
 * 
 * Features:
 * - Real-time microphone recording
 * - Pronunciation scoring (0-100)
 * - Word-level error detection
 * - Phoneme-level analysis
 * 
 * @returns {Object} - { startRecording, stopRecording, isListening, assessmentResult }
 */
export default function usePronunciationAssessment() {
  const [isListening, setIsListening] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const recognizerRef = useRef(null);

  /**
   * Start recording and pronunciation assessment
   * 
   * @param {string} referenceText - The correct sentence the user should say
   */
  const startRecording = useCallback(async (referenceText) => {
    // Prevent multiple simultaneous recordings
    if (!referenceText || isListening) return;

    try {
      setIsListening(true);
      setAssessmentResult(null);

      // Get Azure credentials from environment variables
      const speechKey = import.meta.env.VITE_AZURE_SPEECH_KEY;
      const speechRegion = import.meta.env.VITE_AZURE_SPEECH_REGION;

      if (!speechKey || !speechRegion) {
        throw new Error('❌ Azure Speech credentials not found in .env file');
      }

      console.log('🎙️ Initializing pronunciation assessment...');
      console.log('📝 Reference text:', referenceText);

      // Check microphone permission first with better error messages
      try {
        console.log('🎤 Requesting microphone access...');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        console.log('✅ Microphone access granted');
        console.log('📡 Audio tracks:', stream.getAudioTracks().map(t => t.label));
        stream.getTracks().forEach(track => track.stop()); // Stop the test stream
      } catch (micError) {
        console.error('❌ Microphone permission denied:', micError);
        console.error('Error name:', micError.name);
        console.error('Error message:', micError.message);
        
        let errorMessage = 'Microphone access is required. ';
        if (micError.name === 'NotAllowedError') {
          errorMessage += 'Please allow microphone permissions in your browser settings and try again.';
        } else if (micError.name === 'NotFoundError') {
          errorMessage += 'No microphone found. Please connect a microphone and try again.';
        } else {
          errorMessage += 'Error: ' + micError.message;
        }
        
        alert(errorMessage);
        setIsListening(false);
        return;
      }
      // ===== SPEECH RECOGNITION CONFIG =====
      const speechConfig = sdk.SpeechConfig.fromSubscription(speechKey, speechRegion);
      speechConfig.speechRecognitionLanguage = 'en-US';

      // Configure microphone input
      const audioConfig = sdk.AudioConfig.fromDefaultMicrophoneInput();

      // ===== PRONUNCIATION ASSESSMENT CONFIG =====
      // This is the core configuration for grading pronunciation
      const pronunciationConfig = new sdk.PronunciationAssessmentConfig(
        referenceText,  // The correct text to compare against
        sdk.PronunciationAssessmentGradingSystem.HundredMark,  // 0-100 scoring system
        sdk.PronunciationAssessmentGranularity.Phoneme,  // Detailed phoneme-level feedback
        true  // Enable miscue detection (wrong words, insertions, omissions)
      );

      // ===== ADVANCED SETTINGS =====
      // Enable prosody assessment (rhythm, stress, intonation)
      pronunciationConfig.enableProsodyAssessment = true;
      
      // Use IPA (International Phonetic Alphabet) for phoneme representation
      pronunciationConfig.phonemeAlphabet = 'IPA';

      // Create speech recognizer
      const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
      recognizerRef.current = recognizer;

      // Apply pronunciation assessment configuration
      pronunciationConfig.applyTo(recognizer);

      console.log('🎤 Listening... Please speak now!');

      // ===== START SINGLE-SHOT RECOGNITION =====
      // This waits for the user to speak, then processes it once
      recognizer.recognizeOnceAsync(
        (result) => {
          console.log('🎤 Recognition completed. Reason:', result.reason);
          
          if (result.reason === sdk.ResultReason.RecognizedSpeech) {
            console.log('✅ Speech recognized:', result.text);

            try {
              // Extract pronunciation assessment result
              const pronunciationResult = sdk.PronunciationAssessmentResult.fromResult(result);
              console.log('📊 Raw pronunciation result:', pronunciationResult);
              console.log('📊 Detail result:', pronunciationResult.detailResult);
            
              // ===== BUILD COMPREHENSIVE RESULT OBJECT =====
              const assessmentData = {
                // ===== OVERALL SCORES (0-100) =====
                accuracyScore: pronunciationResult.accuracyScore || 0,
                fluencyScore: pronunciationResult.fluencyScore || 0,
                completenessScore: pronunciationResult.completenessScore || 0,
                pronScore: pronunciationResult.pronunciationScore || 0,
                
                // ===== TEXT COMPARISON =====
                recognizedText: result.text,
                referenceText: referenceText,
                
                // ===== WORD-LEVEL FEEDBACK =====
                words: pronunciationResult.detailResult?.Words?.map(word => ({
                  word: word.Word,
                  accuracyScore: word.PronunciationAssessment?.AccuracyScore || 0,
                  errorType: word.PronunciationAssessment?.ErrorType || 'None',
                })) || [],
                
                // ===== PHONEME-LEVEL FEEDBACK =====
                phonemes: pronunciationResult.detailResult?.Words?.flatMap(word =>
                  word.Phonemes?.map(phoneme => ({
                    phoneme: phoneme.Phoneme,
                    accuracyScore: phoneme.PronunciationAssessment?.AccuracyScore || 0,
                    word: word.Word
                  })) || []
                ) || [],
                
                // ===== METADATA =====
                timestamp: new Date().toISOString()
              };

              console.log('📊 Final assessment result:', assessmentData);
              setAssessmentResult(assessmentData);
            } catch (error) {
              console.error('❌ Error processing pronunciation result:', error);
              console.error('Raw result object:', result);
              
              // Provide basic result even if detailed parsing fails
              setAssessmentResult({
                accuracyScore: 0,
                fluencyScore: 0,
                completenessScore: 0,
                pronScore: 0,
                recognizedText: result.text || '',
                referenceText: referenceText,
                words: [],
                phonemes: [],
                timestamp: new Date().toISOString(),
                error: 'Could not parse detailed pronunciation data'
              });
            }
            
            setIsListening(false);
            recognizer.close();
          } 
          else if (result.reason === sdk.ResultReason.NoMatch) {
            console.warn('⚠️ No speech detected. Please speak louder or closer to the microphone.');
            alert('No speech detected. Please speak louder and try again.');
            setIsListening(false);
            recognizer.close();
          }
          else {
            console.error('❌ Recognition failed. Reason:', result.reason);
            setIsListening(false);
            recognizer.close();
          }
        },
        (error) => {
          console.error('❌ Recognition error:', error);
          alert('Recognition error: ' + error);
          setIsListening(false);
        }
      );

    } catch (error) {
      console.error('❌ Error in startRecording:', error);
      setIsListening(false);
    }
  }, [isListening]);

  /**
   * Manually stop recording
   */
  const stopRecording = useCallback(() => {
    if (recognizerRef.current) {
      console.log('🛑 Stopping recording...');
      recognizerRef.current.stopContinuousRecognitionAsync(
        () => {
          console.log('✅ Stopped listening');
          setIsListening(false);
        },
        (error) => {
          console.error('❌ Error stopping recognition:', error);
          setIsListening(false);
        }
      );
    }
  }, []);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.close();
      }
    };
  }, []);

  return {
    startRecording,      // Function to start recording and assessment
    stopRecording,       // Function to manually stop recording
    isListening,         // Boolean - is microphone active?
    assessmentResult     // Object with detailed scores and feedback
  };
}