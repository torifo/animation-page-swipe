---
name: anim-page-swipe
description: "Typographic page-transition animation (pure HTML/CSS/JS, no deps). Use when you need a page-transition effect with a typographic feel — e.g. ポートフォリオ／ブランドサイトのページ遷移. ナビ操作や横スワイプで全画面オーバーレイが横切り、巨大な行き先ページ名がスワイプしてから次ページが現れるトランジション。オーバーレイが「覆う → 抜ける」の 2 フェーズ。"
---

# anim-page-swipe (C·Tr · ページ名スワイプ)

Pure HTML + CSS + vanilla JS, **zero dependencies**. ナビ操作や横スワイプで全画面オーバーレイが横切り、巨大な行き先ページ名がスワイプしてから次ページが現れるトランジション。オーバーレイが「覆う → 抜ける」の 2 フェーズ。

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

`style.css` の `COMPONENT: .swipe` から `END COMPONENT` までと、`script.js` を移植先へ。外部依存ゼロ。`--ink`・`--hi` などの色の変数が無い所では、添えてある既定の色で動く。

### 2. マークアップ

```html
<div class="swipe" data-page-swipe>
  <nav class="sw-nav" data-sw-nav aria-label="サイトの名前">
    <span class="sw-brand">BRAND</span>
    <span class="sw-nav-links">
      <button class="sw-link" type="button" data-sw-to="0">HOME</button>
      <button class="sw-link" type="button" data-sw-to="1">WORK</button>
      …
    </span>
  </nav>

  <div class="sw-stage" data-sw-stage>
    <section class="sw-page" data-sw-name="HOME">…</section>
    <section class="sw-page" data-sw-name="WORK">…</section>
    …
    <div class="sw-overlay" data-sw-overlay aria-hidden="true">
      <span class="sw-label" data-sw-label></span>
    </div>
  </div>
</div>
<script src="./script.js"></script>
```

- `data-sw-to` は `.sw-page` の番号（0 から）。ナビのほか、ページの中のボタンにも付けられる
- `data-sw-name` がオーバーレイに出る巨大ラベル。文字の大きさは、枠の幅に収まるように自動で決まる
- オーバーレイは `.sw-stage` の中の最後に置く（はみ出しはステージが切る）
- `.sw-page` は 2 つ以上なら何枚でも。地の色と文字の色は `.sw-page--x` 等で自由に（`--a`〜`--d` は見本の色）
- `aria-current="page"`（いまのページのボタン）・`is-active`（いまのページ）・`is-ready`（JS が動いている印）は `script.js` が付けるので、HTML には書かない

### 操作方法（自動配線）

| 操作 | 動き |
|---|---|
| ナビボタン | その番号のページへ。現在地より後ろなら「次（右から）」、前なら「前（左から）」 |
| 横スワイプ / 横ドラッグ | 左へ＝次、右へ＝前。払っている間はオーバーレイが動きに付いて出る。35% より深く出るか、短く速く払えば替わり、足りなければ戻る |
| `→` / `←` キー | 次 / 前。部品の中を選んでいるとき、またはどこも選んでいなくて `.sw-stage` が半分以上見えているとき |
| 軽く押す | 次のページの名前が右からのぞいて戻る。初めて画面に入ったときにも、1 回だけ自分で動く |

- 端のページの先は、反対の端へ続く
- 動いている間に選んだ行き先は覚えておき、着いてから最後の 1 つへ続けて移る
- 指もマウスも Pointer Events の同じ道。`touch-action:pan-y pinch-zoom` で、縦の流しと拡大はブラウザに任せる
- `input`・`textarea`・`select` の中では、払いも矢印キーも奪わない

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--sw-dur` | 1 フェーズ（覆う / 抜ける）の時間。JS は動きの終わりを待つので、変えるのは CSS だけでよい | `620ms` |
| `--sw-ease` | イージング | `cubic-bezier(.76,0,.24,1)` |
| `--sw-overlay-bg` | オーバーレイ背景色 | `#0a0a0a` |
| `--sw-label` | 巨大ページ名の色 | `#fff` |
| `--sw-stage-h` | ステージの高さ。これより長いページがあれば、その分だけ伸びる | `min(68svh,640px)` |

### よくある調整例

```css
/* 速くキレよく */
.swipe{ --sw-dur:420ms; --sw-ease:cubic-bezier(.85,0,.15,1); }

/* マゼンタのパネル */
.swipe{ --sw-overlay-bg:#ff2d55; }

/* フルビューポートのページ遷移に */
.swipe{ --sw-stage-h:100svh; }
```

## 流用するときの決まり / Rules when reusing
- **使う所・使わない所 / Where:** 3〜6 ページの小さなサイト（スタジオ・作品集・店）の切り替えに使う。1 回に約 1.2 秒かかるので、管理画面や買い物の途中のように何度も行き来する所では使わない。URL と履歴は変えないので、ページごとに共有させたいサイトでは別に足す。
- **限り / Limits:** ページ名は英字 8 字・日本語 6 字まで（枠の幅に合わせるので、長いほど小さくなる）。ナビは幅 360px で 1 行に収まる数まで（4〜5 個、英字で合わせて 25 字くらい）。
- **指 / Touch:** 横に払うとオーバーレイが指に付いて出て、浅ければ戻る。`touch-action` を `none` にしない（縦の流しと拡大が止まる）。ステージの中に、カルーセルや横長の表のように横へ動かす部品を置かない。
- **動きを減らす設定 / Reduced motion:** オーバーレイは出ず、押す・払うとページだけがすぐ替わる。CSS の `display:none` だけで切り替わるので、JS に分岐を足さない。
- **軽さ / Performance:** 動かすのはオーバーレイと名前の `transform` だけで、毎コマ動く JS は無い。のぞき見は初めて見えたときの 1 回だけにし、繰り返さない。
- **しないこと / Don't:** ページを CSS で最初から隠さない（隠すのは `script.js` が `is-ready` を付けてから。JS が動かないときは、横に流して全ページを読める）。オーバーレイの赤い縁は消さない（同じ色のページの上で、動きが見えなくなる）。

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
