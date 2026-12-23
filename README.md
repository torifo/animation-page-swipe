# C·Tr · ページ名スワイプ

> ナビ操作で全画面オーバーレイが横切り、巨大な行き先ページ名がスワイプしてから次ページが現れるトランジション。オーバーレイが「覆う → 抜ける」の 2 フェーズ。

**Live demo**: https://torifo.github.io/animation-page-swipe/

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

| フェーズ | オーバーレイ | 巨大ラベル |
|---|---|---|
| 既定 | `translateX(100%)`（右に退避） | `translateX(28%)` |
| ① 覆う | `translateX(0)` | `translateX(0)` |
| ②（差し替え後）抜ける | `translateX(-100%)` | `translateX(-28%)` |

1. ナビをクリック → ラベルに行き先名をセットし、オーバーレイが右から入って画面を覆う（フェーズ①）
2. 覆い切ったところで `.sw-page` の `is-active` を差し替え（裏で交換）
3. オーバーレイが左へ抜けて新ページを出す（フェーズ②）
4. オーバーレイを瞬間的に右へリセット（`no-tr` でトランジション無効化 → reflow → 復帰）

ラベルはパネルより大きく `translateX` するので、視差で「横切る」印象が強まる。タイミングは CSS の `--sw-dur` を JS が読んで同期。

## 組み込み手順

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

## カスタマイズ可能な CSS 変数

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

## アクセシビリティ

`prefers-reduced-motion: reduce` のとき、オーバーレイのスワイプを行わずページを即時切替する。

## 制約 / 既知の挙動

- 遷移中は `busy` フラグでクリックをロック（2 × `--sw-dur`）。`--sw-dur` を変えると自動で追従（JS が CSS 変数を読む）
- 全 `.sw-page` は DOM 常駐。非アクティブは `display:none`
- 方向は右→左固定。逆向きにしたい場合は overlay の translateX 符号を入れ替える

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。
