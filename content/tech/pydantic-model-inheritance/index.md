---
title: "【Python】Pydanticの継承を使ってモデル定義を共通化する"
date: 2026-06-24
draft: false
slug: "pydantic-model-inheritance"
keywords: ["python", "pydantic", "inheritance", "request", "response"]
---

FastAPIなどでPydanticを使ってモデルクラスを書いているときに、
リクエストとレスポンスのパラメータが同じになっちゃったことありませんか？
その時、何も考えず、どちらのクラスにも同じパラメータを書いてもいいのですが、
継承を使うことで片方は省略することができます。

<!--more-->

## pydanticについて

Pydantic（パイダンティック）は、Pythonでデータの型チェック・バリデーション（入力検証）を簡単に行うためのライブラリです。
リクエストやレスポンスをPydanticで定義することで、
自動的に型変換・検証を行ってくれます。


## よくある事象

FastAPIでよくモデルクラスを作成するのですが、
その時に、リクエストとレスポンスで同じパラメータを持つケースがあります。
例えば以下みたいなケース。
UserProfileRequest
```python
from pydantic import BaseModel

class UserProfileRequest(BaseModel):
    username: str
    email: str
    age: int
```

UserProfileResponse
```python
from pydantic import BaseModel

class UserProfileResponse(BaseModel):
    username: str
    email: str
    age: int
```

こういう時、同じことを書かないといけないし、
今後修正を加えるときも二つ修正する必要が出てきて、
修正し忘れ。なんてことも起きます。

そのような事象は、Pydanticモデルを継承することで解決です。


## Pydanticモデルを継承して省略

Pydanticモデルは通常のPythonクラスと同様に継承できます。
先ほどの例で継承をしてみます。
UserProfileBase
```python
from pydantic import BaseModel

class UserProfileBase(BaseModel):
    username: str
    email: str
    age: int
```

UserProfileRequest
```python
from app.models.user_profile.user_profile_base import UserProfileBase

class UserProfileRequest(UserProfileBase):
    pass
```

UserProfileResponse
```python
from app.models.user_profile.user_profile_base import UserProfileBase

class UserProfileResponse(UserProfileBase):
    pass
```

継承元のモデルをインポート、継承先のクラスの引数として指定することで、
同じパラメータを記載する必要がなくなります。
（クラス内に何も書かない場合はpassを記載しておきます。）

さらに、もしレスポンスだけパラメータを追加したくなったら、
以下のようにpassの代わりに追加分を書けばOKです。
UserProfileResponse
```python
from app.models.user_profile.user_profile_base import UserProfileBase

class UserProfileResponse(UserProfileBase):
    address :str
```


## おわりに

今回はモデル作成で便利なPydanticのモデル継承の紹介をしました。
コードレビューをClaudeに任せた時にPydanticのモデル継承の存在を教えてくれました。
最近はAIにいろいろと教えてもらえて大変便利な世の中になったなと日々感じますね。