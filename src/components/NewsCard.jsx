export default function NewsCard({ item }) {
  const pubDate = new Date(item.pubDate);
  const timeAgo = getTimeAgo(pubDate);

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: 'none' }}
    >
      <div style={{
        backgroundColor: '#0f1f3d',
        border: '1px solid #1e3a5f',
        borderRadius: 10,
        padding: '16px 18px',
        cursor: 'pointer',
        transition: 'border-color 0.15s, transform 0.15s',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563eb'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e3a5f'; e.currentTarget.style.transform = 'none'; }}
      >
        {/* Source & Time */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontSize: 11, fontWeight: 700, color: '#60a5fa',
            backgroundColor: '#1e3a5f', padding: '2px 8px', borderRadius: 4
          }}>
            {extractSource(item.originallink || item.link)}
          </span>
          <span style={{ fontSize: 11, color: '#475569' }}>{timeAgo}</span>
        </div>

        {/* Title */}
        <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0', lineHeight: 1.5 }}>
          {item.title}
        </div>

        {/* Description */}
        {item.description && (
          <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6, overflow: 'hidden',
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {item.description}
          </div>
        )}
      </div>
    </a>
  );
}

function extractSource(url) {
  try {
    const host = new URL(url).hostname.replace('www.', '');
    const known = {
      'news.naver.com': '네이버',
      'n.news.naver.com': '네이버',
      'chosun.com': '조선',
      'joongang.co.kr': '중앙',
      'donga.com': '동아',
      'hani.co.kr': '한겨레',
      'hankyung.com': '한경',
      'mk.co.kr': '매경',
      'edaily.co.kr': '이데일리',
      'sedaily.com': '서경',
      'yna.co.kr': '연합',
      'yonhapnewstv.co.kr': '연합TV',
    };
    for (const [k, v] of Object.entries(known)) {
      if (host.includes(k)) return v;
    }
    return host.split('.')[0];
  } catch {
    return '뉴스';
  }
}

function getTimeAgo(date) {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return '방금';
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}
