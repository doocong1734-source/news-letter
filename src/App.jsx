import { useState, useEffect, useCallback } from 'react';
import NewsCard from './components/NewsCard';

const API_BASE = import.meta.env.VITE_API_URL || '';

const DEFAULT_KEYWORDS = ['코스피', '나스닥', '반도체', '미국주식', '경제'];

export default function App() {
  const [activeKeyword, setActiveKeyword] = useState(DEFAULT_KEYWORDS[0]);
  const [keywords, setKeywords] = useState(DEFAULT_KEYWORDS);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [sortMode, setSortMode] = useState('date');

  const fetchNews = useCallback(async (keyword, sort = sortMode) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/news?query=${encodeURIComponent(keyword)}&display=20&sort=${sort}`);
      const data = await res.json();
      setNews(data.items || []);
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [sortMode]);

  useEffect(() => {
    fetchNews(activeKeyword);
    const interval = setInterval(() => fetchNews(activeKeyword), 5 * 60 * 1000); // 5분마다 자동갱신
    return () => clearInterval(interval);
  }, [activeKeyword, fetchNews]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const kw = searchInput.trim();
    if (!keywords.includes(kw)) setKeywords(prev => [...prev, kw]);
    setActiveKeyword(kw);
    setSearchInput('');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0b1326', color: '#e2e8f0', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div style={{ backgroundColor: '#0f1f3d', borderBottom: '1px solid #1e3a5f', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#60a5fa', letterSpacing: 1 }}>NEWS</span>
          <span style={{ fontSize: 13, color: '#64748b' }}>뉴스레터</span>
        </div>
        {lastUpdated && (
          <span style={{ fontSize: 12, color: '#475569' }}>
            갱신: {lastUpdated.toLocaleTimeString('ko-KR')}
          </span>
        )}
      </div>

      {/* Search Bar */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid #1e2d4a' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, maxWidth: 500 }}>
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="키워드 검색 또는 추가..."
            style={{
              flex: 1, padding: '8px 12px', backgroundColor: '#0f1f3d',
              border: '1px solid #1e3a5f', borderRadius: 6, color: '#e2e8f0',
              fontSize: 14, outline: 'none'
            }}
          />
          <button type="submit" style={{
            padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff',
            border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600
          }}>검색</button>
          <select
            value={sortMode}
            onChange={e => { setSortMode(e.target.value); fetchNews(activeKeyword, e.target.value); }}
            style={{
              padding: '8px 10px', backgroundColor: '#0f1f3d', border: '1px solid #1e3a5f',
              borderRadius: 6, color: '#e2e8f0', fontSize: 13, cursor: 'pointer'
            }}
          >
            <option value="date">최신순</option>
            <option value="sim">관련도순</option>
          </select>
        </form>
      </div>

      {/* Keyword Tabs */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 24px', borderBottom: '1px solid #1e2d4a', flexWrap: 'wrap' }}>
        {keywords.map(kw => (
          <button
            key={kw}
            onClick={() => setActiveKeyword(kw)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
              border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
              backgroundColor: activeKeyword === kw ? '#2563eb' : '#0f1f3d',
              borderColor: activeKeyword === kw ? '#2563eb' : '#1e3a5f',
              color: activeKeyword === kw ? '#fff' : '#94a3b8',
            }}
          >
            {kw}
            {activeKeyword === kw && keywords.indexOf(kw) >= DEFAULT_KEYWORDS.length && (
              <span
                onClick={e => { e.stopPropagation(); setKeywords(prev => prev.filter(k => k !== kw)); setActiveKeyword(DEFAULT_KEYWORDS[0]); }}
                style={{ marginLeft: 6, color: '#93c5fd', cursor: 'pointer' }}
              >×</span>
            )}
          </button>
        ))}
        <button
          onClick={() => fetchNews(activeKeyword)}
          style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 13,
            border: '1px solid #1e3a5f', backgroundColor: '#0f1f3d',
            color: '#60a5fa', cursor: 'pointer', marginLeft: 'auto'
          }}
        >새로고침</button>
      </div>

      {/* News Grid */}
      <div style={{ padding: '20px 24px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#475569' }}>로딩 중...</div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: 16
          }}>
            {news.map((item, i) => (
              <NewsCard key={i} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
