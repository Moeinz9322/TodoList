const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const todosRouter = require('./routes/todos');

const app = express();

app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use(express.static('public'));

// مسیر اصلی API
app.use('/api/todos', todosRouter);

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date().toLocaleTimeString()}`);
  next();
});

// هندل خطا 404
app.use((req, res) => {
  res.status(404).json({ error: 'مسیر یافت نشد' });
});

// هندل خطاهای عمومی
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ error: 'خطای داخلی سرور' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
