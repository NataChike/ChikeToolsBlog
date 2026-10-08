---
title: "【ABR Geocoder】ラズパイ4に構築して東京都の住所を検索してみた"
date: 2026-10-08
draft: false
slug: "abr-geocoder-raspberry-pi-4-setup"
keywords: ["abr-geocoder", "raspberry-pi", "docker"]
---

以前、Raspberry Pi 4上にNominatimを構築しました。
Nominatimで住所から座標に変換をすることができましたが、
以下のような「丁目・番・号」レベルまでの細かい住所は検索ができませんでした。
**東京都千代田区丸の内1丁目9-1**
そこで今回は、デジタル庁のアドレス・ベース・レジストリを利用できる
「ABR Geocoder」を構築してみたいと思います。

Nominatimを構築した記事は↓
[【OpenStreetMap】Nominatimをラズパイ４に構築してみた]({{< relref "openstreetmap-nominatim-raspberry-pi-4-setup" >}})

<!--more-->

## 今回の環境
今回使用した環境は以下です。

- Raspberry Pi 4(4GB)
- ストレージ: USB SSD 約500GB
- Docker: 29系
- アーキテクチャ: arm64

## 構築の流れ
以下流れで構築を進めていきました。

1. ABR Geocoderのソースコードを取得する
2. 環境構築
3. 東京のデータをインポート
4. DuckDBを構築
5. APIの動作確認

### ABR Geocoderのソースコードを取得する
ABR Geocoderは、デジタル庁が公開しているアドレス・ベース・レジストリを利用するジオコーダーです。
今回はGitHubからクローンしてソースコードを取得しました。
ソースコードの配置場所は以下です。
```bash
/opt/abr-geocoder
```
以下コマンドを実行して取得します。
```bash
cd /opt
sudo git clone https://github.com/digital-go-jp/abr-geocoder.git
```
これからいろいろと操作するので、権限回りも設定しておきましょう。
```bash
sudo chown -R $USER:$USER /opt/abr-geocoder
```
以降は**/opt/abr-geocoder**内で作業を行うので、移動しておきましょう。
```bash
cd abr-geocoder
```

### 環境構築
クローンが完了したら.envファイルを作成します。
クローンしてきたディレクトリの中に.env.exampleがあるはずなので
それをコピーします。
```bash
cp .env.example .env
```
.envファイルを編集します。
```bash
vi .env
```
既に値が入っているものは基本的にはそのままでOKですが、
以下項目については設定をしておきます。
```bash
DB_PASSWORD=<お好みのパスワード>
ABRDB_PREF=13
ABRDB_CATEGORY=rsdtdsp
ABRDB_POS=true
```
以下補足です。
- ABRDB_PREFは取得したい都道府県のデータを指定します。今回は東京都のデータのみ利用したいので13を指定します。（理由は後述）全国のデータを取得したい場合はデフォルトのallでよいです。
[都道府県コード](https://github.com/digital-go-jp/abr-geocoder/blob/main/abrdb/README.ja.md#%E9%83%BD%E9%81%93%E5%BA%9C%E7%9C%8C%E3%82%B3%E3%83%BC%E3%83%89)
- ABRDB_CATEGORYでrsdtdspを指定すると住居表示データを利用するようになります。
- ABRDB_POSでtrueを指定すると緯度・経度の情報を取得できます。

.envファイルの設定ができたら、以下コマンドを実行してビルドしておきましょう。
```bash
docker compose build abrdb_app abrg_app
```

### 東京都のデータをインポート
次に、東京都のアドレス・ベース・レジストリデータを準備します。
例のごとく、環境が低スペックなので、
いきなり全国ではなくいったん東京のデータだけインポートします。
まずはデータの保存先であるPostgreSQLを起動します。
```bash
docker compose up -d postgres
```
次にデータベースを初期化します。
```bash
docker compose run --rm abrdb_app init \
  --pref 13 \
  --category rsdtdsp \
  --pos \
  --force
```
上記コマンドのオプションに関しては、先ほどの.envファイルの説明とほぼ同様です。

次はいよいよ東京都のデータをインポートします。
```bash
docker compose run --rm abrdb_app import
```
インポートが完了したらデータが入っているか確認をしておきましょう。
まず以下コマンドで住居データの件数を確認できます。
※.envファイルでDBユーザ名とDB名がデフォルトの場合
もし、自分で設定していたら以下部分を変更してください。
- ２行目のpostgres→自分が設定したDBユーザ名
- ２行目のabrdb→自分が設定したDB名
```bash
docker compose exec postgres \
  psql -U postgres -d abrdb \
  -c 'SELECT COUNT(*) FROM mt_rsdtdsp_rsdt_unified;'
```

### DuckDBを構築
PostgreSQLに東京都のデータが入ったら、
実際に検索に使用するDBであるDuckDBを構築します。
DuckDBは、大量データの検索・集計などを得意とする組み込み型データベースです。
ABR Geocoderでは検索用キャッシュとして使用されています。

DuckDBの構築は簡単です。以下コマンドを実行するだけ。
```bash
docker compose run --rm \
  -e ABRG_CACHE_MEMORY_LIMIT=1GB \
  abrg_app cache build
```
※自分は環境が低スペックなので構築時に利用するメモリの上限を1GBに設定していますが、
それぞれの環境に合わせて設定してください。

DuckDBの構築が完了したら以下コマンドを実行してキャッシュ情報を確認します。
```bash
docker compose run --rm abrg_app cache info
```

東京のデータのみの場合は以下の結果になりました。
```bash
File size: 約76MB

cache_pref: 47
cache_city: 62
cache_machiaza: 5940
cache_rsdtdsp: 1853438
```
※**cache_pref: 47**となっていますが、全国のデータを取り込んでいるわけではないです。都道府県のマスタを作成しただけです。

### APIの動作確認
DuckDBの構築ができたので、いよいよABR Geocoder APIを起動します。
```bash
docker compose up -d abrg_app
```

curlコマンドを実行して実際に住所を検索してみましょう。
```bash
curl -sG http://127.0.0.1:3000/geocode \
  --data-urlencode 'address=東京都荒川区東日暮里6丁目44番12号'
```
※上記住所はAIが例で出した住所であり、特に意味はないです。。

実行結果の一部抜粋です！
```bash
{
  "geometry": {
    "type": "Point",
    "coordinates": [139.776138, 35.729015]
  },
  "properties": {
    "matched_address": "東京都荒川区東日暮里6丁目44-12",
    "unmatched_address": null,
    "score": 1,
    "match_level": "rsdtdsp_rsdt",
    "coordinates_level": "rsdtdsp_rsdt"
  }
}
```
上記結果の中で重要な部分は以下です。
- "match_level":"rsdtdsp_rsdt" → 住居番号レベルまで一致したデータを取得できたことを示す
- "coordinates":[139.776138,35.729015] → 検索結果の座標

この結果から「Nominatim」ではできなかった、住居レベルまで一致した座標を返すことが可能であると分かりました！

## おわりに
今回は「ABR Geocoder」を構築してみました。
やはり日本のデジタル庁が用意したデータなだけあって、
細かいところまでのデータを検索することができました。
これで、当初の目的であった[ハイウェイピック](https://chiketools.com/highway-pick/)の座標変換機能に使えそうです！