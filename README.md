# chrysalide sound lab website

chrysalide sound lab の公式サイト（静的HTML/CSS/JavaScript）です。

- 公開URL: https://chrysalide-sound-lab.pages.dev/
- ホスティング: Cloudflare Pages（プロジェクト名 `chrysalide-sound-lab`）
- 本番ブランチ: `main`（pushで自動デプロイ）
- ビルドコマンド: なし
- 公開フォルダ: `splendid-darwin/`

## 構成

```text
splendid-darwin/
  index.html      ホーム（Works / Engineer / Equipments）
  pricing.html    料金表・料金シミュレーター・ご依頼ガイド
  contact.html    お問い合わせ・ご依頼テンプレート
  404.html        ページが見つからない場合の案内
  robots.txt
  sitemap.xml
  assets/
    css/style.css
    js/main.js
    favicon.svg
```

## ローカル確認

任意の静的サーバーで `splendid-darwin/` を配信してください。例:

```sh
python3 -m http.server 8000 --directory splendid-darwin
```

その後 http://localhost:8000/ を開きます。
