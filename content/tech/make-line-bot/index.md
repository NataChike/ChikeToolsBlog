---
title: "【Flask×LINE Messaging API】毎日天気予報を通知するLINE BOTを作ってみた"
date: 2026-06-24
draft: false
slug: "flask-line-bot"
keywords: ["flask", "deploy", "python", "venv", "linebot", "gunicorn", "github"]
---

今回はLINEBOTを作成したので、作成手順について書いていきます。

<!--more-->

## LINE BOTとは
LINEBOTとはLINEが提供するMessaging APIを使用して、
自動応答や自動送信を行えるBOT（アカウント）のことです。

## 今回作るLINE BOT
今回は以下のような要件のLINEBOTを作成します。

- 毎日18:00に天気予報のメッセージを送る
- Flaskで作成

Flaskを使う理由は主に以下２つです。

- 定期送信で簡単な処理のため
- 多くの人がFlaskを使用しており、学習コストが低いため


## 作り方
以下流れでLINEBOTを作成します。
1. LINE DevelopersサイトでLINEBOTを作成する
2. 天気取得APIから天気情報を取得する処理を作成する
3. LINEのメッセージを送信する処理を作成する
4. 定期送信する処理を作成する

### LINE DevelopersサイトでLINEBOTを作成する

まずはメッセージを送信するアカウントを作成します。
以下URLからLINE Developersサイトにアクセスします。
https://developers.line.biz/ja/

その後は以下順序でアカウントを作成できます。

1. プロバイダーの作成
2. チャネルの作成（今回はMessaging APIを選択）
3. LINEBOT用のアカウントを作成

アカウントを作成したら、チャネル基本設定タブの下のほうに
チャネルシークレットが記載されているので、それをコピーしておきましょう。
Flaskでメッセージ送信するときに設定します。

また、同様にMessaging API設定タブの下のほうに
チャネルアクセストークンが記載されているので、同様にコピーしておきましょう。
こちらもFlaskで設定する必要があります。

### 天気取得APIから天気情報を取得する処理を作成する

次はメッセージで送信する天気の情報を取得する処理を作成します。
情報源として今回は天気予報API（livedoor天気互換）を使用します。
（無料で使えるので。。）
https://weather.tsukumijima.net/

こちら使い方は簡単で以下URLにcity_codeのリクエストを付けるだけで使用できます。
https://weather.tsukumijima.net/api/forecast

自分は今東京に住んでいるので東京のcity_codeをリクエストとして付けます。
https://weather.tsukumijima.net/api/forecast?city=130010

実際には以下のようなコードで天気を取得していきます。
```python
def fetch_weather():
    response = requests.get(
        "https://weather.tsukumijima.net/api/forecast?city=130010"
    )
    response.raise_for_status()
    data = response.json()
    forecasts = data.get(
            "forecasts",
            []
        )
    body = {
        "today_telop": (
            forecasts[0]["telop"]
            if len(forecasts) > 0
            else None
        ),
        "today_chance_of_rain": (
            forecasts[0]["chance_of_rain"]
            if len(forecasts) > 0
            else None
        ),
        "tomorrow_telop": (
            forecasts[1]["telop"]
            if len(forecasts) > 1
            else None
        ),
        "tomorrow_chance_of_rain": (
            forecasts[1]["chance_of_rain"]
            if len(forecasts) > 1
            else None
        ),
        "day_after_tomorrow_telop": (
            forecasts[2]["telop"]
            if len(forecasts) > 2
            else None
        ),
        "day_after_tomorrow_chance_of_rain": (
            forecasts[2]["chance_of_rain"]
            if len(forecasts) > 2
            else None
        )
    }
    return body
```

天気予報API（livedoor天気互換）では、天気、天気詳細、気温、降水確率などを今日、明日、明後日の3日分返してくれます。
1日ごとにリスト形式で返してくれるので、上記のようなコードになっています。

### LINEのメッセージを送信する処理を作成する

次に取得した天気情報をLINEのメッセージで送信する処理を作成します。
まずは、Flask側がLINEBOTのアカウントと連携する必要があるため、
.envファイルを作成して先ほどコピーしたチャネルシークレットと
チャネルアクセストークンを設定します。

```.env
# LINE Developers コンソールで取得
LINE_CHANNEL_ACCESS_TOKEN="XXXXXXXXXXXXXXXXXXXXXXXXXX"
LINE_CHANNEL_SECRET="XXXXXXXXXXXXXXXXXXXXXXXXXX"
```

また、flask上でLINE Messaging API SDKが使えるようにインストールしておきます。

```bash
pip install line-bot-sdk
```

次に、.envファイルの情報と取得した天気の情報を送信する処理を作成します。

```python
CHANNEL_ACCESS_TOKEN = os.environ["LINE_CHANNEL_ACCESS_TOKEN"]
CHANNEL_SECRET       = os.environ["LINE_CHANNEL_SECRET"]

configuration = Configuration(access_token=CHANNEL_ACCESS_TOKEN)
handler       = WebhookHandler(CHANNEL_SECRET)

def send_daily_weather():
    weather = fetch_weather()
    message = (
        f"明日の天気は{weather['tomorrow_telop']}です"
    )
    with ApiClient(configuration) as api_client:
        line_bot_api = MessagingApi(api_client)
        line_bot_api.broadcast(
            BroadcastRequest(
                messages=[
                    {
                        "type":"text",
                        "text":message
                    }
                ],
            )
        )
```

### 定期送信する処理を作成する

最後に定期送信する処理を追加します。
BackgroundSchedulerを使用して定期処理を実現します。
実際のコードです。今までのをすべてまとめたものです。
（他、LINEBOTを作成するうえで必要な内容も含めています。
詳しくは以下公式ページを見てみてください。）
https://developers.line.biz/ja/reference/messaging-api/

```python
from flask import Flask, request, abort
from linebot.v3 import WebhookHandler
from linebot.v3.exceptions import InvalidSignatureError
from linebot.v3.messaging import (
    Configuration,
    ApiClient,
    MessagingApi,
    BroadcastRequest
)
from apscheduler.schedulers.background import BackgroundScheduler


app = Flask(__name__)

CHANNEL_ACCESS_TOKEN = os.environ["LINE_CHANNEL_ACCESS_TOKEN"]
CHANNEL_SECRET       = os.environ["LINE_CHANNEL_SECRET"]

configuration = Configuration(access_token=CHANNEL_ACCESS_TOKEN)
handler       = WebhookHandler(CHANNEL_SECRET)

@app.route("/callback", methods=["POST"])
def callback():
    signature = request.headers.get("X-Line-Signature", "")
    body = request.get_data(as_text=True)
    try:
        handler.handle(body, signature)
    except InvalidSignatureError:
        abort(400)
    return "OK"

def fetch_weather():
    response = requests.get(
        "https://weather.tsukumijima.net/api/forecast?city=130010"
        )
    response.raise_for_status()
    data = response.json()
    forecasts = data.get(
            "forecasts",
            []
        )
    body = {
        "today_telop": (
            forecasts[0]["telop"]
            if len(forecasts) > 0
            else None
        ),
        "today_chance_of_rain": (
            forecasts[0]["chance_of_rain"]
            if len(forecasts) > 0
            else None
        ),
        "tomorrow_telop": (
            forecasts[1]["telop"]
            if len(forecasts) > 1
            else None
        ),
        "tomorrow_chance_of_rain": (
            forecasts[1]["chance_of_rain"]
            if len(forecasts) > 1
            else None
        ),
        "day_after_tomorrow_telop": (
            forecasts[2]["telop"]
            if len(forecasts) > 2
            else None
        ),
        "day_after_tomorrow_chance_of_rain": (
            forecasts[2]["chance_of_rain"]
            if len(forecasts) > 2
            else None
        )
    }
    return body

def send_daily_weather():
    weather = fetch_weather()
    message = (
        f"明日の天気は{weather['tomorrow_telop']}です"
    )
    with ApiClient(configuration) as api_client:
        line_bot_api = MessagingApi(api_client)
        line_bot_api.broadcast(
            BroadcastRequest(
                messages=[
                    {
                        "type":"text",
                        "text":message
                    }
                ],
            )
        )

scheduler = BackgroundScheduler(timezone="Asia/Tokyo")
scheduler.add_job(send_daily_weather, "cron", hour=18, minute=0)
scheduler.start()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
```

最後にデプロイして、LINE DevelopersサイトのMessaging API設定タブの
Webhook設定にデプロイした後のURLに/callbackを付けて更新します。

デプロイ方法については以下記事で詳しく解説しています。
[【FastAPI】gunicorn + NginxでAPIをデプロイしてみた]({{< relref "deploy-fastapi" >}})

これでLINEBOTの完成です！

ちなみに、この技術にプラスアルファしたサービスを展開しているので、
興味ありましたら是非使ってみてください！

[アメノン](https://chiketools.com/ame-notification/)

## おわりに

今回は天気予報を通知してくれるLINEBOTを作成しました。
１記事に天気予報取得APIの使い方とLINEBOTの作成方法を入れたため、
ちょっと内容が大きくなってしまいましたが、最後まで見てくれてありがとうございます。
デプロイ部分が雑になってしまったので、もし機会があったら
詳しく書いてみたいと思います。