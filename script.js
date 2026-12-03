document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const root = document.documentElement;

  // Высота фиксированной шапки в CSS-переменную, чтобы контент не перекрывался
  function updateHeaderHeight() {
    if (header) root.style.setProperty('--header-height', `${header.offsetHeight}px`);
  }
  updateHeaderHeight();
  window.addEventListener('resize', updateHeaderHeight);

  // Плавный скролл по якорям с учётом высоты шапки
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(root).getPropertyValue('--header-height'), 10) || 64;
        window.scrollTo({
          top: target.offsetTop - offset - 12,
          behavior: 'smooth'
        });
      }
    });
  });

  // Лёгкая маска телефона
  const phoneInput = document.querySelector('input[name="phone"]');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.startsWith('7')) value = value.slice(1);
      if (value.length > 10) value = value.slice(0, 10);

      let formatted = '+7 ';
      if (value.length > 0) formatted += '(' + value.slice(0, 3);
      if (value.length >= 4) formatted += ') ' + value.slice(3, 6);
      if (value.length >= 7) formatted += '-' + value.slice(6, 8);
      if (value.length >= 9) formatted += '-' + value.slice(8, 10);

      e.target.value = formatted;
    });
  }

  // Отправка формы записи без перезагрузки
  const form = document.getElementById('bookingForm');
  const message = document.getElementById('formMessage');
  const btn = document.getElementById('bookingBtn');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      const originalText = btn.textContent;
      btn.textContent = 'Отправка...';
      btn.disabled = true;

      // Эмуляция запроса к серверу
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;

        message.textContent = 'Отличная работа интерфейса. Введённые данные не сохраняются и не передаются третьим лицам.';
        message.classList.add('form-message--show');

        form.reset();

        setTimeout(() => {
          message.classList.remove('form-message--show');
        }, 6000);
      }, 1200);
    });
  }

  // === Калькулятор стоимости ===

  const calcModal = document.getElementById('modal-calc');
  const calcOpenBtn = document.getElementById('open-calc');

  if (calcModal && calcOpenBtn) {
    const BASE_PRICE = 15000;
    const calcTabs = calcModal.querySelectorAll('.calc-tab');
    const calcLevels = calcModal.querySelectorAll('.calc-level');
    const calcOptionInputs = calcModal.querySelectorAll('.calc-option input[type="checkbox"]');
    const calcTotalEl = document.getElementById('calcTotal');
    const calcSubmitBtn = document.getElementById('calcSubmit');

    let carCoef = 1;
    let levelCoef = 1;

    function formatPrice(value) {
      return new Intl.NumberFormat('ru-RU').format(value);
    }

    function getTotal() {
      let total = BASE_PRICE * carCoef * levelCoef;
      calcOptionInputs.forEach((input) => {
        if (input.checked) total += Number(input.dataset.price) || 0;
      });
      return Math.round(total / 50) * 50;
    }

    function updateTotal() {
      if (calcTotalEl) {
        calcTotalEl.textContent = 'от ' + formatPrice(getTotal()) + ' ₽';
      }
    }

    function updatePressed(nodes) {
      nodes.forEach((node) => {
        node.setAttribute('aria-pressed', node.classList.contains('is-active') ? 'true' : 'false');
      });
    }

    calcTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        calcTabs.forEach((item) => item.classList.remove('is-active'));
        tab.classList.add('is-active');
        carCoef = Number(tab.dataset.class) || 1;
        updatePressed(calcTabs);
        updateTotal();
      });
    });

    calcLevels.forEach((level) => {
      level.addEventListener('click', () => {
        calcLevels.forEach((item) => item.classList.remove('is-active'));
        level.classList.add('is-active');
        levelCoef = Number(level.dataset.level) || 1;
        updatePressed(calcLevels);
        updateTotal();
      });
    });

    calcOptionInputs.forEach((input) => {
      input.addEventListener('change', updateTotal);
    });

    function openCalcModal() {
      calcModal.classList.add('open');
      calcModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }

    function closeCalcModal() {
      calcModal.classList.remove('open');
      calcModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }

    calcOpenBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCalcModal();
    });

    calcModal.querySelector('.modal__backdrop').addEventListener('click', closeCalcModal);
    calcModal.querySelector('.modal__close').addEventListener('click', closeCalcModal);

    if (calcSubmitBtn) {
      calcSubmitBtn.addEventListener('click', () => {
        const activeTab = calcModal.querySelector('.calc-tab.is-active');
        const activeLevel = calcModal.querySelector('.calc-level.is-active .calc-level__title');
        const carLabel = activeTab ? activeTab.textContent.trim() : '';
        const levelLabel = activeLevel ? activeLevel.textContent.trim() : '';
        const selectedOptions = [];

        calcOptionInputs.forEach((input) => {
          if (input.checked) selectedOptions.push(input.dataset.option);
        });

        const summaryParts = [carLabel, levelLabel].concat(selectedOptions);
        const summary = summaryParts.join(' · ') + ' – от ' + formatPrice(getTotal()) + ' ₽';

        if (form) {
          const select = form.querySelector('select[name="service"]');
          if (select) {
            let calcOption = select.querySelector('option[data-calc-option]');
            if (!calcOption) {
              calcOption = document.createElement('option');
              calcOption.dataset.calcOption = 'true';
              select.appendChild(calcOption);
            }
            calcOption.value = 'calculation';
            calcOption.textContent = 'Расчёт: ' + summary;
            select.value = 'calculation';
          }
        }

        closeCalcModal();

        const bookingSection = document.getElementById('booking');
        if (bookingSection) {
          window.setTimeout(() => {
            const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height'), 10) || 64;
            window.scrollTo({ top: bookingSection.offsetTop - offset - 12, behavior: 'smooth' });
          }, 80);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && calcModal.classList.contains('open')) {
        closeCalcModal();
      }
    });

    updateTotal();
  }

  // === Модальные окна услуг ===

  const serviceMap = {
    polirovka: 'polirovka',
    keramika: 'keramika',
    nanokeramika: 'nanokeramika',
    himchistka: 'himchistka',
    plyonka: 'plyonka',
    phare: 'phare'
  };

  function openModal(serviceKey) {
    const modalKey = serviceMap[serviceKey] || serviceKey;
    const modalId = `modal-${modalKey}`;
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
  }

  function closeModal(serviceKey) {
    const modalId = `modal-${serviceKey}`;
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      const form = modal.querySelector('.modal__form');
      const success = modal.querySelector('.modal__success');
      if (form) {
        form.style.display = 'none';
        form.reset();
      }
      if (success) success.style.display = 'none';
      const btn = modal.querySelector('.modal__btn');
      if (btn) btn.style.display = 'block';
    }
  }

  document.querySelectorAll('.service-card__btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceKey = btn.dataset.service;
      if (serviceKey && serviceMap[serviceKey]) {
        openModal(serviceKey);
      }
    });
  });

  document.querySelectorAll('.modal__close').forEach((closeBtn) => {
    closeBtn.addEventListener('click', () => {
      const modal = closeBtn.closest('.modal');
      const serviceKey = Object.keys(serviceMap).find((k) => `modal-${k}` === modal.id);
      if (serviceKey) closeModal(serviceKey);
    });
  });

  document.querySelectorAll('.modal__backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', () => {
      const modal = backdrop.closest('.modal');
      const serviceKey = Object.keys(serviceMap).find((k) => `modal-${k}` === modal.id);
      if (serviceKey) closeModal(serviceKey);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModalEl = document.querySelector('.modal.open');
      if (openModalEl) {
        const serviceKey = Object.keys(serviceMap).find((k) => `modal-${k}` === openModalEl.id);
        if (serviceKey) closeModal(serviceKey);
      }
    }
  });

  Object.entries(serviceMap).forEach(([serviceKey]) => {
    const openBtn = document.getElementById(`open-form-${serviceKey}`);
    const form = document.getElementById(`form-${serviceKey}`);
    const success = document.getElementById(`success-${serviceKey}`);
    const submitBtn = form ? form.querySelector('.modal__btn--submit') : null;

    if (openBtn && form) {
      openBtn.addEventListener('click', () => {
        openBtn.style.display = 'none';
        form.style.display = 'flex';
      });
    }

    const phoneInput = form ? form.querySelector('input[name="phone"]') : null;
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.startsWith('7')) value = value.slice(1);
        if (value.length > 10) value = value.slice(0, 10);

        let formatted = '+7 ';
        if (value.length > 0) formatted += '(' + value.slice(0, 3);
        if (value.length >= 4) formatted += ') ' + value.slice(3, 6);
        if (value.length >= 7) formatted += '-' + value.slice(6, 8);
        if (value.length >= 9) formatted += '-' + value.slice(8, 10);

        e.target.value = formatted;
      });
    }

    if (submitBtn && form && success) {
      submitBtn.addEventListener('click', () => {
        const nameInput = form.querySelector('input[name="name"]');
        const phoneVal = form.querySelector('input[name="phone"]');
        if (!nameInput.value.trim() || !phoneVal.value.trim()) {
          return;
        }

        submitBtn.textContent = 'Отправка...';
        submitBtn.disabled = true;

        setTimeout(() => {
          submitBtn.textContent = 'Отправить заявку';
          submitBtn.disabled = false;
          form.style.display = 'none';
          success.style.display = 'block';
        }, 1000);

        setTimeout(() => {
          const modal = form.closest('.modal');
          const sk = Object.keys(serviceMap).find((k) => `modal-${k}` === modal.id);
          if (sk) closeModal(sk);
        }, 3500);
      });
    }
  });

  // === Модальное окно «Контакты и прямая связь с мастерами» ===
  const contactsModal = document.getElementById('modal-contacts');
  const contactsToast = document.getElementById('contacts-toast');
  let contactsToastTimer = null;

  function openContactsModal() {
    if (!contactsModal) return;
    contactsModal.classList.add('open');
    contactsModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }

  function closeContactsModal() {
    if (!contactsModal) return;
    contactsModal.classList.remove('open');
    contactsModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', true);
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      try {
        document.execCommand('copy');
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(textarea);
      }
    });
  }

  function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
    return String(text).replace(/[&<>"']/g, (ch) => map[ch] || ch);
  }

  function showContactsToast(value) {
    if (contactsToastTimer) {
      clearTimeout(contactsToastTimer);
      contactsToastTimer = null;
    }
    if (!contactsToast) return;
    contactsToast.innerHTML = 'Скопировано в буфер обмена: <span class="contacts-toast__value">' + escapeHtml(value) + '</span>';
    contactsToast.classList.add('contacts-toast--show');
    contactsToastTimer = setTimeout(() => {
      contactsToast.classList.remove('contacts-toast--show');
      contactsToastTimer = null;
    }, 2500);
  }

  const openContactsBtn = document.getElementById('open-contacts');
  const openContactsFooterBtn = document.getElementById('open-contacts-footer');
  if (openContactsBtn) {
    openContactsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openContactsModal();
    });
  }
  if (openContactsFooterBtn) {
    openContactsFooterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openContactsModal();
    });
  }

  if (contactsModal) {
    contactsModal.querySelector('.contacts-modal__close').addEventListener('click', closeContactsModal);

    contactsModal.querySelector('.contacts-modal__backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        closeContactsModal();
      }
    });

    contactsModal.querySelectorAll('.contacts-card__btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const text = btn.getAttribute('data-copy');
        if (!text) return;
        copyToClipboard(text).then(() => {
          showContactsToast(text);
        });
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactsModal && contactsModal.classList.contains('open')) {
      closeContactsModal();
    }
  });
});