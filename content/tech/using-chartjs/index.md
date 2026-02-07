---
title: "AngularでChart.jsを使ってみた"
date: 2026-02-07
draft: false
slug: "using-chartjs"
---

最近Angularを触り始めたのですが、その際にグラフを表示させたいと思ったので、Chart.jsを使って表示させてみました。なので、今回はAngularでのグラフの表示方法について書いていきたいと思います。

<!--more-->

## Angularでグラフを表示させる３つの手法

Angularでグラフを表示させる方法としては以下の3種類の手法があります。
- Chart.js
- ng2-charts
- ngx-charts
Chart.js以外はAngular専用のライブラリです。なので、Angularを使っているから本来であればChart.js以外を使うべきなのですが、まず基本となるChart.jsを使ってみようと思い、Chart.jsを選びました。

## 各ファイルの役割

実際にAngularでChart.jsを使う場合に関係してくる各ファイルを紹介します。
これから各ファイルの役割と実際のコードを表示していますが、月間の走行距離をグラフにする。という一例になります。
1. monthly-mileage-chart.ts(スタンドアロンなコンポーネントファイル)

このファイルにchart.jsをインポートして、表示したいグラフの情報を書いていきます。

2. monthly-mileage-chart.html(1のファイルに対応したhtmlファイル)

このファイルで実際にグラフを表示します。

## 実際のコード

実際に以下のように各ファイルのコーディングをしていきます。
### monthly-mileage-chart.ts
``` typescript
import {
　Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { ChartConfiguration, Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-monthly-mileage-chart',
  imports: [],
  templateUrl: './monthly-mileage-chart.html',
  styleUrl: './monthly-mileage-chart.css',
})

export class MonthlyMileageChart implements AfterViewInit, OnDestroy {

  // HTMLからエレメントを取得
  @ViewChild('monthlyMileageChart')
  private chartCanvas!: ElementRef<HTMLCanvasElement>;

  // Chart型の変数を初期化
  private chart?: Chart;
  //DOMが完全に読み込まれたら以下を実行
  ngAfterViewInit(): void {
    //グラフの設定
    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Mileage',
            data: [1120, 2150, 2180, 2190, 3135, 2210, 4300, 2800, 1300, 2300, 2130, 4300],
          },
        ],
      },
    };

    this.chart = new Chart(
      this.chartCanvas.nativeElement,
      config
    );
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
```

インポートしているものについて軽く説明。
- Component：このファイルはコンポーネントであると宣言するためのもの。コンポーネントファイルには必ずインポートする必要あり。
- AfterViewInit：HTMLが完全に初期化された後に処理を実行させるために必要なライフサイクルインターフェース。
- OnDestroy：コンポーネントが破棄される直前に処理を実行させるために必要なライフサイクルインターフェース
- ElementRef：DOM要素そのものへの参照を持つクラス。
- ViewChild：HTML内の要素や子コンポーネントを取得するためのデコレータ。
- Chart：グラフに関するオブジェクトクラス。
- ChartConfiguration：グラフ設定用の型。TypeScriptのような型宣言ありきな言語には必須級。
- registerables：Chart.jsで使う部品のセット。ここでうまく設定すればビルド量が減り、表示速度が上がる。
```typescript
Chart.register(...registerables);
```
でグラフの描画に必要な部品を選ぶ。...registerablesで部品全部を指定している。ここでしっかり棒グラフの部品だけを選択。とかすれば、ビルド量が減り、表示速度が上がる。
```typescript
  // HTMLからエレメントを取得
  @ViewChild('monthlyMileageChart')
  private chartCanvas!: ElementRef<HTMLCanvasElement>;
  ```
ここでHTMLからエレメントを取得している。取得したエレメントはchartCanvas変数に格納している。
```typescript
  //DOMが完全に読み込まれたら以下を実行
  ngAfterViewInit(): void {
```
上記のスコープ内に書くことで、DOMが完全に読み込まれた（HTMLが完全に初期化された）タイミングで実行することができる。この中に書かないと、HTML側で記載したグラフ用のエレメントが初期化される前にグラフを描画しようとしてしまう。
```typescript
    //グラフの設定
    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Mileage',
            data: [1120, 2150, 2180, 2190, 3135, 2210, 4300, 2800, 1300, 2300, 2130, 4300],
          },
        ],
      },
    };
```
ここは何となく見てもわかる通り、グラフの設定を記載している。typeでどういうグラフ（棒グラフとか折れ線グラフとか）を書くかを指定して、dataに実際のデータを指定する。
```typescript
    this.chart = new Chart(
      this.chartCanvas.nativeElement,
      config
    );
```
ここで実際にChartオブジェクトをインスタンス化してグラフを描画している。
```typescript
  ngOnDestroy(): void {
```
上記スコープ内に書くことで、コンポーネントが破棄される直前（画面遷移とかDOMから消えるタイミングとか）に実行することができる。
```typescript
    this.chart?.destroy();
```
ここで、グラフを削除している。このグラフ削除をngOnDestroyの中に書くことで、画面遷移するときに一緒にグラフが削除され、メモリが節約される。逆にこれを書かないと、グラフがどんどん重ねて作成されてしまい、メモリがどんどん圧迫される。。。

### monthly-mileage-chart.html
```html
<canvas #monthlyMileageChart> </canvas>
```
上記canvasタグの部分にmonthly-mileage-chart.tsで作成したグラフが描画される。

## 実際に描画されたグラフ
実際に上記で作成したグラフが以下になります。
特に特別な設定はしていないので、普通の棒グラフですね。ここからいろいろカスタマイズしていけば、おしゃれなグラフになりそうです。
![実際に描画されたグラフ](chartjs-graph.png)

## おわりに
ここまで見ていただきありがとうございます。今回は、Chart.jsでグラフを描画してみました。実際にグラフを描画してみて、Chart.jsの概要は知ることができたので、Angualar特有のng2-chartsやngx-chartsにも挑戦してみたいなと思いました。