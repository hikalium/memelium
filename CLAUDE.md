# memelium の開発手順 {#e8893c94-9b62-45a7-831d-cf1ecd3c0f73}

## 作業境界

規範は policy と project_policy から検索する。判断前に該当条項を読む。
許可を得た作業範囲を守る。権限の拒否を別の認証情報で回避しない。
秘密情報を表示・保存しない。他者が所有するプロセス、ロック、変更を保全する。
機器入力、VRM、背景画像、ログを外部レビューに送る権限を他のプロジェクトから引き継がない。

## 変更と検証

- Node.js 22.18 以上を使う。依存の準備は npm ci、開発は npm run dev。
  新しいアプリは TypeScript で実装する。外部依存を加える場合は理由を記録する。
- 契約を変えるときはテストを更新する。不具合の修正では失敗を再現し、修正後の成功を確かめる。
  文書の検査は node tools/check-docs.mjs、型と文書と単体試験は npm run check、
  これらを含む配信用ビルドは npm run build。最終的にビルドの終了コードを確認する。
- 画面を変更したら、空の状態とモデルを表示した状態でブラウザ試験を行う。
  解像度、構図、設定の復元、映像のみ表示と解除、失敗時の挙動を変更に応じて確かめる。
  資産の読み込みを変更したら dist をルートと深いサブディレクトリの両方で試す。
- 重要な変更は独立したレビューを受け、指摘を再現・修正して確認する。
  レビューに使う環境と送信先は今回の作業に対する権限の範囲で選ぶ。
- git add -- の後に対象ファイル名を一つずつ書く。git status --short、
  git diff --cached --stat、git diff --cached --check と差分の本文を確認する。
  意味のまとまりごとに50ファイル未満、追加と削除の合計2000行未満を目安に分ける。

## 共有

操作者の指定に従い、検証したコミットを hikalium/memelium の main に直接 fast-forward で push する。
先に別の変更が入った場合は取得し、未共有の作業を載せ直して検証する。共有済みの履歴を上書きしない。
push 後に git ls-remote origin refs/heads/main を照合する。サイトへの公開は別の操作として扱う。

## ブラウザ試験の実行

ビルド後に環境変数 CHROMIUM に Chromium の実行ファイルを設定し、
npm run test:browser -- /path/to/avatar.vrm を実行する。
Playwright は配信物をローカルで読み、異なる階層の URL を模擬する。
試験用 VRM はリポジトリの外に置く。最終的な構図と顔の向きは画面で確認する。

npm run test:tracking -- /path/to/astronaut.png /path/to/avatar.vrm で模擬入力を検査する。
データの取得、採点、動画生成は [docs/analysis/20261213-tracking.md](#64af11e4-4a6f-437b-ae53-c7821bc62fc3) に従う。
外部コードと許諾表示は third_party に隔離し、ビルド後の配布物も検査する。

座標再生はビルド後に CHROMIUM を指定して node tests/browser-player.mjs /path/to/recording.json /path/to/avatar.vrm で検査する。全顔の記録と復元画像は個人の顔の特徴を含むため、テスト用の原本はリポジトリの外に置く。

提供モデルの口と髪は node tests/model-expressions.mjs /path/to/avatar.vrm と node tests/model-hair.mjs /path/to/avatar.vrm で検査する。頂点番号やボーン構成はこのモデルに固有である。

## 配信の確認

GitHub Pages の配信元は GitHub Actions にする。モジュールの MIME 型が video/mp2t なら、公開 HTML の script が src/main.ts を参照していないか調べる。配信する dist/index.html は assets 以下の JavaScript を参照する。配信元を切り替えたときは旧ジョブの終了後に公開 URL を確認し、旧 HTML が配信されていれば新しいワークフローを再実行する。

ビルド後に CHROMIUM を指定し、npm run test:offline -- /path/to/avatar.vrm /path/to/astronaut.png を実行する。初回の保存後にサーバーを止め、同じプロファイルでブラウザを再起動して配信ファイルの内容と VRM 表示を確認する。画像を指定すると模擬入力で顔追跡、音声解析、記録と再生も検査する。
