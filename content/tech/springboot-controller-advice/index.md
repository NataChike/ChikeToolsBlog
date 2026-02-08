---
title: "Springbootで共通Modelを提供するControllerAdviceを使おう"
date: 2026-02-08
draft: false
slug: "springboot-controller-advice"
---

Springbootを使っていて、どのページにもこのモデルを表示したい！ということありませんか？
その際に、脳筋プレイで各コントローラでモデルを追加していませんか？
今回は、そのような脳筋プレイから卒業できるControllerAdviceアノテーションを紹介します。

<!--more-->

## 複数ページに同じモデルを使いたいという例
実際に複数ページに同じモデルを使いたいときってどんな場面でしょうか？
自分はこのサイトに認証機能を追加したときに、必要になりました。

本サイトの特定のページでは、ログインするとヘッダーにログインしたユーザ名が表示されます。
その時に、トップページ表示用のコントローラにしかモデルを追加していないと、
トップページのヘッダーにはユーザ名が表示されますが、
別ページのヘッダーにはユーザ名が表示されません。。

このように、複数のページで表示したい場合は、ControllerAdviceアノテーションを使いましょう！

## ControllerAdviceアノテーションとは
ControllerAdviceアノテーションは複数のコントローラに対して共通の処理を横断的に適用するためのアノテーションです。
具体的には以下の用途で使われています。
- 全Controller共通のModel属性の追加←今回の記事で紹介するのはこれ
- 共通の例外ハンドリング
- データバインディングの共通設定

共通のModel属性の追加はこの後説明するので省きますが、他の概要を説明すると、
共通の例外ハンドリングは全ページで発生しうる例外処理を、まとめて一つのクラスで行うことができます。

データバインディングの共通設定はリクエストで受け取るString型をJavaオブジェクトに変換するときの共通設定を、まとめて一つのクラスで行うことができます。

この辺は、別記事で詳しく紹介できたらと思います。

## 実際のコード
実際にControllerAdviceは以下のようにコーディングしていきます。
ファイルの作成場所はパッケージを見てもわかる通り、コントローラパッケージ配下に作成しています。
```java
package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

import com.example.demo.service.CurrentUserService;

@ControllerAdvice
public class CommonModelAdvice {

    @Autowired
    CurrentUserService currentUserService;

    @ModelAttribute("displayName")
    public String displayName() {
        return currentUserService.getDisplayName();
    }
}
```
```java
@ControllerAdvice
public class CommonModelAdvice {
```
コントローラアノテーションなどと同様に、クラスの上に@ControllerAdviceを記載してアノテーションを付けます。

```java
    @Autowired
    CurrentUserService currentUserService;
```
ここはCurrentUserServiceという現在ログインしているユーザ情報を取得するサービスをDI（依存性注入）しています。
CurrentUserServiceは今回の記事の趣旨とは外れるので割愛します。

```java
    @ModelAttribute("displayName")
    public String displayName() {
        return currentUserService.getDisplayName();
    }
```
ここで実際に"displayname"というモデルに現在ログインしているユーザのユーザ名を格納しています。

```html
ようこそ <strong th:text="${displayName}"></strong> さん
```
実際にHTMLではThymeleafを使ってモデルを表示しています。

## 実際の画面

モデルを共通化したことで以下の画面のように複数ページにユーザ名が表示されるようになりました。
以下はトップページ
!["トップページの様子"](common-model-1.png)
以下はプロフィールページ
!["プロフィールページの様子"](common-model-2.png)

## おわりに

今回は複数ページに同じモデルを表示したいときに便利なControllerAdviceアノテーションについて書いてみました。

ControllerAdviceアノテーションは記事でも紹介した通り、他にも使い道があるので、書く機会があったら、それらについても書いてみたいと思います！