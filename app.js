import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import sqlite3 from 'sqlite3';

import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 直接在 app.js 中開啟資料庫
const dbPath = path.join(__dirname, 'db', 'sqlite.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('app.js: 無法開啟資料庫:', err.message);
  } else {
    console.log('app.js: 成功連線至 SQLite 資料庫:', dbPath);
  }
});

var app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

// API 路由：獲取所有電影台詞
app.get('/api/quotes', (req, res) => {
  const sql = "SELECT * FROM movie_quotes";
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json({
      "message": "success",
      "data": rows
    });
  });
});

// API 路由：查詢特定提供者的台詞
app.get('/api', (req, res) => {
  const provider = req.query.provider;
  if (!provider) {
    res.status(400).json({ "error": "請提供 provider 參數" });
    return;
  }
  const sql = "SELECT * FROM movie_quotes WHERE provider = ?";
  db.all(sql, [provider], (err, rows) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json({
      "message": "success",
      "data": rows
    });
  });
});

export default app;
