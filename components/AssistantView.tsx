
import React, { useState, useEffect, useRef } from 'react';
import { ICONS } from '../constants';
import { geminiService } from '../services/gemini';

// Standard helper functions for audio encoding/decoding as per Live API guidelines
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  // Safe decoding of raw PCM data
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Helper to convert Blob to Base64 strictly
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const AssistantView: React.FC = () => {
  const [active, setActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [modelText, setModelText] = useState('How can I help you?');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const intervalRef = useRef<number | null>(null);

  const stopSession = () => {
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch(e) {}
      sessionRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setActive(false);
  };

  const startSession = async () => {
    if (active) {
      stopSession();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { width: 640, height: 480, facingMode: 'user' } 
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputAudioContext;
      
      const sessionPromise = geminiService.connectLive({
        onopen: () => {
          // 1. Setup Audio Streaming
          const source = inputAudioContext.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
            const l = inputData.length;
            const int16 = new Int16Array(l);
            for (let i = 0; i < l; i++) {
              // Clamp values to avoid Internal Errors from overflow
              int16[i] = Math.max(-1, Math.min(1, inputData[i])) * 32767;
            }
            const pcmBlob = {
              data: encode(new Uint8Array(int16.buffer)),
              mimeType: 'audio/pcm;rate=16000',
            };
            sessionPromise.then((session) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioContext.destination);

          // 2. Setup Video Streaming (1 Frame per second)
          intervalRef.current = window.setInterval(() => {
            if (videoRef.current && canvasRef.current) {
              const video = videoRef.current;
              const canvas = canvasRef.current;
              const context = canvas.getContext('2d');
              if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                
                canvas.toBlob(async (blob) => {
                  if (blob) {
                    const base64Data = await blobToBase64(blob);
                    sessionPromise.then((session) => {
                      session.sendRealtimeInput({
                        media: { data: base64Data, mimeType: 'image/jpeg' }
                      });
                    });
                  }
                }, 'image/jpeg', 0.6);
              }
            }
          }, 1000);
        },
        onmessage: async (message: any) => {
          try {
            const base64EncodedAudioString = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64EncodedAudioString) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
              const audioBuffer = await decodeAudioData(
                decode(base64EncodedAudioString),
                outputAudioContext,
                24000,
                1,
              );
              const source = outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputAudioContext.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current = nextStartTimeRef.current + audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.inputTranscription) {
              setTranscript(message.serverContent.inputTranscription.text);
            }
            if (message.serverContent?.outputTranscription) {
              setModelText(message.serverContent.outputTranscription.text);
            }
            
            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
              for (const source of sourcesRef.current.values()) {
                try { source.stop(); } catch(e) {}
                sourcesRef.current.delete(source);
              }
              nextStartTimeRef.current = 0;
            }
          } catch (e) {
            console.error("Error processing message:", e);
          }
        },
        onerror: (e: any) => {
          console.error("Live Session Error:", e);
          stopSession();
        },
        onclose: () => {
          stopSession();
        }
      });

      sessionRef.current = await sessionPromise;
      setActive(true);
    } catch (err) {
      console.error("Failed to start session:", err);
      alert("Multimodal session failed. Check permissions and API configuration.");
    }
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] gap-6 py-6 animate-in fade-in duration-500 overflow-hidden">
      
      {/* Visual Input Container */}
      <div className="relative w-full max-w-sm aspect-[3/4] rounded-[2.5rem] overflow-hidden glass-card border border-white/10 shadow-2xl">
        {!active ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/5 backdrop-blur-md">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
              <ICONS.Assistant className="w-8 h-8 text-white/20" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Camera Offline</p>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover scale-x-[-1]" 
          />
        )}
        
        {/* Overlay Badges */}
        <div className="absolute top-6 left-6 flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-2 ${active ? 'bg-red-500 text-white animate-pulse' : 'bg-white/10 text-white/40'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {active ? 'Live' : 'Ready'}
          </div>
          {active && (
             <div className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md text-[9px] font-black text-cyan-400 uppercase tracking-wider border border-white/5">
                Multimodal Active
             </div>
          )}
        </div>

        {/* Transcription Overlay */}
        {active && (
          <div className="absolute bottom-6 inset-x-6">
            <div className="glass-card p-4 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-lg">
              <p className="text-sm font-medium leading-relaxed line-clamp-3">
                {modelText}
              </p>
            </div>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-col items-center gap-6 w-full">
        <div className="h-6">
          {active && transcript && (
            <p className="text-white/40 text-xs italic animate-pulse max-w-xs text-center line-clamp-1">
              "{transcript}"
            </p>
          )}
        </div>

        <div className="flex items-center gap-8">
          <button 
            onClick={startSession}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all active:scale-90 relative ${active ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)]' : 'gemini-gradient shadow-[0_0_30px_rgba(66,133,244,0.3)]'}`}
          >
            {active ? (
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <ICONS.Microphone className="w-10 h-10 text-white" />
            )}
            {!active && <div className="absolute inset-0 rounded-full border-4 border-white/20 animate-ping" />}
          </button>
        </div>

        <div className="flex gap-4 opacity-50">
          <div className="flex items-center gap-2">
             <div className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-cyan-400' : 'bg-white/20'}`} />
             <span className="text-[9px] font-bold uppercase tracking-widest">Mic</span>
          </div>
          <div className="flex items-center gap-2">
             <div className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-purple-400' : 'bg-white/20'}`} />
             <span className="text-[9px] font-bold uppercase tracking-widest">Camera</span>
          </div>
        </div>
      </div>
    </div>
  );
};
