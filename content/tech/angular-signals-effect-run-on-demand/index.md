---
title: "【Angular】effectを手動実行したいときの解決方法（Signals）"
date: 2026-05-03
draft: false
slug: "angular-signals-effect-run-on-demand"
keywords: ["angular", "effect"]
---

Angularのeffectをsignalの値変化に依存せずに、
任意のタイミングでeffectを実行する方法をチャッピーに教えてもらったので、
それを共有したいと思います。

結論から言うと、
「トリガー用のsignalを1つ用意して、それを更新することでeffectを再実行できます。」

<!--more-->

## そもそもeffectとは

effectはAngularのリアクティブ機能であるSignalsAPIの要素です。

- signal：監視されるデータ
- computed：signalが変更されるたびにsignalに関して計算を行い値を作成
- effect：signalが変更されるたびに特定の処理を行う

今回のテーマではsignalとeffectが主役になります。

下記みたいな事象でsignalとeffectを利用します。
「ある期間のグラフを描画する。
期間を設定しなおすと、その期間に合わせたグラフを再描画する。」

signalとしてグラフを表示するfromとtoを定義します。

```ts
from = signal<string | null>(null);
to = signal<string | null>(null);
```

effect内にグラフの再描画処理を記載します。

```ts
effect(() => {
    const from = this.from();
    const to = this.to();

    if (!from || !to) return;

    this.createChart(from, to);
});
```

そうすることで、signal（期間）が変わるたびにeffect（グラフの再描画）が実行されます。
（ちなみに、説明のために上記ソースコードはかなり省略されています。）


## 任意のタイミングで実行したい事象

基本的にはsignalに値が変わったタイミングで処理をする。
という用途で十分なのですが稀に値の変更にかかわらず、実行したい処理があったりします。

今回でいうと、データを登録（バックエンドにPOST）するタイミングで
effect（グラフの再描画）を実行したかったです。
（データを登録したらそのデータを反映したグラフをすぐ表示したい為）


## effectを任意のタイミングで実行する方法

effectを任意のタイミングで実行する方法としては、
任意のタイミングで実行させる用のsignalを作成するです。
手順としては以下の通りです。
1. 任意のタイミングで実行させる用のsignalを作成
2. 項番１で作成したsignalをeffectを実行させたいタイミングで値変化させる
3. 実行させたいeffect内で項番１で作成したsignalを呼び出す


### 任意のタイミングで実行させる用のsignalを作成

以下のように初期値を0に設定した、
任意のタイミングで実行させる用のsignalであるrefreshを定義します。
ここでいうrefreshは、
effectを強制的に再実行するためのトリガー用signalです。

```ts
refresh = signal(0);
```


### signalをeffectを実行させたいタイミングで値変化させる

以下のようにeffectを実行させたいタイミングでrefreshの値を変化させます。

```ts
postRecords(record: RecordReq): Observable<any> {
    return this.http.post(this.apiUrl, record).pipe(
        tap(() => this.refresh.update(v => v + 1))
    );
}
```

上記は、レコードをバックエンドにPOSTしたタイミングで、
refreshの値をプラス１しています。


### 実行させたいeffect内で項番１で作成したsignalを呼び出す

最後に、実行させたいeffect（今回でいうとグラフ再描画）内でrefreshを呼び出します。

```ts
effect(() => {
    const from = this.from();
    const to = this.to();
    // refreshを参照することで、このeffectの依存関係に追加する
    this.refresh();

    if (!from || !to) return;

    this.createChart(from, to);
});
```

（ちなみに、説明のために上記ソースコードはかなり省略されています。）


## おわりに

今回は、effectを任意のタイミングで実行する方法について書いてみました。
紹介した事象はドライブヒストリーを作成中に詰まったものなのですが、
チャッピーとやり取りしてたどり着いた方法になります。
POSTするタイミングなど、どうしてもsignalの値が変わらないときに、
effectを実行したい。というときに役に立つと思うので、
ぜひ皆さんも使ってみてください。