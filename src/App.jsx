import { useState, useEffect, useRef } from 'react';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { useConversation } from './hooks/useConversation';
import InteractiveImage from './components/InteractiveImage';
import AudioVisualizer from './components/AudioVisualizer';
import { Mic, Square, Play, Key } from 'lucide-react';

function App() {
  const [apiKey, setApiKey] = useState(sessionStorage.getItem('openai_key') || '');
  const [inputKey, setInputKey] = useState('');
  const [hasStarted, setHasStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const { isRecording, startRecording, stopRecording } = useAudioRecorder();
  const { isProcessing, isPlaying, currentImage, processAudio, speak, error } = useConversation(apiKey);

  const handleSaveKey = () => {
    if (inputKey.startsWith('sk-')) {
      sessionStorage.setItem('openai_key', inputKey);
      setApiKey(inputKey);
    } else {
      alert('Invalid API Key');
    }
  };

  const startSession = async () => {
    setHasStarted(true);
    setIsSessionActive(true);
    setTimeLeft(60);
    // Initial Greeting
    await speak("Hello! I'm so happy to see you. What can you see in this picture?");
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      const audioBlob = await stopRecording();
      if (audioBlob) {
        await processAudio(audioBlob);
      }
    } else {
      await startRecording();
    }
  };

  useEffect(() => {
    let interval;
    if (isSessionActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsSessionActive(false);
      stopRecording();
    }
    return () => clearInterval(interval);
  }, [isSessionActive, timeLeft, stopRecording]);

  if (!apiKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 p-4 text-white">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <Key className="w-12 h-12 mx-auto mb-4 text-yellow-300" />
          <h1 className="text-2xl font-bold mb-4">Welcome!</h1>
          <p className="mb-6 opacity-90">Please enter your OpenAI API Key to start the magic.</p>
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="sk-..."
            className="w-full p-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-white/50 mb-4 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          />
          <button
            onClick={handleSaveKey}
            className="w-full py-3 bg-yellow-400 hover:bg-yellow-300 text-indigo-900 font-bold rounded-xl transition-all shadow-lg"
          >
            Enter World
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-4 font-sans">
      <div className="max-w-4xl w-full flex flex-col items-center gap-6">
        {/* Header / Timer */}
        <div className="w-full flex justify-between items-center bg-white/5 p-4 rounded-2xl backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></span>
            <span className="font-semibold text-sm tracking-widest uppercase text-white/70">AI Companion</span>
          </div>
          <div className={`text-2xl font-mono font-bold ${timeLeft < 10 ? 'text-red-400' : 'text-white'}`}>
            00:{timeLeft.toString().padStart(2, '0')}
          </div>
        </div>

        {/* Main Visual Content */}
        <div className="relative w-full flex justify-center">
          <InteractiveImage imageUrl={currentImage} />

          {!hasStarted && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-3xl z-10 backdrop-blur-sm">
              <button
                onClick={startSession}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full font-bold text-xl shadow-lg hover:scale-105 transition-transform flex items-center gap-3"
              >
                <Play className="w-6 h-6 fill-current" />
                Start Adventure
              </button>
            </div>
          )}

          {hasStarted && timeLeft === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-3xl z-10 backdrop-blur-md">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">Great Job! 🎉</h2>
                <p className="text-white/80">Our time is up for now.</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors border border-white/20"
                >
                  Restart
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Visualizer & Controls */}
        <div className="w-full max-w-2xl bg-white/5 rounded-3xl p-6 backdrop-blur-md flex flex-col items-center gap-4 transition-all border border-white/10">

          {/* Status Text and Visualizer */}
          <div className="h-16 flex items-center justify-center w-full">
            {error ? (
              <div className="text-red-400 text-sm font-medium text-center px-4">
                {error}
              </div>
            ) : isProcessing ? (
              <div className="flex items-center gap-2 text-blue-300 animate-pulse">
                <span className="w-2 h-2 bg-blue-300 rounded-full"></span>
                Thinking...
              </div>
            ) : isPlaying ? (
              <AudioVisualizer isActive={true} mode="speaking" />
            ) : isRecording ? (
              <AudioVisualizer isActive={true} mode="listening" />
            ) : (
              <span className="text-white/40 text-sm">Tap microphone to speak</span>
            )}
          </div>

          {/* Controls */}
          {hasStarted && timeLeft > 0 && (
            <button
              onClick={handleToggleRecording}
              disabled={isProcessing || isPlaying}
              className={`
                    w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl
                    ${isRecording
                  ? 'bg-red-500 hover:bg-red-600 scale-110 ring-4 ring-red-500/30'
                  : 'bg-white text-slate-900 hover:bg-gray-100'
                }
                    ${(isProcessing || isPlaying) ? 'opacity-50 cursor-not-allowed scale-90' : ''}
                 `}
            >
              {isRecording ? (
                <Square className="w-8 h-8 fill-current" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
