---
title: "Redisを使ってみた"
date: 2026-01-19
draft: false
slug: "using-redis"
---

複数のWebアプリ間で認証情報を共有するためにRedisを使ってみました。Redisの概要やSpringbootとRedisをどうやって連携させるのか等々を本記事では書いていこうと思います。

<!--more-->

## 今回Redisを使おうと思ったきっかけ

今皆さんが見ているこの「ちけの便利ツール」は複数のSpringbootプロジェクトから成り立っています。このプロジェクト間でユーザの認証情報を共有するとなったらプロジェクトを超えてユーザの認証情報を届けないといけません。これってどうやるんだろ。。と思いチャッピーに聞いたところ「インメモリデータベースであるRedisを使うのがいい。」と教えてくれたためRedisに行きつきました。

## Redisってなに？

Redisはインメモリデータベースの一つです。（インメモリデータベースとはメモリ内にデータを保存するデータベース。通常のデータベースがSSDやHDDに保存するのに対してメモリに保存しているためデータの転送速度が速い！）NoSQLでキーバリュー型という特徴があります。自分の認識だと主な使用用途としてはキャッシュ機能として使用されているイメージだったのですが、ユーザの認証場などのセッション管理もできるそうです。今回はそのセッション管理の機能を使用します。

##　Redisを導入した場合の構造について

通常、Springbootでの認証情報は以下のように保存されるらしいです。
![認証情報_JVM](Auth_JVM.drawio.png)

上記画像からもわかる通り、HttpSessionはJVM上（正確にはヒープメモリ上）に保存されます。JVM上に保存されると、そのJVM上で動いているものの中でしか認証情報を共有ができません。そこで、複数のアプリからアクセスできるデータベース（Redis）にHttpSessionを保存しよう！と考えて以下です。
![認証情報_Redis](Auth_Redis.drawio.png)

この「ちけの便利ツール」の構造だと以下のようになります。
トップ画面(chiketools)から認証が必要なアプリにアクセスすると、認証がまだできていない（ログインできていない）場合はAuthにリダイレクトする。Authで認証を行い、認証情報はRedisに保存される。Redisは設定すればすべてのSpringbootプロジェクトからアクセスできるため、認証が必要なアプリはRedisに接続をして認証されているかされていないかの判断をしてページを表示するかしないかを判断します。

![ちけの便利ツール_Redis](chike-tools_Auth_Redis.drawio.png)

## 実際にSpringbootとRedisを連携させてみた

実際にSpringbootとRedisを連携させるだけなら以下の2点だけで可能です。
- pom.xmlにRedis関連のモジュールを設定
- application.propertiesにRedisの情報を記載

pom.xmlに以下のように２つのモジュールを設定します。
```xml
<dependency>
    <groupId>org.springframework.session</groupId>
    <artifactId>spring-session-data-redis</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
</dependency>
```

application.propertiesに以下のようモジュールを設定します。
```text
#Redisの設定
spring.data.redis.host=${REDIS_HOST}
spring.data.redis.port=6379
server.servlet.session.timeout=30m
```
## 最後に

今回はRedisを使ってみたということで、Redisを使うとどうなるのか、実際のSpringbootとRedisの連携方法について書かせていただきました。実際には、今回の設定だけではなく、認証情報保持のために設定を行っているのですが、その辺の詳しい内容は別記事として作成したいなと考えています。
