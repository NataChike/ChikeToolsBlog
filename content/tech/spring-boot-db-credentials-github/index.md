---
title: "【Spring Boot】DB接続情報をGitHubに公開しない方法2選"
date: 2026-03-02
draft: false
slug: "spring-boot-db-credentials-github"
---
Java（Spring Boot）でDBなどを使うとき、
DBの接続情報やメールサーバの情報を application.properties に書きますよね。
しかし、GitHubのようなGitホスティングサービスにコードを公開したい場合、
「この接続情報は見られたくない…」
という問題が出てきます。
今回は、application.propertiesの機密情報を公開せずに管理する方法を2つ紹介します。

<!--more-->

## ファイル単位で非公開にする方法（.gitignore）
一番シンプルなのが、
そもそもそのファイルをGitに含めない方法です。

### 仕組み
.gitignore に対象ファイルを記載すると、
そのファイルはGitの管理対象外になります。

### 手順

1. プロジェクト直下に .gitignore を作成
2. 非公開にしたいファイル名を記載（以下みたいな感じ）
```java
# Spring Boot
application.properties
```
3. その状態でcommit & push
これで、application.properties は
GitHub上にはアップロードされません。

### メリット
- 設定が簡単
- 確実に非公開にできる

### デメリット
- チーム開発では共有できない
- 本番環境ごとに個別作成が必要

## ファイルの一部だけ非公開にする方法（環境変数 + .env）
「ファイル全部は公開したいけど、値だけ隠したい」
そんなときは 環境変数を使う方法 が便利です。

### 手順
1. application.properties の値を変数化する
```java
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USER}
spring.datasource.password=${DB_PASS}
```
実際の値は書きません。

2. サーバ側に .env ファイルを作成
```java
DB_URL=jdbc:mysql://localhost:3306/sample
DB_USER=root
DB_PASS=password
```
この .env ファイルは Git管理しません。

3. サービス起動時に環境変数を読み込ませる
systemdの場合は各.serviceファイルに下記を追加します。
```text
EnvironmentFile=/path/to/.env
```

### メリット
- コードはそのまま公開できる
- 本番／開発環境で値を分けられる
- セキュリティ的に安全

### デメリット
- サーバ側の設定が必要
- 環境変数の理解が必要

## どちらを使うべき？

|方法|向いているケース|
|---|---|
|.gitignore|個人開発・完全非公開にしたい場合|
|環境変数（.env）|公開リポジトリ・環境ごとに値を変えたい場合|

個人的には、公開リポジトリにするなら環境変数方式がおすすめです。

## おわりに
今回は、Spring Bootアプリで
DB接続情報などをGitHubに公開しない方法を紹介しました。
.gitignore はよく知られていますが、
環境変数を使った管理は意外と知られていない印象があります。
セキュリティ事故は「知らなかった」では済まされません。
これから公開リポジトリを作る方の参考になれば嬉しいです。