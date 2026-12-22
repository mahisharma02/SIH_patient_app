import { useState, useEffect, useCallback } from 'react';

// Handle browser prefixes
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (!SpeechRecognition) {
      setError('Browser does not support Speech Recognition');
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false; // Stop when the user stops talking
    rec.interimResults = true; // Give results as they speak
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    rec.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(finalTranscript);
    };

    rec.onerror = (event: any) => {
      setError(event.error);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    setRecognition(rec);
    
    return () => {
      rec.stop();
    };
  }, []);

  const startListening = useCallback(() => {
    if (recognition) {
      setTranscript(''); // Clear previous
      try {
        recognition.start();
      } catch (e) {
        console.error(e);
      }
    }
  }, [recognition]);

  const stopListening = useCallback(() => {
    if (recognition) {
      recognition.stop();
    }
  }, [recognition]);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    hasSupport: !!SpeechRecognition
  };
}
