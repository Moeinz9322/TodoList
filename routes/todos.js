const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const DATA_FILE = path.join(__dirname, '../data/todos.json');

// خواندن داده‌ها از فایل
function readTodos() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// نوشتن داده‌ها در فایل
function writeTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8');
}

// 📍 گرفتن همه کارها
router.get('/', (req, res) => {
  res.json(readTodos());
});

// 📍 افزودن کار جدید
router.post('/', (req, res) => {
  const todos = readTodos();
  const { text, date } = req.body;
  if (!text) return res.status(400).json({ error: 'متن کار الزامی است' });

  const todo = {
    id: Date.now(),
    text,
    date: date || null,
    completed: false,
    createdAt: new Date().toISOString()
  };

  todos.unshift(todo);
  writeTodos(todos);
  res.status(201).json(todo);
});

// 📍 تغییر وضعیت انجام
router.put('/:id/toggle', (req, res) => {
  const todos = readTodos();
  const todo = todos.find(t => t.id == req.params.id);
  if (!todo) return res.status(404).json({ error: 'کار یافت نشد' });

  todo.completed = !todo.completed;
  writeTodos(todos);
  res.json(todo);
});

// 📍 ویرایش کار
router.put('/:id', (req, res) => {
  const todos = readTodos();
  const todo = todos.find(t => t.id == req.params.id);
  if (!todo) return res.status(404).json({ error: 'کار یافت نشد' });

  const { text, date } = req.body;
  if (text !== undefined) todo.text = text;
  if (date !== undefined) todo.date = date;

  writeTodos(todos);
  res.json(todo);
});

// 📍 حذف کار
router.delete('/:id', (req, res) => {
  let todos = readTodos();
  const exists = todos.some(t => t.id == req.params.id);
  if (!exists) return res.status(404).json({ error: 'کار یافت نشد' });

  todos = todos.filter(t => t.id != req.params.id);
  writeTodos(todos);
  res.status(204).end();
});

module.exports = router;
