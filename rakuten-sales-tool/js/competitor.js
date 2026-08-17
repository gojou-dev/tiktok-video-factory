window.RS = window.RS || {};

RS.Competitor = {
  companies: [
    { name: '自社', price: 0, reviews: 0, rating: 0, images: 0 },
    { name: '競合1', price: 0, reviews: 0, rating: 0, images: 0 },
    { name: '競合2', price: 0, reviews: 0, rating: 0, images: 0 },
    { name: '競合3', price: 0, reviews: 0, rating: 0, images: 0 }
  ],

  init: function() {
    this.renderTable();
  },

  renderTable: function() {
    const container = document.getElementById('competitorTable');
    let html = '<table><thead><tr><th>会社名</th><th>価格 (¥)</th><th>レビュー数</th><th>評価</th><th>画像枚数</th></tr></thead><tbody>';

    this.companies.forEach((company, idx) => {
      html += `<tr>
        <td><input type="text" id="comp-name-${idx}" value="${RS.esc(company.name)}" placeholder="会社名/自社"></td>
        <td><input type="number" id="comp-price-${idx}" value="${company.price}" min="0" placeholder="0"></td>
        <td><input type="number" id="comp-reviews-${idx}" value="${company.reviews}" min="0" placeholder="0"></td>
        <td><input type="number" id="comp-rating-${idx}" value="${company.rating}" min="0" max="5" step="0.1" placeholder="0"></td>
        <td><input type="number" id="comp-images-${idx}" value="${company.images}" min="0" placeholder="0"></td>
      </tr>`;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
  },

  loadValues: function() {
    this.companies.forEach((company, idx) => {
      company.name = document.getElementById('comp-name-' + idx).value || 'item-' + idx;
      company.price = parseFloat(document.getElementById('comp-price-' + idx).value) || 0;
      company.reviews = parseInt(document.getElementById('comp-reviews-' + idx).value) || 0;
      company.rating = parseFloat(document.getElementById('comp-rating-' + idx).value) || 0;
      company.images = parseInt(document.getElementById('comp-images-' + idx).value) || 0;
    });
  },

  compare: function() {
    this.loadValues();

    // 競合データのみ（自社除外）
    const competitors = this.companies.slice(1);
    const hasCompetitor = competitors.some(c => c.price > 0 || c.reviews > 0);

    if (!hasCompetitor) {
      alert('少なくとも1社の競合データを入力してください');
      return;
    }

    const ownCompany = this.companies[0];
    const competitorAvg = {
      price: competitors.reduce((sum, c) => sum + c.price, 0) / competitors.length,
      reviews: competitors.reduce((sum, c) => sum + c.reviews, 0) / competitors.length,
      rating: competitors.reduce((sum, c) => sum + c.rating, 0) / competitors.length,
      images: competitors.reduce((sum, c) => sum + c.images, 0) / competitors.length
    };

    const findings = [];

    // 価格比較
    if (ownCompany.price > competitorAvg.price) {
      const diff = ownCompany.price - competitorAvg.price;
      findings.push(`⚠️ 価格が競合平均より ¥${Math.round(diff).toLocaleString()} 高い`);
    } else if (ownCompany.price < competitorAvg.price) {
      const diff = competitorAvg.price - ownCompany.price;
      findings.push(`✅ 価格が競合平均より ¥${Math.round(diff).toLocaleString()} 安い`);
    }

    // レビュー数比較
    if (ownCompany.reviews < competitorAvg.reviews) {
      const diff = Math.round(competitorAvg.reviews - ownCompany.reviews);
      findings.push(`⚠️ レビュー数が競合平均より ${diff} 件少ない`);
    } else if (ownCompany.reviews > competitorAvg.reviews) {
      const diff = Math.round(ownCompany.reviews - competitorAvg.reviews);
      findings.push(`✅ レビュー数が競合平均より ${diff} 件多い`);
    }

    // 評価比較
    if (ownCompany.rating < competitorAvg.rating) {
      const diff = (competitorAvg.rating - ownCompany.rating).toFixed(1);
      findings.push(`⚠️ 評価が競合平均より ${diff} 低い（改善が必要）`);
    } else if (ownCompany.rating > competitorAvg.rating) {
      const diff = (ownCompany.rating - competitorAvg.rating).toFixed(1);
      findings.push(`✅ 評価が競合平均より ${diff} 高い`);
    }

    // 画像数比較
    if (ownCompany.images < competitorAvg.images) {
      const diff = Math.round(competitorAvg.images - ownCompany.images);
      findings.push(`⚠️ 画像が競合平均より ${diff} 枚少ない`);
    } else if (ownCompany.images > competitorAvg.images) {
      const diff = Math.round(ownCompany.images - competitorAvg.images);
      findings.push(`✅ 画像が競合平均より ${diff} 枚多い`);
    }

    this.renderResults(findings);
  },

  renderResults: function(findings) {
    const resultsDiv = document.getElementById('competitorResults');
    const findingsDiv = document.getElementById('competitorFindings');

    let html = '<div class="findings-container">';

    if (findings.length === 0) {
      html += '<p>自社は競合平均と同等です。さらに強化することで差別化を図りましょう。</p>';
    } else {
      findings.forEach(finding => {
        html += `<div class="finding-item"><p>${RS.esc(finding)}</p></div>`;
      });
    }

    html += '</div>';
    html += '<h4>競合比較表</h4>';
    html += '<table><thead><tr><th>項目</th><th>自社</th><th>競合1</th><th>競合2</th><th>競合3</th><th>競合平均</th></tr></thead><tbody>';

    const items = [
      { label: '価格 (¥)', key: 'price', format: (v) => Math.round(v).toLocaleString() },
      { label: 'レビュー数', key: 'reviews', format: (v) => Math.round(v).toString() },
      { label: '評価', key: 'rating', format: (v) => v.toFixed(1) },
      { label: '画像枚数', key: 'images', format: (v) => Math.round(v).toString() }
    ];

    const competitors = this.companies.slice(1);
    const competitorAvg = {
      price: competitors.reduce((sum, c) => sum + c.price, 0) / competitors.length,
      reviews: competitors.reduce((sum, c) => sum + c.reviews, 0) / competitors.length,
      rating: competitors.reduce((sum, c) => sum + c.rating, 0) / competitors.length,
      images: competitors.reduce((sum, c) => sum + c.images, 0) / competitors.length
    };

    items.forEach(item => {
      html += `<tr><td>${RS.esc(item.label)}</td>`;
      html += `<td>${item.format(this.companies[0][item.key])}</td>`;
      competitors.forEach(comp => {
        html += `<td>${item.format(comp[item.key])}</td>`;
      });
      html += `<td><strong>${item.format(competitorAvg[item.key])}</strong></td>`;
      html += '</tr>';
    });

    html += '</tbody></table>';
    findingsDiv.innerHTML = html;
    resultsDiv.style.display = 'block';
  }
};

// 初期化
document.addEventListener('DOMContentLoaded', function() {
  if (document.getElementById('competitorTable')) {
    RS.Competitor.init();
  }
});
