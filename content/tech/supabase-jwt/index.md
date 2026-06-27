---
title: "【Supabase×JWT】 SupabaseのJWT署名が秘密鍵暗号方式から公開鍵暗号方式に"
date: 2026-06-26
draft: false
slug: "supabase-jwt"
keywords: ["supabase", "jwt", "秘密鍵暗号方式", "公開鍵暗号方式"]
---

今回はSupabaseのJWT署名が秘密鍵暗号方式から公開鍵暗号方式に変わったので、
その周りの知識とJWT署名の導入手順を書いていきます。

<!--more-->

## JWT署名とは

JWT（JSON Web Token）は、認証情報やユーザー情報を安全にやり取りするためのトークン形式です。
