const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID || 'WLvsOawpAT3V87AdQrmx';
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET || '8qYFix6w5h';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));

// 네이버 뉴스 검색 API
app.get('/api/news', async (req, res) => {
  const { query = '주식', display = 20, start = 1, sort = 'date' } = req.query;

  try {
    const response = await axios.get('https://openapi.naver.com/v1/search/news.json', {
      params: { query, display, start, sort },
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    // HTML 태그 제거
    const cleanItems = response.data.items.map(item => ({
      ...item,
      title: item.title.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'"),
      description: item.description.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'"),
    }));

    res.json({ ...response.data, items: cleanItems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 여러 키워드 동시 검색
app.post('/api/news/multi', async (req, res) => {
  const { keywords = ['주식', '경제', '코스피'], display = 5 } = req.body;

  try {
    const results = await Promise.all(
      keywords.map(async (keyword) => {
        const response = await axios.get('https://openapi.naver.com/v1/search/news.json', {
          params: { query: keyword, display, sort: 'date' },
          headers: {
            'X-Naver-Client-Id': NAVER_CLIENT_ID,
            'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
          },
        });
        const cleanItems = response.data.items.map(item => ({
          ...item,
          title: item.title.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
          description: item.description.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
        }));
        return { keyword, items: cleanItems };
      })
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, () => console.log(`뉴스레터 서버 시작: port ${PORT}`));
