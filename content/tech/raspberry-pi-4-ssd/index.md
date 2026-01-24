---
title: "RaspberryPi4をSSDで起動してみた"
date: 2026-01-24
draft: false
slug: "raspberry-pi-4-ssd"
---

今回はRaspberryPi4(以下ラズパイ)でSDカードで起動していたのをSSDで起動するようにしてみました。今回はそのやり方について書いていきたいと思います。前回の記事でSDカードのバックアップを取得したので、安心してSSDに移行できます。この記事を見てSSDで起動したいという方はぜひ以下記事を見てバックアップを取得してからやってみてください！<br>
[RaspberryPi4のバックアップを取ってみた]({{< relref "raspberry-pi-4-backup" >}})


## SSDで起動するまでの流れ

大まかなSSDで起動するまでの流れは次の通りです。
1. SSDをラズパイに接続
2. SSDのパーティション作成
3. SSDのファイルシステム作成
4. SSDをマウント
5. OSをSSDにコピー
6. fstabとcmdline.txtを修正
7. SDカードを抜いて起動

これから詳しく記載していきます。なお今回の手順はChatGPTに聞きながら作成したものになります。AIアレルギーの人はそっとブラウザバックしていただけると幸いです。。

## SSDをラズパイに接続
これをしなきゃ何も始まりません。とりあえずUSB3.0（青色の部分）にSSDを差し込みましょう！

## SSDのパーティションを作成
SSDをラズパイに接続したらパーティションを作成します。何をしているかというと、SSDの中身を2分割にします。ラズパイを起動させるためのデータを格納する場所と起動した後にいろいろ動くための（Webサーバを起動したり）データを格納する場所に分けます。<br>
コマンドでいうと以下流れで進めていきます。
```text
lsblk
```
このコマンドはラズパイに接続されているドライブの一覧を表示してくれます。sdaみたいなのが表示されていれば、それがSSDです。（mmcblk0がSDカード）

```text
sudo parted /dev/sda
```
このコマンドでパーティションを作成するための対話型ツールを起動します。
```text
mklabel gpt
mkpart primary fat32 1MiB 513MiB
mkpart primary ext4 513MiB 100%
```
起動したら上記コマンドを実行していきます。

mklabel gptでGPT形式のパーティションテーブルを作成します。

mkpart primary fat32 1MiB 513MiBで約500MBのパーティションを作成しています。このパーティションは起動するためのパーティションになります。（ラズパイのブートROMはFAT32しか読めないため起動用としてパーティションを分ける必要があります。）

mkpart primary ext4 513MiB 100%で約450GB（SSDの容量約500GB-起動用パーティション約500MB）のパーティションを作成します。このパーティションはOS本体用のパーティションです。OSがUbuntu Serverなのでその標準であるext4を使用します。

## SSDのファイルシステム作成
パーティションの作成ができたら次はファイルシステムの作成です。先ほど作成した各パーティションにファイルシステムを作成していきます。<br>
コマンドでいうと以下流れ進めていきます。
```text
sudo mkfs.vfat -F32 /dev/sda1
sudo mkfs.ext4 /dev/sda2
```
上記コマンドで各パーティションにファイルシステムを作成していきます。先ほどのパーティション作成時にも各パーティションに対してファイルシステムを指定していますが、あくまでもこのファイルシステムを使うよという宣言だけです。上記コマンドを実行することでファイルシステムを作成することができます。

## SSDをマウント
次にSSDをマウントしていきます。SSDのOS本体用パーティションを/mnt/ssdにマウントします。マウントをするとOS本体用パーティションが/mnt/ssdからアクセスできます。図にすると以下みたいな感じ。

![SSDマウント](SSD_Mount.drawio.png)

その後に、マウントしたSSDのbootディレクトリにfirmwareディレクトリを作成して、さらにそこにSSDの起動用パーティションをマウントします。<br>
コマンドでいうと以下流れで進めていきます。
```text
sudo mount /dev/sda2 /mnt/ssd
sudo mkdir -p /mnt/ssd/boot/firmware
sudo mount /dev/sda1 /mnt/ssd/boot/firmware
```
sudo mount /dev/sda2 /mnt/ssdこのコマンドで/mnt/ssdに/dev/sda2（OS本体用パーティション）をマウント。

sudo mkdir -p /mnt/ssd/boot/firmwareこのコマンドでマウントしたSSDのbootディレクトリにfirmwareディレクトリを作成。

sudo mount /dev/sda1 /mnt/ssd/boot/firmwareこのコマンドで/mnt/ssd/boot/firmwareに/dev/sda1（起動用パーティション）をマウント。

## OSをSSDにコピー
次はいよいよ、SDカードに格納されている全データをSSDにコピーします！<br>
コマンドでいうと以下流れで進めていきます。
```text
sudo rsync -aAXv \
--exclude={"/dev/*","/proc/*","/sys/*","/tmp/*","/run/*","/mnt/*","/media/*","/lost+found"} \
/ /mnt/ssd
```
コピーは数分かかると思います。。

## fstabとcmdline.txtを修正
はい、ここまででSDカードに格納されていたラズパイの中身を完璧にSSDにコピーすることができました！次はラズパイにSDカードではなくSSDを使うんだよと教え込みます。そのためにfstabとcmdline.txtを修正する必要があるのですが、それぞれ以下のような役割があるそうです。
- cmdline.txtを修正すると起動直後にSDカードではなくSSDを使うというように設定ができる。
- fstabを修正すると起動途中から起動後にSDカードではなくSSDを使うというように設定ができる。
ただ、上記二つのファイルを修正するにはSSDの各パーティションのUUIDが必要なので、その情報を取得してから各ファイルの修正を行っていきます。<br>
コマンドでいうと以下流れで進めていきます。
```text
lsblk -f
```
上記コマンドでまずUUIDを調べる。
```text
sda1 vfat XXXX-XXXX /mnt/ssd/boot/firmware
sda2 ext4 XXXX-XXXX-XXXX-XXXX /mnt/ssd
```
コマンドを実行すると上記のようにsda1とsda2のUUID（XXXXになってる部分）が表示されるのでそれをメモしておこう。UUIDを取得できたら下記コマンドでまずはfstabを修正していこう。
```text
sudo nano /mnt/ssd/etc/fstab
```
fstabの中身は以下みたいに書き換えよう。
```text
UUID=XXXX-XXXX /boot/firmware vfat defaults 0 1
UUID=XXXX-XXXX-XXXX-XXXX / ext4 defaults,noatime 0 1
```
fstabを書き換えたら次はcmdline.txtを修正しよう。同様に下記コマンドでcmdline.txtを修正。
```text
sudo nano /mnt/ssd/boot/firmware/cmdline.txt
```
cmdline.txtの中身は以下みたいに書き換えよう。
```text
console=serial0,115200 console=tty1 root=XXXX-XXXX-XXXX-XXXX rootfstype=ext4 fsck.repair=yes rootwait
```
これでいよいよSSDで起動するための準備が整いました！

## SDカードを抜いて起動
さて、もうSDカードは用済みです。以下コマンドを実行してSDカードを抜きましょう。
```text
sync
sudo poweroff
```
一応シャットダウンする前にsyncをしておきましょう。syncをするとメモリに保存されている変更データが強制的にディスクに書き込まれます。先ほどのfstabとcmdline.txtの修正を強制的にディスクに書き込むことで事故を防ぎます。

SDカードを抜きましたか。。？
抜いたら再度ラズパイを起動させましょう！そしたらSSDで起動されているはずです！
もし無事にSSDから起動できていれば最初に表示されるディスク使用量がSSDの容量に変わっているはずです。
```text
Usage of /:            1.0% of 456.89GB
```
まあ、SDカードぬいた状態で起動できているならそもそも問題ないはずですけどね。。

でも、SDカードからSSDに変わったのが目で見える変化だと嬉しいですよね！

## まとめ
さてまとめに入ります。今回の記事めちゃ長かったですね。書いてるこっちが疲れましたｗｗでもその分見ている人のためになる情報が含まれていればうれしいです。今回初めてパーティションの作成をしたり、ファイルシステムの作成をしたので、その辺をもうちょっと学習して自分なりにまとめられたらいいなと思いました。まとめられたら、その内容を再度記事として皆さんに共有できたらと思います！
