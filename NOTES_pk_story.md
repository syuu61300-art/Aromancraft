# 再開メモ（アスレMOD統合版＋ストーリーMOD）

## 済んだこと
- 11_icons.js: 新アイコン追加（flag, tower, inf, maze, race, ghost, star, starF, scroll, crown, light, key, lever, medal, play, lock, heart）
- 89l_athletic.js: 追加Mod行（XMOD_LIST/XMOD_CHANGE/athEntry/athModOn）を削除。150レベル本体はそのまま。
- 89za_pkcore.js（新規・未ビルド）: PK登録(pkDef/pkS/pkOn/pkOpt)、記録(pkRec/pkRecPut 'aro_pk')、SKIN_GHOST/SKIN_RIVAL、
  world.pk + generate ラッパー、pkIndex/pkPutIdx/pkSet、pkEnter/pkCleanup/pkStop/pkPlay/pkPut、
  pkLvBuild/pkCourse（athBuild を流用、最後は n=ATH_N+1 でGOAL）、pkDyn（ATH.L を3要素の窓に差し替えて athDynTick）、
  pkRunCourse（ev: hit/cp/goal）、pkCourseGround、人物 PKG/pkFig/pkFigTo（drawMarkers ラッパーで drawHumanoid）、pkPlates、
  ゴースト記録 pkRecStart/pkRecStep/pkGhostAt、HUD pkUI（telop/flash/big/prog/res）、pkResults、pkRestart、pkFireworks、
  athFlash→pkFlash、XMOD_TICK、pkGuard、MOD画面セクション pkBuildUI/pkSyncUI（#pk-sec、統合MODの下）。
  モード定義は M={id,name,icon,col,desc,opts,buttons|card+bind,rec(),play(arg),gen(w,c),tick(dt),stop(),restart()}

## 次にやること（89zb_pkmodes.js, 89zc_pktower.js など）
1. l150: play → athStart（PK/ST後始末して）。rec = aro_ath の best / lv。ボタン「続きから」「レベル1から」。
2. ta タイムアタック: 10コース（ATH_TABLEの行/ステップを組み替え）
   草原スプリント th0 [[1,0],[3,0]],[[6,0],[9,1]],[[2,0],[10,0]] / ジャングルの枝渡り th1 [[69,0],[5,0]],[[68,0],[23,0]],[[70,2],[4,0]] /
   砂漠の遺跡ダッシュ th2 [[31,0],[7,0]],[[35,0],[38,0]],[[36,0],[39,0]] / 雪山すべり th3 [[11,0],[14,0]],[[13,0],[18,0]],[[16,0],[15,0]] /
   海の飛び石 th4 [[41,0],[45,0]],[[42,0],[49,0]],[[44,0],[48,0]] / 荒野の岩場 th5 [[21,0],[26,0]],[[22,0],[65,0]],[[64,0],[104,0]] /
   キノコの森 th6 [[61,0],[63,0]],[[62,0],[73,0]],[[66,0],[67,0]] / 洞窟の闇 th7 [[51,0],[53,0]],[[55,0],[57,0]],[[52,0],[54,0]] /
   ネザーの溶岩橋 th8 [[103,0]],[[81,0],[36,0]],[[101,0],[37,0]] / 天空の回廊 th9 [[121,0],[123,0]],[[127,0],[120,0]],[[135,0],[131,0]]
   コースkは x=k*1200。3-2-1-GOカウント（PK.frozen）、CPで復帰、ゴールでベスト更新→ゴースト保存。メダルは長さから。
3. race 対戦レース: 3コース×強さ3（よわい3.4/ふつう4.4/つよい5.3 b/s）。ライバルは lv.cp + lv.path の点を順に移動、
   ジャンプ弧・たまに落下→最後のCPから。ゆらぎなしで決定的スケジュール。観客席つき会場。1位/2位、差を表示。
4. run 無限ラン: pkLvBuild を前方に順次追加（チャンク生成時に (cx+4)*16 まで先に作る）。難度は区間ごとに上昇、
   テーマ4区間ごと。落ちたら終わり。崩れる壁（なし/ゆっくり2.4/ふつう3.2/はやい4.0）が後ろのブロックを消す。夕焼けの雲海。
5. tower 天空の塔: 5ステージ×10階。ステージsは x=s*64、内側13×13（x X+1..X+13, z -6..6）、床 y0=12+f*10、屋上112。
   リング（壁から1マス内側、40マス）沿いに足場、最後の足場Fは y0+6、その先Lにはしご(y0+7..y0+10, 上の床に穴)、
   その先Sに支え柱(y0+7..y0+9)→上の階はSの上から始まる。はしご vars: f0=+x側に付く,1=-x,2=+z,3=-z。
   ステージ: 石→木と蔦→氷→ネザー(溶岩床)→天空(動く足場)。屋上の光で次の塔へ。記録: 最高階・クリアタイム、つづき。
6. maze ギミック迷宮: 部屋を x 方向に連結（共有の壁、扉 z=-1..0 高さ3）。レバー1本/3本の模様/感圧板ダッシュ/消える足場/
   ボタンの順番/上のボタン/暗闇の迷路/動く橋/2つのスイッチ/鍵の部屋/宝物の部屋。useSwitch と useBlock5 をラップ。
7. ストーリーMOD（89zd〜）: 『星をなくした島』5章。世界は保存しない生成ワールド（world.story）、進行と持ち物は localStorage。
   NPCは biped mob（skin追加、m.invul, m.npc）、interactMob ラップで会話。会話ウィンドウ・目標HUD・日記・章えらび。
8. テスト→公開（base 1795585073-0998）→ cp index.html aromancraft.html → SendUserFile → 日本語で報告（手順と時刻）。
- 14:37 ストーリーMOD込みで公開済み（version 1795585073-0998）

## 15:08〜 ストーリーMODを2つ追加（宇宙SF＋和風）
- 89zd: 複数の物語に対応（STORIES/ST_ORDER/stStory、world.story='sid:ch'、物語ごとの保存キー stKey、日記・エンディング・MOD画面カード）
- 89zg_stkit.js: 新しい人物の見た目と mob、ステップ部品（stgReach/stgTalk/stgBoss/stgFoes/stgCount）、stPick/stSparkle/stFollow/stLowG/stSeq、章の空の色
- 89zh_star.js『はるかな星の漂流者』、89zi_moon.js『月影の里』
- テスト: tests/tSTflow2.py <story> <ch>（10章とも最後まで通過済み）、tests/tST2.py <story> <ch> <stage> [views]
- 15:39 3つの物語で公開（version 1795588746-06e9）

## 23:40〜 1v1マップ4つ追加＋ダメージ演出
- 89zj_hitfx.js（新規）: 赤いフラッシュ（シェーダ: 光チャンネル x>2.45 で赤。hitFlash(k) in 75_model.js）、のけぞり（mobRoot の m.flinch / drawHumanoid の pose.kick=[角度,押しx,押しz]、hitKick(e)）、
  ノックバック＋小ジャンプ（mobHurt: vel=vel*0.25+dir*5.2, vy4.8, kbT→moveMob の k=0 / hurt: vel=vel*0.3+5.3, vy4.9, kbT0.2→操作 ctl*0.12）、
  血しぶき（HB_/HS_/HX_ 各素材のスプライト、hitBurst/hitDrip/hitDropFn→着地で床にしみ hitSplatFn、flat 粒子は rc/rs で回転）、素材 hitMat（骨・粘液・火花・氷・火の粉・霊・墨・木・水晶・石）、
  自分の視点のロール（viewRoll ラップ）、相手プレイヤー: 攻撃時 remoteHitFx（予測ノックバック r.tgt を1.35動かし holdT0.32 の間は受信位置を r.pend に保留、hopY）、
  状態ビット a&128（被ダメージ）→ remoteHurtFx。設定「血の表現」オン/オフ（オフ→白い火花）。
- 89zk_arenas.js（新規）: AR_MAPS（0城 1火山 2雪の砦 3空中庭園 4砂漠の遺跡）、genArena を arenaMap で振り分け（arMapGen→M.col）、
  arenaKeep（マップのブロックは採掘・爆発で壊れない。プレイヤーが置いたもの=world.edits だけ壊せる）、空/霧/バイオーム（雪が降る）/時刻、
  城メッシュは map0 のみ、空中庭園は y<G-14 で die('void')、ラウンド間は島の上に戻す、マップ選択UI（#mp-duel-map, settings.duelMap: 'random'|0..4）、
  'go' に am（マップ番号）、ランダムなら「もう一度」で別マップ、88_mp.js の ar = map+1。
- テスト: tests/tHit2.py, tDuelMaps.py, tDuelGuest.py, tMaps.py, tMenu.py
- 00:20 公開（version 1795620019-d560）

## 11/26 どこでもマルチ＋フレンド
- 89zl_mpx.js（新規）: ルームコード数字3けた（Online.genCode）、使用中なら別コード（mpHostRetry, RoomNet.host は 650ms 後に先客ホストがいれば「使用中」）、
  ワールド仕様 mpxSpec（k: w/st/pk/ath/ar、wt/wo、MODスナップ mods）→ ゲスト mpxEnter（同じ入口関数で同じ世界、MOD は mpxModApply で一時適用、
  saveSettings は元の設定を書く、quitToTitle で mpxModRestore）、ホストのワールドが変わると wv++ → ゲストは mpxFollow で追従（room は presence の ws/wv、PeerJS は world+sync を一斉送信）、
  ストーリー/アスレ/パルクールでの MP 解禁（mpLeave を MPX.keep で止める・ポーズのボタンを隠さない）、ゲストは stPut/athSaveP しない（MPX.guestWorld はタイトルまで）、
  「ルームを作る」→ 場所えらび画面 #mphost（マイワールド/新しいワールド/ストーリー/アスレ）、ゲストのポーズ「ワールドから出る」、mpxJoin(code,kind,{friend})、
  run/maze のシードは mpxSeedOr でホストのものに。
- 89zm_friends.js（新規）: フレンドコード6けた（localStorage aro_friends ＋ db data/users/<id>/friends に保存・墓標 rm で削除も同期）、
  ロビー＝claude.use('room') の名前空間そのものの presence {g:'aro',c,n,k,s,w,r,rk,j,p,img,rq,ok,jw,jt}、申請 rq → 承認 ok（双方申請なら即成立）、
  参加希望 jw → 相手が frHostFor で自動ホスト → r が出たら frGo、サムネイル 48×27 RGB332（thumbWanted ラップで描画直後に取る）、
  画面 #friends（左25%スキン・右75%ワールド）、タイトルとポーズに「フレンド」。オブジェクト名は FRN（70_game.js に FR がある）。
- 宣言: db {rules: [{path:"",read:"view",write:"owner"},{path:"data/users/{self}",write:"interact"}]}, user {}。
- テスト: tests/mockroom.js（room/db/user の代役、Python 中継）, frlib.py, tFriends.py, tFrJoin.py, tFrMod.py(2), tFrCode.py
- 08:54 公開（version 1795650840-fc4a、db/user 宣言済み）

## 11/26 自分で描くスキン
- 89zn_skins.js（新規）: スキン＝3枚の絵（前16×32・後ろ16×32・横8×32、部位は CSK_PARTS）。cskEncode/Decode（パレット＋ランレングス→base64、だいたい700文字）、cskHash。
  アトラスに 1+8 スロット（CSK.slots、SKIN_TILES の末尾、各26面 cu:true）を MODHOOK.tex で確保 → cskPaintSlot で面ごとに塗る（左側は横の絵の鏡像、上・底・体の横は絵から補う）、
  atlasCanvas も更新、uploadAtlas は次のフレームで。skinIdx()（自分）/ cskRemoteIdx(r)（ほかの人、LRU）。テンプレート5体＝SKINS 0〜4（SKIN_FACES から絵を作る）。
  保存: localStorage aro_skins ＋ db data/users/<id>/skins。着ているもの: settings.skin（テンプレート）/ settings.cskin（自分のスキンID）。
  マルチ: 状態に cs（ハッシュ）を毎回、sd（絵）を 2.5秒ごとに 0.38秒だけ（cskWire）。ロビーの presence にも cs/sd（フレンド一覧の顔）。
  画面: タイトル左下 #skin-ico（全身）→ #skins（3D・前・後ろ、テンプレート、マイスキン）→ #skined（ペン・ぬりつぶし・スポイト・左右おなじ・もどす/やりなおす・24色＋色えらび・テンプレートから描き直す・回る3D）。
  「キャラクター」ボタンも同じ画面へ。
- 75_model.js: st.cu のとき手足・体・頭の各面を別タイル（+x=右の横、-x=左の横、+z=後ろ、-z=前）。
- テスト: tests/tSkins.py, tSkEd.py, tSkMP.py
- 10:06 公開（version 1795655135-86dd）

## 11/26 持ち主だけのスキン＋画像から読み込む
- 75_model.js: 体の形 HG_CLASSIC / HG_SLIM（頭が小さく足が長い・首あり）/ HG_ALEX（腕が3ピクセル）。drawHumanoid は st.geo、一人称の腕は geo.fp。
- 89zo_vip.js（新規）: 持ち主だけのスキン。MODHOOK.tex で 'own' と 'rem' の2組（CSK_FACES＋neck、cu:true、geo:HG_SLIM）を確保、vipPaint で全面を16×16で描く。
  色の表 VIP_HAIR / VIP_JACKET は [名前, 暗, 中, 明]（描くときは slice(1)）。settings.vip（着ている）/ settings.vipo（髪 0-3 | ジャケット<<2 | メガネ<<4）。
  着られるのは claude.use('user').isOwner() が true の人。user が無い（ダウンロードしたファイル）ときは MOD を解除した人。
  マルチ: 状態に vi＝vipo+1（0＝着ていない）、ロビーの presence にも vi。着ているときは cs/sd を送らない。cskRemoteIdx は vi を先に見る。
  スキン画面に「あなただけのスキン」（持ち主のときだけ・髪/ジャケット/メガネ）。
- 89zn_skins.js: 画像から読み込む（Minecraft 64×64 / 64×32 / 128）。cskFromMC が各面を前F・後ろB・右S・左L(8×32)・上T(16×8: 0-7 頭の上、8-15 あごの下)に写す。
  2枚目の層（帽子・上着・そで・ズボン）は重ねて合成。古い形式は左手足＝右の鏡、帽子に透明が無ければ帽子なし。腕が細い（54-55,20-31 が全部透明）なら V.slim → HG_ALEX。
  色が多いときは cskQuantize（メディアンカット240色）。形式 v2: [2, flags(1 細い腕 | 2 左 | 4 上), パレット, ランレングス]。v1 も読める。
  T の向き: 頭の上は 列0＝左・行0＝前、あごの下は 列0＝左・行0＝後ろ（モデルのタイルのまま）。Minecraft では上も下も 列0＝右・行7＝前。
  エディタに「左」タブ（L があるときだけ）。
- テスト: tests/tVip.py（2人: 持ち主の画面・4方向・フレンド一覧）, tVip2.py（タイトル・一人称・三人称）, tImp.py（64×32・128・多色・サイズ違い・編集）
- 11:13 公開（version 1795659185-f986）

## 11/26 画像読み込みの強化＋黒フード
- 89zn_skins.js: 読み込みの流れ cskImportFile → cskReadPixels（PNG は自前の cskPNG: チャンク→DecompressionStream('deflate')→フィルタ解除→
  色タイプ 0/2/3/4/6・1〜16bit・tRNS。インターレースは null でブラウザへ。だめなら createImageBitmap → data: URL → blob: URL）
  → cskSkinSize（正方形なら64×64、2:1なら64×32、拡大されたもの・半端な倍率も中心で拾う）→ cskFromMC → cskQuantize → cskEncode。
  透明が1つもない画像（JPEG・背景つき）は、使われない左上の角 (2,2) の色を背景として透明あつかい。細い腕は 54-55,20-31 と 50-51,16-19 の両方が空き。
  カードは <label for="sk-file">（入力は画面外に1つ、display:none にしない）。accept なし（Android でダウンロードも選べるように）。
  画面が開いているときの貼り付け（paste）とドラッグ＆ドロップも。結果は #sk-imp に残す＋toast。
- CSK_BUILTIN: 画像から作った組み込みスキン（id 'b1'…、cskEntry が返す）。テンプレートの列に出る。黒フード＝送ってもらった 64×64（細い腕、フードは帽子の層）。
- テスト: tests/tImp2.py（Chrome・WebKit・iPhone、JPEG/黒背景/512/300/スクショ/貼り付け/ドロップ/黒フード）, tPng.py（自前PNG＝ブラウザと一致）,
  tImpWK.py, tImpSbx.py（sandbox＋CSP）, tBuiltinMP.py
- 12:15 公開（version 1795662934-3f7f）

## 11/26 画像スキンを立体の2枚目＋透明のまま
- 89zp_mcskin.js（新規）: 画像のスキンは 64×64 のテクスチャそのもの（V.mc）で持つ。cskMCParts（部位 [名, u, v, 幅, 高さ, 奥行き, 層]）、
  cskMCFaceRects（面の順は [+x右, -x左, 上, 下, 後ろ, 前]、上は左右上下反転、下は左右反転）。
  cskMCFromImage: 古い 64×32 は左手足を右の鏡で作る（ゲーム本体と同じ）、1枚目は不透明、2枚目は透明/不透明の2値、使わない所は消す、背景つき画像は (2,2) の色を透明に。
  保存形式 v4: [4, flags(1 細い腕), 色数, パレット, 64×64 の番号を PackBits 風に（<128 そのまま n+1 個、>=128 次の値を n-125 回）]。cskEncode/Decode/Clone をラップ。
  アトラス: スロットごとに16タイル（st.mcT）。cskPaintMC で部位ごとにタイルへ写す（タイルをまたぐ面＝体の底は最後のタイルの空きへ）。st.mcf に面の [タイル, x, y, w, h, 向き]。
  pushBoxF（面ごとにタイルの一部）、mcPart / mcLimb（2枚目は頭 0.5・ほか 0.25 ふくらませた箱、ひざ・ひじの内側は描かない）。描画は両面＋α<0.5 を捨てる（もとから）。
  一人称の腕もそで付き。cskDraw3DMC（画面の3D、2枚目は裏側も描く）。
  描く画面: 1枚目（体）/ 2枚目（服・フード）の切りかえ、2枚目に「けしゴム」、2枚目のときは体をうすく下に表示、ひと筆ごとに cskMCWrite で戻す（変わった画素だけ）。
- 89zm_friends.js: 参加希望を1秒ごとにも確認（frHostCheck）、ページを開いて12秒以内の希望も受ける（hostT:-1e9）。テストで3回に1回失敗していたのが直った。
- テスト: tests/tMC.py, tMCMP.py（5方向）, tMCEd.py（層・けしゴム・保存）, tGenBI.py（黒フード v4）, tSkMP_dbg.py
- 13:17 公開（version 1795666604-d83c）

## 12/03 対戦のつくり直し（ホストが状態を送り続ける）＋タイマン個人戦（飛び入りOK）
- 89i_duel.js の試合部分を書き直し。ホストが DM（ph 0待ち/1カウント/2戦闘/3合間/4決着, r 通し番号, r0 その勝負の最初, tl 残り0.1秒単位, ro 出場者, al 生存者, sc [id,勝ち,倒した数,名前], mi 勝負番号, w 勝者）
  を持ち、mpStateExtra() で自分の状態に ms として毎回のせる（88_mp.js sanitizeMS で検査）。全員 dmApply(ms) でそれに合わせる（マップ am もここで合わせる＝別マップのバグ対策）。
  各自の状態: hp, rd(今の回), dd(倒れた), sp(0戦闘中/1観戦=見えない/2落下・合間など当たらない), kb(倒した人)。
  メッセージは 'hit'{to,d,c,h,s} と 'dead'{r,by} だけ（送り主 f=myNetId()）。ホストは dead をメッセージでも状態(dd)でも受ける。
- myNetId(): 共有ルーム=RoomNet.myPeer、PeerJS=ホスト 'host'／ゲスト Online.myId。
- 1v1: 2人で3本勝負。3人目以降は観戦。相手が変わったら新しい勝負（DM.pair）。もう一度=dmRematch（ランダムならマップも変わる）。
- 個人戦: 何人でも。試合中に入った人は観戦（飛べる・見えない・手ぶら）、次の試合から出場。最後の1人が勝ち（180秒で体力の多い人）。合間5秒。
  スタート位置 dmSpawn(i,n,r): 円（半径22）に均等、回ごとに回転・並びはシャッフル。1v1 は従来どおり x=±22.5。
- 装備 duelLoadout: スタイル8種（剣士・斧使い・槍使い・弓使い・クロスボウ使い・トライデント使い・メイス使い・忍び）×等級（ふつう62/レア24/エピック11/伝説3%）。
  メインは必ず攻撃力5以上。強い武器ほど防具が少ない。レア以上は画面に表示。
- スマホの弓・トライデント: 溜めるときは画面の真ん中に飛ぶ（charge.center）、溜め中は照準を表示（body.aimc）、人に向けて長押ししても溜める。
- 影の真珠: pearlLand（当たった所からいちばん近い空き。下がる・後ろに引くを優先、上るのは高コスト）、1秒のクールダウン、ほかの人にも飛ぶのが見える（PROJ_KINDS pearl/snow）。
- ラグ: PeerJS 60ms・共有ルーム 70ms ごとに送信。相手の位置は速さから0.2秒先まで予測（壁の中には予測しない）、追従も速く。スキン画像の送信は6秒に0.25秒＋新しい人が来て4秒。
- テスト: tests/tDuelReal2.py（1v1 全試合＋もう一度）, tFFA.py（3人・途中参加）, tDuelLeave.py, tPvP.py（剣・矢）, tFix.py（真珠・スマホ弓・装備の確率）, tFFAm.py（スマホ表示）, tMenu.py
- 02:04 公開（version 1796231053-dc58）

## 12/03 朝 矢印キーで視点・フレンド(PeerJS)・個人戦の空中待機・超軽量モード
- 70_game.js: KEY_ACTIONS に lookUp/lookDown/lookLeft/lookRight（矢印）。移動から矢印を外す（keysV 3 の移行、ほかの操作に使っていれば残す）。
  89zq_lite.js の XMOD_TICK で回す（押し続けると速くなる・感度に比例）。
- 89zm_friends.js: claude.ai の共有ルームが無いとき（ダウンロード版・自分のサイト）は PeerJS でフレンド同士を直接つなぐ（FLP: id 'aromancraft-fr-<コード>'、
  フレンドと申請先に3秒ごとに接続を試す、つながった相手と presence を送り合う＝共有ルームの onPeers と同じ形）。FRN.peerLobby のとき
  フレンドのためのホストも参加も PeerJS（frHostFor kind peer、frGo に kind）。同じコードの別タブは出ていく接続だけ。
  テスト: tests/tFrPeer.py（ローカルの PeerJS サーバー /home/claude/peersrv/srv.js 127.0.0.1:9000/myapp、Peer を差しかえ）。
- 89i_duel.js: 待ち(ph 0)のあいだ ro=いる人全員（1v1 は先の2人）。全員それぞれのスタート地点で空中に固定（観戦にしない）。
- 89zq_lite.js（新規）: settings.lite。xmodOn/realOn を false、perfOn を true、curRD()=最大3、解像度の上限1、streamChunks はカメラの前（横の視野＋0.75rad）だけ作り、
  視野＋0.45rad だけメッシュ化（まわり1.5チャンクはいつも）。右上に「超軽量」。設定に行を追加（s-lite-on/off）。
- テスト: tests/tArrowLite.py, tFFAwait.py
- 09:14 公開（version 1796256889-d586）

## 12/03 午前 対戦マップを5つ追加（全10マップ）
- 89zk_arenas.js AR_MAPS 5〜9: 桜の神社(arShrine, torii)・ジャングルの遺跡(arJungle, jungle)・港の倉庫街(arHarbor, anchor)・
  ネザーの要塞(arNether, portal)・エンドの浮島(arEnd, endIsle)。どれも半径34の床・低い壁・バリア、x・z とも左右対称（ネザーは色だけ左右で真紅/歪み）。
  スタートの輪（半径19.5〜24.5）には水・溶岩・高い物を置かない。外の景色つき（山と五重塔／川とピラミッド／海・貨物船・灯台・倉庫／溶岩と要塞の橋／浮島）。
- マップの新しい項目: rain（ジャングル 0.3）、fx（petal 花びら・firefly ホタル・spore 胞子 赤/青・spark 紫の火花。超軽量では出さない）、
  skyDim（空の描き方: ネザー=1、エンド=2。80_render.js / 82_real.js の uDim は skyDim() から）。
- dmSpawn をラップ: 地図の設計図（M.col）から列のいちばん上を調べ（arColTop）、水・溶岩・サボテン・マグマ・奈落・高い所なら輪にそって
  0.05rad ずつ（半径±1.5も）ずらす（arSpotOK、AR_SPOTS にキャッシュ）。どの端末でも同じ結果。空中庭園の個人戦で奈落に落ちる問題も直った。
  2〜8人×9回: 全マップで悪い場所0、いちばん近い2人でも12.7ブロック以上離れる。
- 11_icons.js: torii, jungle, anchor, portal, endIsle。
- テスト: tests/tNewMaps.py（各マップの撮影＋スタート位置）, tSpawnAll.py（全マップのスタート位置）, tFFA_map.py <マップ番号>（3人個人戦）, tMenuMaps.py
- 10:26 公開（version 1796261189-461a）

## 12/03 午後 個人戦をキル数先取に・復活・観戦の選択・マップ切り替え・パール修正
- 89i_duel.js（個人戦）: 先にキル目標（settings.ffaKills 5/10/15/20/30、既定15）に届いた人の勝ち（dmFfaWin → ph4、12秒後に次の試合 dmFfaNext、
  ホストは「すぐ次の試合へ」dmNextNow）。settings.ffaRespawn（既定オン）: 倒されても5秒で復活（89zr_ffa.js dmRespawn）、試合中に入った人は3秒後に参加。
  オフなら従来のラウンド制（最後の1人でラウンド終了、キルは試合をまたいで加算）。復活ありの試合は15分で打ち切り（キル最多の勝ち）。
  倒れた記録は命の番号つき（state lf・'dead' の lf、キー id:lf）で1回だけ数える。sc は [勝ち,キル,名前,倒された回数]。ms に kt/rs/mr。
  マップ: settings.ffaMapRot（既定オン）なら2〜3試合（ラウンド）ごとに別のマップへ（dmMapTurn、dmStartRound の中）。
- 89zr_ffa.js（新規）: 復活（リングの12か所から相手から一番遠い所、AR.G+10 から落ちる、2.5秒無敵、新しい装備）。
  観戦: specMode を使う（壁・人をすり抜け・何もさわれない）。自由に動く＝アリーナ内（半径33.4、高さ G-6〜G+48）に閉じこめる。
  プレイヤー観戦＝相手の後ろ3.6・上0.95 から同じ向きで追う（◀▶/Q E/←→/クリックで切り替え）。モードを選ぶと自動復活は止まり、R（ボタン）で復活（数え中なら予約）。
  下の観戦パネル（スマホ縦は画面の53%の高さ）。ルール: マルチプレイ画面のマップの下と、試合中の設定画面（個人戦ルームのときだけ、ホスト以外は押せない）。
  右上のモード名は「観戦中」。
- 80_render.js: 観戦中は手のメッシュを空にする（前の装備が画面に残っていた）。
- エンダーパール（影の真珠）: スマホで長押しすると掘る動作になっていた → 長押しで指の方向へ投げる（85_ui.js touchTick）、空をタップしても投げる（74_weapons.js isThrowItem → isTapUse）。
- 11_icons.js: skull。
- テスト: tests/tFFA2.py（3人・復活・途中参加・観戦2種・5キルで終了・マップ切り替え・ラウンド制・ゲストの設定）, tPearl2.py（右クリック・長押し・タップ）
- 14:16 公開（version 1796274997-0e0a）

## 12/04 マウスの視点操作のバグとラグ
- 85_ui.js: ポインタロックを raw 入力（requestPointerLock({unadjustedMovement:true})）で取る（lockCanvas）。未対応なら普通のロックに戻す
  （そのときの pointerlockerror を「ロックできない環境」と数えない: MLOOK.retrying、エラー判定は80ms遅らせる）。
  設定「マウスの動き: そのまま／パソコンの加速あり」（settings.rawMouse、既定 そのまま）。
  mousemove: ロック直後60msの移動は捨てる（カーソル位置からの跳び）、ふだんの動きの中の1回だけの異常な跳び（平均×6+500px超）は捨てる（本当の速いフリックは2フレーム目から通る）。
  ドラッグ視点（ロックできない環境）: 6px未満の動きもためておき、ドラッグと分かった瞬間にまとめて回す。
- 90_main.js streamChunks: 1チャンクの作成/メッシュにかかる時間を移動平均（STREAM.cost）で見積もり、残り時間に入らないなら次を始めない
  （予算ぎりぎりで次のチャンクを始めてフレームが長くなり、歩く・振り向くときにカクついていた）。プレイ中の予算 6→5ms。
  超軽量モード: 視線の方向が先。すぐ周り（2チャンク以内）の後ろと横だけ、手があいたときに3フレームに1個ずつ作る（振り向いた瞬間にまとめて作って固まるのを防ぐ）。
  計測（tests/tLookPerf.py lite、振り向き中）: streamChunks 最大 37.7ms → 12.7ms、平均 2.4 → 1.2ms。
- テスト: tests/tMouse.py（ロック・raw の切り替え・200pxで正しい角度・3000pxの1回の跳びは無視・速いフリックは通る）, tLookPerf.py
- 12:05 公開（version 1796353520-8b26）

## 12/04 昼 「マウスで視点を動かすと1秒前の視点に戻される・横に動かせない」
- ゲーム側で yaw を戻すコードは無いことを確認（tests/tMouse2.py: 1人・個人戦待機・戦闘中に4秒間マウスを動かし続け、0.1秒ごとの yaw に戻りなし）。
- 原因: マウス固定中、ブラウザは隠れたカーソルを画面の中央へこっそり戻す。環境によってはその戻しを「手の動き」として報告し、
  前回の戻しからの移動ぶん（約1秒ぶん）を逆向きに1回で送ってくる → 視点が1秒前に戻る。横の動きは画面の端に早く届くので横が特に戻る。
- 対処（85_ui.js mlookAccept/mlookMove）: 直近3秒の動きを記録し、「いつもの1歩の10倍以上・100px以上・最近の動きと逆向き・0.15〜3秒前の位置にほぼ戻る」1回の動きを捨てる。
  捨てた直後0.12秒は判定しない（本物の速いフリックは2歩目から必ず通る）。pointermove + getCoalescedEvents で1フレーム内の細かい動きを1つずつ判定（合計が合うときだけ）。
  F3（デバッグ表示）に「視点の戻りを補正 n回」。
- テスト tests/tSnap.py: 1秒の旋回のあとの戻り・上下つきの戻り・0.5秒ごと2回 → すべて捨てる。ゆっくりの振り返し・同じ向きのフリック・止まった所からのフリックは全部通る。
  1歩で300pxの振り返しフリック（1フレーム1イベントの場合）は最初の1歩だけ捨てられる（実際のマウスは1フレームに何歩も来るので普通は起きない）。
- 12:39 公開（version 1796355557-71b6）

## 12/04 午後 PC超軽量モード（設定、パソコンだけ）
- settings.pcLite（スマホ・タブレットでは行ごと非表示 .pc-only、pcLiteOn() も false）。liteOn()=超軽量 or PC超軽量（curRD/MOD/シェーダー/視線方向チャンク/アリーナの空中演出）。
- 追加で止めるもの: パーティクル（毎フレーム空に）、雨や雪（pushWeather）、雷の光、空の描画（fogCol で塗りつぶし）、丸い影（buildBlobs）、
  視点の揺れ・横揺れ・画面の揺れ、ダッシュと弓のFOV変化、手の振り・持ち替えの動き、人と動物の歩く動き（drawHumanoid の pose、mob の walkAmp=0）、
  水と溶岩の流れ（uTime=0）、タイトル画面の回転、メニューのCSSアニメーション/トランジション/ぼかし。解像度は CSS ピクセルの 0.5（pixelated）。
- 計測（ソフトウェア描画 1280x720・雨・描画距離6）: 1フレーム 普通 162ms → 超軽量 97ms → PC超軽量 51ms。tests/tPcLite.py
- 13:10 公開（version 1796357419-2795）

## 12/04 午後 「リアルMODが全部使えない・暗証番号（暗号）の画面が出ない」
- 原因: 超軽量／PC超軽量がオンだと realOn()/xmodOn() は false（仕様: その2つのモードはModをすべて止める）。なのにMod画面は「リアルMod オン」のまま何も言わず、
  暗号は一度入れると覚えているのでタイトルの mod ボタンは暗号画面を飛ばしてMod画面へ行く → 壊れたように見えた（暗号画面は未解除なら今も出る: tests/tModLock.py で確認）。
- 対処（89zq_lite.js）: Mod画面の上に「いま○○超軽量モードがオンなので…すべて止まっています」＋「○○を切ってModを使う」ボタン（liteOffForMods: lite も pcLite も切る）。
  mod-info もその説明に。タイトルの mod ボタンの横に「Mod停止中（○○）」。リアルModの「オン」を押したときもトーストで理由を出す。
- テスト tests/tModLite.py
- 13:50 公開（version 1796359824-60cf）

## 12/04 午後 フォントを細く作り直し「アロマン細字（AromanThin）」
- tools/make_font.py: DotGothic16（SIL OFL 1.1、npm @fontsource/dotgothic16 の woff2）を元に、16ドットの点の並びを2倍細かいマスに描き直す
  （点は1マス、となりの点とは1マスでつなぐ）→ 線の太さが半分。ピクセルの境界をなぞって輪郭にする。ゲームで使う文字＋かな・英数・記号 1350字、woff2 84KB。
  フォント内の name に元の著作権表示と OFL 全文。作り直すときは: cd /tmp/fontsrc && npm pack @fontsource/dotgothic16 && tar xzf ... → python3 tools/make_font.py
- build.py: font/aroman-thin.woff2 を base64 で 00_head.html の %FONT_THIN% に埋め込む（外部の読み込み不要）。
- 00_head.html: --ui-font の先頭を AromanThin に（無い字は DotGothic16 へ）。body に -webkit-text-stroke:.2px（小さい字が薄くなりすぎないように）。
  ロゴの立体の影を 4px 刻み → 2px 刻みに（細い字に合わせる）。
- 14:02 公開（version 1796360568-bd6b）

## 12/04 14:2x ロゴの色: 1文字1ブロック（草・石・木材・砂・レンガ・水・アメジスト・ダイヤ）、彩度0.30・明るさ0.68でそろえ、影は同じ色の濃い版。version 1796360568後継
- ロゴ: 1文字ずつ同じ幅の箱に入れ、実際の線の左右の端から中心を出してそろえた（ズレ修正）
- ロゴ: 89zs_logo.js 各文字=その色の全ブロックのテクスチャのパッチワーク（緑31・灰62・茶78・砂29・赤24・青14・紫17・青緑18種）、45%平均色寄せ＋saturate(.72)、影は drop-shadow
- ロゴ: 模様をやめ、各文字=その色の全ブロック（1回ずつ）の平均色を明るさ0.68・彩度0.2〜0.34にそろえた一色。text-shadow に戻してズレなし

## 12/10 金リンゴ・空腹・落下ダメージ
- 金リンゴ: 満腹度+4、再生能力II 5秒（1.25秒ごとに+1）、衝撃吸収I 2分（黄色いハート2つ、赤より先に減る）。黄色いハートを HUD の赤いハートの上の段に表示（85_ui.js STAT.yFull/yHalf）。
- 消耗度（70_game.js）: 何もしない・歩く 0（毎秒0.012の減りを削除）、ダッシュ 0.1/m（地上）、ダッシュジャンプ 0.2/回、普通のジャンプ 0.05/回。消耗度4で満腹度（または隠れ満腹度）−1。
- 落下ダメージ: floor(落ちた高さ − 3)（最高点から、着地の1フレームも数える）。歩いて4→1、5→2、22→19、23→20（即死）。ジャンプ(+1.25)して3→1、4→2、5→3、22→20。tests/tGold.py で表のとおり確認。
- 00:18 公開（version 1796829482-ddc8）

## 12/12 フレンドの修正（申請が届かない・承認できない・入れない）
- 原因: ページは claude.ai の共有ルームか PeerJS の「どちらか一方」でしか会わなかった。claude.ai で開いた人とダウンロード版の人（またはページが共有されていなくて
  claude.ai で開けない人）はお互いに見えず、申請も承認もワールド参加もできなかった。
- 89zm_friends.js frLobbyInit: 共有ルームと PeerJS を同時に使う（FRN.nets、ピアは 'r:'/'p:' 付きで保存、q.via）。presence は両方へ。
  ワールドを開く方法は来る人の聞こえ方に合わせる（frHostFor: via==='r' ならルーム、ほかは PeerJS）。参加できるかは frCanReach(rk)。
  どこにいても申請が届いたらトースト。tests/tFrMix.py（ルームあり＋なし: 申請→画面の承認ボタン→ワンタップで参加）。
- 03:45 公開（version 1797014718-3bc0）

## 12/12 表示名・@ID・自動アップデート
- src/89zt_names.js: マルチプレイ／フレンドを押すと、表示名がまだなら名前の画面（#namescreen）。保存（settings.nameOK）で次からは出ない。
  @ID は romaId(よみ||表示名)：かな・英字→ローマ字、先頭大文字（アロマン→Aroman、けい→Kei）。漢字だけの名前は「よみ」が必要。
  フレンドには自分だけの呼び名 f.a（ペンのボタン）。@ID はいつも名前の下（.uid）。名札にも出る（sendPos の u / fc）。
- 自動アップデート: build.py が index.html（claude.ai 用、ふつう）と dist/aromancraft.html（自動アップデート版）と dist/version.json を作る。
  自動アップデート版は src/boot_update.html の起動役が先に IndexedDB "aroman-update" の新しい版を見る。ゲーム本体は type="text/x-aroman" で止めてある。
  src/89zu_update.js が GitHub raw の version.json を見て、新しければ index.html を取って保存 → タイトル画面で再読み込み。
  GitHub: syuu61300-art/Aromancraft の index.html = dist/aromancraft.html、version.json = dist/version.json。

## 12/12 午後 ボイス・招待・共有モブ・1日15分
- ボイス: V／マイクボタン 1回でオン・もう1回でオフ（オンの間は声を出すと送る）。マルチ中の V は視点を変えない（F5）。
- スマホの移動は初期設定スティック（settings.mc2 で一度だけ切替）。
- 招待: src/89zv_invite.js。presence の iv/ivt（3分）。相手に #fiv-card。招待した人は「入れる」オフでも入れる（fivHostFor）。
- 共有モブ: src/89zw_mobsync.js。ホストだけがモブを動かす。いちばん近いプレイヤーを狙う（msySwapIn で player を差し替え、hurt はそのゲストへ 'h'）。
  5回/秒 'mob' {k:'s'} でゲストに近くのモブと弾。ゲストの攻撃は {k:'x'} でホストへ、倒した人にドロップ。ホストの読み込み範囲外のゲストは自分のモブ。
  ルームの話題 'mob' を追加（declare_capabilities）。時刻もホストに合わせる。sendPos に dz（倒れている）。
- 1日: dayAdvance（70_game.js）。夜明け0.97→朝8分→0.20→昼2分→0.42→夕方1分→0.53→夜4分。settings.day 既定15（12だった人は一度だけ15）。
