---
title: "【OpenStreetMap】Nominatimをラズパイ４に構築してみた"
date: 2026-10-06
draft: false
slug: "openstreetmap-nominatim-raspberry-pi-4-setup"
keywords: ["openstreetmap", "nominatim", "raspberry-pi", "swap"]
---

最近、[ハイウェイピック](https://chiketools.com/highway-pick/)というアプリをリリースしたのですが、
住所や施設名から緯度・経度を取得するジオコーディング機能を、
Google Maps Geocoding APIを使って実装していました。
ただ、リクエスト数が増えるとコストがかかるため、
OpenStreetMapのデータを利用できるオープンソースのジオコーダー「Nominatim」を構築し、
ジオコーディング機能を「Nominatim」に移すことで低コスト化を行いました。
この記事では、「Nominatim」の構築について書いていきます。

<!--more-->

## 今回の環境
今回使用した環境は以下です。

- Raspberry Pi 4(4GB)
- ストレージ: USB SSD 約500GB
- Docker: 29系
- アーキテクチャ: arm64

## 構築の流れ
以下流れで構築を進めていきました。

1. SSD上にswap作成
2. 関東のOSMデータを格納
3. DockerでNominatimを起動
4. APIの動作確認

### SSD上にswap作成
OSM（OpenStreetMap）データのインポート時にはそれなりにメモリを使用します。
今回の環境ではメモリが4GBしかないため、念のため8GBのswapをSSD上に作成しました。
（AIに念のためswap作っとけと言われました。）

##### 1. 8GBのswapファイルを作成
```bash
sudo fallocate -l 8G /swapfile
```
fallocate は、指定したサイズのファイル領域を確保するコマンドです。
（自分は今回初めて知りました。。）

##### 2. swapfileの権限を設定
```bash
sudo chmod 600 /swapfile
```
600では以下のような設定となります。
- 所有者: 読み取り・書き込み可能
- その他: アクセス不可

##### 3. swapfileをswapとして初期化
```bash
sudo mkswap /swapfile
```
mkswap は、指定した領域をLinuxのswapとして使える形式に初期化するコマンドです。
（自分は今回初めて知りました。。）

##### 4. swapを有効化
```bash
sudo swapon /swapfile
```
swapon を実行すると、先ほど作った /swapfile が実際にswapとして使われるようになります。
（自分は今回初めて知りました。。）

これでswap作成は完了です。以下コマンドを実行して「Swap:8.0Gi」みたいに表示されれば成功です。
```bash
free -h
```

おまけで以下もやっておきました。
##### 5. 再起動後もswapを有効
```bash
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```
再起動するとswapの有効化が消える可能性があるので、/etc/fstab にswapの設定を書き込みます。
/etc/fstab は、Linux起動時に
- どのディスクを
- どこへ
- どういう形式で
- マウントするか
などを定義するファイルです。
今回のコマンドで配下のような意味があります。
- /swapfile  → 使用するswapファイル
- none       → マウントポイント不要
- swap       → swapとして扱う
- sw         → swap用オプション
- 0 0        → dump/fsckの対象外

##### 6. swapの優先度を下げる
```bash
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-nominatim.conf
sudo sysctl --system
```
Linuxには、RAMにまだ余裕がある段階からswapを使うのか、
それともRAMをなるべく使い切ってからswapへ逃がすのか
を調整する vm.swappiness という設定があります。
今回は**vm.swappiness=10**としています。
値を低めに設定することで、swapよりもRAMを優先的に使うようになります。
```bash
/etc/sysctl.d/99-nominatim.conf
```
**/etc/sysctl.d**配下にconfファイルを作成することによって、
再起動後も優先度の設定が適用されます。

### 関東のOSMデータを格納
今回は環境が低スペックなこともあるため、まずは関東のデータだけ構築することにしました。
（AIから一旦そうしとけと言われました。）

まずはGeofabrikで配布されている関東地方のPBFデータを保存します。
使用したファイルは以下です。
**kanto-latest.osm.pbf**
サイズは約488MBでした。
保存先は、
```bash
/opt/nominatim/data
```
としました。

PostgreSQLのデータもSSD上へ永続化するため、
```bash
/opt/nominatim/postgres
```
を用意しました。

### DockerでNominatimを起動
Dockerイメージには以下を使用しました。
**mediagis/nominatim:5.3**
Raspberry Piなのでarm64で動作します。
メモリ4GBという制約があるため、PostgreSQLやGunicornの設定も少し控えめにしました。
主な設定は以下です。
（スレッド数を1にしたり、使用するメモリ率を下げたり、Gunicornのワーカー数を下げたり。。）
```bash
THREADS=1
POSTGRES_SHARED_BUFFERS=512MB
POSTGRES_AUTOVACUUM_WORK_MEM=256MB
POSTGRES_MAINTENANCE_WORK_MEM=512MB
POSTGRES_WORK_MEM=16MB
POSTGRES_EFFECTIVE_CACHE_SIZE=2GB
GUNICORN_WORKERS=2
```
コンテナは次のような形で起動しました。
```bash
docker run -d \
  --name nominatim \
  --restart unless-stopped \
  --shm-size=1g \
  -p 127.0.0.1:8090:8080 \
  -v /opt/nominatim/data:/nominatim/data \
  -v /opt/nominatim/postgres:/var/lib/postgresql/16/main \
  -e THREADS=1 \
  -e IMPORT_STYLE=full \
  -e IMPORT_WIKIPEDIA=false \
  -e POSTGRES_SHARED_BUFFERS=512MB \
  -e POSTGRES_AUTOVACUUM_WORK_MEM=256MB \
  -e POSTGRES_MAINTENANCE_WORK_MEM=512MB \
  -e POSTGRES_WORK_MEM=16MB \
  -e POSTGRES_EFFECTIVE_CACHE_SIZE=2GB \
  -e GUNICORN_WORKERS=2 \
  -e WARMUP_ON_STARTUP=false \
  -e PBF_PATH=/nominatim/data/kanto-latest.osm.pbf \
  -e REPLICATION_URL=https://download.geofabrik.de/asia/japan/kanto-updates/ \
  mediagis/nominatim:5.3
```

### APIの動作確認
まずヘルスチェックを行いました。
```bash
curl -i http://127.0.0.1:8090/status
```
結果は、
```bash
HTTP/1.1 200 OK
```
となり、Nominatim自体は正常に動作していることが確認できました。

次に「東京駅」を検索してみます。
```bash
curl -i -G http://127.0.0.1:8090/search \
  --data-urlencode 'q=東京駅' \
  --data-urlencode 'format=jsonv2' \
  --data-urlencode 'limit=1'
```
レスポンスには緯度・経度が返ってきました。
```bash
lat: 35.6817442
lon: 139.7656383
```
これで、Raspberry Pi上のNominatimからジオコーディングできることを確認できました。

#### 日本の住所検索では少し注意が必要
Nominatimを試していて分かったのですが、OpenStreetMapのデータ状況によっては、
日本の細かい住所まで検索できないケースがあります。
例えば、
**東京都千代田区丸の内1丁目9-1**
を検索したところ、結果は、
**[]**
でした。
一方、
**東京都千代田区丸の内一丁目**
までなら検索できます。
つまり、Nominatimだけで日本の「丁目・番・号」レベルまで確実に検索するのは難しそうです。

もう一つ気になったのが**東京駅**の検索結果です。
結果そのものは返ってきましたが、OSM上の分類を見ると、
```bash
category: highway
type: footway
addresstype: road
name: 東京駅
```
となっていました。
つまり「東京駅」という名前には一致しているものの、
選ばれたオブジェクトは駅そのものではなく、周辺のfootwayでした。
（駅だからtypeはstationになるはず。。）

## おわりに
今回は「Nominatim」を構築してみました。
AIに助言をもらってだいぶ保険をかけての構築でしたが、保険を掛けた効果はあったんですかね？
まあ、とりあえず構築できてよかったです。
ただ、検索結果にはいろいろと不満があるので、実際にアプリに取り込む前にいろいろ改善が必要そうです。。