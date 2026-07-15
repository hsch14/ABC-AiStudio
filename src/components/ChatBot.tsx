import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, BookOpen, ExternalLink, HelpCircle } from "lucide-react";
import { ChatMessage, Book } from "../types";

interface ChatBotProps {
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  loading: boolean;
}

const QUICK_QUESTIONS = [
  { text: "인공지능/AI 입문용 교재 추천해 줘 🤖", q: "인공지능 입문 및 딥러닝 입문 책을 3권 정도 추천해줘." },
  { text: "파이썬 업무 자동화 관련 책 있니? 🐍", q: "파이썬을 활용해서 엑셀이나 실무 업무 자동화를 다루는 좋은 책을 추천해줘." },
  { text: "주식 퀀트 투자나 재테크 도서 📈", q: "주식 투자, 퀀트 매매, 또는 네이버 마케팅 등 돈 버는 재테크 관련 책이 있니?" },
  { text: "피그마/포토샵 디자인 기술 서적 🎨", q: "피그마, 일러스트레이터, 포토샵 등 웹/앱 UX UI 디자인 관련 책을 골라줘." }
];

const LOADING_STEPS = [
  "도서 데이터베이스 1,000권을 스캔하고 있습니다...",
  "사용자님의 질문 의도와 관련 키워드를 분류하고 있습니다...",
  "RAG 맥락(Context)에서 최적의 연관 도서들을 필터링하는 중입니다...",
  "Gemini AI가 정밀 분석 기반 맞춤 답변을 생성하고 있습니다..."
];

// Helper to render basic markdown-like syntax safely without external library dependencies
function renderSimpleMarkdown(text: string) {
  const lines = text.split("\n");
  return lines.map((line, idx) => {
    let cleanLine = line.trim();
    if (!cleanLine) return <div key={idx} className="h-2" />;

    // Headers
    if (cleanLine.startsWith("### ")) {
      return <h5 key={idx} className="text-slate-100 text-sm font-bold tracking-tight mt-3 mb-1">{cleanLine.substring(4)}</h5>;
    }
    if (cleanLine.startsWith("## ")) {
      return <h4 key={idx} className="text-slate-100 text-base font-bold tracking-tight mt-4 mb-1.5 border-b border-slate-800 pb-1">{cleanLine.substring(3)}</h4>;
    }
    if (cleanLine.startsWith("# ")) {
      return <h3 key={idx} className="text-indigo-400 text-lg font-extrabold tracking-tight mt-4 mb-2">{cleanLine.substring(2)}</h3>;
    }

    // Unordered List
    if (cleanLine.startsWith("- ") || cleanLine.startsWith("* ")) {
      const content = cleanLine.substring(2);
      return (
        <li key={idx} className="text-slate-300 text-xs leading-relaxed ml-4 list-disc pl-1 mb-1">
          {parseBold(content)}
        </li>
      );
    }

    // Numbered List
    const numMatch = cleanLine.match(/^(\d+)\.\s(.*)/);
    if (numMatch) {
      const num = numMatch[1];
      const content = numMatch[2];
      return (
        <li key={idx} className="text-slate-300 text-xs leading-relaxed ml-4 list-decimal pl-1 mb-1">
          {parseBold(content)}
        </li>
      );
    }

    // Paragraph
    return <p key={idx} className="text-slate-300 text-xs leading-relaxed mb-1.5">{parseBold(cleanLine)}</p>;
  });
}

// Regex utility to parse bold text **like this**
function parseBold(text: string): React.ReactNode {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} className="text-indigo-400 font-bold">{part}</strong>;
    }
    return part;
  });
}

export default function ChatBot({ chatHistory, onSendMessage, loading }: ChatBotProps) {
  const [input, setInput] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Rotate loading step messages for playful UX
  useEffect(() => {
    let interval: any;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2200);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Autoscroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleQuickQuestion = (q: string) => {
    if (loading) return;
    onSendMessage(q);
  };

  return (
    <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 shadow-lg h-[670px] flex flex-col">
      {/* Chat Title bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-slate-100 text-sm font-bold tracking-tight">AI 맞춤 도서 추천 비서</h3>
            <p className="text-slate-400 text-[10px]">1000권 도서 데이터셋 RAG 탑재</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
          <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Gemini 3.5 Flash</span>
        </div>
      </div>

      {/* Messages Output Area */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4 custom-scrollbar">
        {chatHistory.length === 0 && (
          <div className="h-full flex flex-col justify-center items-center text-center px-4 space-y-6">
            <div className="w-14 h-14 bg-slate-800/50 border border-slate-700 rounded-2xl flex items-center justify-center text-slate-400">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            
            <div className="space-y-1.5 max-w-[280px]">
              <p className="text-slate-200 text-sm font-semibold tracking-tight">어떤 도서를 추천해 드릴까요?</p>
              <p className="text-slate-400 text-xs leading-relaxed">
                1000권의 베스트셀러 및 최신 도서 정보를 바탕으로 사용자의 필요에 꼭 맞는 최적의 도서를 즉시 골라 드립니다.
              </p>
            </div>

            {/* Quick Templates Panel */}
            <div className="w-full space-y-2 pt-2">
              <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider text-left mb-1 px-1">추천 질문 템플릿</p>
              <div className="grid grid-cols-1 gap-2">
                {QUICK_QUESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickQuestion(item.q)}
                    disabled={loading}
                    className="text-left w-full bg-slate-800 border border-slate-700/60 hover:border-indigo-500/30 hover:bg-slate-800/80 text-slate-300 text-xs px-3.5 py-2.5 rounded-xl transition-all duration-200 shadow-sm cursor-pointer hover:-translate-y-0.5"
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {chatHistory.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
          >
            {/* Message bubble */}
            <div className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-md ${
              msg.sender === "user" 
                ? "bg-indigo-600 text-white rounded-tr-sm" 
                : "bg-slate-800/80 border border-slate-700/60 text-slate-300 rounded-tl-sm"
            }`}>
              {msg.sender === "user" ? (
                <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="space-y-1">
                  {renderSimpleMarkdown(msg.text)}
                </div>
              )}
            </div>

            {/* Recommended Books Cards 연동 */}
            {msg.sender === "bot" && msg.recommendedBooks && msg.recommendedBooks.length > 0 && (
              <div className="w-full max-w-[88%] mt-3 pl-2 space-y-2">
                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  연계 추천 도서 상세 정보 ({msg.recommendedBooks.length}권)
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {msg.recommendedBooks.map((book) => (
                    <div 
                      key={book.rank}
                      className="bg-slate-800/30 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-700/80 rounded-xl p-3.5 flex gap-3 transition-all duration-200 shadow-md"
                    >
                      {/* Cover decoration mock */}
                      <div className="w-10 h-14 bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-700/60 rounded flex flex-col justify-between p-1.5 shrink-0 shadow-inner">
                        <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-1 py-0.5 rounded border border-amber-500/20 max-w-fit">{book.rank}위</span>
                        <BookOpen className="w-4 h-4 text-indigo-400 self-end" />
                      </div>

                      {/* Meta */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <h4 className="text-slate-100 text-xs font-bold truncate tracking-tight">{book.title}</h4>
                        <p className="text-slate-400 text-[10px] truncate">{book.author}</p>
                        <div className="flex justify-between items-center pt-0.5">
                          <span className="text-slate-300 text-[10px] font-semibold">{book.price.toLocaleString()}원</span>
                          <span className="text-slate-500 text-[9px]">{book.publisher}</span>
                        </div>
                      </div>

                      {/* Buy link */}
                      <a 
                        href={book.link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="self-center p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 border border-slate-700/50 hover:border-indigo-500 text-slate-300 hover:text-white transition-all duration-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator / Loading Step */}
        {loading && (
          <div className="flex flex-col items-start max-w-[88%]">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl rounded-tl-sm px-4 py-3.5 shadow-md space-y-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
              <p className="text-slate-400 text-[10px] animate-pulse leading-snug">{LOADING_STEPS[loadingStep]}</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Panel */}
      <form onSubmit={handleSubmit} className="relative mt-auto">
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={loading ? "AI가 분석 중입니다..." : "책 질문하기 (예: 파이썬 업무 자동화 관련 책)"}
          disabled={loading}
          className="w-full bg-slate-800 border border-slate-700/80 focus:border-indigo-500 text-slate-200 text-xs pl-4 pr-12 py-3.5 rounded-xl outline-none transition-all duration-200 placeholder-slate-500 disabled:opacity-50"
        />
        <button 
          type="submit"
          disabled={!input.trim() || loading}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-600 flex items-center justify-center transition-all duration-150 cursor-pointer disabled:cursor-not-allowed"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
