---
name: anim-page-swipe
description: "Typographic page-transition animation (pure HTML/CSS/JS, no deps). Use when you need a page-transition effect with a typographic feel — e.g. ポートフォリオ／ブランドサイトのページ遷移. ナビ操作で全画面オーバーレイが横切り、巨大な行き先ページ名がスワイプしてから次ページが現れるトランジション。オーバーレイが「覆う → 抜ける」の 2 フェーズ。"
---

# anim-page-swipe (C·Tr · ページ名スワイプ)

Pure HTML + CSS + vanilla JS, **zero dependencies**. ナビ操作で全画面オーバーレイが横切り、巨大な行き先ページ名がスワイプしてから次ページが現れるトランジション。オーバーレイが「覆う → 抜ける」の 2 フェーズ。

## When to use / 使いどころ
- **EN:** a *page-transition* effect with a *typographic* feel.
- **JP:** タイポグラフィ × ページ遷移。推奨配置: ポートフォリオ／ブランドサイトのページ遷移

## Bundled assets / 同梱アセット
This skill folder is the reference implementation — copy from these files:
- `index.html` — full working demo (open to preview)
- `style.css` — component styles
- `script.js` — the self-contained logic
- `README.md` — full human-facing doc (JP): mechanism, accessibility, constraints

## How to apply / 組み込み手順
Copy the component CSS block from `style.css` and the script from `script.js` (no build step), then follow the markup/parameters below.

### 1. 2 ファイルをコピー

`style.css` と `script.js` を移植先へ。外部依存ゼロ。

### 2. マークアップ

```html
<div class="swipe" data-page-swipe>
  <nav data-sw-nav>
    <button class="sw-link is-current" data-sw-to="0">HOME</button>
    <button class="sw-link" data-sw-to="1">WORK</button>
    …
  </nav>

  <div class="sw-stage" data-sw-stage>
    <section class="sw-page is-active" data-sw-name="HOME">…</section>
    <section class="sw-page"           data-sw-name="WORK">…</section>
    …
  </div>

  <div class="sw-overlay" data-sw-overlay aria-hidden="true">
    <span class="sw-label" data-sw-label></span>
  </div>
</div>
<script src="./page-swipe.js"></script>
```

- ナビボタンの `data-sw-to` は `.sw-page` のインデックス
- `data-sw-name` がオーバーレイに出る巨大ラベル
- ページ数は任意。背景色は `.sw-page--x` 等で自由に

### 操作方法（自動配線）

| 操作 | 動き |
|---|---|
| ナビボタン | その index へ。現在地より後ろなら「次（右から）」、前なら「前（左から）」 |
| `→` / `←` キー | 次 / 前（`.sw-stage` が画面内のときのみ。ページスクロールは妨げない） |
| 横スワイプ / 横ドラッグ | 左スワイプ＝次、右スワイプ＝前（`pointer` events で touch・mouse 両対応、しきい値 50px） |

- 進む向きでオーバーレイの出入りが鏡像反転する（次＝右から入り左へ、前＝左から入り右へ）。`from-left` クラスで制御
- `.sw-stage` に `touch-action:pan-y` を指定。縦スクロールは効かせつつ横ジェスチャをスワイプに使う
- スワイプは「横移動が縦の 1.4 倍以上」のときだけ反応（縦スクロールとの誤判定防止）

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--sw-dur` | 1 フェーズ（覆う / 抜ける）の時間。JS のタイミングもこれに同期 | `620ms` |
| `--sw-ease` | イージング | `cubic-bezier(.76,0,.24,1)` |
| `--sw-overlay-bg` | オーバーレイ背景色 | `#0a0a0a` |
| `--sw-label` | 巨大ページ名の色 | `#fff` |
| `--sw-stage-h` | ステージ高さ | `min(78vh,640px)` |

### よくある調整例

```css
/* 速くキレよく */
.swipe{ --sw-dur:420ms; --sw-ease:cubic-bezier(.85,0,.15,1); }

/* マゼンタのパネル */
.swipe{ --sw-overlay-bg:#ff2d55; }

/* フルビューポートのページ遷移に */
.swipe{ --sw-stage-h:100vh; }
```

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
