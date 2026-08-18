---
title: "【Angular】ReactiveFormsでdisable()した項目はrequiredバリデーションが効かなくなる件について"
date: 2026-08-18
draft: false
slug: "angular-form-disable-required-validation"
keywords: ["angular", "form", "disable", "required", "validation"]
---

今回は、Angularでフォームを作成するときの、非活性制御とバリデーションに関するお話です。
必須バリデーションを付けた項目が非活性になったときに、
必須バリデーションが働かず、想定通りの挙動になりませんでした。
その時の対処法を書いていきます。

<!--more-->

## 今回の事象
今回の事象は以下のようなフォームを作成する際に起こりました。
フォームの項目の一つに必須項目のラジオボタンがあります。
そのラジオボタンはある権限Aを持つユーザ以外が操作すると非活性になります。
必須項目であるラジオボタンが非活性になるので、権限を持たないユーザはフォームの登録ボタンを押せません。

上記フォームを実装するために下記のようなソースコードを作成しました。

フォーム定義部分
```typescript
form = this.fb.group({
  title: ['サンプル申請', Validators.required],
  approvalType: ['', Validators.required],
  comment: [''],
});

constructor(private fb: FormBuilder) {}
```

権限チェック部分
```typescript
hasAuthorityA(): boolean {
  return this.loginUser.authorities.includes('AUTHORITY_A');
}
```

ラジオボタン非活性部分
```typescript
ngOnInit(): void {
  if (!this.hasAuthorityA()) {
    this.form.controls.approvalType.disable();
  }
}
```

登録ボタン描画部分
```html
<button type="button" [disabled]="form.invalid">
  登録
</button>
```

ですが、なぜか非活性でラジオボタンを選択していないにもかかわらず、
登録ボタンが活性状態でボタンを押せてしまいます。

以下みたいな状態
!["ラジオボタン未選択で登録ボタン活性"](not-disabled.png)


## 対処法
対処法として、Angular Formsのバリデーション機能に加えて、
登録ボタン非活性用の固有のバリデーションを作成します。
今回に関しては権限の有無で登録ボタンの活性非活性を制御するので、
権限の有無をチェックするboolean型の関数をそのまま利用します。

固有のバリデーションとAngular Formsのバリデーションを組み合わせたboolean型関数
```typescript
isRegisterButtonDisabled(): boolean {
  if (!this.hasAuthorityA()) {
    return true;
  }
  return this.form.valid;
}
```

登録ボタンのdisabledに上記boolean型を指定
```html
<form [formGroup]="form">
  <label>
    <input type="text" formControlName="title" />
  </label>

  <div>
    <label>
      <input type="radio" formControlName="approvalType" value="approve" />
      承認
    </label>

    <label>
      <input type="radio" formControlName="approvalType" value="reject" />
      却下
    </label>
  </div>

  <textarea formControlName="comment"></textarea>

  <button type="button" [disabled]="isRegisterButtonDisabled()">
    登録
  </button>
</form>
```

これで権限がない場合に登録ボタンを非活性にすることが可能です。

以下みたいな状態
!["ラジオボタン未選択で登録ボタン非活性"](disabled.png)

## おわりに
今回はAngularでフォーム作成する際の、非活性制御とバリデーションの関係について
書いてみました。フォームについているバリデーションは簡単に実装できて便利ですが、
今回のような事例では、しっかり自分でバリデーションを実装しないとですね。