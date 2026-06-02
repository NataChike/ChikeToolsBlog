---
title: "【Supabase×React】 認証機能実装してみた１(サインアップ編)"
date: 2026-06-02
draft: false
slug: "supabase-react-certification-1"
keywords: ["supabase", "React", "サインアップ", "ログイン", "ログアウト"]
---

今回は本サイトの認証機能をsupabaseに切り替えたので、
本サイトのフロントフレームワークであるreactとsupabaseを組み合わせて認証機能を実装する手順を書いていきたいと思います。

※本記事にソースコードが記載されていますが、このサイトで使われているソースを
少しいじったものになっています。
まるっきりこのサイトの見た目になるわけではないこと誤認識おきください。

<!--more-->

## 今回のゴール

今回のゴールは認証機能の一通りの実装です。
SupabaseとReactの紐づけ、ユーザ登録、ログイン、ログアウトを実装していきます。
※ログイン、ログアウトは以下記事で書いてます。

[【Supabase×React】 認証機能実装してみた２（ログイン/ログアウト編）]({{< relref "supabase-react-certification-2" >}})

この記事ではユーザ登録まで書いてます。

## Supabaseとは

PostgreSQL をベースにしたオープンソースのバックエンド開発プラットフォームです。
機能として以下のようなものがあり、今回は認証機能を使っていきます。

- DB
- 認証
- ストレージ
- リアルタイム通信
- EdgeFunctions
- 自動API生成

## 認証機能実装手順

Supabase×Reactでの認証機能実装は以下の流れで行います。

1. Supabaseのプロジェクト作成
2. ReactプロジェクトにSupabaseライブラリをインストール
3. Supabaseクライアントを作成
4. ユーザ登録機能実装

本記事ではここまで

5. ログイン機能実装
6. ログアウト機能実装

こちらの内容は以下記事に書いてるので以下をご参照ください！

[【Supabase×React】 認証機能実装してみた２（ログイン/ログアウト編）]({{< relref "supabase-react-certification-2" >}})

### Supabaseのプロジェクト作成

まずは自分用のプロジェクトを作成します。
プロジェクトは1サービス単位で作成します。
（自分の場合は「ちけの便利ツール」というサイトで１プロジェクト）

まずは以下リンクからSupabaseの画面に飛んでユーザ登録をしましょう。
（自分はGitHubアカウントを使用してSSOでユーザ登録しました。）

[Supabaseのダッシュボード画面](https://supabase.com/dashboard/org/mbutyihncwwiqvzatlkl)

ユーザ登録をしたら新しくプロジェクトを作成します。
基本的にはデフォルト設定のまま作成で大丈夫です。
※作成時にデータベースのパスワードを設定します。後に使うので覚えておきましょう。

### ReactプロジェクトにSupabaseライブラリをインストール

以下コマンドを実行してReactプロジェクトにSupabaseライブラリをインストールします。

```bash
npm install @supabase/supabase-js
```

### Supabaseクライアントを作成

次にSupabaseクライアントを作成します。
ここで、先ほど作成したプロジェクトと連携するための情報である、
SupabaseURLとSupabaseAnonKeyを設定します。
URLとAnonKeyは直書きではなく、別でenvファイルを作成してそこから読み込むのがおすすめ。

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(
    supabaseUrl,
    supabaseAnonKey, 
)
```

```env
VITE_SUPABASE_URL=https://XXXXXXXXXXXXXX.supabase.co
VITE_SUPABASE_ANON_KEY=sb_XXXXXXXXXXXXXXXXXXX
```

基本的には、上記のcreateClientを各コンポーネントで呼び出して、
Supabaseの機能を使っていきます。


### ユーザ登録機能実装

次はいよいよユーザ登録機能の実装です。
ユーザ登録はSupabaseが用意しているサインアップ関数を使用します。
実際のコードは以下です。

```typescript
import { useState } from 'react'
import { Link }
    from 'react-router-dom'
import "./Signup.css";
import { supabase } from '../../lib/supabase';


export default function Signup() {
    //フォームに入力する各変数をステートで宣言
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    //裏で処理している間に描画を変更するためにBoolean型でloadingを宣言
    const [loading, setLoading] = useState(false)

    //パスワードの見える見えないの切り替え用変数を宣言
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    //新規登録ボタンを押したときの処理
    const handleSignup = async () => {
        //パスワードと確認用パスワードが違っていたら何もせず、アラートを出す。
        if (password !== confirmPassword) {
            alert('パスワードが一致しません')
            return
        }
        //処理返し前にloadingをtrueにすることでボタンを「Loading...」表示に
        setLoading(true)

        //ここでSupabaseのサインアップ関数を呼び出す。
        //emailRedirectToで認証用メールのリンクからどこにリダイレクトするかを設定する
        const { error } =
            await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}`
                }
            })
        //処理が終了したタイミングでloadingをfalseにすることでボタンを「新規登録」表示に戻す
        setLoading(false)

        //もしサインアップ関数でerrorが発生したらアラートでエラーを表示
        if (error) {
            alert(error.message)
            return
        }
        //もし無事にサインアップ関数が実行されたら、認証用のメールを送信したことをアラートで伝える
        alert(
            '確認メールを送信しました'
        )
    }

    return (
        <>
            <div className="card shadow-sm">
                <div className="card-body p-4">
                    <div className='row'>
                        <h2 className="text-center mb-4">新規登録</h2>
                        <div className="mb-3">
                            <label className="form-label">メールアドレス</label>
                            <input
                                className="form-control"
                                type="email"
                                value={email}
                                placeholder='example@mail.com'
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">パスワード</label>
                            <div className="input-group">
                                <input
                                    className="form-control"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(
                                            e.target.value
                                        )
                                    }
                                />
                                <button
                                    className="btn btn-outline-secondary"
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">
                                パスワード確認
                            </label>
                            <div className="input-group">
                                <input
                                    className="form-control"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="confirm password"
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(
                                            e.target.value
                                        )
                                    }
                                />
                                <button
                                    className="btn btn-outline-secondary"
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    <i className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>
                            </div>
                        </div>
                        <div className="mb-3">
                            <button className="btn btn-primary w-100 mt-3" onClick={handleSignup}
                                disabled={loading}>
                                {loading
                                    ? 'Loading...'
                                    : '新規登録'}
                            </button>
                        </div>
                        <hr></hr>
                        <div className="text-center">
                            <p>
                                すでにアカウントを
                                お持ちですか？
                            </p>

                            <Link to="/login" className="text-decoration-none">
                                ログインはこちら
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

```

また、認証用メールからのリダイレクト先はSupabaseのコンソール上でも設定する必要があります。
（設定しないと、リダイレクト先に認証用の情報を送れないです。）
Authentication→URL Configuration→Redirect URLsにリダイレクト先のURLを設定します。
今回でいうとhttps://chiketools.com

また、認証用メールのテンプレートも作成しましょう。
Authentication→Emails→Templates→Confirm sign upでテンプレート設定ができます。
自分は以下のような設定にしています。

```mail subject
【ちけの便利ツール】メールアドレス認証のお願い
```

```mail body
<p>ちけの便利ツールをご利用いただきありがとうございます。</p>

<p>このメールは、アカウント登録時に入力されたメールアドレス宛に送信されています。</p>

<p>ご利用を開始するには、以下のリンクをクリックしてメールアドレスの認証を完了してください。</p>

<p>
    <a href="{{ .ConfirmationURL }}">
        メールアドレスを認証する
    </a>
</p>

<p>認証が完了すると、ちけの便利ツールをご利用いただけます。</p>

<p>※ このリンクの有効期限には制限があります。</p>
<p>※ 本メールに心当たりがない場合は、このメールを破棄してください。</p>

<p>
――――――――――<br/>
ちけの便利ツール
</p>
```

これでユーザ登録機能実装完了です。

## おわりに

今回はSupabaseとReactを連携させて認証機能を実装してみました。
認証機能は自作でもいいのですが、やはり人様の情報を握ることになるので、
責任をあまり持ちたくないなと思いSaaSに頼ることにしましたｗ
各認証用の関数を用意してくれているため、実装も簡単にできるので、
ぜひ皆さんもSupabaseを使ってみてください！（無料枠もあるしね）

