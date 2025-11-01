// src/hooks/useAzureTTS.js
import { useState, useCallback, useRef, useEffect } from 'react';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

/**
 * Custom hook for Azure Text-to-Speech with real-time viseme (lip-sync) data
 * 
 * This hook integrates Azure's TTS service to:
 * 1. Synthesize natural-sounding speech from text
 * 2. Generate real-time viseme data for lip-sync animation
 * 3. Provide state management for speaking status
 * 
 * @returns {Object} - { currentVisemes, speak, isSpeaking }
 */
export default function useAzureTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthesizerRef = useRef(null);
  const visemeQueueRef = useRef([]);
  const audioElementRef = useRef(null);

  // Create audio element on mount
  useEffect(() => {
    audioElementRef.current = new Audio();
    audioElementRef.current.crossOrigin = 'anonymous';
  }, []);

  /**
   * Map Azure viseme IDs to the LIMITED blendshapes in this Ready Player Me model
   * 
   * NOTE: This specific avatar only has 2 blendshapes: mouthOpen and mouthSmile
   * We'll map all visemes to combinations of these two for basic lip-sync
   * 
   * Strategy:
   * - Vowel sounds (aa, E, I, O, U) → mouthOpen
   * - Consonants with lip tension → mouthSmile
   * - Everything else → mouthOpen (default)
   */
  const visemeToBlendshape = {
    0: 'mouthSmile',           // Silence - neutral/slight smile
    1: 'mouthSmile',           // p, b, m - lips together
    2: 'mouthSmile',           // f, v - lip tension
    3: 'mouthOpen',            // th - mouth slightly open
    4: 'mouthOpen',            // t, d - mouth open
    5: 'mouthOpen',            // k, g - mouth open
    6: 'mouthSmile',           // ch, j, sh - lips forward
    7: 'mouthSmile',           // s, z - teeth together
    8: 'mouthOpen',            // n, l - mouth open
    9: 'mouthOpen',            // r - mouth open
    10: 'mouthOpen',           // a (father) - wide open
    11: 'mouthOpen',           // e (bed) - open
    12: 'mouthSmile',          // i (feet) - smile
    13: 'mouthOpen',           // o (boat) - round open
    14: 'mouthOpen',           // u (boot) - open
    15: 'mouthOpen',           // open mouth
    16: 'mouthOpen',           // jaw drop
    17: 'mouthSmile',          // smile
    18: 'mouthSmile',          // frown (approximate with smile)
    19: 'mouthSmile',          // pucker (approximate with smile)
    20: 'mouthOpen',           // funnel
    21: 'mouthOpen'            // jaw forward
  };

  /**
   * Speak function - synthesizes text to speech with viseme tracking
   * 
   * @param {string} text - The text to be spoken by the avatar
   */
  const speak = useCallback(async (text) => {
    // Prevent multiple simultaneous speech requests
    if (!text || isSpeaking) return;

    try {
      setIsSpeaking(true);

      // Clear previous viseme queue
      visemeQueueRef.current = [];

      // Get Azure credentials from environment variables
      const speechKey = import.meta.env.VITE_AZURE_SPEECH_KEY;
      const speechRegion = import.meta.env.VITE_AZURE_SPEECH_REGION;

      if (!speechKey || !speechRegion) {
        throw new Error('❌ Azure Speech credentials not found in .env file');
      }

      console.log('🔊 Initializing Azure TTS...');

      // Configure Azure Speech Service
      const speechConfig = sdk.SpeechConfig.fromSubscription(speechKey, speechRegion);
      speechConfig.speechSynthesisVoiceName = 'en-US-JennyNeural';
      speechConfig.requestWordLevelTimestamps = true;
      
      // Set output format to get raw audio data
      speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

      // Use null audio config to get the audio data instead of playing it
      const synthesizer = new sdk.SpeechSynthesizer(speechConfig, null);
      synthesizerRef.current = synthesizer;

      console.log('🎤 Starting speech synthesis...');

      // ===== VISEME EVENT HANDLER =====
      // Collect ALL visemes with their timing
      synthesizer.visemeReceived = (s, e) => {
        const visemeId = e.visemeId;
        const blendshapeName = visemeToBlendshape[visemeId] || 'mouthSmile';
        const audioOffsetMs = e.audioOffset / 10000;
        
        visemeQueueRef.current.push({
          visemeId,
          blendshapeName,
          audioOffset: audioOffsetMs
        });
      };

      // ===== SYNTHESIS COMPLETED =====
      synthesizer.synthesisCompleted = () => {
        console.log('✅ Speech synthesis completed');
        console.log(`📋 Total visemes collected: ${visemeQueueRef.current.length}`);
        setIsSpeaking(false);
      };

      // ===== ERROR HANDLING =====
      synthesizer.synthesisCanceled = (s, e) => {
        console.error('❌ Speech synthesis canceled:', e.errorDetails);
        setIsSpeaking(false);
      };

      // ===== START SYNTHESIS =====
      synthesizer.speakTextAsync(
        text,
        (result) => {
          if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
            console.log('🎵 Audio synthesis successful');
            
            // Get the audio data
            const audioData = result.audioData;
            console.log(`📦 Audio data size: ${audioData.byteLength} bytes`);
            
            // Convert to blob and create URL
            const blob = new Blob([audioData], { type: 'audio/mp3' });
            const url = URL.createObjectURL(blob);
            
            // Load into our audio element
            if (audioElementRef.current) {
              audioElementRef.current.src = url;
              audioElementRef.current.load();
              
              // Sort visemes before playback
              visemeQueueRef.current.sort((a, b) => a.audioOffset - b.audioOffset);
              console.log(`📋 Ready to play with ${visemeQueueRef.current.length} visemes`);
              
              // Play audio
              audioElementRef.current.play()
                .then(() => console.log('▶️ Audio playback started'))
                .catch(e => console.error('❌ Audio play error:', e));
                
              // Clean up URL when audio ends
              audioElementRef.current.onended = () => {
                console.log('🏁 Audio playback finished');
                URL.revokeObjectURL(url);
              };
            }
          }
          synthesizer.close();
        },
        (error) => {
          console.error('❌ Speech synthesis error:', error);
          setIsSpeaking(false);
          synthesizer.close();
        }
      );

    } catch (error) {
      console.error('❌ Error in speak function:', error);
      setIsSpeaking(false);
    }
  }, [isSpeaking]);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (synthesizerRef.current) {
        synthesizerRef.current.close();
      }
    };
  }, []);

  return {
    allVisemes: visemeQueueRef.current,  // Complete array of ALL visemes with timestamps
    speak,                                // Function to synthesize speech
    isSpeaking,                          // Boolean - is speech in progress?
    audioElement: audioElementRef.current // Audio element for perfect sync
  };
}