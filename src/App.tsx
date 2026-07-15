import React, { useState, useEffect } from "react";
import { BookOpen, Sparkles, Database, ShieldAlert, Library } from "lucide-react";
import { Book, DashboardStats, ChatMessage, Pagination } from "./types";
import StatsDashboard from "./components/StatsDashboard";
import BookExplorer from "./components/BookExplorer";
import ChatBot from "./components/ChatBot";

export default function App() {
  // Stats State
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Books State
  const [books, setBooks] = useState<Book[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    limit: 20,
    totalItems: 0,
    totalPages: 1
  });
  const [loadingBooks, setLoadingBooks] = useState(true);

  // Filtering State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPublisher, setSelectedPublisher] = useState("");
  const [sortBy, setSortBy] = useState("rank_asc");
  const [currentPage, setCurrentPage] = useState(1);

  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);

  // 1. Fetch Stats on mount
  useEffect(() => {
    async function fetchStats() {
      try {
        setLoadingStats(true);
        const res = await fetch("/api/books/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoadingStats(false);
      }
    }
    fetchStats();
  }, []);

  // 2. Fetch Books with filters & pagination
  useEffect(() => {
    async function fetchBooks() {
      try {
        setLoadingBooks(true);
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: "20",
          sortBy
        });

        if (searchQuery.trim()) {
          params.append("query", searchQuery.trim());
        }
        if (selectedPublisher.trim()) {
          params.append("publisher", selectedPublisher.trim());
        }

        const res = await fetch(`/api/books?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setBooks(data.books);
          setPagination(data.pagination);
        }
      } catch (err) {
        console.error("Error fetching books:", err);
      } finally {
        setLoadingBooks(false);
      }
    }

    // Debounce search slightly to avoid rapid APIs spam
    const delayDebounce = setTimeout(() => {
      fetchBooks();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, selectedPublisher, sortBy, currentPage]);

  // Reset Filters handler
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedPublisher("");
    setSortBy("rank_asc");
    setCurrentPage(1);
  };

  // Publisher link trigger from stats chart
  const handleSelectPublisherFromStats = (pubName: string) => {
    setSelectedPublisher(pubName);
    setCurrentPage(1);
    
    // Smooth scroll down to explorer catalog
    const element = document.getElementById("catalog-explorer-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Chat message submission
  const handleSendMessage = async (text: string) => {
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text,
      timestamp: new Date()
    };

    const currentHistory = [...chatHistory, userMsg];
    setChatHistory(currentHistory);
    setLoadingChat(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userQuery: text,
          messages: currentHistory
        })
      });

      if (res.ok) {
        const data = await res.json();
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: data.answer,
          timestamp: new Date(),
          recommendedBooks: data.recommendedBooks
        };
        setChatHistory((prev) => [...prev, botMsg]);
      } else {
        const errData = await res.json();
        throw new Error(errData.error || "서버 응답 에러");
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: "bot",
        text: `죄송합니다. 추천을 처리하는 도중 문제가 발생했습니다.\n오류 내용: **${err.message || "서버 통신 실패"}**\n잠시 후 다시 이용해 주시기 바랍니다.`,
        timestamp: new Date()
      };
      setChatHistory((prev) => [...prev, errorMsg]);
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500/20 selection:text-indigo-600">
      
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo / Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/10">
              <Library className="w-5.5 h-5.5 text-white font-black" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-800 flex items-center gap-2">
                도서 종합 대시보드 & AI 추천 비서
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100/60 ml-1.5">v1.2</span>
              </h1>
              <p className="text-[10px] text-slate-500 mt-0.5">실시간 1000권 도서 분석 및 RAG 기반 정밀 매칭 엔진</p>
            </div>
          </div>

          {/* Right Info Header */}
          <div className="flex items-center gap-4 text-xs">
            <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-600">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-slate-500">데이터셋 상태:</span>
              <span className="text-indigo-600 font-bold">1,000권 로드완료</span>
            </div>
            
            <div className="text-right text-slate-500">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">접속 시간 (KST)</p>
              <p className="font-mono text-slate-600 mt-0.5">2026-07-15 AM</p>
            </div>
          </div>

        </div>
      </header>

      {/* Main Work Area Container */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 space-y-8">
        
        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column (Stats Dashboard + Explorer) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            
            {/* 1. Dashboard Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
                <h2 className="text-slate-800 text-base font-extrabold tracking-tight">도서 데이터 종합 분석 대시보드</h2>
              </div>
              
              <StatsDashboard 
                stats={stats} 
                loading={loadingStats} 
                onSelectPublisher={handleSelectPublisherFromStats} 
              />
            </section>

            {/* 2. Catalog Explorer Section */}
            <section id="catalog-explorer-section" className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
                <h2 className="text-slate-800 text-base font-extrabold tracking-tight">도서 카탈로그</h2>
              </div>

              <BookExplorer 
                books={books}
                pagination={pagination}
                loading={loadingBooks}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedPublisher={selectedPublisher}
                setSelectedPublisher={setSelectedPublisher}
                sortBy={sortBy}
                setSortBy={setSortBy}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                onResetFilters={handleResetFilters}
              />
            </section>

          </div>

          {/* Right Column (AI RAG Chatbot) */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[85px]">
            <section className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
                <h2 className="text-slate-800 text-base font-extrabold tracking-tight">실시간 AI 비서</h2>
              </div>

              <ChatBot 
                chatHistory={chatHistory}
                onSendMessage={handleSendMessage}
                loading={loadingChat}
              />
            </section>
          </div>

        </div>

      </main>

      {/* humble minimal footer */}
      <footer className="border-t border-slate-200 bg-white py-8 mt-12 text-center text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 도서 종합 분석 대시보드. All rights reserved.</p>
          <p className="text-[10px] text-slate-500 font-medium tracking-wide">
            이 앱은 1,000권의 도서 데이터를 파티셔닝 가공하고, Express 백엔드와 Gemini 3.5 Flash RAG 기술을 결합하여 구현되었습니다.
          </p>
        </div>
      </footer>

    </div>
  );
}
