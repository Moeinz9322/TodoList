const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const addBtn = document.getElementById('addBtn');
const tabsContainer = document.getElementById('tabsContainer');
const tasksContainer = document.getElementById('tasksContainer');
const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');
const pendingTasks = document.getElementById('pendingTasks');
const currentDate = document.getElementById('currentDate');

// ----------------------
// 📘 مدیریت پنجره راهنما
// ----------------------
const helpBtn = document.getElementById('helpBtn');
const helpModal = document.getElementById('helpModal');
const closeHelp = document.getElementById('closeHelp');

// باز کردن پنجره راهنما
helpBtn.addEventListener('click', () => {
  helpModal.classList.add('active');
});

// بستن پنجره راهنما
closeHelp.addEventListener('click', () => {
  helpModal.classList.remove('active');
});

// بستن با کلیک بیرون از کادر
window.addEventListener('click', (e) => {
  if (e.target === helpModal) {
    helpModal.classList.remove('active');
  }
});


let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let activeTab = 'all';

taskDate.value = new Date().toISOString().split('T')[0];
currentDate.textContent = new Date().toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

// ذخیره در localStorage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// افزودن کار جدید
function addTask() {
  const text = taskInput.value.trim();
  const date = taskDate.value;
  if (!text) return alert("لطفاً متن کار را وارد کنید");
  
  const newTask = {
    id: Date.now(),
    text,
    date,
    completed: false
  };
  tasks.unshift(newTask);
  saveTasks();
  taskInput.value = '';
  render();
}

// حذف
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

// تغییر وضعیت انجام
function toggleComplete(id) {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  saveTasks();
  render();
}

// ویرایش
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const newText = prompt("متن جدید:", task.text);
  if (!newText) return;
  task.text = newText;
  saveTasks();
  render();
}

// فیلتر تب‌ها
function renderTabs() {
  const tabs = [
    { id: 'today', label: 'امروز', icon: 'fa-calendar-day' },
    { id: 'tomorrow', label: 'فردا', icon: 'fa-calendar-plus' },
    { id: 'overdue', label: 'گذشته', icon: 'fa-calendar-xmark' },
    { id: 'all', label: 'همه', icon: 'fa-list' },
    { id: 'done', label: 'انجام‌شده', icon: 'fa-check' },
  ];
  tabsContainer.innerHTML = tabs.map(t => `
    <button class="tab-btn ${activeTab===t.id?'active':''}" onclick="switchTab('${t.id}')">
      <i class="fa-solid ${t.icon}"></i> ${t.label}
    </button>
  `).join('');
}

function switchTab(tab) {
  activeTab = tab;
  render();
}

// توابع کمکی تاریخ
function isToday(date) {
  if (!date) return false;
  return new Date(date).toDateString() === new Date().toDateString();
}
function isTomorrow(date) {
  if (!date) return false;
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return new Date(date).toDateString() === t.toDateString();
}
function isOverdue(date) {
  if (!date) return false;
  return new Date(date) < new Date() && !isToday(date);
}

// رندر کل
function render() {
  renderTabs();

  let filtered = tasks;
  if (activeTab === 'today') filtered = tasks.filter(t => isToday(t.date));
  if (activeTab === 'tomorrow') filtered = tasks.filter(t => isTomorrow(t.date));
  if (activeTab === 'overdue') filtered = tasks.filter(t => isOverdue(t.date) && !t.completed);
  if (activeTab === 'done') filtered = tasks.filter(t => t.completed);

  tasksContainer.innerHTML = filtered.map(t => `
    <div class="task-item ${t.completed ? 'completed' : ''}">
      <div class="task-left">
        <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleComplete(${t.id})">
        <div class="task-text">
          <strong>${t.text}</strong><br>
          <small>${t.date ? new Date(t.date).toLocaleDateString('fa-IR') : 'بدون تاریخ'}</small>
        </div>
      </div>
      <div class="actions">
        <button class="edit-btn" onclick="editTask(${t.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="delete-btn" onclick="deleteTask(${t.id})"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  `).join('');

  totalTasks.textContent = tasks.length;
  completedTasks.textContent = tasks.filter(t => t.completed).length;
  pendingTasks.textContent = tasks.filter(t => !t.completed).length;
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', e => e.key === 'Enter' && addTask());

render();
