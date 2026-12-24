# C·Tr · ページ名スワイプ

> ナビ操作や横スワイプで全画面オーバーレイが横切り、巨大な行き先ページ名がスワイプしてから次ページが現れるトランジション。オーバーレイが「覆う → 抜ける」の 2 フェーズ。

**Live demo**: https://torifo.github.io/animation-page-swipe/

![動きの見本](./preview.gif)

## 概要

| 項目 | 内容 |
|---|---|
| ジャンル | C · タイポグラフィ |
| 用途 | Tr · ページ遷移 |
| 主な参考 | Lusion, Active Theory |
| 依存 | なし（Pure HTML + CSS + Vanilla JS） |
| 推奨配置 | ポートフォリオ／ブランドサイトのページ遷移 |


## スキルとして導入 / Install as a skill

このリポジトリは Claude Code / Codex CLI 共通の **`SKILL.md`**（オープン標準）を同梱しており、AI エージェントのスキルとして使えます。リポジトリ自体をスキルディレクトリへリンクするだけです。

This repo ships a cross-agent **`SKILL.md`** (open standard) usable by both Claude Code and Codex CLI. Just link the repo into the agent's skills directory.

```bash
# Claude Code
ln -s "$(pwd)" ~/.claude/skills/anim-page-swipe
# Codex CLI
ln -s "$(pwd)" ~/.codex/skills/anim-page-swipe
```

エージェントを再起動すると `description` に基づき自動でマッチします（スキル名: `anim-page-swipe`）。
Restart the agent; it is matched automatically by the skill's `description` (skill name: `anim-page-swipe`).

## 仕組み（2 フェーズ）

位置は `--sw-x` の 1 つの数で決まり、オーバーレイとラベルが同じ数から動く。

| フェーズ（次へ進むとき） | `--sw-x` | オーバーレイ | 巨大ラベル |
|---|---|---|---|
| 既定 | `1` | `translateX(101%)`（右の外） | `translateX(28%)` |
| ① 覆う | `0` | `translateX(0)` | `translateX(0)` |
| ②（差し替え後）抜ける | `-1` | `translateX(-101%)`（左の外） | `translateX(-28%)` |

1. 行き先が決まると、ラベルに名前を入れて枠の幅に合う大きさにし、オーバーレイが右から入って画面を覆う（フェーズ①）
2. 覆い切ったところで `.sw-page` の `is-active` を差し替え（裏で交換）
3. オーバーレイが左へ抜けて新ページを出す（フェーズ②）
4. 前へ戻るときは符号が逆になり、左から入って右へ抜ける

ラベルはパネルより大きく `translateX` するので、視差で「横切る」印象が強まる。横に払っている間は `transition` を切り、払った量に合わせて `--sw-x` を動かす（枠の幅の 55%、最大 360px で覆い切る）。離すと、残りの道のりに合わせた時間で、減速だけして着く。JS は `getAnimations()` の `finished` で動きの終わりを待つ。

## 組み込み手順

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

## カスタマイズ可能な CSS 変数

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

## アクセシビリティ

- `prefers-reduced-motion: reduce` のときは CSS がオーバーレイを消し、ページだけがすぐ替わる
- いまのページのボタンに `aria-current="page"` が付く。ナビで `→` / `←` を押すと、選んでいる所もいまのページのボタンへ移る
- オーバーレイは `aria-hidden="true"`、見えていないページは `visibility:hidden` なので、読み上げと Tab は見えているページだけを通る
- JS が動かないときは、ステージが横に流せる帯になり、全ページを読める（ナビのボタンは隠れる）

## 制約 / 既知の挙動

- 全 `.sw-page` は DOM 常駐で、同じ升に重なる。ステージの高さはいちばん長いページで決まる
- 遷移は 2 × `--sw-dur`（既定で約 1.2 秒）。その間に選んだ行き先は、着いてから続けて移る
- URL と履歴は変えない。ブラウザの「戻る」では前のページに戻らない
- ステージの中に、横へ動かす部品（カルーセル・横長の表）を置くと、払う動きとぶつかる

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。
