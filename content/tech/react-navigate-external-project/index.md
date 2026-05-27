---
title: "【React】navigateでは別プロジェクトへ遷移できなかった話"
date: 2026-05-27
draft: false
slug: "react-navigate-external-project"
keywords: ["react", "redirect", "navigate", "window.location.href"]
---

あまりこの事象に遭遇する人は少ないと思うのですが、
ReactアプリからAngularアプリのページにリダイレクトするときに、
navigateを使うとうまくいかないからwindow.location.hrefを使おうね。
というお話です。

<!--more-->

## 今回の事象

今回以下の図のような流れでリダイレクトした際に、
Angular側で画面を一度リロードしないと画面が描画されないという事象が発生しました。

![navigateでのリダイレクト](react-redirect-navigate.png)


## リダイレクト先で画面が描画されない原因

リダイレクト先で画面が描画されない原因は、
リダイレクト時にnavigate()を使っているからでした。
navigate() は React Router 内での画面遷移を想定した機能なので、
別プロジェクトや別SPAへ遷移する場合は、
アプリケーションの再初期化が正しく行われず、
画面描画に問題が発生するということでした。


## 対処法

対処法としてはリダイレクトの方法を
navigate()　→　window.location.href
に変えればOKです。

```typescript
    // パラメータ取得
    const [searchParams] = useSearchParams();

    // redirectパラメータ取得
    const redirect =
        searchParams.get('redirect') || '/';

    // redirectパラメータをもとにページ遷移
    window.location.href = redirect
```

window.location.href はブラウザで通常のページ遷移を行うため、
別SPAへ遷移した場合でもアプリケーションが正しく初期化されます。


## おわりに

今回はReactで別プロジェクトの画面に遷移するときの注意点について書いてみました。
普段はnavigate()を利用して画面遷移したほうが処理も軽くメリットだらけですが、
考えなしにすべてnavigate()にするのはやめておきましょう。
自分も同プロジェクト内ではnavigate()
別プロジェクトならwindow.location.hrefを使うことを覚えておこうと思います！