window.RS = window.RS || {};

RS.Target = {
  targetSales: null,
  scenarios: [],

  calculate: function() {
    const curSales = parseFloat(document.getElementById('curSales').value);
    const curPV = parseFloat(document.getElementById('curPV').value);
    const curCVR = parseFloat(document.getElementById('curCVR').value);
    const curAOV = parseFloat(document.getElementById('curAOV').value);
    const targetMultiplier = parseFloat(document.getElementById('targetMultiplier').value);
    const periodMonths = parseInt(document.getElementById('periodMonths').value);

    // バリデーション
    if (!curSales || !curPV || !curCVR || !curAOV || !targetMultiplier) {
      alert('すべての入力値を入力してください');
      return;
    }

    this.targetSales = curSales * targetMultiplier;

    // 4つのシナリオ
    const scenarios = [
      { name: 'バランス型', weights: { pv: 1/3, cvr: 1/3, aov: 1/3 } },
      { name: 'PV重視型', weights: { pv: 0.6, cvr: 0.2, aov: 0.2 } },
      { name: 'CVR重視型', weights: { pv: 0.2, cvr: 0.6, aov: 0.2 } },
      { name: 'AOV重視型', weights: { pv: 0.2, cvr: 0.2, aov: 0.6 } }
    ];

    const totalLogGrowth = Math.log(targetMultiplier);
    const CAPS = RS.LIB.GROWTH_CAPS;

    this.scenarios = scenarios.map(scenario => {
      const result = {
        name: scenario.name,
        weights: scenario.weights,
        requiredPV: 0,
        requiredCVR: 0,
        requiredAOV: 0,
        pvMult: 0,
        cvrMult: 0,
        aovMult: 0,
        pvGrowthPct: 0,
        cvrGrowthPct: 0,
        aovGrowthPct: 0,
        isRealistic: true,
        isRecommended: false
      };

      // 各レバーの必要成長率を計算
      result.pvMult = Math.exp(totalLogGrowth * scenario.weights.pv);
      result.cvrMult = Math.exp(totalLogGrowth * scenario.weights.cvr);
      result.aovMult = Math.exp(totalLogGrowth * scenario.weights.aov);

      result.requiredPV = curPV * result.pvMult;
      result.requiredCVR = curCVR * result.cvrMult;
      result.requiredAOV = curAOV * result.aovMult;

      result.pvGrowthPct = (result.pvMult - 1) * 100;
      result.cvrGrowthPct = (result.cvrMult - 1) * 100;
      result.aovGrowthPct = (result.aovMult - 1) * 100;

      // キャップを超えているかチェック
      if (result.pvMult > CAPS.pv || result.cvrMult > CAPS.cvr || result.aovMult > CAPS.aov) {
        result.isRealistic = false;
      }

      return result;
    });

    // 推奨シナリオを決定（キャップ内かつ最も必要合計成長率が低い）
    const realisticScenarios = this.scenarios.filter(s => s.isRealistic);
    if (realisticScenarios.length > 0) {
      // 必要合計成長率で最小値を見つける
      let minGrowthTotal = Infinity;
      let recommendedIdx = 0;
      realisticScenarios.forEach((s, idx) => {
        const growthTotal = Math.log(s.pvMult) + Math.log(s.cvrMult) + Math.log(s.aovMult);
        if (growthTotal < minGrowthTotal) {
          minGrowthTotal = growthTotal;
          recommendedIdx = idx;
        }
      });
      // 元の配列でのインデックスを見つける
      const recommendedName = realisticScenarios[recommendedIdx].name;
      this.scenarios.forEach(s => {
        if (s.name === recommendedName) {
          s.isRecommended = true;
        }
      });
    }

    this.render();
  },

  render: function() {
    const resultsDiv = document.getElementById('targetResults');
    const salesDisplay = document.getElementById('targetSalesDisplay');
    const scenariosTable = document.getElementById('scenariosTable');

    // 目標売上表示
    salesDisplay.innerHTML = '¥' + this.targetSales.toLocaleString('ja-JP', { maximumFractionDigits: 0 });

    // シナリオテーブル
    let html = '<table><thead><tr>';
    html += '<th>シナリオ</th><th>必要PV</th><th>必要CVR (%)</th><th>必要客単価 (¥)</th>';
    html += '<th>PV成長率</th><th>CVR成長率</th><th>AOV成長率</th><th>判定</th></tr></thead><tbody>';

    this.scenarios.forEach(s => {
      const recommended = s.isRecommended ? ' recommended' : '';
      const realistic = s.isRealistic ? ' good' : ' bad';
      html += `<tr class="scenario-row${recommended}">`;
      html += `<td>${RS.esc(s.name)}`;
      if (s.isRecommended) {
        html += '<span class="badge recommended">✅推奨</span>';
      }
      html += '</td>';
      html += `<td>${Math.round(s.requiredPV).toLocaleString()}</td>`;
      html += `<td>${s.requiredCVR.toFixed(2)}</td>`;
      html += `<td>¥${Math.round(s.requiredAOV).toLocaleString()}</td>`;
      html += `<td>${s.pvGrowthPct.toFixed(1)}%</td>`;
      html += `<td>${s.cvrGrowthPct.toFixed(1)}%</td>`;
      html += `<td>${s.aovGrowthPct.toFixed(1)}%</td>`;
      html += `<td>${s.isRealistic ? '✅現実的' : '<span class="badge warning">⚠️非現実的（上限超過）</span>'}`;
      html += '</td></tr>';
    });

    html += '</tbody></table>';
    scenariosTable.innerHTML = html;

    resultsDiv.style.display = 'block';
  }
};
