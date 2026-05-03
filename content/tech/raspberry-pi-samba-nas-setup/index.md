---
title: "【Raspberry Pi】SambaでNASを構築してスマホの容量不足を解消する"
date: 2026-04-26
draft: false
slug: "raspberry-pi-samba-nas-setup"
keywords: ["rasberrypi", "samba", "nas", "ssd"]
---

先日スマホの容量がマックスになってしまい動画撮影が途中で途切れてしまいました。。 
なので、今回は前から気になっていたNASを構築して、容量不足を解消したいと思います。

<!--more-->

## 今回の環境

今回NASを構築する上での環境は以下のとおりです。 

- ハードウェア：raspberry pi 4（メモリ4GB） 
- ストレージ：外付けSSD（500GB） 
- OS：Ubuntu 25.04 
- ミドルウェア：samba 

ラズパイ4のストレージをSDカードからSSDに切り替える際の手順については
以下記事を見ていただければと思います！ 

[RaspberryPi4をSSDで起動してみた]({{< relref "raspberry-pi-4-ssd" >}})


## sambaについて

今回の主役であるsambaについて少し説明します。
sambaはsmbプロトコル（ネットワーク越しにファイル等を共有するための通信プロトコル）
を実装したミドルウェアです。


## 構築手順

構築手順は以下のとおりです。（意外とあっさり）

1. sambaのインストール
2. 共有フォルダ作成
3. smbのconfファイル編集
4. sambaユーザの作成 
5. smbサービスの再起動 
6. 接続テスト


### sambaのインストール

以下コマンドを使ってsambaをインストールします。

```bash
sudo apt install samba -y
```

### 共有フォルダ作成

次に各端末からアクセスするフォルダ（共有フォルダ）を作成します。
どこでもいいとは思いますが、自分は分かりやすく以下に作成しました。 
/mnt/nas/share
以下コマンドで共有フォルダを作成します。

```bash
sudo mkdir -p /mnt/nas/share
```

また、各端末から操作できるように権限を設定します。

```bash
sudo chmod 777 /mnt/nas/share
```


### smbのconfファイル編集

次にNASで使用するプロトコルsmbの設定を行います。 
まず、global設定で以下を追加します。

```bash
[global] 
vfs objects = fruit streams_xattr
```

上記を追加しないと、
なぜかスマホから共有フォルダに接続するとき読み出し専用になってしまいます。。

```bash
[share] 
path = /mnt/nas/share 
browseable = yes 
read only = no 
guest ok = no
```

上記が先ほどの共有フォルダに関する設定です。

- pathに共有フォルダのパス 
- browseableでのフォルダの表示/非表示設定 
（yesで表示、noで非表示） 
- readonlyは読み取り専用かフル権限か 
（yesで読み取り専用、noでフル権限） 
- guest okはsambaに登録しているユーザのみアクセス可能か否か 
（yesでsambaに登録してないユーザもアクセス可、noで登録しているユーザのみアクセス可）


### sambaユーザの作成

先ほどのconfファイルの編集でゲストはアクセス不可にしたので、
アクセスする人用のユーザを作成する必要があります。 
以下コマンドでsambaユーザを作成します。

```bash
sudo smbpasswd -a [ユーザ名]
```

以下コマンドでユーザが作成されているか確認しましょう。

```bash
sudo pdbedit -L
```


### sambaサービスの再起動

さて、いろいろ準備はできたので、最後にsmbのサービス再起動を行いましょう。

```bash
sudo systemctl restart smbd
```

### 接続テスト

準備は整ったので、実際にiPhoneからNASに接続できるか確認してみましょう！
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

今回はラズパイ4にNASを構築してみました！ 
現状だと、同じネットワーク内でしか共有フォルダに接続できないので、
VPNとか使って家にいない時も接続できるようにしたいなと考えています。 
いずれそれに関する記事も書けたらと思います！（多分すぐ書く） 
ここまで見ていただきありがとうございました！

