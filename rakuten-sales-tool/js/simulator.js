window.RS = window.RS || {};

RS.Simulator = {
  projectedSales: 0,
  targetSales: 0,
  achievementRate: 0,

  init: function() {
    // 施策チェックボックスを初期化
    const container = document.getElementById('measuresCheckboxes');
    let html = '<div class="checkbox-group">';
    RS.LIB.MEASURES.forEach(measure => {
      const leverLabel = { pv: 'アクセス数', cvr: '転換率', aov: '客単価' }[measure.lever];
      html += `<div class="measure-item">
        <input type="checkbox" id="measure-${measure.id}" value="${measure.id}">
        <div class="measure-info">
          <div class="measure-label">${RS.esc(measure.label)}</div>
          <div class="measure-lever">対象: ${leverLabel}</div>
        </div>
        <div class="measure-strength">
          <select id="strength-${measure.id}" class="strength-select">
            <option value="1">低</option>
            <option value="2" selected>中</option>
            <option value="3">高</option>
          </select>
        </div>
      </div>`;
    });
    html += '</div>';
    container.innerHTML = html;
  },

  simulate: function() {
    let curPV = parseFloat(document.getElementById('simCurPV').value);
    let curCVR = parseFloat(document.getElementById('simCurCVR').value);
    let curAOV = parseFloat(document.getElementById('simCurAOV').value);
    this.targetSales = parseFloat(document.getElementById('simTargetSales').value);

    // 機能1の値を代用できるようにフォールバック
    if (!curPV || !curCVR || !curAOV) {
      curPV = parseFloat(document.getElementById('curPV').value) || 0;
      curCVR = parseFloat(document.getElementById('curCVR').value) || 0;
      curAOV = parseFloat(document.getElementById('curAOV').value) || 0;
    }

    if (!curPV || !curCVR || !curAOV) {
      alert('現在の数値（PV、CVR、AOV）を入力してください');
      return;
    }

    // 目標売上の自動計算
    if (!this.targetSales) {
      const curSales = parseFloat(document.getElementById('curSales').value) || 0;
      const targetMult = parseFloat(document.getElementById('targetMultiplier').value) || 2.0;
      this.targetSales = curSales * targetMult;
    }

    // 施策の乗数を計算
    const leverMults = { pv: 1.0, cvr: 1.0, aov: 1.0 };

    RS.LIB.MEASURES.forEach(measure => {
      const checkbox = document.getElementById('measure-' + measure.id);
      if (checkbox && checkbox.checked) {
        const strengthSelect = document.getElementById('strength-' + measure.id);
        const strengthLevel = parseInt(strengthSelect.value); // 1=低, 2=中, 3=高
        const mult = measure.range[strengthLevel - 1];
        leverMults[measure.lever] *= mult;
      }
    });

    // 予測売上を計算
    this.projectedSales = curPV * leverMults.pv * (curCVR * leverMults.cvr / 100) * (curAOV * leverMults.aov);
    this.achievementRate = (this.projectedSales / this.targetSales) * 100;

    this.render();
  },

  render: function() {
    const resultsDiv = document.getElementById('simulatorResults');
    const projectedDiv = document.getElementById('projectedSalesDisplay');
    const achievementDiv = document.getElementById('achievementDisplay');

    // 予測売上を表示
    projectedDiv.innerHTML = '¥' + this.projectedSales.toLocaleString('ja-JP', { maximumFractionDigits: 0 });

    // 達成率を表示
    let achievementClass = 'bad';
    if (this.achievementRate >= 100) {
      achievementClass = 'good';
    } else if (this.achievementRate >= 80) {
      achievementClass = 'mid';
    }

    achievementDiv.className = 'achievement-display ' + achievementClass;
    achievementDiv.innerHTML = `<div class="achievement-value">${this.achievementRate.toFixed(1)}%</div>
      <div class="achievement-label">達成率（目標: ¥${this.targetSales.toLocaleString('ja-JP', { maximumFractionDigits: 0 })}）</div>`;

    resultsDiv.style.display = 'block';
  }
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('measuresCheckboxes')) {
    RS.Simulator.init();
  }
});
