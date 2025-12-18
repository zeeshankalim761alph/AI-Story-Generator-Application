import React, { useState, useRef, useEffect } from 'react';
import { GenerateContentResponse } from "@google/genai";
import { StoryParams, Genre, Length, Language, GENRE_OPTIONS, LENGTH_OPTIONS, LANGUAGE_OPTIONS } from './types';
import { generateStoryStream } from './services/geminiService';
import { 
  BookOpen, 
  Sparkles, 
  Trash2, 
  Download, 
  Volume2, 
  StopCircle, 
  PenTool,
  Languages as LangIcon,
  Clock,
  Feather
} from './components/Icons';

const App: React.FC = () => {
  // State
  const [params, setParams] = useState<StoryParams>({
    title: '',
    genre: Genre.Adventure,
    length: Length.Short,
    language: Language.English,
    prompt: ''
  });
  
  const [generatedStory, setGeneratedStory] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  
  // Refs
  const outputRef = useRef<HTMLDivElement>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    setParams({
      title: '',
      genre: Genre.Adventure,
      length: Length.Short,
      language: Language.English,
      prompt: ''
    });
    setGeneratedStory('');
    stopSpeaking();
  };

  const handleGenerate = async () => {
    if (!params.title.trim()) {
      alert("Please enter a story title.");
      return;
    }

    setIsGenerating(true);
    setGeneratedStory('');
    stopSpeaking();

    // Scroll to output on mobile
    if (window.innerWidth < 768) {
        setTimeout(() => {
            outputRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    try {
      const stream = await generateStoryStream(params);
      
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          setGeneratedStory(prev => prev + c.text);
          // Auto scroll to bottom of generation if user is near bottom
          if (outputRef.current) {
             const { scrollTop, scrollHeight, clientHeight } = outputRef.current;
             if (scrollHeight - scrollTop - clientHeight < 100) {
                 outputRef.current.scrollTop = scrollHeight;
             }
          }
        }
      }
    } catch (error) {
      console.error("Failed to generate story", error);
      setGeneratedStory("Sorry, an error occurred while generating your story. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }

    if (!generatedStory) return;

    const utterance = new SpeechSynthesisUtterance(generatedStory);
    
    // Attempt to set voice/lang
    if (params.language === Language.Urdu) {
      utterance.lang = 'ur-PK';
    } else {
      utterance.lang = 'en-US';
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleDownload = () => {
    if (!generatedStory) return;
    
    const blob = new Blob([generatedStory], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${params.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_story.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans py-8 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
      
      {/* Header */}
      <header className="mb-8 text-center max-w-2xl">
        <div className="flex items-center justify-center mb-2">
            <div className="p-3 bg-indigo-600 rounded-full shadow-lg">
                <BookOpen className="w-8 h-8 text-white" />
            </div>
        </div>
        <h1 className="text-4xl font-bold text-indigo-900 tracking-tight mb-2 font-serif">AI Story Weaver</h1>
        <p className="text-lg text-slate-600">Unleash your imagination. Let artificial intelligence craft unique tales just for you.</p>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Input Form */}
        <section className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 flex flex-col h-fit sticky top-8">
          <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex items-center gap-2">
            <PenTool className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-semibold text-indigo-900">Story Details</h2>
          </div>
          
          <div className="p-6 space-y-6">
            
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">Story Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={params.title}
                onChange={handleInputChange}
                placeholder="e.g., The Last Starship"
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Genre */}
              <div>
                <label htmlFor="genre" className="block text-sm font-medium text-slate-700 mb-1">
                  <span className="flex items-center gap-1"><Feather className="w-3 h-3"/> Genre</span>
                </label>
                <div className="relative">
                  <select
                    id="genre"
                    name="genre"
                    value={params.genre}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white transition-colors outline-none"
                  >
                    {GENRE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>

              {/* Length */}
              <div>
                <label htmlFor="length" className="block text-sm font-medium text-slate-700 mb-1">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> Length</span>
                </label>
                <div className="relative">
                  <select
                    id="length"
                    name="length"
                    value={params.length}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white transition-colors outline-none"
                  >
                     {LENGTH_OPTIONS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Language */}
            <div>
               <label htmlFor="language" className="block text-sm font-medium text-slate-700 mb-1">
                 <span className="flex items-center gap-1"><LangIcon className="w-3 h-3"/> Language</span>
               </label>
               <div className="relative">
                  <select
                    id="language"
                    name="language"
                    value={params.language}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none bg-white transition-colors outline-none"
                  >
                     {LANGUAGE_OPTIONS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
               </div>
            </div>

            {/* Prompt */}
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-1">
                Additional Ideas / Prompt <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="prompt"
                name="prompt"
                rows={4}
                value={params.prompt}
                onChange={handleInputChange}
                placeholder="A dragon who is afraid of fire..."
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors outline-none resize-none"
              ></textarea>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Weaving Story...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Story
                  </>
                )}
              </button>
              
              <button
                onClick={handleClear}
                disabled={isGenerating}
                className="px-4 py-3 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-red-600 rounded-xl font-medium transition-colors"
                title="Reset Form"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Output */}
        <section 
            ref={outputRef}
            className="bg-paper rounded-2xl shadow-xl border border-slate-200 flex flex-col h-[600px] lg:h-auto overflow-hidden relative"
        >
           <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <h2 className="text-xl font-semibold text-indigo-900">Your Story</h2>
            </div>
            
            {/* Output Actions */}
            <div className="flex items-center gap-2">
                <button 
                  onClick={handleSpeak}
                  disabled={!generatedStory}
                  className={`p-2 rounded-lg transition-colors ${isSpeaking ? 'bg-red-100 text-red-600' : 'hover:bg-indigo-100 text-indigo-600 disabled:opacity-30 disabled:hover:bg-transparent'}`}
                  title={isSpeaking ? "Stop Reading" : "Read Aloud"}
                >
                  {isSpeaking ? <StopCircle className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={!generatedStory || isGenerating}
                  className="p-2 hover:bg-indigo-100 text-indigo-600 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                  title="Download as Text"
                >
                  <Download className="w-5 h-5" />
                </button>
            </div>
          </div>

          <div className="flex-1 p-8 overflow-y-auto font-serif leading-relaxed text-lg text-slate-800 relative">
             {generatedStory ? (
               <div className={`whitespace-pre-wrap ${params.language === Language.Urdu ? 'text-right' : 'text-left'}`}>
                  {generatedStory}
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-400">
                  {isGenerating ? (
                     <div className="text-center space-y-4">
                        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                        <p className="animate-pulse">Crafting your narrative...</p>
                     </div>
                  ) : (
                    <>
                      <Feather className="w-16 h-16 mb-4 opacity-20" />
                      <p>Your story will appear here.</p>
                    </>
                  )}
               </div>
             )}
          </div>
        </section>

      </main>

      <footer className="mt-12 text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} AI Story Weaver. Powered by Gemini.</p>
      </footer>
    </div>
  );
};

export default App;