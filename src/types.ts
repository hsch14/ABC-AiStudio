export interface Book {
  rank: number;
  title: string;
  author: string;
  publisher: string;
  date: string;
  price: number;
  link: string;
}

export interface Pagination {
  currentPage: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface BooksResponse {
  books: Book[];
  pagination: Pagination;
}

export interface StatItem {
  name: string;
  value: number;
}

export interface DashboardStats {
  totalCount: number;
  averagePrice: number;
  priceRanges: StatItem[];
  topPublishers: StatItem[];
  topAuthors: StatItem[];
  timeline: StatItem[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
  recommendedBooks?: Book[];
}
