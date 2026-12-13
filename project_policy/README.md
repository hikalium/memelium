# memelium 固有の規範 {#8aae935c-8228-4880-ba75-dfa7d0a3740e}

一般規範の適用を [policy/README.md](#13b305c2-bff6-40a8-bafa-6022d217495d) で確認する。
同じく hikalium/lamalium の固有規範
のうちブラウザ画面とテストに関わる内容をこのサイトの実行環境に合わせる。
統合手順は [CLAUDE.md](#e8893c94-9b62-45a7-831d-cf1ecd3c0f73) にある。

## 操作者の指定

- 名称は memelium。旧実装とその依存ファイル、アバター本体はリポジトリに含めない。
- 設計書は Markdown だけを使う。現行の説明は docs/design、今後の作業は docs/plan、
  条件付きの観測結果は docs/analysis に置く。実装時に該当する計画を現状の説明へ移す。
  古い仕様書や不要なファイルは削除し、履歴は Git で参照する。保管用の複製を残さない。
- サイトは GitHub Pages の任意の階層で使えるよう、配信資産を相対参照する。
  利用者のVRMや実写、音声、設定の書き出しファイルを配信物やコミットに含めない。
- 文書間の参照には UUID を用いる。リンク切れと規範の識別子は tools/check-docs.mjs で確認する。
  enforcement.json の review は変更のレビューで内容を判定することを表す。
