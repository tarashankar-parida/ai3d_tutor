import React, { useState, useEffect, useRef } from 'react';
import TutorScene from './components/TutorScene';
import { sendMessageToGemini } from './services/gemini';
import { Message } from './types';
import { 
  PaperAirplaneIcon, 
  PhotoIcon, 
  XMarkIcon,
  StopIcon,
  MicrophoneIcon
} from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: "Hello class! I'm your AI Tutor. I can help you with your studies. Ask me about physics to see a demo!",
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentVisualization, setCurrentVisualization] = useState<string>('NONE');
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => {
            const prefix = prev && !prev.match(/\s$/) ? ' ' : '';
            return prev + prefix + transcript;
        });
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Speech Synthesis setup
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      // Try to select a nice voice
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.name.includes('Google US English')) || voices.find(v => v.lang === 'en-US');
      if (preferredVoice) utterance.voice = preferredVoice;
      
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendMessage = async () => {
    if ((!inputText.trim() && !selectedImage) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      image: selectedImage || undefined,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setSelectedImage(null); // Clear image after sending
    setIsLoading(true);

    try {
      let responseText = await sendMessageToGemini(userMessage.text, userMessage.image);
      
      // Check for Visualization Tag
      const vizMatch = responseText.match(/\[VISUALIZATION:\s*([A-Z_]+)\]/);
      if (vizMatch) {
        setCurrentVisualization(vizMatch[1]);
        responseText = responseText.replace(vizMatch[0], '').trim();
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
      speak(responseText);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
        alert("Speech recognition is not supported in this browser.");
        return;
    }

    if (isListening) {
        recognitionRef.current.stop();
    } else {
        recognitionRef.current.start();
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Left Panel: 3D Scene */}
      <div className="md:w-1/2 lg:w-3/5 h-[40vh] md:h-full p-4 flex flex-col">
        <div className="flex-1 rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-white relative">
           <TutorScene 
             isSpeaking={isSpeaking} 
             isThinking={isLoading}
             isListening={isListening}
             visualization={currentVisualization}
           />
           
           {/* Speaking Indicator/Control */}
           <div className="absolute bottom-6 right-6 flex gap-2">
             {isSpeaking && (
                <button 
                  onClick={stopSpeaking}
                  className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-all animate-pulse"
                  title="Stop Speaking"
                >
                  <StopIcon className="w-6 h-6" />
                </button>
             )}
           </div>
        </div>
      </div>

      {/* Right Panel: Chat Interface */}
      <div className="md:w-1/2 lg:w-2/5 h-[60vh] md:h-full flex flex-col p-4 pl-0">
        <div className="flex-1 bg-white rounded-2xl shadow-lg border border-gray-200 flex flex-col overflow-hidden">
          
          {/* Header */}
          <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center">
            <div>
                <h1 className="text-xl font-bold text-indigo-900">AI Tutor Chat</h1>
                <p className="text-xs text-gray-500">Always here to help you learn.</p>
            </div>
            <div className={`w-3 h-3 rounded-full ${isLoading ? 'bg-yellow-400 animate-bounce' : 'bg-green-400'}`}></div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                  }`}
                >
                  {msg.image && (
                    <div className="mb-3 rounded-lg overflow-hidden border border-white/20">
                      <img src={msg.image} alt="User uploaded" className="max-w-full h-auto max-h-48 object-cover" />
                    </div>
                  )}
                  <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">{msg.text}</p>
                  <span className={`text-[10px] block mt-2 opacity-70 ${msg.role === 'user' ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                 <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex gap-1">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-200"></div>
                 </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-100">
            
            {/* Image Preview Panel - Shows up if image is selected */}
            {selectedImage && (
              <div className="mb-3 p-2 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
                 <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-indigo-200 bg-white">
                        <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-xs text-indigo-700 font-medium">Image attached</span>
                 </div>
                 <button 
                    onClick={() => setSelectedImage(null)}
                    className="p-1 hover:bg-indigo-100 rounded-full text-indigo-400 hover:text-indigo-700 transition-colors"
                 >
                    <XMarkIcon className="w-5 h-5" />
                 </button>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-end gap-2">
              
              {/* Image Upload Button */}
              <div>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-gray-100 hover:bg-indigo-100 text-gray-500 hover:text-indigo-600 rounded-xl transition-all"
                  title="Upload Image"
                >
                  <PhotoIcon className="w-6 h-6" />
                </button>
              </div>

               {/* Voice Input Button */}
               <div>
                <button
                  onClick={toggleListening}
                  className={`p-3 rounded-xl transition-all ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse shadow-lg ring-2 ring-red-300' 
                      : 'bg-gray-100 hover:bg-indigo-100 text-gray-500 hover:text-indigo-600'
                  }`}
                  title={isListening ? "Stop Listening" : "Voice Input"}
                >
                  <MicrophoneIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Text Input */}
              <div className="flex-1 relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={selectedImage ? "Ask about this image..." : "Type a message..."}
                  className="w-full bg-gray-100 border-none rounded-xl py-3 px-4 pr-10 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none max-h-32 min-h-[48px]"
                  rows={1}
                  style={{ minHeight: '48px' }}
                />
              </div>

              {/* Send Button */}
              <button
                onClick={handleSendMessage}
                disabled={isLoading || (!inputText.trim() && !selectedImage)}
                className={`p-3 rounded-xl transition-all shadow-md ${
                  isLoading || (!inputText.trim() && !selectedImage)
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg active:scale-95'
                }`}
              >
                <PaperAirplaneIcon className="w-6 h-6" />
              </button>
            </div>
            <div className="mt-2 text-center">
                 <p className="text-[10px] text-gray-400">
                    AI can make mistakes. Check important info.
                 </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;