window.RS = window.RS || {};

RS.Dashboard = {
  kpiLog: [],
  storageKey: 'RS_kpi_log',

  init: function() {
    this.loadKPILog();
    this.setTodayDate();
    this.render();
  },

  setTodayDate: function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('kpiDate').value = today;
  },

  loadKPILog: function() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        this.kpiLog = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to load KPI log:', e);
        this.kpiLog = [];
      }
    }
  },

  saveKPILog: function() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.kpiLog));
  },

  recordKPI: function() {
    const date = document.getElementById('kpiDate').value;
    const pv = parseFloat(document.getElementById('kpiPV').value);
    const cvr = parseFloat(document.getElementById('kpiCVR').value);
    const aov = parseFloat(document.getElementById('kpiAOV').value);
    const sales = parseFloat(document.getElementById('kpiSales').value);

    if (!date || !pv || !cvr || !aov || !sales) {
      alert('すべての値を入力してください');
      return;
    }

    const record = {
      date: date,
      pv: pv,
      cvr: cvr,
      aov: aov,
      sales: sales,
      id: Date.now().toString()
    };

    this.kpiLog.push(record);
    this.kpiLog.sort((a, b) => new Date(a.date) - new Date(b.date));
    this.saveKPILog();

    // フォームをリセット
    document.getElementById('kpiPV').value = '';
    document.getElementById('kpiCVR').value = '';
    document.getElementById('kpiAOV').value = '';
    document.getElementById('kpiSales').value = '';
    this.setTodayDate();

    this.render();
  },

  deleteKPI: function(id) {
    const idx = this.kpiLog.findIndex(r => r.id === id);
    if (idx >= 0) {
      this.kpiLog.splice(idx, 1);
      this.saveKPILog();
      this.render();
    }
  },

  render: function() {
    this.renderTable();
    this.renderChart();
    this.renderForecast();
  },

  renderTable: function() {
    const container = document.getElementById('kpiLogTable');
    let html = '<table><thead><tr><th>記録日</th><th>PV</th><th>CVR (%)</th><th>AOV (¥)</th><th>売上 (¥)</th><th>操作</th></tr></thead><tbody>';

    this.kpiLog.forEach(record => {
      html += `<tr>
        <td>${RS.esc(record.date)}</td>
        <td>${Math.round(record.pv).toLocaleString()}</td>
        <td>${record.cvr.toFixed(2)}</td>
        <td>¥${Math.round(record.aov).toLocaleString()}</td>
        <td>¥${Math.round(record.sales).toLocaleString()}</td>
        <td><button class="small" data-kpi-id="${record.id}">削除</button></td>
      </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;

    // 削除ボタンのイベント
    document.querySelectorAll('#kpiLogTable button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-kpi-id');
        this.deleteKPI(id);
      });
    });
  },

  renderChart: function() {
    const canvas = document.getElementById('salesChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // キャンバスクリア
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg');
    ctx.fillRect(0, 0, width, height);

    if (this.kpiLog.length === 0) {
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text');
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('データがありません', width / 2, height / 2);
      return;
    }

    // グラフの描画領域
    const padding = 50;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // 売上の最小値と最大値を取得
    const sales = this.kpiLog.map(r => r.sales);
    const minSales = Math.min(...sales);
    const maxSales = Math.max(...sales);
    const range = maxSales - minSales || 1;

    // 軸を描画
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--line');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // グリッド線を描画
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--line');
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Y軸ラベル
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--sub');
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const value = minSales + (range / 5) * (5 - i);
      const y = padding + (graphHeight / 5) * i;
      ctx.fillText('¥' + Math.round(value).toLocaleString(), padding - 10, y + 4);
    }

    // データポイントとライン
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent');
    ctx.lineWidth = 2;
    ctx.beginPath();

    this.kpiLog.forEach((record, idx) => {
      const x = padding + (graphWidth / (this.kpiLog.length - 1 || 1)) * idx;
      const y = padding + graphHeight - ((record.sales - minSales) / range) * graphHeight;

      if (idx === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // データポイントを描画
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent2');
    this.kpiLog.forEach((record, idx) => {
      const x = padding + (graphWidth / (this.kpiLog.length - 1 || 1)) * idx;
      const y = padding + graphHeight - ((record.sales - minSales) / range) * graphHeight;

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();

      // 値ラベル
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text');
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('¥' + Math.round(record.sales / 1000) + 'K', x, y - 15);
    });

    // X軸ラベル
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--sub');
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    this.kpiLog.forEach((record, idx) => {
      const x = padding + (graphWidth / (this.kpiLog.length - 1 || 1)) * idx;
      ctx.fillText(RS.esc(record.date.substring(5)), x, height - padding + 20);
    });

    // 目標ラインを描画（点線）
    const targetSales = RS.Target && RS.Target.targetSales ? RS.Target.targetSales : null;
    if (targetSales) {
      const targetY = padding + graphHeight - ((targetSales - minSales) / range) * graphHeight;
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--good');
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(padding, targetY);
      ctx.lineTo(width - padding, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // 目標ライン ラベル
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--good');
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('目標: ¥' + Math.round(targetSales / 1000) + 'K', width - padding - 10, targetY - 5);
    }
  },

  renderForecast: function() {
    const forecastDiv = document.getElementById('kpiForecast');
    const forecastText = document.getElementById('forecastText');

    if (this.kpiLog.length < 2) {
      forecastDiv.style.display = 'none';
      return;
    }

    const first = this.kpiLog[0];
    const last = this.kpiLog[this.kpiLog.length - 1];

    const startDate = new Date(first.date);
    const endDate = new Date(last.date);
    const daysDiff = (endDate - startDate) / (1000 * 60 * 60 * 24);

    const salesGrowth = last.sales - first.sales;
    const dailyGrowth = salesGrowth / (daysDiff || 1);

    // 30日後の予測
    const projectedSales = last.sales + (dailyGrowth * 30);

    const targetSales = RS.Target && RS.Target.targetSales ? RS.Target.targetSales : null;
    let forecastHtml = `<p><strong>期間: </strong>${RS.esc(first.date)} 〜 ${RS.esc(last.date)} (${Math.round(daysDiff)}日)</p>`;
    forecastHtml += `<p><strong>成長率: </strong>${((salesGrowth / first.sales) * 100).toFixed(1)}% (¥${Math.round(salesGrowth).toLocaleString()})</p>`;
    forecastHtml += `<p><strong>30日後の予測売上: </strong>¥${Math.round(projectedSales).toLocaleString()}</p>`;

    if (targetSales) {
      const achievementRate = (projectedSales / targetSales) * 100;
      forecastHtml += `<p><strong>目標達成率（予測）: </strong>${achievementRate.toFixed(1)}%</p>`;
    }

    forecastText.innerHTML = forecastHtml;
    forecastDiv.style.display = 'block';
  }
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('kpiDate')) {
    RS.Dashboard.init();
  }
});
