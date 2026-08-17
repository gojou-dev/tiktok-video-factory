window.RS = window.RS || {};

RS.Roadmap = {
  tasks: [],
  storageKey: 'RS_roadmap_tasks',

  init: function() {
    this.loadTasks();
    this.render();
  },

  loadTasks: function() {
    // テンプレートから初期化
    this.tasks = JSON.parse(JSON.stringify(RS.LIB.ROADMAP_TEMPLATES));

    // localStorageから保存データを復元
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        const savedTasks = JSON.parse(saved);
        // 既存タスクの完了状態を適用
        savedTasks.forEach(saved => {
          const existing = this.tasks.find(t => t.id === saved.id);
          if (existing) {
            existing.completed = saved.completed;
          }
        });
        // カスタムタスクを追加
        const customTasks = savedTasks.filter(t => !t.id.match(/^(pv|cvr|aov|repeat)\d+$/));
        this.tasks = this.tasks.concat(customTasks);
      } catch (e) {
        console.error('Failed to load roadmap tasks:', e);
      }
    }
  },

  saveTasks: function() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
  },

  toggleTask: function(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
    }
  },

  deleteTask: function(taskId) {
    const idx = this.tasks.findIndex(t => t.id === taskId);
    if (idx >= 0) {
      this.tasks.splice(idx, 1);
      this.saveTasks();
      this.render();
    }
  },

  addCustomTask: function(label, category) {
    if (!label.trim()) {
      alert('タスク名を入力してください');
      return;
    }

    const customId = 'custom-' + Date.now();
    const newTask = {
      id: customId,
      category: category,
      label: label,
      priority: '中',
      phaseMonth: 1,
      completed: false
    };

    this.tasks.push(newTask);
    this.saveTasks();
    this.render();
  },

  render: function() {
    const container = document.getElementById('roadmapTasksContainer');
    const progressBar = document.getElementById('roadmapProgress');
    const progressText = document.getElementById('roadmapProgressText');

    // 進捗計算
    const completed = this.tasks.filter(t => t.completed).length;
    const total = this.tasks.length;
    const percent = total > 0 ? (completed / total) * 100 : 0;

    progressBar.style.width = percent + '%';
    progressText.textContent = `進捗: ${completed}/${total}`;

    // カテゴリごとにタスクを整理
    const categories = {
      pv: { label: 'PV施策', tasks: [] },
      cvr: { label: 'CVR施策', tasks: [] },
      aov: { label: 'AOV施策', tasks: [] },
      repeat: { label: 'リピート施策', tasks: [] }
    };

    this.tasks.forEach(task => {
      if (categories[task.category]) {
        categories[task.category].tasks.push(task);
      }
    });

    let html = '';
    Object.entries(categories).forEach(([key, cat]) => {
      html += `<div class="category-section">
        <h4 style="color: var(--accent2); margin-bottom: 10px;">${RS.esc(cat.label)}</h4>`;

      cat.tasks.forEach(task => {
        const completed = task.completed ? 'completed' : '';
        const priorityColor = {
          '高': 'var(--bad)',
          '中': 'var(--mid)',
          '低': 'var(--good)'
        }[task.priority] || 'var(--text)';

        html += `<div class="task-item ${completed}">
          <input type="checkbox" id="task-${RS.esc(task.id)}" ${completed ? 'checked' : ''}>
          <div class="task-info">
            <label for="task-${RS.esc(task.id)}" class="task-label">${RS.esc(task.label)}</label>
            <div class="task-meta">
              <span style="color: ${priorityColor};">優先度: ${RS.esc(task.priority)}</span>
              <span>目安: ${task.phaseMonth}ヶ月目</span>
            </div>
          </div>
          <button class="small task-delete" data-task-id="${RS.esc(task.id)}">削除</button>
        </div>`;
      });

      html += '</div>';
    });

    container.innerHTML = html;

    // イベントリスナーを付与
    document.querySelectorAll('.task-item input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const taskId = e.target.id.replace('task-', '');
        this.toggleTask(taskId);
      });
    });

    document.querySelectorAll('.task-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const taskId = e.target.getAttribute('data-task-id');
        this.deleteTask(taskId);
      });
    });
  }
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('roadmapTasksContainer')) {
    RS.Roadmap.init();
  }
});
