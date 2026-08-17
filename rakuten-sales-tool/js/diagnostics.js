window.RS = window.RS || {};

RS.Diagnostics = {
  score: 0,
  checkedItems: [],

  init: function() {
    // 診断チェックボックスを初期化
    const container = document.getElementById('diagCheckboxes');
    let html = '<div class="checkbox-group">';
    RS.LIB.DIAG_ITEMS.forEach(item => {
      html += `<div class="checkbox-item">
        <input type="checkbox" id="diag-${item.id}" value="${item.id}">
        <label for="diag-${item.id}">${RS.esc(item.label)} <span class="badge">${item.weight}点</span></label>
      </div>`;
    });
    html += '</div>';
    container.innerHTML = html;
  },

  diagnose: function() {
    this.score = 0;
    this.checkedItems = [];

    // チェック済み項目のweightを合計
    RS.LIB.DIAG_ITEMS.forEach(item => {
      const checkbox = document.getElementById('diag-' + item.id);
      if (checkbox && checkbox.checked) {
        this.score += item.weight;
        this.checkedItems.push(item.id);
      }
    });

    this.render();
  },

  render: function() {
    const resultsDiv = document.getElementById('diagResults');
    const scoreDisplay = document.getElementById('diagScoreDisplay');
    const priorityDiv = document.getElementById('diagPriorityPoints');

    // スコア判定
    let scoreClass = 'bad';
    if (this.score >= 80) {
      scoreClass = 'good';
    } else if (this.score >= 60) {
      scoreClass = 'mid';
    }

    scoreDisplay.className = 'totalscore ' + scoreClass;
    scoreDisplay.textContent = this.score + ' 点';

    // 未チェック項目を優先度（weight降順）で並べ替え
    const uncheckedItems = RS.LIB.DIAG_ITEMS.filter(item => !this.checkedItems.includes(item.id));
    uncheckedItems.sort((a, b) => b.weight - a.weight);

    // 上位3件を表示
    let priorityHtml = '<ul>';
    uncheckedItems.slice(0, 3).forEach(item => {
      priorityHtml += `<li>${RS.esc(item.label)} <span class="badge">${item.weight}点</span></li>`;
    });
    priorityHtml += '</ul>';

    if (uncheckedItems.length === 0) {
      priorityHtml = '<p>すべての項目が完了しています！</p>';
    }

    priorityDiv.innerHTML = priorityHtml;
    resultsDiv.style.display = 'block';
  }
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('diagCheckboxes')) {
    RS.Diagnostics.init();
  }
});
