---
title: "【Raspberry Pi】TailscaleでVPN構築して外からNASに接続する方法"
date: 2026-05-03
draft: false
slug: "tailscale-vpn-setup"
keywords: ["Tailscale", "vpn", "nas", "ubuntu", "rasberrypi"]
---

先日raspberry pi4にNASを構築したのですが、
ローカル環境外からも接続したいと思ったので、
Tailscaleを導入してVPN接続できるようにしたいと思います。

<!--more-->

## 今回の環境

今回VPNを構築する上での環境は以下のとおりです。 

- ハードウェア：raspberry pi 4（メモリ4GB）
- ストレージ：外付けSSD（500GB）
- OS：Ubuntu 25.04 
- ミドルウェア：samba
- ソフトウェア：Tailscale

sambaを用いたNAS構築については以下記事に書かれているので、
見ていない方は是非ご覧ください！

[【Raspberry Pi】SambaでNASを構築してスマホの容量不足を解消する]({{< relref "raspberry-pi-samba-nas-setup" >}})


## Tailscaleについて

Tailscaleは簡単にVPNを構築できるソフトウェアです。
WireGuardというVPN技術が使われており、
VPNを繋ぎたい各端末にTailscaleをインストールすることで、
簡単にVPN接続をすることができます。


## 導入手順

導入手順は以下の通りです。（割と簡単！）

1. NAS（自分の場合はラズパイ4）にTailscaleをインストール
2. Tailscaleにアカウント登録
3. 接続元端末（自分の場合はiPhone）にTailscaleをインストール
4. 接続元端末のTailscaleから先ほど作成したアカウントにログイン
5. VPN有効化
6. 接続テスト


### NASにTailscaleをインストール

まずはNASに以下コマンドを実行してTailscaleをインストールします。

```bash
curl -fsSL https://tailscale.com/install.sh | sh
```


### Tailscaleにアカウント登録

Tailscaleをインストールしたら、以下コマンドを実行します。

```bash
sudo tailscale up
```

URLが表示されると思うのでそれにアクセスします。
SSOでアカウント登録ができるので、登録を行います。
もちろん、SSOを使わなくても問題ないです！

アカウント登録したらIPが表示されると思うので、それをメモしておきます。
メモし忘れた場合でも、以下コマンドを実行して再表示できます。

```bash
tailscale ip -4
```


### 接続元端末にTailscaleをインストール

次に接続元端末（自分の場合はiPhone）にTailscaleをインストールします。
iPhoneの場合はAppStoreで「Tailscale」と検索して、
以下のようなアプリをインストールします。

![アプリ「Tailscale」](tail-scail-app.PNG)


### 接続元端末のTailscaleから先ほど作成したアカウントにログイン

インストールしたらアプリを開き、
先ほど登録したアカウントでログインします。


### VPN有効化

次にVPNを有効化します。
アプリから有効化することもできるし、
iPhoneの場合はコントロールパネルからも有効化することができます。
VPN接続できたら下記のように画面上部にVPNと表示されます。

![VPN表示](vpn.PNG)


### 接続テスト

ここまできたら、VPNの構築は完了です！
早速NASに接続してみましょう。

iPhoneでの接続方法は以下です。

1. アプリ「ファイル」を開く 

![アプリ「ファイル」](open-file-app.PNG)

2. 右上の3点マークを押して「サーバへ接続」を押下 

![サーバへ接続](access-to-server.PNG)

3. サーバにsmb://[NASのIP]を入力して右上のチェックボタンを押下 

![IP入力](input-ip.PNG)

4. 作成したsambaユーザの情報を入力して接続 

![sambaユーザ入力](login-by-samba-user.PNG)

接続したら以下画像のように共有フォルダが表示されているはず！

![共有フォルダ](share-folder.PNG)


## おわりに

今回はNASをローカル環境外から接続できるようにVPNを構築してみました。
VPNの構築と聞くとすごく難しいイメージがありましたが、
Tailscaleを使うことで簡単に構築をすることができました！
NAS用途以外でも、シンプルにサーバにSSH接続もできるので、
セキュリティには気を付けながら、これから利用していきたいと思います！