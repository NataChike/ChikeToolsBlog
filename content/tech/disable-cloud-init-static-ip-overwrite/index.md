---
title: "【Ubuntu】cloud-initで固定IP設定が上書きされる問題"
date: 2026-05-03
draft: false
slug: "disable-cloud-init-static-ip-overwrite"
keywords: ["Linux", "Ubuntu", "staticip"]
---

いつものようにRaspberry Pi4（Ubuntu 22.04 Server）にSSHで接続しようとしたら、
接続先が見つからないと言われました。
ラズパイのIPが変更されていたのが原因でした。
今回はIPを**しっかりと**固定する方法を話します。
（しっかりとというのが大事）

<!--more-->

## IPを固定化しているつもりだった

自分はサーバを立ち上げるときにSSH接続をしたかったので、
割と初めの段階でIPを固定化していました。
以下のような手順でIPの固定化を行っていました。

1. netplan配下に50-cloud-init.yamlを追加（ない場合は）
2. 50-cloud-init.yamlにIP固定化の設定を記載

上記方法で固定IP化が出来ていたのですが、いつの間にか別IPに変化していました。。


## IPが変化した原因

IPが変化したのは50-cloud-init.yamlが自動で更新されたことが原因でした。
サーバの再起動やネットワーク再初期化が行われると、
50-cloud-init.yamlが更新される可能性があるとのことでした。
（チャッピー曰く）


## 対処法

50-cloud-init.yamlが更新されてIPが変わるというのであれば、
更新をさせないよう設定を追加すればよいです。
以下のように設定を加えて自動更新を止めます。

1. /etc/cloud/cloud.cfg.d配下に99-disable-network-config.cfgを作成
2. 99-disable-network-config.cfgにcloud-initを更新させないための設定を記載

以下のように記載します。
```99-disable-network-config.cfg
network: {config: disable}
```

上記を記載することで、サーバの再起動やネットワーク再初期化が
行われてもcloud-initが更新されることはありません。

## おわりに

今回はIPを**しっかりと**固定する方法を書いてみました。
netplanにIP固定化の設定を記載するだけでは、固定化ができておらず、
さらに、再起動を行ってもそのnetplanを更新させないというのが重要でした。