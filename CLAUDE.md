# FROM STONE — 開発の約束

2つを合成して生まれた発明を盤面に置き、石器時代から現代、そして星へ文明を進めるゲーム。
スマホ縦画面が主。ビルドなし・ライブラリなしの素の HTML/CSS/JS。`python3 -m http.server` で開ける。

## 担当（同時に開発するため、他の担当のファイルは変更しない）

| 担当 | ファイル | 作業ブランチ |
|---|---|---|
| Claude（ゲーム性） | `index.html` `src/data*.js` `src/notes.js` `src/engine.js` `src/world.js` `src/worlds.js` `src/land.js` `src/early.js` `src/trial.js` `src/path.js` `src/atlas.js` `src/nations.js` `src/talk.js` `src/make.js` `src/arms.js` `src/voice.js` `src/fray.js` `src/army.js` `src/fields.js` `src/bonds.js` `src/drill.js` `src/worldui.js` `src/fieldui.js` `src/story.js` `src/ev*.js` `src/game.css` `src/ui.js` `src/ai.js` `tests/` `CLAUDE.md` `AGENTS.md` | `claude/*` |
| ChatGPT（グラフィック） | `art/**` `src/scene.js` `src/style.css` `docs/ART.md` の進み具合欄 | `chatgpt/art` |

相手のファイルに変更が要るときは、直さずに `docs/REQUESTS.md` に1行足す。`main` へは直接入れず、Pull Request にする。

## 境目の約束（変えるときは両者の合意が要る）

- `FSScene.draw(el, view)`：風景を描き直す。`view = {era 0-9, people 人数, env 0-100, stab 0-100, placed 発明名の配列, crisis null|疫病|寒波|襲来|干ばつ|反乱|土砂崩れ|大火|蝗害|恐慌, works 完成した大事業名の配列, path null|海洋|商業|学問|農業|城塞（v1.0で追加。使わなくても動く）, seed}`。何度呼ばれてもよいこと。11番目の時代（10＝星間時代）の描画に対応したら `FSScene.max=10` を設定する。それまでは 9 が渡される。
- `FS_ART.tokens[発明名]`：駒の画像パス。無ければ漢字の印で表示される。
- `FS_ART.eras[時代番号]`：風景の背景画像パス。無ければ SVG で描く。
- `FS_ART.works[大事業名]` `FS_ART.govs[政体名]` `FS_ART.worlds[大地名]` `FS_ART.civs[文明名]` `FS_ART.paths[道名]` `FS_ART.tribes[気質名]`：56pxで出る印（256×256、透明）。`FS_ART.crises[危機名]` `FS_ART.scenes.win` `FS_ART.scenes.ruin` `FS_ART.scenes.win2` `FS_ART.scenes.network` `FS_ART.scenes.green` `FS_ART.scenes.union` `FS_ART.scenes.realm` `FS_ART.events[場面名]`：札の上に出る横長の絵（800×400）。どれも無ければ出さない。
- `FS_ART.ui[名前]`：画面の部品の画像（枠・アイコン）。`src/ui.js` が CSS の変数 `--ui-名前` で渡し、`html` に `.ui` を付ける。一覧と使い方は `docs/ART-ui.md`。画像の場所を CSS に直接書かない
- 画面の id と class（`.tok .k .m .t .cell .empty #bench #inv #stats #goal #sheet .row .chip` など）は名前を変えない。
- `src/game.css` は新しい部品の配置だけを持つ。`style.css` の後に読み込まれるので、見た目を変えたいときは詳細度を上げて `style.css` 側で上書きする。対象は `.card .meter .flag .pick .sec .ld .steps .note .achs #chart`。
- 発明の名前は保存データの鍵。変更・削除しない。追加はよい。
- 保存の鍵 `fromstone.v1` を変えない。

## 確認

- `node tests/check.js`：合成の重複、全発明への到達、画像の有無
- `node tests/bot.js 0`：おすすめに従う人は全員到達（60〜80手）、無策の人は全員滅亡、が目安。`node tests/bot.js 2` で腕前別、`node tests/bot.js 2 worlds` で大地別
- `node tests/early.js 30`：時代の先取り。選んで使えば少し得、手当たり次第だと損、が目安
- `node tests/nations.js 24`：生きている世界。鎖国でも全員到達し、属国は標準で2割前後、友好・征服それぞれの結末に着くのが目安。`python3 tests/world_ui.py` はその画面
- `s.w2` のある周だけが新しい世界。無い周（v1）は `world.js` `path.js` の今までの外交と地図で動き続けること
- `node tests/path.js 30`：道。道ごとの手数の差1割以内、違う道の盤面の重なり2割以下、滅亡0が目安。`python3 tests/path_ui.py` はその画面
- `node tests/make.js 12`：作り方（印の受け継ぎ・組・仕立て・縁遠い発明）。全遊び方で到達、滅亡0、違う遊び方の発明の重なり90%以下が目安。`python3 tests/make_ui.py` はその画面
- `node tests/arms.js 20`：装備・対話・種類ごとの使いどころ。対話の見込みと結果が一致すること（装備3枠はv3.0で軍の盤面に置き換えた。他国どうしの戦は今も3枠で計算する）。`python3 tests/arms_ui.py` `python3 tests/fray_ui.py` はその画面
- 5つの分野（v3.0）：盤面 `s.board` に置けるのは内政と施設だけ（`FS.X.sited`）。産業・学術・社会は発明するだけで流れに加わる（`src/fields.js`）。軍は `s.f3.ar`（`src/army.js`）。「いま働いている発明」は `FS.active(s)` で見る。盤面だけを数えない
- `node tests/army.js 30`：軍の並べ方。同じ国力・同じ時代で、強い順のまま＜使い回す＜参謀に任せる＜自分で毎手1か所、の順に勝つこと。`python3 tests/field_ui.py /tmp` は5分野の画面。自動プレイの重点・制度は `tests/hands.js`
- `node tests/bonds.js 24`：型・増築・連携。どの型も作れて、1周で7つ前後見つかるのが目安
- `node tests/drill.js 30`：机上の戦。出した手数で必ず解けること
- `node tests/events.js`：選んだことが返ってくる出来事。どれも条件どおりに起きること
- 発明を足すときは、必ずいちばん最後（今は `data7.js`）の `src/data*.js` の末尾に（ほかの国の持ち物を番号で保存しているため）
- `node tests/trial.js 30`：試作。標準で、当てずっぽうは約100手、よく考える人は約50手、滅亡0が目安。`python3 tests/trial_ui.py` はその画面
- `python3 -m http.server 8123` の後、`python3 tests/early_ui.py`（先取りの画面）、`python3 tests/slots.py`（保存枠）、`python3 tests/sync.py`（端末間の保存）、`python3 tests/old_save.py`（世界の仕組みが無い古い周）、`python3 tests/monkey.py 1500 1`（無作為操作）、 `python3 tests/ui.py /tmp 130`：実際のボタン操作だけで最後まで遊ぶ

公開用の組み立ては `node tools/pack.js 出力先`（画像を1つにまとめる）。

AI合成と端末間の保存は claude.ai の Artifact 上でだけ動く。GitHub Pages などでは自動で隠れ、手作りの発明だけで最後まで遊べる。
