/**
 * Форма заявки: проверка обязательных полей.
 * Отправку на сервер подключите в функции sendRequest (например, fetch на ваш обработчик или сервис форм).
 */
async function sendRequest(data) {
  // TODO: заменить на реальную отправку, например:
  // await fetch('/send.php', { method: 'POST', body: data });
  console.info('Заявка:', Object.fromEntries(data));
}

export function initRequestForm(form) {
  const status = form.querySelector('.request-form__status');
  const submit = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll('.field__input').forEach((input) => {
      const valid = input.checkValidity();
      input.setAttribute('aria-invalid', String(!valid));
      if (!valid && !firstInvalid) firstInvalid = input;
    });

    const agreement = form.elements.agreement;
    if (firstInvalid || !agreement.checked) {
      status.textContent = firstInvalid ? 'Заполните обязательные поля' : 'Нужно согласие на обработку данных';
      (firstInvalid ?? agreement).focus();
      return;
    }

    submit.disabled = true;
    status.textContent = 'Отправляем…';

    try {
      await sendRequest(new FormData(form));
      form.reset();
      status.textContent = 'Спасибо! Мы свяжемся с вами.';
    } catch {
      status.textContent = 'Не удалось отправить. Попробуйте ещё раз.';
    } finally {
      submit.disabled = false;
    }
  });
}
