import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Book interface
interface Book {
  rank: number;
  title: string;
  author: string;
  publisher: string;
  date: string;
  price: number;
  link: string;
}

let booksCache: Book[] = [];

// Helper function to parse complex CSV lines preserving quotes and commas
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// Load and parse CSVs
function loadBooksData() {
  const booksMap = new Map<number, Book>();
  const parts = ["books_part1.csv", "books_part2.csv", "books_part3.csv", "books_part4.csv"];
  
  for (const part of parts) {
    const filePath = path.join(process.cwd(), "src", "data", part);
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}`);
      continue;
    }
    
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const lines = fileContent.split(/\r?\n/);
    
    // Skip header line
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const cols = parseCSVLine(line);
      if (cols.length < 7) continue;
      
      const rankVal = parseInt(cols[0], 10);
      if (isNaN(rankVal)) continue;
      
      const title = cols[1].replace(/^"|"$/g, "").trim();
      const author = cols[2].replace(/^"|"$/g, "").trim();
      const publisher = cols[3].replace(/^"|"$/g, "").trim();
      const date = cols[4].replace(/^"|"$/g, "").trim();
      const priceStr = cols[5].replace(/[^0-9]/g, "");
      const priceVal = parseInt(priceStr, 10) || 0;
      const link = cols[6].replace(/^"|"$/g, "").trim();
      
      booksMap.set(rankVal, {
        rank: rankVal,
        title,
        author,
        publisher,
        date,
        price: priceVal,
        link
      });
    }
  }
  
  booksCache = Array.from(booksMap.values()).sort((a, b) => a.rank - b.rank);
  console.log(`Loaded ${booksCache.length} unique books successfully.`);
}

// Initial Data Load
loadBooksData();

// 1. Get Books List with Filtering & Pagination
app.get("/api/books", (req, res) => {
  const { query, publisher, author, sortBy, page = "1", limit = "20" } = req.query;
  
  let filtered = [...booksCache];
  
  // Apply Search Query (title, author, publisher)
  if (query) {
    const q = String(query).toLowerCase();
    filtered = filtered.filter(b => 
      b.title.toLowerCase().includes(q) || 
      b.author.toLowerCase().includes(q) || 
      b.publisher.toLowerCase().includes(q)
    );
  }
  
  // Filter by Publisher
  if (publisher) {
    const pub = String(publisher).toLowerCase();
    filtered = filtered.filter(b => b.publisher.toLowerCase() === pub);
  }
  
  // Filter by Author
  if (author) {
    const aut = String(author).toLowerCase();
    filtered = filtered.filter(b => b.author.toLowerCase().includes(aut));
  }
  
  // Sort
  if (sortBy) {
    const sort = String(sortBy);
    if (sort === "rank_asc") {
      filtered.sort((a, b) => a.rank - b.rank);
    } else if (sort === "price_asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === "price_desc") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sort === "date_desc") {
      filtered.sort((a, b) => b.date.localeCompare(a.date));
    }
  } else {
    // Default by rank
    filtered.sort((a, b) => a.rank - b.rank);
  }
  
  // Pagination
  const p = parseInt(String(page), 10) || 1;
  const lim = parseInt(String(limit), 10) || 20;
  const total = filtered.length;
  const totalPages = Math.ceil(total / lim);
  const startIndex = (p - 1) * lim;
  const paginated = filtered.slice(startIndex, startIndex + lim);
  
  res.json({
    books: paginated,
    pagination: {
      currentPage: p,
      limit: lim,
      totalItems: total,
      totalPages
    }
  });
});

// 2. Get Statistics for Dashboard
app.get("/api/books/stats", (req, res) => {
  if (booksCache.length === 0) {
    return res.json({
      totalCount: 0,
      averagePrice: 0,
      priceRanges: [],
      topPublishers: [],
      topAuthors: [],
      timeline: []
    });
  }
  
  const totalCount = booksCache.length;
  
  // Price Analysis
  const totalPrice = booksCache.reduce((sum, b) => sum + b.price, 0);
  const averagePrice = Math.round(totalPrice / totalCount);
  
  const priceRangesMap = {
    "1만원 미만": 0,
    "1만~2만원": 0,
    "2만~3만원": 0,
    "3만~4만원": 0,
    "4만원 이상": 0
  };
  
  // Publishers & Authors Aggregation
  const publishersMap = new Map<string, number>();
  const authorsMap = new Map<string, number>();
  const timelineMap = new Map<string, number>();
  
  booksCache.forEach(b => {
    // Price range
    if (b.price < 10000) priceRangesMap["1만원 미만"]++;
    else if (b.price < 20000) priceRangesMap["1만~2만원"]++;
    else if (b.price < 30000) priceRangesMap["2만~3만원"]++;
    else if (b.price < 40000) priceRangesMap["3만~4만원"]++;
    else priceRangesMap["4만원 이상"]++;
    
    // Publisher
    const pub = b.publisher || "기타";
    publishersMap.set(pub, (publishersMap.get(pub) || 0) + 1);
    
    // Author (Extract first author name if multiple)
    let authorClean = b.author.split(",")[0].trim();
    if (authorClean.includes("저")) {
      authorClean = authorClean.replace(" 저", "").trim();
    }
    if (authorClean && authorClean !== "정보 더 보기/감추기" && authorClean !== "역") {
      authorsMap.set(authorClean, (authorsMap.get(authorClean) || 0) + 1);
    }
    
    // Timeline (Extract YYYY년 MM월 -> YYYY-MM or YYYY)
    const match = b.date.match(/(\d+)년\s*(\d+)월/);
    if (match) {
      const year = match[1];
      timelineMap.set(year, (timelineMap.get(year) || 0) + 1);
    } else {
      const yearOnly = b.date.match(/(\d+)년/);
      if (yearOnly) {
        timelineMap.set(yearOnly[1], (timelineMap.get(yearOnly[1]) || 0) + 1);
      }
    }
  });
  
  const priceRanges = Object.entries(priceRangesMap).map(([name, value]) => ({ name, value }));
  
  const topPublishers = Array.from(publishersMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
    
  const topAuthors = Array.from(authorsMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
    
  const timeline = Array.from(timelineMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => a.name.localeCompare(b.name));
    
  res.json({
    totalCount,
    averagePrice,
    priceRanges,
    topPublishers,
    topAuthors,
    timeline
  });
});

// 3. AI RAG Chatbot Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, userQuery } = req.body;
  
  if (!userQuery) {
    return res.status(400).json({ error: "userQuery is required" });
  }
  
  // Keyword scoring for RAG context extraction
  const keywords = userQuery.toLowerCase().split(/\s+/).filter((k: string) => k.length > 1);
  const matchedBooksWithScores = booksCache.map(book => {
    let score = 0;
    const titleLower = book.title.toLowerCase();
    const authorLower = book.author.toLowerCase();
    const pubLower = book.publisher.toLowerCase();
    
    // Direct matches
    keywords.forEach((kw: string) => {
      if (titleLower.includes(kw)) score += 10;
      if (authorLower.includes(kw)) score += 5;
      if (pubLower.includes(kw)) score += 3;
    });
    
    // Semantic/Theme heuristics
    if (userQuery.includes("인공지능") || userQuery.includes("AI") || userQuery.includes("에이아이")) {
      if (titleLower.includes("인공지능") || titleLower.includes("ai") || titleLower.includes("딥러닝") || titleLower.includes("머신러닝") || titleLower.includes("챗gpt") || titleLower.includes("gpt")) {
        score += 15;
      }
    }
    if (userQuery.includes("파이썬") || userQuery.includes("python")) {
      if (titleLower.includes("파이썬") || titleLower.includes("python")) score += 15;
    }
    if (userQuery.includes("코딩") || userQuery.includes("프로그래밍")) {
      if (titleLower.includes("코딩") || titleLower.includes("프로그래밍") || titleLower.includes("자바") || titleLower.includes("c언어") || titleLower.includes("개발")) {
        score += 8;
      }
    }
    if (userQuery.includes("주식") || userQuery.includes("투자") || userQuery.includes("재테크") || userQuery.includes("돈")) {
      if (titleLower.includes("주식") || titleLower.includes("투자") || titleLower.includes("돈") || titleLower.includes("매출") || titleLower.includes("구매대행")) {
        score += 12;
      }
    }
    if (userQuery.includes("디자인") || userQuery.includes("미술") || userQuery.includes("그림") || userQuery.includes("일러스트")) {
      if (titleLower.includes("디자인") || titleLower.includes("미술") || titleLower.includes("그림") || titleLower.includes("일러스트") || titleLower.includes("포토샵") || titleLower.includes("피그마")) {
        score += 12;
      }
    }
    if (userQuery.includes("수학") || userQuery.includes("통계")) {
      if (titleLower.includes("수학") || titleLower.includes("통계") || titleLower.includes("이산수학") || titleLower.includes("미분")) {
        score += 12;
      }
    }
    
    // Price condition
    if (userQuery.includes("싼") || userQuery.includes("저렴한") || userQuery.includes("가성비")) {
      if (book.price < 15000) score += 5;
    }
    if (userQuery.includes("비싼") || userQuery.includes("고가")) {
      if (book.price > 30000) score += 5;
    }
    
    return { book, score };
  });
  
  // Sort by score and take top 12 relevant books
  const topMatches = matchedBooksWithScores
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map(item => item.book);
    
  // If no direct keyword matches, provide default popular books (top 12 from rank)
  const finalContextBooks = topMatches.length > 0 ? topMatches : booksCache.slice(0, 12);
  
  // Format books as structured string for prompt context
  const bookContextString = finalContextBooks.map((b, idx) => 
    `[도서 ${idx + 1}]
순위: ${b.rank}위
도서명: ${b.title}
저자: ${b.author}
출판사: ${b.publisher}
출판일: ${b.date}
가격: ${b.price.toLocaleString()}원
링크: ${b.link}`
  ).join("\n\n");
  
  // Construct multi-turn conversation history
  const chatHistory = messages ? messages.map((m: any) => ({
    role: m.sender === "user" ? "user" : "model",
    parts: [{ text: m.text }]
  })) : [];
  
  // System Instruction ensuring rigorous compliance
  const systemInstruction = `당신은 대한민국 최고의 도서 분석가이자 전문적인 도서 추천 어시스턴트입니다. 
제공된 아래의 [도서 데이터 컨텍스트]를 완벽히 이해하고, 이를 'Retrieval-Augmented Generation (RAG)' 기반으로 활용하여 오직 이 데이터에 존재하는 실제 도서들만을 바탕으로 정교하고 매력적인 추천을 제공해야 합니다.
데이터에 없는 책을 임의로 상상하거나 지어내지 마십시오.

[도서 데이터 컨텍스트]
${bookContextString}

[답변 가이드라인]
1. 사용자의 질문 의도를 정확하게 파악하고, 컨텍스트 내의 책 중에서 가장 알맞은 책을 2~4권 골라 상세하게 추천해 주십시오.
2. 각 추천 도서에 대해 책의 제목, 순위, 저자, 출판사, 가격 정보를 한눈에 볼 수 있도록 구성하고, 추천 이유를 설득력 있고 풍부하게 한국어로 서술하십시오.
3. 답변은 친절하고 전문적인 톤앤매너로 마크다운 형식을 사용하여 깔끔하게 전달해 주십시오.
4. 반드시 최종 JSON 출력 스키마 규칙을 엄격하게 지켜 답변을 리턴해야 합니다.

[출력 스키마 구성]
답변은 지정된 스키마 형식으로 출력해야 하므로, 반드시 { "answer": "마크다운 답변 내용", "recommendedRanks": [추천한 책들의 순위 숫자 배열] } 형태로만 생성해야 합니다.
- answer: 마크다운이 적용된 챗봇의 한국어 답변 텍스트입니다.
- recommendedRanks: 답변 내용 중 추천되거나 중요하게 언급된 책들의 실제 순위(rank) 정수 배열입니다. (예: [451, 466, 501]). 비어있을 수 없습니다.`;

  try {
    const userPrompt = `사용자 질문: "${userQuery}"\n\n이전 대화 맥락과 제공된 도서 정보 컨텍스트를 종합하여, 상기 출력 스키마 규칙에 정밀하게 일치하는 JSON 객체 1개를 생성해 줘.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [...chatHistory, { role: "user", parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "The professional markdown-formatted response in Korean explaining the recommended books."
            },
            recommendedRanks: {
              type: Type.ARRAY,
              items: {
                type: Type.INTEGER
              },
              description: "Array of unique integer ranks corresponding to the recommended books from the context."
            }
          },
          required: ["answer", "recommendedRanks"]
        }
      }
    });
    
    const resultText = response.text || "{}";
    const parsedResult = JSON.parse(resultText);
    
    // Map selected ranks back to book objects to supply metadata to frontend
    const recommendedBooks = (parsedResult.recommendedRanks || [])
      .map((rank: number) => booksCache.find(b => b.rank === rank))
      .filter(Boolean);
      
    res.json({
      answer: parsedResult.answer,
      recommendedBooks
    });
    
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ 
      error: "AI 추천 생성 중 오류가 발생했습니다.", 
      details: err.message,
      // Fallback: Provide context books directly
      fallbackBooks: finalContextBooks.slice(0, 3)
    });
  }
});

// Vite Setup for Dev vs Prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
