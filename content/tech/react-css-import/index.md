---
title: "【React】CSSが効かない原因はBootstrap？importの順番で解決した話"
date: 2026-07-20
draft: false
slug: "react-css-import"
keywords: ["React", "CSS", "Bootstrap", "import"]
---

ReactでCSSが適用されなかったことはありませんか？
以前Bootstrapのデザインが優先され、自分のCSSが適用されない事態に合いました。
原因はCSSに関するimportに関する順番でした。

<!--more-->

## CSSが適用されない事態
Reactでタイマーアプリを作成しているときにその事象は発生しました。
プログレスバーの色を緑色にしたく、以下のようなTSXとCSSを作成しました。
（今回の事象を説明するためにコードはいろいろ端折ってます。）

```tsx
import "./Dashboard.css";
import 'bootstrap/dist/css/bootstrap.min.css'

export default function Dashboard() {
    //省略
    return (
<div
    className="progress-bar"
    style={{ width: `${percentage}%` }}
/>
    )
}
```

```css
.progress-bar {
    background: #4caf50;
}
```

これで表示されるのは以下のようなプログレスバー
![プログレスバー青](progress-bar-blue.png)

なぜかCSSで緑に指定しているのに青色で表示されてしまいます。。


## 原因
今回の事態の原因は自分が作成したCSSが、BootstrapのCSSに上書きされたことでした。
CSSは後から読み込まれたものほど優先度が高くなります。
今回のように、自分のCSSよりもBootstrapのCSSを後からimportすると、
BootstrapのCSSのほうが優先度が高くなります。
※ただし、!importantをCSS側に付与すれば、そちらが優先されます。

## 対処法
CSSには後から読み込まれたほうが優先度が高くなる。というルールがあるので、
それを利用すれば、自分のCSSを適用させることが可能です。
先ほどのTSXのimportの順番を変更します。

```tsx
import 'bootstrap/dist/css/bootstrap.min.css'
import "./Dashboard.css";

export default function Dashboard() {
    //省略
    return (
<div
    className="progress-bar"
    style={{ width: `${percentage}%` }}
/>
    )
}
```

すると、自分のCSSが優先されるため以下のようにプログレスバーが緑色になります！
![プログレスバー緑](progress-bar-green.png)

ちなみに、Reactでは個別ページのCSSやTSXなどはApp.tsxから呼ばれ、
全体に適用するCSSなどはmain.tsx内で呼ばれることが多いので、
main.tsx内で以下のような順番でimportすれば、App.tsx内から呼ばれる個別のCSSが優先度高めになります。

```tsx
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App.tsx'
```

## おわりに
今回は、Reactにて自分のCSSが適用されなかった場合の対処法を解説しました。
普段importの順番をあまり気にしていなかった自分としては、今回の事象はかなり勉強になりました。


