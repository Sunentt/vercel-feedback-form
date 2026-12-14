const form = document.querySelector("#contact-form");
const messageField = document.querySelector("#message");
const messageCounter = document.querySelector("#message-counter");
const submitButton = document.querySelector("#submit-button");
const buttonText = submitButton.querySelector(".button-text");
const buttonLoader = submitButton.querySelector(".button-loader");
const statusBox = document.querySelector("#form-status");

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = `form-status is-visible is-${type}`;
}

let cooldownTimer = null;

function startCooldown(seconds = 30) {
  let left = seconds;
  submitButton.disabled = true;
  buttonText.hidden = true;
  buttonLoader.hidden = false;
  buttonLoader.textContent = `Повторная отправка через ${left} с`;

  cooldownTimer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
      buttonLoader.textContent = "Отправка…";
      setLoading(false);
      return;
    }
    buttonLoader.textContent = `Повторная отправка через ${left} с`;
  }, 1000);
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  buttonText.hidden = isLoading;
  buttonLoader.hidden = !isLoading;
}

messageField.addEventListener("input", () => {
  messageCounter.textContent = `${messageField.value.length} / 1500`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (cooldownTimer) return;
  statusBox.className = "form-status";
  statusBox.textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    showStatus("Проверьте обязательные поля и формат введённых данных.", "error");
    return;
  }

  const formData = new FormData(form);
  const payload = {
    topic: formData.get("topic"),
    name: formData.get("name"),
    group: formData.get("group"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    message: formData.get("message"),
    website: formData.get("website"),
    consent: formData.get("consent") === "on"
  };

  setLoading(true);

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "Сервис временно недоступен.");
    }

    form.reset();
    messageCounter.textContent = "0 / 1500";
    showStatus(result.message || "Сообщение успешно отправлено.", "success");
    startCooldown(30);
  } catch (error) {
    showStatus(error.message || "Не удалось отправить сообщение.", "error");
  } finally {
    if (!cooldownTimer) setLoading(false);
  }
});
