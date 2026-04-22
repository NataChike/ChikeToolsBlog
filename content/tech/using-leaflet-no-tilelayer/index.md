---
title: "【leaflet】タイルレイヤーを使わないで地図を描画してみた"
date: 2026-04-22
draft: false
slug: "using-leaflet-no-tilelayer"
keywords: ["leaflet", "タイルレイヤー", "angular", "地図"]
---

今回はJavaScript上で地図を表示することができるライブラリleafletについて書いていきたいと思います。
タイルレイヤーは使わずGeoJsonを利用して日本地図を表示するやり方について解説していきます。

<!--more-->


## leafletの構成について

leafletでタイルレイヤーを使わずに、
日本地図を表示するやり方について解説する前に、
leafletの構成について軽く説明が必要です。

leafletは地図そのものを持っているわけではなく、
地図を表示するための土台となるものです。
地図自体は以下のようなレイヤーを重ねて表示しています。

- タイルレイヤー（背景地図）
- GeoJsonレイヤー（図形データ）
- マーカーレイヤー（ピン）
- 図形レイヤー（円や線）

これらを組み合わせることで地図を作成することができます。


## 今回作成したかった地図について

今回自分は以下条件の地図を作成したかったです。

- 背景無色
- 日本地図のみ
- 日本地図は単色で都道府県ごとに線で区切られている

タイルレイヤーつまり背景地図を使用する場合、
背景に海や韓国などの海外も描画してしまいます。
それだと今回の条件に合致しないため、
タイルレイヤーを使わない方法で地図を描画する必要がありました。


## タイルレイヤーを使用した地図描画

今回のテーマから脱線してしまいますが、
実際にタイルレイヤーを使用した場合の地図描画について軽く紹介します。
以下がタイルレイヤーを使用した地図になります。

![地図タイルレイヤーあり](leaflet-tilelayer.png)

選ぶタイルレイヤーによって描画される地図は異なりますが、
今回の場合だと地形について詳しくなれそうな地図ですね。
以下が上記地図を描画するためのソースコードです。

```typescript
import { Component, AfterViewInit } from '@angular/core'
import * as L from 'leaflet'

@Component({
  selector: 'app-map-page-test',
  templateUrl: './map-page-test.html',
  styleUrl: './map-page-test.css',
})
export class MapPageTest implements AfterViewInit {

  map!: L.Map

  ngAfterViewInit(): void {
    // 地図の作成
    this.map = L.map('map').setView([36.2048, 138.2529], 5);

    // -----------------------------
    // ① タイルレイヤー（背景）
    // -----------------------------
    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors'
      }
    ).addTo(this.map);

    // -----------------------------
    // ② マーカーレイヤー
    // -----------------------------
    const markerLayer = L.layerGroup().addTo(this.map);

    L.marker([35.6812, 139.7671])
      .bindPopup("東京")
      .addTo(markerLayer);

    L.marker([34.6937, 135.5023])
      .bindPopup("大阪")
      .addTo(markerLayer);

    // -----------------------------
    // ③ GeoJSONレイヤー
    // -----------------------------
    fetch('json/prefectures.geojson')
      .then(res => res.json())
      .then(data => {
        L.geoJSON(data, {
          style: {
            color: "#666",
            weight: 1,
            fillColor: "#FFCC80",
            fillOpacity: 0.7
          }
        }).addTo(this.map);
      });
  }
}
```


## タイルレイヤーを使用しない地図描画

さて、いよいよ今回のメインであるタイルレイヤーを使用しない場合の地図描画です。
以下がタイルレイヤーを使用しない地図になります。

![地図タイルレイヤーなし](leaflet-no-tilelayer.png)

すごくシンプルな日本地図が完成しましたね。
leafletに関する記事の大半はタイルレイヤーを使用して地図描画するものが多かったですが、
タイルレイヤーを使用しなかった場合の地図もなかなかイケてますよね。

以下が上記地図を描画するためのソースコードです。

```typescript
import { Component, AfterViewInit } from '@angular/core'
import * as L from 'leaflet'

@Component({
  selector: 'app-map-page-test',
  templateUrl: './map-page-test.html',
  styleUrl: './map-page-test.css',
})
export class MapPageTest implements AfterViewInit {

  map!: L.Map

  ngAfterViewInit(): void {
    // 地図の作成（タイルなし）
    this.map = L.map('map').setView([36.2048, 138.2529], 5);

    // -----------------------------
    // GeoJSONレイヤーのみで地図を描画
    // -----------------------------
    fetch('json/prefectures.geojson')
      .then(res => res.json())
      .then(data => {
        L.geoJSON(data, {
          style: {
            color: "#666",
            weight: 1,
            fillColor: "#FFCC80",
            fillOpacity: 1
          },
          onEachFeature: (feature, layer) => {
            // クリックでズーム
            layer.on('click', () => {
              const bounds = (layer as L.Polygon).getBounds()
              this.map.fitBounds(bounds)
            })
          }
        }).addTo(this.map);
      });
  }
}
```


## おわりに

今回はタイルレイヤーを使用しないで、leafletで地図を描画する方法について書いてみました。
いかにして、シンプルな地図を作成しようかとタイルレイヤーの設定をいろいろいじっているときに、
「そもそもタイルレイヤーを使用しないで地図って描画できないのかな？」
とひらめいたときは脳汁ドバドバでしたね。
まだまだleafletについて知らないことはたくさんあると思うので、いろいろな地図を作成してみながら知識を身に着けていけたらなと思います！
