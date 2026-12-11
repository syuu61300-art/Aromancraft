# アロマンクラフト

ブラウザで遊べるブロックのゲームです。1つの HTML ファイルだけで動きます。

- **遊ぶ**: https://syuu61300-art.github.io/Aromancraft/
- **ダウンロードして遊ぶ**: `index.html` を保存して開くだけ

## 自動アップデート

GitHub Pages 版とダウンロード版は、自分で新しくなります。

1. ゲームを開いて少したつと、GitHub の `version.json` を見て、新しい版が出ているか調べます（そのあとは20分ごと）。
2. 新しい版があれば、ブラウザの中（IndexedDB）に保存します。
3. タイトル画面にいれば、すぐ新しい版に切り替わります。遊んでいる途中なら、タイトルに戻ったときに切り替わります。
4. 切り替わると「最新版に自動アップデートしました」と出ます。タイトル画面の左下に版（日付と時刻）が出ます。

ワールドや設定はブラウザに保存されているので、更新しても消えません。インターネットがないときは、保存してある一番新しい版で動きます。

## ソースと組み立て

| 場所 | 中身 |
|---|---|
| `src/00_head.html` | 画面の HTML と CSS |
| `src/boot_update.html` | 自動アップデートの起動役 |
| `src/[1-9]*.js` | ゲーム本体（番号順につなげます） |
| `src/89zt_names.js` | 表示名と @ID |
| `src/89zu_update.js` | 自動アップデート（ゲーム側） |
| `font/aroman-thin.woff2` | アロマン細字（`tools/make_font.py` で作成） |
| `build.py` | 組み立て |

```sh
python3 build.py           # index.html（claude.ai 用）と dist/aromancraft.html（自動アップデート版）
python3 build.py --github  # GitHub 用：index.html と version.json を自動アップデート版にする
```

`main` に `src/` などの変更が入ると、GitHub Actions（`.github/workflows/build.yml`）が組み立てて `index.html` と `version.json` を更新します。
