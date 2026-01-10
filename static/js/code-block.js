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

    button.addEventListener("click", () => {
      // 行番号を除いたテキストを取得
      const lines = [...code.querySelectorAll("span")]
        .map(span => span.innerText)
        .join("\n");

      navigator.clipboard.writeText(lines);

      button.textContent = "Copied!";
      setTimeout(() => (button.textContent = "Copy"), 1500);
    });

    block.appendChild(button);
  });
});


