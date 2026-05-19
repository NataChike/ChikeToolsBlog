---
title: "【FastAPI】gunicorn + NginxでAPIをデプロイしてみた"
date: 2026-05-19
draft: false
slug: "deploy-fastapi"
keywords: ["fastapi", "deploy", "python", "venv", "nginx", "gunicorn", "github"]
---

問い合わせ用のAPIをFastAPIを使って作ったので、
今回はそれをデプロイしていきたいと思います。

<!--more-->

##　環境

今回のデプロイ時の環境は以下です。

- OS:Ubuntu 22.04 Server
- Python（3.13.13）
- フレームワーク:FastAPI
- 仮想環境:venv
- gunicorn
- webサーバ:nginx
- Gitホスティングサービス:GitHub


##　デプロイ手順

以下がデプロイの流れです。

1. ライブラリをrequirements.txtに保存
1. .gitignoreを設定
1. githubに公開
1. サーバ上にpython等をインストール
1. Githubからclone
1. venv構築
1. requirements.txtからライブラリをインストール
1. gunicornをインストール&requirements.txtに登録
1. systemd設定
1. Nginx設定

結構手順長いですが、頑張っていきましょーー

### ライブラリをrequirements.txtに保存

まずは、サーバ上でも同じライブラリを使用するために、
ローカルのvenv内に存在するライブラリをrequirements.txtに
保存します。
以下コマンドでライブラリをrequirements.txtに保存します。

```bash
pip freeze > requirements.txt
```

以下みたいなイメージです。
requirements.txtだけサーバに送れば
同じライブラリをサーバ上でもインストールすることができます！

![requirements.txt](requirements.txt.png)


###　.gitignoreを設定

gitignoreにgithub上に公開したくないファイルを設定します。
今回はvenvと.envファイルは公開したくないので、以下のように記載します。

```.gitignore
.env
venv
```

### githubに公開

次にローカル上のソースコードをGithubに公開します。
以下コマンドで公開していきます。

```bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/[GitHubのユーザ名]/[GitHubのリポジトリ名].git
git branch -M [GitHubのブランチ名]
git push -u origin [GitHubのブランチ名]
```


### サーバ上にpython等をインストール

これからはいよいよサーバ上での作業です。
まずは、Python等の必要最小限のライブラリをインストールします。

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y python3 python3-venv python3-pip git nginx
```
既にインストール済みの方は飛ばしてください。


### Githubからclone

次に先ほどGitHubにあげたソースをサーバ上にコピーします。
コピーしたい場所まで移動した後に以下コマンドを実行します。

```bash
git clone https://github.com/[GitHubのユーザ名]/[GitHubのリポジトリ名].git
```

サーバ上にGitHubにあげたソースコードがコピーされるはずです。


### venv構築

次に、requirements.txtからライブラリをインストールする前準備として、
仮想環境であるvenvを構築します。
ソースコードのルートディレクトリに移動したあとに、
以下コマンドを実行することで簡単に構築できます。

```bash
python3 -m venv [仮想環境名（なんでもOK）]
```

構築したら以下コマンドで仮想環境を有効化しましょう。

```bash
source [仮想環境名]/bin/activate
```

一応以下コマンドで仮想環境を無効化することができます。

```bash
deactivate
```


### requirements.txtからライブラリをインストール

仮想環境の構築ができたので、次はローカルで使用していたライブラリを
サーバ上でもインストールします。
以下コマンドを実行することでrequirements.txtに記載されたライブラリを
一括インストールできます。

```bash
pip install -r requirements.txt
```


### gunicornをインストール&requirements.txtに登録

次に、gunicornをインストールします。
gunicornはpythonのwebアプリを動かすための実行サーバです。
以下コマンドを実行してインストールします。

```bash
pip install gunicorn
```

インストールしたらrequirements.txtに登録しておきましょう。

```bash
pip freeze > requirements.txt
```

### systemd設定

次にserviceファイルを作成してsystemdで常駐化させましょう。
以下コマンドを実行してserviceファイルを作成します。

```bash
sudo vi /etc/systemd/system/[サービス名（なんでもOK）].service
```

以下のようにserviceファイルに記載していきます。

```bash
[Unit]
Description=[このサービスの説明（なんでもOK）]
After=network.target

[Service]
User=[このサービスを実行するユーザ（以下WorkingDirectoryの実行権限を持っているユーザ）]

WorkingDirectory=[ソースコードのルートディレクトリのパス]

Environment="PATH=[ソースコードのルートディレクトリのパス]/venv/bin"

ExecStart=[ソースコードのルートディレクトリのパス]/venv/bin/gunicorn \
    -w 4 \
    -k uvicorn.workers.UvicornWorker \
    -b 127.0.0.1:8000 \
    main:app

Restart=always
RestartSec=[再起動する際の待機時間（自分は3にしてます）]

[Install]
WantedBy=multi-user.target
```

※main:appの部分はmain.pyの位置によって変わります。
自分の場合はappディレクトリの下にmain.pyがあるのでapp.main:appになります。

serviceファイルを作成したら、以下コマンドを実行してサービスを開始しましょう。

```bash
sudo systemctl start [サービス名（なんでもOK）]
```

起動できたら、以下コマンドを実行してサービスの自動起動を有効化しましょう。

```bash
sudo systemctl enable [サービス名（なんでもOK）]
```

これでFastAPIで作成したAPIが常に起動された状態になります！

### Nginx設定

最後に、外部からの呼び出しにも対応できるようにNginxの設定を行いましょう。
以下コマンドを実行してnginxの設定ファイルを作成します。

```bash
sudo vi /etc/nginx/conf.d/[設定ファイル名（なんでもOK）].conf
```

以下のように書いていきます。

```bash
server {
    listen 80;
    listen [::]:80;
    server_name chiketools.com;

    # ChikeTools-API
    location /api/ {
        proxy_pass http://127.0.0.1:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

locationの後ろの値がURLのドメインの後ろに来た時にproxy_passが呼ばれます。
上記の場合はchiketools.com/api/を読んだ場合、
http://127.0.0.1:8000/api/（つまり先ほど作ったサービス）が呼ばれます。


設定ファイルを作成したら以下コマンドを実行して、
設定ファイルの内容に不備はないかを確認しましょう。

```bash
sudo nginx -t
```

不備が無ければ、以下コマンドを実行してnginxを再起動しましょう

```bash
sudo systemctl restart nginx
```

これでFastAPIのデプロイが完了です！

##　おわりに

今回はFastAPIのデプロイについて書いてみました。
かなり長くなってしまいましたが、手順を一つ一つある程度丁寧に書いたつもりなので、
ぜひ読んでいただけたらと思います！
まだ、知識浅いですが、もし質問ございましたら、今回作成した問い合わせからご連絡ください！