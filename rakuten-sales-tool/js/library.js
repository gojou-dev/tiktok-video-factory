window.RS = window.RS || {};

RS.LIB = {
  // 成長上限キャップ（期間内の現実的な上限倍率）
  GROWTH_CAPS: {
    pv: 2.5,
    cvr: 1.8,
    aov: 1.5
  },

  // 診断項目（配点合計=100）
  DIAG_ITEMS: [
    { id: 'title', label: '商品タイトルにメイン+サブキーワードを32文字以上で網羅', weight: 10 },
    { id: 'images', label: '商品画像が10枚以上（サイズ比較・使用シーン含む）', weight: 10 },
    { id: 'mobile', label: 'スマホ表示のファーストビューに購入ボタン・価格・送料が収まる', weight: 8 },
    { id: 'reviews', label: 'レビュー数50件以上 かつ 評価4.0以上', weight: 12 },
    { id: 'thankscoupon', label: 'サンクスクーポン等でレビュー獲得を促進している', weight: 8 },
    { id: 'shipping', label: '送料無料ライン or 送料込み価格設定がある', weight: 8 },
    { id: 'points', label: 'ポイント倍率訴求（エントリー・SPU等）をページ内に明記', weight: 6 },
    { id: 'crosssell', label: 'セット販売・関連商品導線（クロスセル）を設置', weight: 8 },
    { id: 'stock', label: '在庫切れ・納期・予約表示が適切', weight: 5 },
    { id: 'desc', label: '商品説明文に使用シーン・サイズ表・FAQ・比較表を含む', weight: 10 },
    { id: 'banner', label: 'バナーで使用感・ビフォーアフター・メディア掲載等を訴求', weight: 7 },
    { id: 'seo', label: 'RPP広告や楽天SEOキーワードをタイトル/説明文に反映', weight: 8 }
  ],

  // 施策リスト（10施策）
  MEASURES: [
    { id: 'sale', label: 'スーパーSALE等の大型セール参加', lever: 'pv', range: [1.20, 1.50, 1.80] },
    { id: 'marathon', label: 'お買い物マラソン期間の同時実施', lever: 'pv', range: [1.10, 1.20, 1.30] },
    { id: 'rpp', label: 'RPP広告（検索連動型広告）出稿', lever: 'pv', range: [1.15, 1.35, 1.60] },
    { id: 'coupon', label: 'タイムセール・クーポン(10%引き等)', lever: 'cvr', range: [1.15, 1.25, 1.40] },
    { id: 'pointup', label: 'ポイントアップ施策(SPU/エントリー)', lever: 'cvr', range: [1.05, 1.10, 1.15] },
    { id: 'review', label: 'レビュー施策（サンクスクーポン配布）', lever: 'cvr', range: [1.05, 1.07, 1.10] },
    { id: 'lp', label: '商品ページLP改善（診断タブの改善反映）', lever: 'cvr', range: [1.10, 1.17, 1.25] },
    { id: 'bundle', label: 'セット販売・同梱アップセル', lever: 'aov', range: [1.10, 1.20, 1.30] },
    { id: 'freeship', label: '送料無料ラインの引き上げ設計', lever: 'aov', range: [1.05, 1.10, 1.15] },
    { id: 'newsletter', label: 'メルマガ・フォロー通知配信（リピート促進）', lever: 'aov', range: [1.10, 1.17, 1.25] }
  ],

  // ロードマップテンプレート（20タスク）
  ROADMAP_TEMPLATES: [
    // PV施策（5件）
    { id: 'pv1', category: 'pv', label: 'RPP広告アカウント開設・初期予算設定', priority: '高', phaseMonth: 1 },
    { id: 'pv2', category: 'pv', label: '楽天SEOキーワード見直し・タイトル最適化', priority: '高', phaseMonth: 1 },
    { id: 'pv3', category: 'pv', label: 'SNS(Instagram/X)からの送客導線構築', priority: '中', phaseMonth: 2 },
    { id: 'pv4', category: 'pv', label: '楽天スーパーセール等イベントへのエントリー予約', priority: '高', phaseMonth: 1 },
    { id: 'pv5', category: 'pv', label: 'メールマガジン読者への新商品告知', priority: '中', phaseMonth: 3 },

    // CVR施策（5件）
    { id: 'cvr1', category: 'cvr', label: '商品ページの診断タブ改善項目を反映', priority: '高', phaseMonth: 1 },
    { id: 'cvr2', category: 'cvr', label: 'レビュー返信・レビュー訴求バナー設置', priority: '高', phaseMonth: 1 },
    { id: 'cvr3', category: 'cvr', label: '購入ボタン周辺のスマホUI改善', priority: '中', phaseMonth: 2 },
    { id: 'cvr4', category: 'cvr', label: 'FAQ・サイズ表・比較表の追加', priority: '中', phaseMonth: 2 },
    { id: 'cvr5', category: 'cvr', label: 'クーポン・タイムセールの定期実施計画', priority: '中', phaseMonth: 3 },

    // AOV施策（5件）
    { id: 'aov1', category: 'aov', label: 'セット商品・同梱アップセルの企画', priority: '中', phaseMonth: 1 },
    { id: 'aov2', category: 'aov', label: '送料無料ラインの見直し', priority: '高', phaseMonth: 1 },
    { id: 'aov3', category: 'aov', label: '関連商品のクロスセル導線設置', priority: '中', phaseMonth: 2 },
    { id: 'aov4', category: 'aov', label: 'まとめ買い割引の設計', priority: '低', phaseMonth: 3 },
    { id: 'aov5', category: 'aov', label: '購入後アップセルメールの設定', priority: '低', phaseMonth: 4 },

    // リピート施策（5件）
    { id: 'repeat1', category: 'repeat', label: 'サンクスメール・次回クーポン配布の自動化', priority: '高', phaseMonth: 2 },
    { id: 'repeat2', category: 'repeat', label: 'フォロー通知(お気に入り登録者向け)配信', priority: '中', phaseMonth: 3 },
    { id: 'repeat3', category: 'repeat', label: '定期購入・頒布会プランの検討', priority: '低', phaseMonth: 4 },
    { id: 'repeat4', category: 'repeat', label: 'レビュー投稿者への次回特典', priority: '中', phaseMonth: 2 },
    { id: 'repeat5', category: 'repeat', label: 'LINE公式アカウント等での再訪促進', priority: '中', phaseMonth: 3 }
  ]
};

// XSS対策：文字列エスケープ関数
RS.esc = function(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return map[c];
  });
};
