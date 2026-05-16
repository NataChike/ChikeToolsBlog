---
title: "【Resend】supabaseのカスタムSMTPにResendを使ってみた"
date: 2026-05-17
draft: false
slug: "supabase-custom-smtp-with-resend"
keywords: ["supabase", "Resend", "smtp", "カスタムドメイン"]
---

今回は、このサイトの認証周りで利用するメールを
Resendを使用してカスタムドメインに変更したいと思います。
このサイトの認証周りはsupabaseを利用しているので、
supabaseとResendの紐づけを行っていきます。

<!--more-->

## 今回やりたいこと

今回やりたいことは、初めに書いた通りこのサイトの認証周りで使用する
メールアドレスをカスタムドメインに変更することです。
supabaseのデフォルトメールだと以下のようなメールアドレスになります。

**Supabase Auth<noreply@mail.app.supabase.io>**

これだと、ちけの便利ツールから送られてきたかがわからないので、
以下のようなメールアドレスに変更したいと思います。

**ちけの便利ツール<auth@chiketools.com>**


## Resendとは

Resendは開発者向けのメール配信サービスです。
色々メール配信サービスはありますが、他に比べて導入コストが低く、
1日１００件１か月３０００件まで無料で使えるのが特徴です。


## カスタムドメインへの変更手順

カスタムドメインへの変更手順は以下の通りです。（かんたん！）

1. ResendでAPIKeyを取得
2. supabaseのSMTP設定でResendの情報を入力
3. パスワードリセットメールのテンプレート設定（おまけ）

### ResendでAPIKeyを取得

まずはResendでAPIKeyを取得していきます。
API Keysのタブを開いて「Create API Key」ボタンを押下します。
そしたら、APIKeyの名前や権限、ドメインを入力して「Add」ボタンを押してAPIKey取得します。
APIKeyはこの後supabaseで登録するのでコピーしておいてください。
権限については、基本メール送信しか用途がないので、
送信のみ（Sending accress）を自分は選びました。

### supabaseのSMTP設定でResendの情報を入力

ResendのAPIKeyを取得したら、それをsupabaseに登録していきます。
supabaseの画面を開いたら「Authentication→Email」の順にタブを開いていきます。
Emailの画面を開いたら「SMTP Settings」のタブがあると思うのでそれを開きます。
そこに、supabaseから送られるメールの設定をしていきます。
項目は以下

- Sender email address：送信元のメールアドレス（今回はauth@chiketools.com）
- Sender name：送信者（今回はちけの便利ツール）
- Host：SMTPのホスト（Resendを使う場合はsmtp.resend.com）
- Port number：メール送信で使うポート番号（Resendを使う場合は465）
- Minimum interval per user：同ユーザへの最短メール送信時間（お好みで。今回は60秒）
- Username：SMTPサーバのユーザ目（Resendを使う場合はresend）
- Password：SMTPサーバのパスワード（ここで先ほど取得したAPIKey）

上記項目を入力したら「Save changes」ボタンを押下。
これでカスタムドメインへの変更は完了です！

### パスワードリセットメールのテンプレート設定（おまけ）

おまけでパスワードリセットメールのテンプレート修正方法を書いておきます。
supabaseで先ほどと同様にEmailの画面まで開いたら、「Templates」タブを開きます。
そこで変更したいテンプレートを選択します。今回は「Reset password」を選択。
Subjectが題名、Bodyが本文なので、そこに適切な内容を入力して「Save changes」を押下。
これでメールの内容が変わります。supabaseはいろいろ操作が簡単でいいですよね。


## 修正後のパスワードリセットメール

上記手順を踏んで出来上がったパスワードリセットメールが以下です！
![パスワードリセットメール](password-reset-mail.png)

一般的なパスワードリセットメールが出来上がりましたね。。！


## おわりに

今回はResendとsupabaseを組み合わせて、
認証周りのメールをカスタムドメインに変更してみました。
どちらのサービスも使いやすくて、
すんなり変更することができたのはありがたかったです！
