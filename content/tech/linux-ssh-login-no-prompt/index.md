---
title: "【Linux】SSHログインしてもプロンプトが表示されない原因と対処法"
date: 2026-03-11
draft: false
slug: "linux-ssh-login-no-prompt"
---

皆さんは急にシェルのプロンプトが表示されなくなったことはありませんか？
自分は小さなやらかしのせいで、急にシェルのプロンプトが表示されなくなる経験をしました。
その原因と対処法を共有できたらと思います！

<!--more-->

## シェルのプロンプトが表示されなくなる状態
いつも通り自分のラズパイサーバにTeraTermでSSH接続すると以下画面が表示されました。

![プロンプトが表示されない](no-prompt.png)

皆さん違和感わかりますか？
そうです。以下のようなシェルのプロンプトが表示されないのです！

こうなったら何もできません。。

## 今回の原因
.bashrcが壊れていたのが今回の原因でした。
最終行に以下が追記されていたのが壊れた要因です。

```powershell
source <(ng completion script)
```

上記を記載すると、ログイン直後にngコマンドを実行して、その出力をbashに流し込む動作をします。自分の環境ではngが正常に動いていなかったため、プロンプトが表示されなかったみたいです。。。

## 対処法
SSHで接続したときにプロンプトが表示されなかったので、OpenSSHを使います。
PowerShellで以下のコマンドを実行します。

```powershell
ssh [ユーザ名]@[IPアドレス] -t bash --noprofile --norc
```

上記コマンドの解説です。

```powershell
ssh [ユーザ名]@[IPアドレス]
```

これはよくあるSSHコマンドですね。ユーザ名に接続する際のユーザを入れて、IPアドレスに接続先のIPアドレスを入れます。

```powershell
-t
```

これはSSHに擬似端末（TTY）を必ず割り当てるためのオプションです。bashは端末が無いと対話シェルとして起動しないことがあるらしく、bashを直接起動させたい場合は必須のオプションとなります。

```powershell
bash
```
bashを起動するためのコマンド。

```powershell
—noprofile
```

以下のような設定ファイルを無視してbashを起動するためのオプション。
- ~/.bash_profile
- ~/.bash_login
- ~/.profile

今回シェルのプロンプトが表示されなくなった原因として上記ファイルが壊れている可能性があったため、上記オプションをつけてます。

```powershell
—norc
```

以下のような設定ファイルを無視してbashを起動するためのオプション。
- ~/.bashrc

先ほどのオプションと理由は同じ。

上記コマンドを実行すると無事bashのプロンプトが表示されました！

##　原因調査
さて、今回の原因かもしれない設定ファイルたちをみてみましょう。
手順で言うと以下です。
1. 現時点の設定ファイルたちをコピーする
2. Ubuntu（OS）の標準設定を復元する
3. 1,2のファイルの差分を比較する

それぞれ以下コマンドで実行します。
### 現時点の設定ファイルたちをコピーする

```powershell
mv ~/.bashrc ~/.bashrc.bak
mv ~/.profile ~/.profile.bak
mv ~/.bash_profile ~/.bash_profile.bak 2>/dev/null
```

### Ubuntu（OS）の標準設定を復元する

```powershell
cp /etc/skel/.bashrc ~/
cp /etc/skel/.profile ~/
```

### 1,2のファイルの差分を比較する

```powershell
diff ~/.bashrc.bak ~/.bashrc
diff ~/.profile ~/.profile.bak
diff ~/.bash_profile ~/.bash_profile.bak 2>/dev/null
```

## おわりに
今回はシェルのプロンプトが表示されなかった時の対処法を共有してみました。
シェルのプロンプトが表示されなくなるという事象はなかなかないとは思いますが、ぜひ参考にしてもらえたらと思います！