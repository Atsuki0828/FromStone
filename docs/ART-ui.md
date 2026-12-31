# 画面の部品を画像にする（ChatGPT担当）

画面に見える部品を、すべて画像に置き換える。**文字だけは画像にしない**。数字や言葉は毎手変わり、画像の日本語は崩れやすく、幅も端末で変わるため、枠とアイコンを画像にし、文字はゲームが上に重ねる。

## 仕組み（Claude側で用意済み）

- `art/manifest.js` の `FS_ART.ui` に `"名前": "art/ui/名前.webp"` を足すと、CSS の変数 `--ui-名前` で使え、`html` に `ui` が付く
- 見た目の切り替えは `src/style.css` に、必ず `.ui` を頭につけて書く。画像が届く前は今の見た目のまま動く
- 画像の場所を `style.css` に直接書かない（公開版では画像を1つにまとめるため、直接書くと出ない）

```css
/* 枠：四隅を保って伸ばす（9分割）。48 は元画像での四隅の大きさ、16px は画面での大きさ */
.ui #turn{background:none;box-shadow:none;border:0 solid transparent;border-image:var(--ui-btn-main) 48 fill/16px stretch}
.ui #turn:active{border-image-source:var(--ui-btn-main-down)}
/* アイコン */
.ui nav [data-tab=craft]::before{content:"";display:block;width:24px;height:24px;margin:auto;background:var(--ui-ic-craft) center/contain no-repeat}
```

## 共通の決まり

- 画風は `docs/ART.md` の駒と同じ世界：石・土器・木・真鍮・羊皮紙。太い輪郭、2〜3色の平塗り、光は左上、影は1段。写真風、光沢、ガラス、ぼかしは使わない
- **文字・数字・文字に見える模様・実在の紋章や商標を入れない**
- WebP、透明。枠は1枚15KB以下、アイコンは1枚8KB以下、全部で1.5MB以下
- **枠**：指定の大きさ、四隅は48px以内に収める。上下左右の辺と中央は、伸びても崩れない無地に近い質感（大きな木目、ひび、飾りを辺の途中や中央に置かない）。文字が乗る中央は明暗の差を小さく
- **アイコン**：128×128、余白8px。18〜24pxに縮めても輪郭だけで見分けられること。同じ組は、線の太さと大きさをそろえる
- 押した状態（`-down`）は、同じ絵が2px沈んで影が消えたもの。使えない状態（`-off`）は彩度と明暗を落としたもの。輪郭と大きさは元と同じ
- 明るい地（石・羊皮紙）には濃い茶 `#241c17`、濃い地には白の文字が乗る。文字との明暗比 4.5 以上

## 1. 枠（`art/ui/`）

| 名前 | 使う所 | 元の大きさ | 図柄 |
|---|---|---|---|
| `btn-main` `-down` `-off` | `#turn` `.act button` | 384×144 | 主ボタン。文明の色 `--g` の石板に真鍮の縁。白文字 |
| `btn-gold` `-down` | `#turn.adv` | 384×144 | 時代を進める時だけの金のボタン。濃い文字 |
| `btn-sub` `-down` `-off` | `.act button.alt` `#stay` | 384×144 | 控えめな石のボタン。濃い文字 |
| `btn-ghost` `-down` | `#menuBtn` `.ghost` | 288×144 | 細い縁だけ。中は透ける。白文字 |
| `chip` `chip-on` | `.chip` `.chip.on` | 240×132 | 小さな木札と、選ばれた木札 |
| `tab` `tab-on` | `nav button` `nav button.on` | 288×144 | 下の切り替え。選択中は上に真鍮の線 |
| `pick` `pick-down` `pick-on` `pick-off` | `.pick button` | 384×192 | 札の中の選択肢。羊皮紙の短冊 |
| `card` | `.card` | 384×288 | 情報の札。羊皮紙 |
| `card-idea` `card-war` | `.card.idea` `.card.war` | 384×288 | 勧めの札（金の縁）、戦の札（赤い縁） |
| `tok` `tok-sel` `tok-new` `tok-tried` | `.tok` `.sel` `.new` `.tried` | 256×256 | 発明の駒の台。順に、ふつう・選択中・新しい・外した相手 |
| `slot` | `.empty` | 256×256 | 何も置いていない枠。彫りくぼみ |
| `unk` `unk-far` | `.unk` `.unk.far` | 256×256 | 図鑑のまだ見ぬ発明、縁遠い発明 |
| `sheet` | `#dlg` | 384×384 | 下から出る大きな札。上の両角だけ丸い |
| `bar-top` `bar-stats` `bar-goal` `bar-goal-warn` `bar-foot` | `header` `#stats` `#goal` `#goal.warn` `footer` | 384×144 | 画面の帯。横いっぱいに伸びる |
| `bench` `msg` | `#bench` `#msg` | 384×192 | 合成台、その下の言葉の枠 |
| `toast` `tip` | `#toast` `.tip` | 384×144 | 短い知らせ、遊び方のひとこと |
| `land` `land-fit` `mark` | `.tok.cell .ld` `.fit` `.pm` | 96×96（四隅24） | 土地の字の台、合う土地、受け継ぐ印の台 |
| `map` | `.map2` | 512×512 | 世界地図の額縁。中央は透明 |

## 2. 線と目盛り

| 名前 | 使う所 | 大きさ | 図柄 |
|---|---|---|---|
| `meter` `meter-fill` | `.meter` `.pb` と中の `i` | 288×48（四隅20） | 溝と、中身。中身は白に近い灰色（色はゲームが重ねる） |
| `tug` `tug-fill` | `.tug` | 288×60（四隅24） | 戦の押し引き。二色の境目が分かる |
| `try-on` `try-off` | `#tri i.on` `#tri i` | 64×64 | 試作の残り。火のついた印と、消えた印 |
| `knob` | `#rpr` のつまみ | 96×96 | 年代記を動かすつまみ |

## 3. アイコン（128×128）

- **画面**：`ic-board` 盤面　`ic-craft` 合成　`ic-world` 世界　`ic-book` 図鑑　`ic-menu` メニュー
- **数値**：`ic-pop` 人口　`ic-food` 食料　`ic-mat` 資材　`ic-know` 知識　`ic-stab` 安定　`ic-env` 環境　`ic-act` 行動
- **印**：`mk-food` 食　`mk-water` 水　`mk-fire` 火　`mk-craft` 工　`mk-trade` 商　`mk-learn` 学　`mk-faith` 信　`mk-arms` 兵　`mk-heal` 医　`mk-move` 動力
- **土地**：`ld-river` 川　`ld-mount` 山　`ld-forest` 森　`ld-field` 野　`ld-sea` 海　`ld-hill` 丘　`ld-road` 道
- **資源**：`rs-horse` 馬　`rs-iron` 鉄　`rs-spice` 香料　`rs-coal` 石炭　`rs-oil` 石油
- **操作**：`ic-close` 閉じる　`ic-back` もどる　`ic-hint` ひらめき　`ic-find` 探す　`ic-put` 置く　`ic-shift` 場所を移す　`ic-remove` 外す　`ic-tailor` 仕立て　`ic-pair` 組　`ic-far` 縁遠い　`ic-key` 鍵の発明　`ic-early` 先取り　`ic-first` 世界初
- **メニュー**：`ic-history` 歴史　`ic-daily` 今日の大地　`ic-save` 保存枠　`ic-medal` 記録　`ic-help` 遊び方　`ic-sound` 音あり　`ic-mute` 音なし　`ic-restart` 最初から
- **国**：`ic-trust` 信頼　`ic-fear` 畏れ　`ic-heart` 心　`ic-power` 国力　`ic-talk` 対話　`ic-commerce` 交易　`ic-ally` 盟約　`ic-vassal` 従属　`ic-free` 独立　`ic-war` 戦　`ic-peace` 和　`ic-settle` 土地を拓く　`ic-council` 会議　`ic-news` たより
- **v2.2から使っているもの**：発明の種類 `kd-war` 軍事　`kd-home` 内政　`kd-make` 産業　`kd-study` 学術　`kd-folk` 社会／装備の枠 `eq-weapon` 武器　`eq-guard` 守り　`eq-support` 支え／相手の反応 `re-joy` 喜ぶ　`re-awe` 恐れる　`re-anger` 怒る　`re-bored` 興味がない　`re-ask` もっと知りたい　`re-gift` 返礼

相手の反応は顔ではなく物で表す（例：喜ぶ＝掲げた杯、恐れる＝閉じた門、怒る＝折れた矢）。

## 4. つなぎ込み

- 1と2、画面の切り替え（`nav [data-tab=…]`）、数値（`#stats>div:nth-child(1〜6)`、順に人口・食料・資材・知識・安定・環境）、決まった操作（`[data-act=close]` など）は、ChatGPTが `src/style.css` でつなぐ
- `kd-`（種類）`eq-`（装備の枠）`re-`（相手の反応）`ic-trust` `ic-fear` `ic-heart` は、登録するだけで画面に出る（表示する場所は用意済み）
- そのほかの、文の途中に入る印・土地・資源・国のアイコンは登録だけでよい。Claudeがゲーム側に表示する場所を作る
- 部品の高さ・幅・押せる範囲（44px以上）を変えない。360×640で、合成の候補6つと「時を進める」が今と同じく見えること
- 主ボタンと帯は文明の色 `--g` が時代で変わる。画像の地は半透明の質感にして、下に `background-color:var(--g)` を敷くと色が生きる

## 5. 確かめること

- `node tests/check.js`
- 360・390・1200の幅で、4つの画面とメニュー、発明の札、国の札、結末の札を見る。伸びた枠の角がゆがまない、文字が読める、はみ出さない
- 仕上げに、画像を1枚も使っていない部品が残っていないか、この表と画面を突き合わせる
