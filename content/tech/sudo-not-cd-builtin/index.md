---
title: "【Linux】sudoでcdできない件について"
date: 2026-05-08
draft: false
slug: "sudo-not-cd-builtin"
keywords: ["linux", "sudo", "cd", "builtin"]
---

皆さんsudoはすべてのコマンドに適用できないと知っていましたか？
今回自分は、所有者がrootで権限が700（所有者が全権限を持ち、他ユーザは権限なし）
のディレクトリに対してsudoでcdコマンドを実行して怒られました。。
今回は、sudoで使うことができないコマンド、シェル組み込みコマンド（ビルトインコマンド）について書いていきます。

<!--more-->

## 今回の事象

冒頭記載しましたが、今回自分は所有者がrootで権限が700
（所有者が全権限を持ち、他ユーザは権限なし）
のディレクトリに対してsudoでcdコマンドを実行して怒られました。

```bash
sudo cd ○○
```

実際に怒られたメッセージ
```bash
sudo: cd: command not found
sudo: "cd" is a shell built-in command, it cannot be run directly.
sudo: the -s option may be used to run a privileged shell.
sudo: the -D option may be used to run a command in a specific directory.
```

エラー文の内容は以下です。

- cdコマンドが見当たらない
- cdはシェル組み込みコマンドだからsudoは使えない
- root権限を一時的に付与して実行すればいいよ
- -Dオプションを使えば、作業ディレクトリを指定してコマンド実行できるよ

※最後の-Dオプションは今回無関係です。

## 原因

原因としては先ほどのエラー文が教えてくれた通り、
シェル組み込みコマンドにsudoを使ってしまったことみたいです。
cdはシェル組み込みコマンドの一つみたいですね。

## 対処法

対処法としてはエラー文が教えてくれた通り、
以下コマンドを実行してroot権限を一時的に付与するしかなさそうです。

```bash
sudo -s
```

個人的にはいつも以下コマンドでrootに切り替えちゃってますが。。。
※rootシェルに切り替わり操作ミス時のリスクが高いので基本的にはsudo -sのほうがいいです。

```bash
sudo su -
```


## よく使うシェル組み込みコマンド

今回のようにsudoを使用できないシェル組み込みコマンド（ビルトインコマンド）は
helpコマンドを使用することで一覧表示できます。

```bash
$ help

GNU bash, version 5.2.37(1)-release (aarch64-unknown-linux-gnu)
These shell commands are defined internally.  Type `help' to see this list.
Type `help name' to find out more about the function `name'.
Use `info bash' to find out more about the shell in general.
Use `man -k' or `info' to find out more about commands not in this list.

A star (*) next to a name means that the command is disabled.

 job_spec [&]
 (( expression ))
 . filename [arguments]
 :
 [ arg... ]
 [[ expression ]]
 alias [-p] [name[=value] ... ]
 bg [job_spec ...]
 bind [-lpsvPSVX] [-m keymap] [-f filename] [-q name] [-u name] [-r keyseq] [-x
 break [n]
 builtin [shell-builtin [arg ...]]
 caller [expr]
 case WORD in [PATTERN [| PATTERN]...) COMMANDS ;;]... esac
 cd [-L|[-P [-e]] [-@]] [dir]
 command [-pVv] command [arg ...]
 compgen [-abcdefgjksuv] [-o option] [-A action] [-G globpat] [-W wordlist] [-F
```

※かなり長いので一部抜粋

今回自分が引っ掛かったcdがいるのはもちろん、他にもよく使うのだと
echo, pwd, killとかですかね。。

## おわりに

今回はsudoが使えないコマンド、シェル組み込みコマンド（ビルトインコマンド）
について書いてみました。
cdでsudoが使えない事象に遭遇してから初めてシェル組み込みコマンドについて知ったのですが、
シェル組み込みコマンドとビルトインコマンドどちらのほうが単語として通りやすいんですかね？
個人的にはビルトインコマンドのほうが専門用語ぽいので好みです。。