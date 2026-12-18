document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".highlight").forEach(block => {
    const code = block.querySelector("code");
    if (!code) return;

    /* ===== 言語名取得 ===== */
    const langClass = [...code.classList].find(c => c.startsWith("language-"));
    const lang = langClass
      ? langClass.replace("language-", "").toUpperCase()
      : "TEXT";

    block.setAttribute("data-lang", lang);

    /* ===== Copyボタン ===== */
    const button = document.createElement("button");
    button.className = "copy-button";
    button.textContent = "Copy";

    button.addEventListener("click", async () => {
      // コードブロック全体のテキストを取得
      const text = code.innerText;

      await navigator.clipboard.writeText(text);

      button.textContent = "Copied!";
      setTimeout(() => (button.textContent = "Copy"), 1500);
    });

    block.appendChild(button);
  });
});