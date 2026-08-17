window.RS = window.RS || {};

RS.App = {
  init: function() {
    this.initTabSwitching();
    this.bindTargetEvents();
    this.bindDiagnosticsEvents();
    this.bindSimulatorEvents();
    this.bindRoadmapEvents();
    this.bindDashboardEvents();
    this.bindCompetitorEvents();
  },

  initTabSwitching: function() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        const tabName = button.getAttribute('data-tab');

        // 全タブボタンをアクティブ解除
        tabButtons.forEach(btn => btn.classList.remove('active'));
        // クリックされたボタンをアクティブに
        button.classList.add('active');

        // 全タブパネルを非表示
        tabPanels.forEach(panel => panel.classList.remove('active'));
        // 対応するタブパネルを表示
        const activePanel = document.getElementById(tabName);
        if (activePanel) {
          activePanel.classList.add('active');
        }
      });
    });
  },

  bindTargetEvents: function() {
    const btnCalcTarget = document.getElementById('btnCalcTarget');
    if (btnCalcTarget) {
      btnCalcTarget.addEventListener('click', () => {
        RS.Target.calculate();
      });
    }
  },

  bindDiagnosticsEvents: function() {
    const btnDiagnose = document.getElementById('btnDiagnose');
    if (btnDiagnose) {
      btnDiagnose.addEventListener('click', () => {
        RS.Diagnostics.diagnose();
      });
    }
  },

  bindSimulatorEvents: function() {
    const btnSimulate = document.getElementById('btnSimulate');
    if (btnSimulate) {
      btnSimulate.addEventListener('click', () => {
        RS.Simulator.simulate();
      });
    }
  },

  bindRoadmapEvents: function() {
    const btnAddCustomTask = document.getElementById('btnAddCustomTask');
    if (btnAddCustomTask) {
      btnAddCustomTask.addEventListener('click', () => {
        const input = document.getElementById('customTaskInput');
        const category = document.getElementById('customTaskCategory');
        RS.Roadmap.addCustomTask(input.value, category.value);
        input.value = '';
      });

      // Enterキーでも追加できるように
      const input = document.getElementById('customTaskInput');
      if (input) {
        input.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            btnAddCustomTask.click();
          }
        });
      }
    }
  },

  bindDashboardEvents: function() {
    const btnRecordKPI = document.getElementById('btnRecordKPI');
    if (btnRecordKPI) {
      btnRecordKPI.addEventListener('click', () => {
        RS.Dashboard.recordKPI();
      });
    }
  },

  bindCompetitorEvents: function() {
    const btnCompareCompetitors = document.getElementById('btnCompareCompetitors');
    if (btnCompareCompetitors) {
      btnCompareCompetitors.addEventListener('click', () => {
        RS.Competitor.compare();
      });
    }
  }
};

// ページ読み込み時に初期化
document.addEventListener('DOMContentLoaded', function() {
  RS.App.init();
});
