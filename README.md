# memelium

memelium は、カメラとマイクを使って VRM アバターを動かすブラウザアプリです。肩から上の映像を OBS Studio に取り込み、配信やビデオ通話に使えます。顔の追跡と音声の解析はブラウザ内で行います。

[memelium を開く](https://hikalium.github.io/memelium/)

## 主な機能

- 頭の動き、視線、まばたき、表情の追跡
- 口の形と音声から推定した母音を組み合わせたリップシンク
- 背景の切り替え（単色、画像、別のカメラ、透過）と構図・解像度の調整
- VRM の端末保存、設定の自動保存と JSON での入出力
- 顔の座標の記録と JSON からの再生
- 動きが不安定なときの調査に使う動作ログの書き出し

## インストールとオフライン利用

1. オンラインで [memelium](https://hikalium.github.io/memelium/) を開き、設定欄の「アプリ」に「オフライン使用可」と表示されるまで待ちます。
2. 「アプリをインストール」またはブラウザのインストールメニューを選びます。iPhone・iPad では Safari の共有メニューから「ホーム画面に追加」を選びます。
3. インストールしたアプリをオンラインで一度開き、「オフライン使用可」を確認します。次回からは通信なしで顔追跡、音声解析、座標 JSON の再生ができます。

「VRMを端末に保存」を押すと、次回起動時に同じアバターを読み込みます。

## 開発環境のセットアップ

Node.js 22.18 以上と npm が必要です。

```sh
git clone https://github.com/hikalium/memelium.git
cd memelium
npm ci
npm run dev
```

ターミナルに表示された localhost の URL をブラウザで開きます。初回起動時に顔追跡用のモデルをダウンロードします。

## 使い方

1. 「VRMを選択」で手元の `.vrm` ファイルを開きます。
2. 「トラッキング開始」を押し、カメラとマイクの使用を許可します。
3. 正面を見て「正面を合わせる」を押し、約半秒間その姿勢を保ちます。
4. プレビューを見ながら、アバターの大きさや位置、背景を調整します。

### OBS Studio で使う

1. 「映像のみ表示」を押し、OBS の「ウィンドウキャプチャ」でブラウザを取り込みます。
2. アバターの映像に合わせてソースをクロップします。背景を抜く場合は、memelium で単色背景を選び、OBS でクロマキーを設定します。
3. ビデオ通話に使う場合は、OBS の仮想カメラを開始し、通話アプリのカメラに「OBS Virtual Camera」を選びます。

Esc キーで設定画面に戻れます。

## ビルドと配信

```sh
npm run build
```

型検査、文書検査、単体テストを実行し、配信用ファイルを `dist/` に生成します。`dist/` の中身を GitHub Pages などの HTTPS サーバーに配置してください。サブディレクトリにも配置できます。

顔追跡と座標再生のモデル、JavaScript、WASM、アイコンはすべて `dist/` に含まれます。ローカルで配信を確認するには `npm run preview` を実行します。

GitHub Pages では「Settings」→「Pages」→「Source」で「GitHub Actions」を選びます。main への push ごとにビルドし、`dist/` の中身だけを公開します。[Actions](https://github.com/hikalium/memelium/actions/workflows/pages.yml) の実行結果から配信用 ZIP（`memelium-dist`）も取得できます。

## ライセンス

memelium は [MIT ライセンス](LICENSE) で提供しています。外部ライブラリと推定モデルのライセンスは [third_party/README.md](third_party/README.md) に記載しています。

<!--
# memelium {#1b18732c-a803-4096-a4ab-6fd14f1e8ace}
-->
