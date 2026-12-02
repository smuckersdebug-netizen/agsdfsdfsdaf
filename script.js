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

        message.textContent = `Заявка принята, ${data.name || 'клиент'}! Мы свяжемся с вами в ближайшее время, чтобы подтвердить запись.`;
        message.classList.add('form-message--show');

        form.reset();

        setTimeout(() => {
          message.classList.remove('form-message--show');
        }, 6000);
      }, 1200);
    });
  }

  // === Модальные окна услуг ===

  const serviceMap = {
    polirovka: 'polirovka',
    keramika: 'keramika',
    himchistka: 'himchistka',
    plyonka: 'plyonka',
    phare: 'phare'
  };

  function openModal(serviceKey) {
    const modalId = `modal-${serviceKey}`;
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
});