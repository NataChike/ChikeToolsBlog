---
title: "【FastAPI × Resend】問い合わせフォーム用メール送信APIを実装してみた"
date: 2026-05-17
draft: false
slug: "fastapi-contact-form-with-resend"
keywords: ["fastapi", "Resend", "python", "メール送信", "問い合わせフォーム"]
---

今回はこのサイトの問い合わせフォームを一新したいと思い、
FastAPIとResendを使用して問い合わせフォームを新しく作ってみました。

<!--more-->

## 今回やりたいこと

今回やりたいことは自分のサイトに問い合わせフォームを作成することです。
サイト上で以下情報を入力すると、管理人である自分のメールボックスに、
問い合わせメールが届くようにします。

- 問い合わせ者の名前
- 問い合わせ者のメールアドレス
- 問い合わせの件名
- 問い合わせ内容


## FastAPIとは

メール送信の実装はFastAPIで行います。
FastAPIとはPythonでWebAPIを高速に開発するためのモダンなフレームワークです。
今回は大きく以下2点の理由から採用しました。

- フロントはReactを使うのでAPI特化したフレームワークを使いたかったから
- 少ないリソースで実装できるから（もともと使用していたSpring Bootに比べて軽い）


## ディレクトリ構造

初めてFastAPIを触るので、チャッピーと話しながらディレクトリ構造を考えました。
大体よくあるフレームワークと同じです。

```bash
app
├── main.py
├── models
│   ├── contact_request.py
│   └── contact_response.py
├── routes
│   └── contact.py
└── services
    └── email_service.py
```

### 各ディレクトリの解説

- models：各APIのDTO（リクエストやレスポンス時のパラメータ）を格納
- routes：各APIのパスを格納
- services：各API内の処理を格納


## 実際のコード

各Pythonファイルの中身を解説していきます。

### main.py

```python
from fastapi import FastAPI
from app.routes import contact
from fastapi.middleware.cors import CORSMiddleware

# プロジェクト名
app = FastAPI(title="ChikeToolsAPI")

# ルーターを登録
app.include_router(contact.router)

# API呼び出し元のサーバ
origins = [
    "http://localhost:5173",  # React開発サーバー
]

# CORS用ミドルウェア
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

CORS用のミドルウェアを追加しないと、ReactからAPIを呼び出すときに
CORSでブロックされてしまいます。

### contact_request.py

```python
from pydantic import BaseModel, EmailStr

class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str
```

このリクエストに問い合わせ時の内容を代入してメール送信を行っています。


### contact_response.py

```python
from pydantic import BaseModel

class ContactResponse(BaseModel):
    message: str
```

このレスポンスに問い合わせメール送信時に返ってくるパラメータを格納しています。
エラー時にはエラーメッセージが上記messageに格納されます。


### contact.py

```python
from fastapi import APIRouter
from app.models.contact_request import ContactRequest
from app.models.contact_response import ContactResponse
from app.services.email_service import send_contact_email

router = APIRouter()

@router.post("/contact", response_model=ContactResponse)
def create_contact(contact: ContactRequest):
    return send_contact_email(contact)
```

ルーティングを行っています。**/contact**を受け取ったらcreate_contactを実行します。


### email_service.py

```python
import os
import resend
from fastapi import HTTPException
from dotenv import load_dotenv
from app.models.contact_request import ContactRequest
from app.models.contact_response import ContactResponse

# Resend APIクライアント
load_dotenv()  # .env ファイルを読み込む
resend.api_key = os.getenv("RESEND_API_KEY")

def send_contact_email(request: ContactRequest) -> ContactResponse:
    try:
        resend.Emails.send({
            "from":"contact@chiketools.com",
            "to":"chiketools@gmail.com",
            "subject":f"問い合わせ: {request.subject}",
            "html":f"""
            <p>名前: {request.name}</p>
            <p>メール: {request.email}</p>
            <p>題名: {request.subject}</p>
            <p>内容: {request.message}</p>
            """
        })

        return ContactResponse(
            message="お問い合わせを送信しました"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"メール送信に失敗しました: {str(e)}"
        )
```

ResendのAPIKeyは別で.envファイルを作成してそこから読み取るようにしています。
その際にpython-dotenvというライブラリを使用しています。
※GitHub等にあげる場合は.gitignoreに.envファイルを必ず加えておきましょう！

## おわりに

今回はFastAPIを使用して問い合わせ時のメール送信APIを作成しました。
FastAPIを初めて使っての感想ですが、リソースを全然食わないのはありがたいし、
コード量が少なくなるのもいいですね！（まあ一長一短ですが。。）