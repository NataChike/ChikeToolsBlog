---
title: "【Angular】SPAでi-mobile広告が表示されない原因と対処法"
date: 2026-05-02
draft: false
slug: "angular-spa-imobile-ads-not-showing"
keywords: ["i-mobile", "広告", "アフィリエイト", "Google Adsense", "アドセンス", "SPA", "Angular"]
---

今回は、本サイトに導入している広告サービス
**i-mobile**の広告が、SPA（Angular）のページで
表示されなかった時の対処法について書いていきます。

結論から言うと、
AngularではHTML内のscriptタグが実行されないため、
TypeScript側で動的にscriptを読み込む必要があります。

i-mobileについては以下記事に書いているので、
もしまだ見ていない方はぜひ見てみてください。

[【ブログ収益化】AdSenseの代わりにi-mobile広告を導入してみた]({{< relref "imobile-ads-blog-monetization" >}})

<!--more-->

## 今回の事象

上記で書いた通り、i-mobileの広告タグをAngular内のHTMLに追加しても、
広告が表示されませんでした。


## 原因

原因としては、AngularがHTML内のscriptタグを読まないことが原因でした。
以下のようにHTML内に直接広告タグ内のscriptタグを入れてしまったのがダメだったみたい。。

```html
<div id="XXXXXXXX">
  <script async src="https://imp-adedge.i-mobile.co.jp/script/v1/spot.js?XXXXXXXX"></script>
  <script>(window.adsbyimobile=window.adsbyimobile||[]).push({pid:XXXXXXXX,mid:XXXXXXXX,asid:XXXXXXXX,type:"banner",display:"inline",elementid:"XXXXXXXX"})</script>
</div>
```

Angularはセキュリティや描画制御の観点から、
HTML内に直接書かれたscriptタグを無視するらしいです。。

## 対処法

対処法としては、HTMLファイルにはdivタグだけ記載して、
scriptタグの内容はtsファイル内で記載することで表示されました。
以下みたいな感じ。

```html
<div id="XXXXXXXX"></div>
```

```ts
import { Component, AfterViewInit } from '@angular/core';


@Component({
    selector: 'app-ad-footer',
    templateUrl: './ad-footer.html'
})
export class AdFooter implements AfterViewInit {

    ngAfterViewInit() {
        this.loadAd();
    }

    loadAd() {
        // scriptがまだ読み込まれてなければ追加
        if (!(window as any).adsbyimobileLoaded) {
            const script = document.createElement('script');
            script.src = 'https://imp-adedge.i-mobile.co.jp/script/v1/spot.js?XXXXXXXX';
            script.async = true;

            script.onload = () => {
                (window as any).adsbyimobileLoaded = true;
                // 読み込み完了後に広告を表示
                this.pushAd();
            };

            document.body.appendChild(script);
        } else {
            // 既にscript読み込み済みの場合はそのまま広告表示
            this.pushAd();
        }
    }

    pushAd() {
        (window as any).adsbyimobile = (window as any).adsbyimobile || [];

        (window as any).adsbyimobile.push({
            pid: XXXXXXXX,
            mid: XXXXXXXX,
            asid: XXXXXXXX,
            type: "banner",
            display: "inline",
            elementid: "XXXXXXXX"
        });
    }
}
```

上記はfooter上に広告を置く際の例ですが、
完全にページが描画された後に広告のscriptを読み込むようにしています。
基本的には上記を真似していただければ、広告は表示されるはずです！

因みに今回の対応は他のSPA（ReactやVue）に関しても有効らしいです。
（チャッピー曰く。。今度React触ってみたいと思うので、その時に試す予定です！）

## おわりに

今回は、SPA(Angular)で広告を表示する際に詰まったので、
それの対処法の共有をしました。
ほかの広告サービスではどうなるのかわかりませんが、
何かしら役に立てれたら幸いです。