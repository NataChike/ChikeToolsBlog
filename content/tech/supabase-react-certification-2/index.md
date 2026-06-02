---
title: "【Supabase×React】 認証機能実装してみた２（ログイン/ログアウト編）"
date: 2026-06-02
draft: false
slug: "supabase-react-certification-1"
keywords: ["supabase", "React", "サインアップ", "ログイン", "ログアウト"]
---

今回は以下記事の続きで、SupabaseとReactを連携させて
ログイン、ログアウトの機能を実装したいと思います。

[【Supabase×React】 認証機能実装してみた１(サインアップ編)]({{< relref "supabase-react-certification-1" >}})

上の記事では、SupabaseとReactの紐づけ方と
サインアップの機能実装を解説しているので、
まだ見ていない方はぜひ上の記事も見てみてください！

※本記事にソースコードが記載されていますが、このサイトで使われているソースを
少しいじったものになっています。
まるっきりこのサイトの見た目になるわけではないこと誤認識おきください。

<!--more-->

## 今回のゴール

今回のゴールは認証機能の一通りの実装です。
SupabaseとReactの紐づけ、ユーザ登録、ログイン、ログアウトを実装していきます。
※SupabaseとReactの紐づけ、ユーザ登録は以下記事で書いてます。
この記事ではログイン、ログアウトの実装について書いてます。

[【Supabase×React】 認証機能実装してみた１(サインアップ編)]({{< relref "supabase-react-certification-1" >}})

## 認証機能実装手順

Supabase×Reactでの認証機能実装は以下の流れで行います。

1. Supabaseのプロジェクト作成
2. ReactプロジェクトにSupabaseライブラリをインストール
3. Supabaseクライアントを作成
4. ユーザ登録機能実装

上記内容は以下記事に書いてるので以下をご参照ください！

[【Supabase×React】 認証機能実装してみた１(サインアップ編)]({{< relref "supabase-react-certification-1" >}})

本記事ではここから

5. ログイン機能実装
6. ログアウト機能実装

### ログイン機能実装

まずはログイン機能の実装です。
Supabaseでは定番のメールアドレスでのログイン以外に、
SSOログイン（Googleアカウントを使ってログインできるやつ）にも対応しています。
今回はメールアドレスでのログインのみ対応した機能を実装します。
以下が実際のコードです。

```typescript
import { useState } from 'react'
import { Link, useNavigate } from "react-router-dom";
import "./Login.css"
import { supabase } from '../../lib/supabase';


export default function Login() {
    //Reactのページ遷移機能の宣言
    const navigate = useNavigate();

    //フォームに入力する各変数をステートで宣言
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    //裏で処理している間に描画を変更するためにBoolean型でloadingを宣言
    const [loading, setLoading] = useState(false)

    //パスワードの見える見えないの切り替え用変数を宣言
    const [showPassword, setShowPassword] = useState(false)

    //ログインボタンを押したときの処理
    const handleLogin = async () => {
        //処理返し前にloadingをtrueにすることでボタンを「Loading...」表示に
        setLoading(true);

        //ここでSupabaseのパスワード利用サインイン関数を呼び出す。
        const { error } = await supabase.auth.signInWithPassword({ email, password })

        //処理が終了したタイミングでloadingをfalseにすることでボタンを「新規登録」表示に戻す
        setLoading(false)

        //もしパスワード利用サインイン関数でerrorが発生したらアラートでエラーを表示
        if (error) {
            alert(error.message)
            return
        }

        //もし無事パスワード利用サインイン関数が実行されたら、トップページに遷移する
        navigate("/");
    }


    return (
        <>
            <div className="card shadow-sm">
                <div className="card-body p-4">
                    <div className='row'>
                        <h2 className="text-center mb-4">ログイン</h2>
                        <div className="mb-3">
                            <label className="form-label">メールアドレス</label>
                            <input
                                className="form-control"
                                type="email"
                                value={email}
                                placeholder='example@email.com'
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
                            <button className="btn btn-primary w-100 mt-3"
                                onClick={handleLogin}
                                disabled={loading}>
                                {loading
                                    ? 'Loading...'
                                    : 'ログイン'}
                            </button>
                        </div>
                        <hr></hr>
                        <div className="text-center">
                            <Link to="/signup" className="text-decoration-none">
                                新規登録はこちら
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
```

これでログイン機能実装完了です。

### ログアウト機能実装

最後にログアウト機能の実装です。
ログアウトに関しては、認証時のみ表示するようにしたいので、
認証状態の監視や、セッションの取得をする必要があります。

```typescript
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";
import { supabase } from "../../../lib/supabase";
import type { User } from "@supabase/supabase-js";


export default function Header() {
    //Reactのページ遷移機能の宣言
    const navigate = useNavigate()

    //認証済みのユーザを格納する変数
    // （このユーザがいるかいないかでログインとログアウトの描画切り替えを行う）
    const [user, setUser] = useState<User | null>(null);

    //裏で処理している間に描画を変更するためにBoolean型でloadingを宣言
    const [loading, setLoading] = useState(true);

    //このuseEffectはロードされるたびに実行されるもの
    useEffect(() => {
        // まず現在のセッションを取得
        supabase.auth.getSession().then(({ data: { session } }) => {
            //セッションからユーザを取得できたら認証中のユーザ情報をuserに格納
            if (session?.user) {
                setUser(session.user);
            } 
            //セッションからユーザを取得できなかったら何もせずロード状態を解除
            else {
                setLoading(false);
            }
        });

        // セッション変化（ログイン・ログアウト）も監視
        //onauthStateChangeを書いておくことで、セッションの変化をトリガーに以下処理を実行してくれる
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                //セッションからユーザを取得できたら認証中のユーザ情報をuserに格納
                //取得できなかったらuserにnullを格納
                setUser(session?.user ?? null);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    //ログアウトボタンを押したときの処理
    const handleLogout = async () => {
        //ここでSupabaseのサインアウト関数を呼び出す
        await supabase.auth.signOut();
    };

    return (
        <>
            <header className="d-flex flex-row align-items-center justify-content-between">

                {/* 左：ロゴ */}
                <div className="icon d-flex align-items-center">
                    <Link to="/">
                        <img
                            src="/image/ちけの便利ツール_紫.png"
                            alt="ちけの便利ツール"
                        />
                    </Link>
                </div>

                {/* 中央：タイトル */}
                <h1 className="page-title">
                    ちけの便利ツール
                </h1>

                {/* PCメニュー */}
                <div className="menu d-none d-md-flex align-items-center gap-4 text-decoration-none">
                //ここでユーザがいる場合はログアウト、いない場合はログインを表示する
                    {user ? (
                        <>
                            <span
                                className="logout-text"
                                onClick={handleLogout}
                            >
                                ログアウト
                            </span>
                        </>
                    ) : (
                        <Link to="/login">ログイン</Link>
                    )}
                </div>
            </header>
        </>
    );
}
```

これでログアウト機能の実装ができました。
ログアウトに関しては認証の監視が含まれるため、少し理解するのが大変かもですね。。

## おわりに

今回もSupabaseとReactを連携させて認証機能を実装してみました。
今回はログアウトのところで認証の監視みたいなのを行っていましたが、
これから認証周りの機能を追加するときに必ず関係してくるものなので、
認証周りをしっかり理解したい。