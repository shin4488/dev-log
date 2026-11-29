# 開発ガイド

Astro と React で作る日本語・英語の自己紹介・ポートフォリオサイト。自己紹介データは `src/data/`、共通の多言語文言とURL処理は `src/lib/i18n.ts`、ルートは `src/pages/`、画面は `src/views/`・`src/components/`。起動手順と各言語のURLは [README](README.md)の該当節を参照する。

## 開発・検証と公開

- Node 24 と Corepack で固定した Yarn と `yarn install --immutable` を使う。UI ライブラリは固定しており、変更時は画面を比較する。コマンドと依存の正は `package.json`。開発は `yarn dev`、コード変更の確認は `yarn lint`・`yarn test`、画面の表示確認は `yarn build` と `yarn serve` を入口にする。必要な検証は変更対象に合わせる。
- GitHub Pages のサブパス配信を維持する。`astro.config.mjs` の `base` と `trailingSlash` を前提に、アセットを `/...` の絶対パスで参照しない。
- main への push はサイト公開につながる。公開条件は `.github/workflows/gh-pages.yml`、PR のテストは `.github/workflows/test.yml` を確認する。
- リリースのタグ（`v<版番号>`）は、`package.json` の `version` を同じ版番号に上げる PR をマージしてから付ける。
- 基盤・依存の変更時は `yarn typecheck`・`yarn audit:dependencies` も実行する。ページや配信の変更時は `GOOGLE_ANALYTICS_MEASUREMENT_ID=G-TEST yarn build` の後に `yarn test:e2e` を実行し、必要に応じて変更前と PC/スマホの表示を比較する。
- 整形は変更したファイルに絞る。`yarn format` は広い範囲を書き換えるため、無関係な差分を含めない。`.env.development` の内容をコミット・ログ・文書に転記しない。
- 継続する改善候補は [docs/improvement-backlog.md](docs/improvement-backlog.md)を使う。
- Search Console の表示について決定済みのことは [docs/analytics.md](docs/analytics.md#検索への登録search-console)を参照する。

## 作業の進め方

- 関連箇所・資料・skillsに絞って読み、根拠が足りなければ調査範囲を広げる。
- 判断に必要な不明点は既存資料で確認し、解消できなければ依存する作業の前に質問する。合意済み事項は再確認しない。
- 文書の言語を保ち、日本語は日本人に、英語は英語圏の読者に自然に伝わる表現にする。
- 該当する必須検証を行い、問題を修正する。差分・依存・設定・実行条件が同じなら結果を再利用し、結果と未確認事項を簡潔に報告する。
- 継続する規約と参照先だけを残し、進捗・設定値・他の資料やskillsの手順は複製しない。
- コメントには、コードから読み取れない意図・前提だけを書く。経緯・変わりやすい値・他の資料の場所など、変更のたびに古くなる内容は書かない。
