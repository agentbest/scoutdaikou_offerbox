# scoutdaikou_offerbox — OfferBox運用代行LP（採用企業向け・B2B）

- 公開URL: https://offerboxapp.com/ （GitHub Pages、`.nojekyll` ＋ `CNAME`）
- サービス: **OfferBox運用代行（完全成果報酬型）**。新卒採用したい企業向け。
- アクセント色: ティール `#0D7E93`
- リポジトリ構成は `index.html` / `CNAME` / `.nojekyll` / `README.md` / `.gitignore` ＋ **メディア「中小企業採用ラボ」（`media/` と生成器 `tools/media/`）**。以前同梱されていた microCMS の Next.js ブログテンプレート一式は**未使用のため2026-07-25に削除済み**。戻さない。

## 訴求の軸

- **「成果が出なければ、費用は0円」＝ 完全成果報酬型（リスクゼロ）** が信頼の軸。
- **AI × RPO（採用代行）／ AI × スカウト代行**。AI活用で精度高く運用できる、を強調。
  ⚠ **「APO」は誤記。正しくは RPO。**
- スタートアップ導入事例（「何から始めればいいか分からない状態から母集団づくりを支援」）を先頭に。

## 保持している事実情報

- 料金 **20万円/1名**（入社承諾時）
- 返金規定: **入社前の退職（内定承諾後の辞退）のみ100%返金**。入社後の返金段階は2026-09-10に廃止（松岡さん指示）
- OfferBox統計: 2027卒 25万人+・累計23,106社（OfferBox公式サイト、2026年7月時点）・開封率82%・承認率15〜20%（※旧公表値。現行サイトに数値掲載なし）
- 会社概要: 設立2020/4/1、港区六本木4-8-7 嶋田ビル5階、有料職業紹介 許可番号 **13-ユ-316964**。ミッションは「日本に、磁力を生む。」（旧「デジタルディバイド…」は2026-09-10に差し替え済み）
- 代表紹介セクション（08）あり。経歴・専門領域はコーポレート /profile/ と scout LP に合わせる

## デザイン

**白ベース（ダークモード無効）** ＋ネイビー×ティール。トーンは信頼感重視。
緑 `#12A150` は「0円・成果報酬・返金」など**お金／成果のシグナル専用**（green LPのアクセント色とは用途が違う）。ヒーロー／最終CTAはネイビー帯を維持。

## CTA の経緯

かつては Timerex `https://timerex.net/s/r_matsuoka/6666f3b5/` へ直リンクしていたが、**2026-08-11のB2B窓口ルール統一で、ページ内フォーム受け＋サンクス画面に日程調整リンク、に変更済み**。直リンクに戻さない。

## メディア「中小企業採用ラボ」（/media/）— 2026-09-12 立ち上げ

中小・中堅企業の採用担当者に向けた**新卒採用ノウハウメディア**。記事2,000本。
LPと同じドメイン配下（`https://offerboxapp.com/media/`）に置いて、
記事からOfferBox運用代行の相談導線（`/#entry`）へ送る。

### ⚠ ビルドフロー（最重要）

**`media/` 配下・`sitemap.xml`・`robots.txt` はすべて生成物。直接編集しない。**
編集するのは `tools/media/` の定義ファイルで、そのあと生成器を回す。

```
tools/media/*.mjs を編集
  → node tools/media/generate.mjs   （media/ 2,138ページ ＋ sitemap.xml / robots.txt を再生成。数秒）
  → node tools/media/images.mjs     （アイキャッチ・OGP画像。変わったものだけ描き直す。全部だと数分〜十数分）
  → ブラウザで確認 → commit & push  （GitHub Pages に即反映）
```

| ファイル | 役割 |
|---|---|
| `tools/media/prefectures.mjs` | 47都道府県の基礎データ（地域ブロック・県庁所在地・主要都市・主要産業・主要大学・県ごとの note） |
| `tools/media/hubs.mjs` | ハブ（カテゴリ）131個の定義。グループ5・記事本数もここ。**合計がちょうど2,000本になるようにしている** |
| `tools/media/hub-points.mjs` | 課題・スカウト採用・テーマの各ハブ固有の「見るべき観点」。チェックリストと本文の両方で使う |
| `tools/media/angles-area.mjs` / `angles-area2.mjs` | 都道府県ハブの記事20本ぶんの切り口（章立てと段落） |
| `tools/media/angles-industry.mjs`（14）／`angles-issue.mjs`（14）／`angles-dr.mjs`（12）／`angles-theme.mjs`（8） | 各グループの切り口 |
| `tools/media/deepen.mjs` ＋ `deepen-extra.mjs` | 全記事に足す共通パート（ハブ固有の前提／よくある誤解／自社に当てはめる／よくある質問／内部リンク） |
| `tools/media/angle-alts-area.mjs` / `angle-alts-area2.mjs` / `angle-alts-industry.mjs` / `angle-alts-issue.mjs` / `angle-alts-dr.mjs` / `angle-alts-theme.mjs` | **切り口の固定段落に持たせた言い換えの変種**（346箇所・692本）。キーは `"切り口slug:セクション番号:段落番号"`。グループごとに分けて持つ |
| `tools/media/common.mjs` | seed固定の乱数、使い回す段落バンク、都道府県の言い換え（道内／都内／府内） |
| `tools/media/render.mjs` | ページの外枠（ヘッダー・フッター・GA4）と部品（記事末フォーム・下部バー・相談バンド・シェア・監修者）、`media.js` の原本（`JS`）。**相談導線の文言はここ1か所**（`CTA_COPY`。グループで出し分け） |
| `tools/media/style.mjs` | CSS（`/media/assets/media.css` の原本）。`BASE` は saiyo-media の `build-media.js` の CSS を写したもの、`EXTRA` が中小企業採用ラボだけの部品 |
| `tools/media/generate.mjs` | 生成器の本体。自己点検（slug重複・タイトル重複・本文の完全一致・文字数・変種の使用状況）を出す。**切り口やハブを入れ替えたときに取り残される記事ディレクトリも消す** |
| `tools/media/images.mjs` | アイキャッチ兼OGP画像（1200×630 JPEG）を作る。手元の **Microsoft Edge をヘッドレス起動**して DevTools Protocol で撮る（npm 依存なし・Windows の游ゴシック）。`generate.mjs` が書いた `image-specs.json` を読み、`image-hashes.json` と比べて変わったものだけ描く。**デザインを変えたら `TEMPLATE_VERSION` を上げる**（全部描き直し）。`--only <文字列>` で一部だけ試し描きできる |
| `tools/media/image-specs.json` / `image-hashes.json` | 画像の描画指示（生成物）／描いた内容のハッシュ。どちらも commit する |
| `tools/media/first-seen.json` | 記事slug → 初出日。**消さない**（消すと全2,000本の公開日が再生成日に化ける） |

### カテゴリ構成（グループ5 / ハブ131 / 記事2,000）

| グループ | ハブ | 1ハブあたり | 計 |
|---|---|---|---|
| エリアから探す（47都道府県） | 47 | 20本 | 940 |
| 業種から探す | 22 | 14本 | 308 |
| 採用の課題から探す | 32 | 14本 | 448 |
| ダイレクトリクルーティング・OfferBox | 16 | 12本 | 192 |
| 中小・中堅企業の採用テーマ | 14 | 8本 | 112 |

⚠ **ハブを増やしたら `hubs.mjs` の `articles` をそのグループの切り口の数と一致させる。** 合わないと生成器が止まる。
課題・DR・テーマのハブを増やしたときは **`hub-points.mjs` にも足す**（無いと止まる）。

### ⚠ ハブ名と切り口タイトルの決まりごと（2026-10-06）

公開前に、タイトルが日本語として破綻していたのを直した。同じ轍を踏まないための決まり。

- **ハブ名は「名詞句の取り組み名」にする。** 動詞句（`内定辞退を防ぐ`）や状態名（`知名度の不足`）にすると、
  切り口側の「〜がうまくいかない原因」「〜に割ける時間」「〜の進め方」が全部おかしくなる。
  実際に `応募が集まらない`→`応募数の確保`、`知名度がない`→`知名度に頼らない採用`、
  `内定辞退を防ぐ`→`内定辞退の防止`、`人事1人・専任がいない`→`人事1人の採用体制` に直した。
- **切り口のタイトルはハブ名と「｜」でつなぐ。** 助詞でつなぐと `OfferBoxの費用の手順` のような二重の「の」になる。
  課題・DR・テーマの切り口はすべて `${c.subject}｜…` の形に統一してある。
- **切り口は「どのハブにも当てはまるレンズ」にする。** ハブ名が facet（料金・文面）なのに切り口も facet だと、
  `OfferBoxの費用｜文面の書き方` のように中身と見出しが食い違う。
  DR の切り口から `target`（ターゲット設計）と `text`（文面）を外し、`checklist`／`solo` に替えたのはこのため。
- ⚠ **ハブ名を変えても slug は変えない。** slug を変えるとURLが変わる。

### ⚠ 記事の中身のルール

- **統計値を書かない。** 有効求人倍率・県内就職率・内定率などは年ごとに動く。静的サイトなので更新されず、
  古い数字が2,000ページに残り続ける。数字を出すのは自社の事実（料金20万円／完全成果報酬）だけ。
  `prefectures.mjs` に入れてよいのは、年で動かない事実（地域ブロック・県庁所在地・主要都市・主要産業・主要大学）まで。
- **実在企業の事例・実績として読める書き方をしない。** 記事末尾に「支援で得た知見をもとに構成した実務向けの解説」と明記している（`DISCLAIMER`）。
- **乱数は seed 固定。** 再生成しても同じ記事になるので差分レビューができる。
  ⚠ ただし**バンク（`common.mjs` / `deepen*.mjs`）に文面を足すと配列長が変わり、既存記事で選ばれる文が入れ替わる。**
  公開後に増やすときは、再生成して差分を確認してから push する。
- 北海道・東京都・大阪府・京都府は、切り口側の「県内／県外」を `localizePref()` が道内／都内／府内に言い換える。

### 記事の重複率（実測値・2026-10-06 時点）

8-gram の重なりで測った値。`tools/media/` を触ったら測り直すこと。

| 比べ方 | 変種を入れる前 | 現在 |
|---|---|---|
| 同じ切り口・別の県（area） | 約51% | **40.3%**（最大57.4%） |
| 同じ切り口・別のハブ（industry） | 約44% | **40.6%** |
| 同じ切り口・別のハブ（issue） | 約47% | **36.8%** |
| 同じ切り口・別のハブ（dr） | 約61% | **38.6%** |
| 同じ切り口・別のハブ（theme） | 約54% | **38.7%** |
| ランダムな2記事 | 約20% | **16.4%** |

下げた方法は、**全ハブで同じ文になる段落（346箇所）に言い換えの変種を2本ずつ持たせた**こと
（`angle-alts-*.mjs`）。元の文を含めて3択になるので、2記事が同じ文になる確率が1/3に落ちる。

**さらに下げるなら**、変種を3本目・4本目と足していくのが直接的。
⚠ ただし変種を足すと、その位置で選ばれる文が既存記事でも入れ替わる。公開後にやるときは再生成して差分を見ること。

### 記事の統合（2026-10-16・松岡さん「B：役割分担どおりOfferBox運用代行側に寄せる」）

saiyo-media（求人広告代理店メディア）と内容が重なる記事を、こちらに寄せて1本にした。
- `tools/media/imported/<slug>.json` … saiyo-media の手書き記事の本文を、この記事に移したもの（68本）。生成器は切り口の生成文の代わりにこの本文・タイトル・説明文・FAQを出す。元の saiyo-media 記事（84本）はこの記事へ転送。
- `tools/media/retired.json` … こちらで転送する記事 `{slug: 転送先URL}`（24本。A内の重複17本＋媒体の料金・比較は saiyo-media の役割なので向こうへ7本）。記事は作らず転送ページだけ置き、一覧・検索・sitemapから外す。
- 転送は canonical＋meta refresh＋location.replace（GitHub Pagesは301不可）。noindexは付けない。
- ⚠ 対応表は saiyo-media の `media-redirects.json` と対。片方だけ直さない。作り直すときは両方を同時に。
- 移した本文の中のリンクは、転送済みの記事なら転送先へ、それ以外は saiyo-media の絶対URLへ張り替えてある。`/#entry` は記事末フォーム（`#consult`）へ。

### 現状の課題（次に触るときに見るところ）
- 切り口は全ハブ共通なので、ハブによっては見出しと中身の相性が良くない組み合わせが残る
  （例: `住宅手当・社宅・寮｜内製と外注の判断基準`）。ハブごとにタイトルを上書きできる仕組みは入れていない。
- GA4 はメディア（2026-10-15〜）とLP本体 index.html（2026-11-14〜、Search Console の所有権確認も兼ねる）に入っている。
- 記事の公開日は全2,000本が立ち上げ日。日付を分散させる（先付け・後付け）ことはしていない。

### 見た目・問い合わせ導線（2026-10-15 にコーポレート・求人広告代理店メディアに揃えた）

- 見た目はコーポレートの記事（www.agent-best.net/media/）と saiyo-media の記事（saiyo-media.agent-best.net/media/）に揃えた。
  **白地×#1C1C2E**、見出しはグレー帯＋左線、メタはチップ。**LPのティールはメディアでは使わない**（LPの配色を変えてもメディアは追従しない）。
- 記事の並び: パンくず→タイトル→メタ（ハブ・グループ・公開日）→リード→目次→本文（Q&A・あわせて読みたい・まとめ）→この記事について（DISCLAIMER）→**記事末フォーム**→シェア→同じハブの他の記事→監修者（松岡・SNSリンク）。下部バー（`.sticky-cta`）あり。
- JSON-LD: Article（author＝松岡の Person、publisher＝`https://www.agent-best.net/#organization`）＋ BreadcrumbList ＋ FAQPage。
- **記事末フォーム**はLPと同じGoogleフォーム・同じ entry ID（`render.mjs` の `JS`）。SOURCE＝「中小企業採用ラボ 記事内フォーム」、本文に「カテゴリ／読んでいた記事URL」を付記。送信後にTimerexを案内（直リンクにはしない）。**LPの entry ID を変えたら `render.mjs` も直す。**
- 一覧・トップ・カテゴリの相談は濃紺バンド（`ctaBand`）→ LP の `/#entry`。
- GA4（G-1XXMP8Y1B4、saiyo-media・コーポレートと同じプロパティ）: `cta_click`（cta_location）／`form_start`／`generate_lead`（form_location=article）／`share`。
- メディアトップは 課題→エリア（47都道府県を地域ブロックで全部）→相談バンド→業種→スカウト採用→テーマ の順。
- 外部CDNは読まない（GA4の gtag.js だけ例外）。CSS・JS は `/media/assets/` に切り出し。ロゴ・ファビコンはルートの画像を参照。
- **アイキャッチ・OGP画像（2026-10-16〜）**: 記事は `/media/img/{slug}.jpg`（記事上部のアイキャッチと og:image を兼ねる。置き方はコーポレートと同じくパンくずの下・タイトルの上）。
  トップ・グループ・ハブは `/media/img/og/{top|category-*|hub-*}.jpg`、検索ページはトップの画像。`twitter:card` は `summary_large_image`、Article の JSON-LD に `image`。
  デザインはコーポレートのアイキャッチの型（濃色グラデーション・左上のカテゴリ枠・大きなタイトル・下のアクセント線・右上の円）を #1C1C2E 系で。アクセント色はグループ別（エリア水色／業種金／課題橙／スカウト緑／テーマ紫）。
  タイトルの「｜」の前を大きく、後ろを副題にしている。**ページは画像を必ず参照するので、記事・ハブを足したら images.mjs まで回すこと**（回さないと画像が404）。
  JPEGなのは容量のため（PNGだとグラデーションで1枚約190KB、JPEG品質88で約45KB・全体で約100MB）。

### LPからの導線

`index.html` のナビ右側「採用ノウハウ」とフッター「中小企業採用ラボ（採用ノウハウメディア）」から `/media/` へ。
⚠ **ナビは幅430px以下でリンクを隠している**（隠さないとCTAボタンが押し出される）。

### Search Console

`sitemap.xml`（約2,140URL）を**登録すること**。`robots.txt` から参照している。

---

---

## 採用企業向け（B2B）LP 共通ルール

このリポジトリは**採用企業向けB2B LP 4本**のひとつ。4本は 2026-08-11 に共通のデザインシステムで作り直した。

| ドメイン | リポジトリ | サービス | アクセント色 |
|---|---|---|---|
| scout.agent-best.net | agentbest/scout | スカウト代行（主要媒体全般） | インディゴ #4C4FD8 |
| green.agent-best.net | agentbest/green | Green運用代行（成功報酬・入社時1名50万円） | グリーン #12A150 |
| infra.agent-best.net | agentbest/infra | Infra 長期インターン採用代理店 | アンバー #C2610C |
| offerboxapp.com | agentbest/scoutdaikou_offerbox | OfferBox運用代行 | ティール #0D7E93 |

### 共通の型（新規B2B LPはこれをコピーする）

- `index.html` **1ファイル完結**。CSS・JS・アイコン（インラインSVG）をすべて内包し、**外部CDNを一切読まない**。
- ロゴとファビコンだけは画像ファイル（同ディレクトリの `logo.png` / `favicon.ico` / `icon-192.png` / `apple-touch-icon.png`）を参照する。原本は `C:\Users\user\ロゴ素材\`（生成スクリプト `make_assets.py` 付き）。
- CSS変数トークン（`--paper` / `--ink` / `--accent` / `--navy` 等）＋ **ネイビーのヒーロー＆最終CTA**。アクセント色だけ差し替える。
- `.rv` クラス＋IntersectionObserverでスクロール表示。JS無効時の保険に `<noscript>` で `.rv{opacity:1}`。
- canonical・OGP・favicon（ABマークのSVG data URI）・robots を自ドメインで設定。
- フッターに4本の相互リンク。

### ⚠ 問い合わせ窓口ルール（松岡さんの指示・2026-08-11）

- **CTAから日程調整ツール（Timerex／Calendly）へいきなり遷移させない。** ページ内のお問い合わせフォームで受け、日程調整リンクは**送信後のサンクス画面にだけ**置く。
- フォームはコーポレート `https://www.agent-best.net/contact` と**同一のGoogleフォーム**を使う（フォームID・entry IDは `agentbest/agentbest-lp` の `src/pages/contact.astro` にある）。項目も同じ4つ＝会社名／お名前／メールアドレス／お問い合わせ内容。
- `fetch` の `mode:'no-cors'` で `formResponse` にPOSTし、成功したらサンクス表示に差し替える実装。
- 4LPが同じフォームに入るので、**送信本文の末尾に「お問い合わせ元：〇〇LP」を自動付記**して判別する。新しいB2B LPを作るときも同じ型をコピーし、`SOURCE` 定数だけ変える。
- **求職者向けLPのCTA（Calendly直リンク）とは別ルール。** 混ぜないこと。

### ⚠ Genspark残骸の罠

infra の旧版には Genspark のバッジスクリプト、**他サイトのCloudflare Insightsトークン**、Unsplashホットリンクが埋まっていた（Genspark生成ページの残骸）。同種の生成物を扱うときは同じ混入を必ず疑い、grepで確認する。

## push のルール

- ローカルで動作確認（ブラウザ表示・構文チェック）を済ませた変更は、**確認を取らずに commit & push してよい**。コミットメッセージは日本語。**push後は必ず何を変えたか報告する**（無言でpushしない）。
- **以下に触れるときは必ず止まって事前確認する**:
  1. ドメイン・DNS・CNAME（DNSは**Squarespace Domains**管理・松岡さんの手作業）
  2. 個人情報・フォーム・認証
  3. 費用が発生する変更
  4. 既存ページ・データの削除
  5. 複数リポジトリへの一括変更
- Publicリポジトリ。push前にトークン・APIキーの混入をgrepで確認する。
- `main` への push = **即本番公開**（GitHub Pages）。

## 2026-12-12 夜 見た目の変更（ハチワレさん「offerboxapp.com/media/ の見た目を変えて」）
- 色を LP と同じティール（#062F38〜#0B6C7F）に。相談ボタンは LP と同じ赤（#D6362A）。CSS は style.mjs の THEME（BASE・EXTRA の後ろで上書き）。
- 記事トップは画面いっぱいのティールの帯（見出し・検索・数字4つ・相談ボタン）から始める（generate.mjs の .thero）。
- アイキャッチの地色もティールに（images.mjs TEMPLATE_VERSION 4）。
- フッターの scout/green/infra.agent-best.net を saiyo-media の /service/ に張り替えた。

## 実務ガイド（/guide/）— 2026-12-12 開始（手書きの記事・計画3,000本）
- 原稿は `_guide/articles/{slug}.md`（1ページ1問）。`guide/` 配下は**すべて生成物。直接編集しない**。
- 流れ：原稿を書く → `node tools/guide/check.mjs`（NG0・警告0）→ `node tools/guide/build.mjs` → `_guide` と `guide` を commit & push。次に書く記事は `node tools/guide/next.mjs -n 100`。
- 企画表・執筆の共通指示は agentbest/content-expansion（`offerbox-guide/plan.tsv`・`PROMPT_WRITERS.md`・`HANDOFF-offerbox-guide.md`）。対象名の表 `tools/guide/groups.json` は `py tools/guide/make-groups.py` で企画表から作る。
- 外枠・記事末フォーム・監修者は `tools/media/render.mjs` の部品を共用。**render.mjs を直したら generate.mjs と build.mjs の両方を回す。** フォームの出どころは `data-source`（実務ガイド）で分ける。
- 見た目は `/media/assets/media.css` ＋ `/guide/assets/guide.css`（build.mjs が原本）。OGP は分類ごとの共通画像 `media/img/og/guide-*.jpg`（generate.mjs が指示、images.mjs が描く）。
- sitemap は `/guide/sitemap.xml`（robots.txt に記載）。
- **記事ごとの画像（2026-12-26〜）**：`guide/assets/cover/{slug}.webp`（1200×630・イラスト＋タイトル）。build.mjs が有無を見て、記事の冒頭・og:image・Article の image・カード（関連記事・新着・質問・例文の一覧）のサムネイルに使う（無ければ従来どおり分類の共通OGP）。**新しい記事は公開前（build.mjs の前）に `node tools/guide/covers.mjs` で画像を作る**（中で `C:\Users\user\content-expansion\tools\article-art\batch.py` を呼ぶ。同じ内容はスキップ）。流れは 原稿 → check.mjs → covers.mjs → build.mjs → `_guide` と `guide` を commit。
