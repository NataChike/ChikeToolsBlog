---
title: "NginxとReact Routerで404ページを実装！削除済みURLへの対応とSEO対策"
date: 2026-12-18
draft: false
slug: "nginx-react-404-page"
keywords: ["nginx", "react", "typescript", "linux", "404", "seo"]
---

今回は、すでに使われなくなったページや
存在しないページにアクセスした際に適切なエラーを返せるように
Nginxを利用するパターンとReactを利用するパターンの
2つの方法で404ページを実装していきたいと思います。

<!--more-->

## 今回404ページを作ろうと思ったきっかけ
Googleで「ちけの便利ツール」と検索したところ、すでに削除したはずのページが検索結果に残っていました。
例えば、以前使用していた次のURLです。
https://chiketools.com/auth/login
現在はログインページのURLを /login に変更しており、古い /auth/login は使用していません。
しかし、Googleの検索結果には、古いURLが残ったままでした。
実際にクリックしてアクセスしてみると、次のような状態でした。
- サイト共通の描画（ヘッダー）以外は空白
- HTTPステータスは200 OK

つまり、ページは削除されているはずなのに、サーバーは正常なページとして応答してしまっていたのです。

## 削除されているのになぜ正常なページ扱い？
原因は、Reactで構築したSPA（Single Page Application）のルーティングとNginxの設定にありました。
React Routerを使用するSPAでは、通常、ページごとにHTMLファイルが存在するわけではありません。
基本的には、どのURLにアクセスしても index.html を読み込み、その後React RouterがURLに応じて表示するコンポーネントを切り替えます。
そのため、Nginxで次のようなフォールバック設定をしていると、存在しないURLでもReactアプリの index.html が返されます。
```bash
try_files $uri $uri.html $uri/ /index.html;
```
この場合、Nginxはページが存在するかどうかを判断せず、最終的に index.html を返します。
結果としてHTTPステータスは200になります。
しかし、React Router側に該当するルートが存在しなければ、ページ固有のコンテンツは表示されません。
今回の問題は、まさにこの状態でした。

## 今回の対応方針
今回の対応では、存在しないURLをすべて同じ方法で処理するのではなく、2つのパターンに分けることにしました。
- すでに削除したページはNginxで個別に404を返す
- その他の想定外のURLはReact側の404ページで処理する

それぞれの特徴を以下表にまとめました。
| 比較項目 | Nginx | React Router |
|---|---|---|
| 404ページの表示 | ○ | ○ |
| HTTPステータス404の返却 | ○ | ×（SPA構成の場合） |
| URLごとの個別設定 | 必要 | 不要 |
| 想定外のURLへの対応 | 個別設定が必要 | ワイルドカードルートで対応可能 |
| Googleへの404通知 | ○ | △（Soft 404になる可能性あり） |
| 主な用途 | 削除済みURLへの対応 | 想定外のURLへの対応 |

※ React Routerで404ページを表示しても、通常のSPA構成ではHTTPステータスは200のままになります。
そのため、Googleなどの検索エンジンに正しく404を伝えるには、サーバー側でHTTPステータスを制御する必要があります。

### すでに削除したページはNginxで個別に404を返す
Googleの検索結果に残っていることが確認できた削除済みページについては、NginxでURLを個別指定し、HTTP 404を返すようにしました。
例えば、廃止した /auth/login については次の設定です。
```bash
location = /auth/login {
    return 404;
}
```
location = はURLの完全一致を意味します。
これにより、/auth/login にアクセスした場合、Reactアプリを読み込まずにNginxが直接404を返します。
この対応の目的は、Googleに対して「このURLのページは存在しない」ということを正しく伝えることです。
Googleは、クロール時に404（Not Found）を確認したURLを、ページが存在しないものとして扱い、最終的には検索結果から除外します。

### その他の想定外のURLはReact側の404ページで処理する
一方、削除済みページとして個別に把握していないURLについては、React側で作成したオリジナルの404ページを表示するようにしました。
React Routerには、次のようにワイルドカードルートを設定します。
```typescript
<Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />

    <Route path="*" element={<NotFound />} />
</Routes>
```
path="*" は、上記のどのルートにも一致しなかった場合に使用されます。
そのため、どのルートにも一致しなかった場合はNotFoundの内容が描画されます。
自分は以下のようにNotFoundを作成しました。
```typescript
import { useNavigate } from "react-router-dom";

function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="not-found">
            <h1>404</h1>
            <h2>ページが見つかりません</h2>
            <p>
                お探しのページは存在しないか、
                移動または削除された可能性があります。
            </p>
            <button
                className="ctBtn purpleBtn"
                onClick={() => navigate("/")}
            >
                トップページへ戻る
            </button>
        </div>
    );
}

export default NotFound;
```
404ページであることと、トップページへの案内を載せています。
そのため、以下のような、存在しないページにアクセスしようとすると、
上記で作成した404ページが表示されます。

https://chiketools.com/unknown-page
https://chiketools.com/test123

## おわりに
今回は「ちけの便利ツール」の404ページを作成してみました。
今回の対応で、削除済みのページはHTTPステータス404を返すことができ、
近いうちにGoogleの検索結果に表示されなくなるでしょう。
また、想定外のパスを入力された際に、トップページに案内できるようになったので、
しっかりとしたサイトっぽくなった気がします！
ただ、Reactが返している404ページはHTTPステータスが200なので、それを404にすることができたら完璧だと思うので、それができる方法を探していけたらと思います。。

