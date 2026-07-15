import React from "react";
import { Search, ChevronLeft, ChevronRight, ExternalLink, SlidersHorizontal, RefreshCw } from "lucide-react";
import { Book, Pagination } from "../types";

interface BookExplorerProps {
  books: Book[];
  pagination: Pagination;
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedPublisher: string;
  setSelectedPublisher: (p: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  onResetFilters: () => void;
}

export default function BookExplorer({
  books,
  pagination,
  loading,
  searchQuery,
  setSearchQuery,
  selectedPublisher,
  setSelectedPublisher,
  sortBy,
  setSortBy,
  currentPage,
  setCurrentPage,
  onResetFilters
}: BookExplorerProps) {
  
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="text-slate-800 text-lg font-bold tracking-tight">전체 도서 탐색기</h3>
          <p className="text-slate-500 text-xs mt-1">
            필터링된 도서: <span className="text-indigo-600 font-bold">{pagination.totalItems.toLocaleString()}</span> 권
          </p>
        </div>
        
        {/* Reset Filters */}
        {(searchQuery || selectedPublisher || sortBy !== "rank_asc") && (
          <button 
            onClick={onResetFilters}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 bg-slate-50 px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            필터 초기화
          </button>
        )}
      </div>

      {/* Filter / Search Controls Panel */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search */}
        <div className="relative md:col-span-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="도서명, 저자, 출판사 검색..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // Reset to first page
            }}
            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500/50 text-slate-800 text-sm pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 placeholder-slate-400"
          />
        </div>

        {/* Publisher (Display active selected publisher or text indicator) */}
        <div className="relative md:col-span-3">
          <input 
            type="text"
            placeholder="출판사 지정 필터"
            value={selectedPublisher}
            onChange={(e) => {
              setSelectedPublisher(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500/50 text-slate-800 text-sm px-4 py-2.5 rounded-xl outline-none transition-all duration-200 placeholder-slate-400"
          />
          {selectedPublisher && (
            <button 
              onClick={() => setSelectedPublisher("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sorting dropdown */}
        <div className="md:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500/50 text-slate-700 text-sm px-4 py-2.5 rounded-xl outline-none cursor-pointer transition-all duration-200"
          >
            <option value="rank_asc">인기 순위순</option>
            <option value="date_desc">최신 출판순</option>
            <option value="price_asc">가격 낮은순</option>
            <option value="price_desc">가격 높은순</option>
          </select>
        </div>
      </div>

      {/* Book Items Container */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <div className="w-8 h-8 border-3 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <span className="text-slate-400 text-xs animate-pulse">도서 데이터를 가져오는 중...</span>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <SlidersHorizontal className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-slate-600 text-sm font-semibold">조건에 일치하는 도서가 없습니다.</p>
          <p className="text-slate-400 text-xs mt-1">검색어나 출판사 필터를 변경해 보세요.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="hidden lg:grid grid-cols-12 gap-4 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider pb-1">
            <div className="col-span-1 text-center">순위</div>
            <div className="col-span-5">도서 정보</div>
            <div className="col-span-2">출판사</div>
            <div className="col-span-2">출판일</div>
            <div className="col-span-2 text-right">가격 / 구매</div>
          </div>

          <div className="space-y-2.5 max-h-[550px] overflow-y-auto pr-1 custom-scrollbar">
            {books.map((book) => (
              <div 
                key={book.rank}
                className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-center bg-white hover:bg-slate-50/50 border border-slate-100 hover:border-slate-200 p-4 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
              >
                {/* Rank Badge */}
                <div className="col-span-1 flex lg:justify-center items-center">
                  <span className={`px-2.5 py-1 text-xs font-black rounded-lg ${
                    book.rank <= 3 
                      ? "bg-amber-50 text-amber-600 border border-amber-200" 
                      : book.rank <= 10
                      ? "bg-blue-50 text-blue-600 border border-blue-200"
                      : "bg-slate-50 text-slate-500 border border-slate-200"
                  }`}>
                    {book.rank}위
                  </span>
                </div>

                {/* Title & Author */}
                <div className="col-span-5 space-y-0.5">
                  <h4 className="text-slate-800 text-sm font-bold tracking-tight line-clamp-1 hover:text-indigo-600 transition-colors duration-150">
                    {book.title}
                  </h4>
                  <p className="text-slate-500 text-xs truncate max-w-[340px]">
                    {book.author}
                  </p>
                </div>

                {/* Publisher */}
                <div className="col-span-2 text-xs text-slate-600">
                  <span className="lg:hidden text-slate-400 font-semibold mr-1">출판사:</span>
                  <span 
                    onClick={() => setSelectedPublisher(book.publisher)}
                    className="hover:text-indigo-600 cursor-pointer underline decoration-dotted decoration-slate-300 hover:decoration-indigo-500 transition-colors duration-150"
                  >
                    {book.publisher}
                  </span>
                </div>

                {/* Date */}
                <div className="col-span-2 text-xs text-slate-500">
                  <span className="lg:hidden text-slate-400 font-semibold mr-1">출판일:</span>
                  {book.date}
                </div>

                {/* Price & External Link */}
                <div className="col-span-2 flex justify-between lg:justify-end items-center gap-3">
                  <div className="text-right">
                    <span className="lg:hidden text-slate-400 text-xs font-semibold mr-1">가격:</span>
                    <span className="text-slate-700 text-sm font-bold">{book.price.toLocaleString()}원</span>
                  </div>
                  <a 
                    href={book.link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-1 bg-slate-50 hover:bg-indigo-600 text-slate-600 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:border-indigo-500 transition-all duration-200"
                  >
                    <span className="lg:hidden">구매</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-400">
                페이지 {pagination.currentPage} / {pagination.totalPages} (총 {pagination.totalItems}권)
              </span>

              <div className="flex items-center gap-1">
                {/* First Page */}
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={pagination.currentPage === 1}
                  className="px-2 py-1 text-xs text-slate-500 bg-white border border-slate-200 rounded-lg hover:text-slate-800 disabled:opacity-40 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  처음
                </button>

                {/* Prev */}
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="p-1 text-slate-500 bg-white border border-slate-200 rounded-lg hover:text-slate-800 disabled:opacity-40 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Page Jump */}
                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    // Display centered sliding pages
                    let pageNum = pagination.currentPage - 2 + i;
                    if (pagination.currentPage <= 2) pageNum = i + 1;
                    else if (pagination.currentPage >= pagination.totalPages - 1) {
                      pageNum = pagination.totalPages - 4 + i;
                    }
                    // Safety check
                    if (pageNum < 1 || pageNum > pagination.totalPages) return null;

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          pagination.currentPage === pageNum
                            ? "bg-indigo-50 text-indigo-600 border-indigo-200"
                            : "bg-white text-slate-500 border-slate-200 hover:text-slate-800 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                {/* Next */}
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="p-1 text-slate-500 bg-white border border-slate-200 rounded-lg hover:text-slate-800 disabled:opacity-40 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Last Page */}
                <button
                  onClick={() => handlePageChange(pagination.totalPages)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="px-2 py-1 text-xs text-slate-500 bg-white border border-slate-200 rounded-lg hover:text-slate-800 disabled:opacity-40 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  끝
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
