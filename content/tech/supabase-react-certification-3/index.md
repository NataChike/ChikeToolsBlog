---
title: "【Supabase×React】 認証機能実装してみた３（パスワードリセット編）"
date: 2026-06-25
draft: false
slug: "supabase-react-certification-3"
keywords: ["supabase", "React", "パスワードリセット"]
---

ちょっと前にSupabaseとReactを連携させて、認証機能を実装しました。
その認証機能にパスワードリセット機能を追加させたので、
そのことについて書いていきます。
過去のSupabaseとReactを連携させた認証機能の解説は以下記事をご覧ください。

[【Supabase×React】 認証機能実装してみた１(サインアップ編)]({{< relref "supabase-react-certification-1" >}})

[【Supabase×React】 認証機能実装してみた２（ログイン/ログアウト編）]({{< relref "supabase-react-certification-2" >}})

<!--more-->

## 今回のゴール

今回のゴールはパスワードリセット機能の実装です。
パスワードリセットは、パスワードリセット用のメールを送信する機能と、
パスワードリセット用のフォームを表示する機能の2つに分かれていきます。
上記２つの作成をもって今回のゴールとします。


## パスワードリセット実装手順

Supabase×Reactでのパスワードリセットの実装は以下の流れで行います。

1. パスワードリセット用のメール送信機能の実装
2. パスワードリセット用のフォームを表示する機能の実装

### パスワードリセット用のメール送信機能の実装

まずはパスワードリセット用のメール送信機能の実装です。
パスワードリセット用のメールアドレスを入力するフォームを作成し、
送信ボタンを押したらパスワードリセット用のメールが送信されるようにします。
以下が実際のコードです。

```typescript
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function ForgotPassword() {
    //フォームに入力する各変数をステートで宣言
    const [email, setEmail]
        = useState('')

    //裏で処理している間に描画を変更するためにBoolean型でloadingを宣言
    const [loading, setLoading]
        = useState(false)

    //再設定メールを送信ボタンを押したときの処理
    const handleResetRequest =
        async () => {
            //処理開始前にloadingをtrueにすることでボタンを「Sending...」表示に
            setLoading(true)

            //ここでSupabaseのパスワードリセット用のメール送信関数を呼び出す
            const { error } =
                await supabase.auth.resetPasswordForEmail(email, {
                            redirectTo: `${window.location.origin}/reset-password`
                        })

            //処理が終了したタイミングでloadingをfalseにすることでボタンを「再設定メールを送信」表示に戻す
            setLoading(false)

            //もしパスワードリセット用のメール送信関数でerrorが発生したらアラートでエラーを表示
            if (error) {
                setLoading(false)
                alert(error.message)
                return
            }

            //もしパスワードリセット用のメール送信関数が実行されたら、成功メッセージをアラートで表示
            alert(
                'パスワードリセットメールを送信しました。'
            )
        }

    return (
        <div className="auth-container">
            <div className="card shadow-sm">
                <div className="card-body p-4">
                    <div className="row">
                        <h2 className="text-center mb-4">
                            パスワード再設定
                        </h2>
                        <p className="text-muted text-center mb-4">
                            登録したメールアドレスを入力してください。
                            <br />
                            再設定用のリンクを送信します。
                        </p>
                        <div className="mb-3">
                            <label className="form-label">
                                メールアドレス
                            </label>
                            <input
                                className="form-control"
                                type="email"
                                placeholder="example@email.com"
                                value={email}
                                onChange={(e) =>
                                    setEmail(
                                        e.target.value
                                    )
                                }
                            />
                        </div>
                        <div className="mb-3">
                            <button
                                className="btn btn-primary w-100 mt-3"
                                onClick={
                                    handleResetRequest
                                }
                                disabled={loading}
                            >
                                {loading
                                    ? 'Sending...'
                                    : '再設定メールを送信'}
                            </button>
                        </div>
                        <hr />
                        <div className="text-center">
                            <Link
                                to="/login"
                                className="text-decoration-none"
                            >
                                ログイン画面に戻る
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
```

これでパスワードリセット用のメール送信機能の実装完了です。

### パスワードリセット用のフォームを表示する機能の実装

次にパスワードリセット用のフォームを表示する機能の実装です。
こちらでは、新しいパスワードを入力するためのフォームを作成します。
入力されたらSupabaseの関数を使ってパスワードを更新します。
以下が実際のコードです。

```typescript
import {
    useState,
} from 'react'

import { supabase } from '../../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function ResetPassword() {
    //Reactのページ遷移機能の宣言
    const navigate = useNavigate()

    //フォームに入力する各変数をステートで宣言
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    //裏で処理している間に描画を変更するためにBoolean型でloadingを宣言
    const [loading, setLoading] = useState(false)

    //パスワードの見える見えないの切り替え用変数を宣言
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    //更新ボタンを押したときの処理
    const handleUpdatePassword =
        async () => {
            //パスワードが一致しなかった場合に注意書きを表示
            if (password !== confirmPassword) {
                alert('パスワードが一致しません')
                return
            }

            //処理開始前にloadingをtrueにすることでボタンを「Loading...」表示に
            setLoading(true)

            //ここでSupabaseのパスワード更新関数を呼び出す。
            const { error } =
                await supabase.auth.updateUser({ password })

            //もしパスワード更新関数でerrorが発生したらアラートでエラーを表示
            if (error) {
                setLoading(false)
                alert(error.message)
                return
            }

            //パスワード更新のために一時的に認証状態になっていたものを解除
            await supabase.auth.signOut()

            //処理が終了したタイミングでloadingをfalseにすることでボタンを「更新」表示に戻す
            setLoading(false)

            //もしパスワード更新関数が実行されたら、成功メッセージをアラート表示
            alert(
                'パスワードリセットしました。'
            )

            //もしパスワード更新関数が実行されたら、トップページに遷移する
            navigate('/login')
        }

    return (
        <div className="auth-container">
            <div className="card shadow-sm">
                <div className="card-body p-4">
                    <div className="row">
                        <h2 className="text-center mb-4">
                            新しいパスワード
                        </h2>
                        <div className="mb-3">
                            <label className="form-label">
                                新しいパスワード
                            </label>
                            <div className="input-group">
                                <input
                                    className="form-control"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="new password"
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
                            <div className="form-text">
                                8文字以上で入力してください。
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
                            <div className="form-text">
                                8文字以上で入力してください。
                            </div>
                        </div>
                        <div className="mb-3">
                            <button
                                className="btn btn-primary w-100 mt-3"
                                onClick={
                                    handleUpdatePassword
                                }
                                disabled={loading}
                            >
                                {loading
                                    ? 'Updating...'
                                    : '更新'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
```

これでパスワードリセット機能の実装ができました！


## おわりに

今回はSupabaseとReactを連携させてパスワードリセット機能を実装してみました。
基本的にはSupabase側が関数を用意しているので、簡単に実装ができますね。
