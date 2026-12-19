(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = 0;
  const showToast = (title, text) => {
    if (!toast) return;
    toast.querySelector('strong').textContent = title;
    toast.querySelector('p').textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 5000);
  };

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const formatCount = (value) => Math.round(value).toLocaleString('ru-RU');
  const runCounter = (el) => {
    const target = Number(el.dataset.count) || 0;
    if (reduceMotion) {
      el.textContent = formatCount(target);
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = formatCount(target * ease(p));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(runCounter);
  } else {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countIO.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => countIO.observe(el));
  }

  /* ---------- Sticky horizontal gallery ---------- */
  const works = document.getElementById('works');
  const track = works && works.querySelector('.works__track');
  const viewport = works && works.querySelector('.works__viewport');

  if (works && track && viewport) {
    const desktop = matchMedia('(min-width: 900px)');
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

    let distance = 0;
    let x = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragStartPos = 0;
    let layoutRaf = 0;

    const setX = (value) => {
      x = value;
      track.style.transform = `translate3d(${-value}px, 0, 0)`;
    };

    const scrollX = () => {
      const total = works.offsetHeight - window.innerHeight;
      if (total <= 0) return 0;
      const progress = clamp(-works.getBoundingClientRect().top / total, 0, 1);
      return progress * distance;
    };

    const layout = () => {
      if (!desktop.matches || reduceMotion) {
        works.style.height = '';
        track.style.transform = '';
        distance = 0;
        return;
      }
      works.style.height = '';
      distance = Math.max(0, track.scrollWidth - viewport.clientWidth);
      works.style.height = distance > 0 ? `${distance + window.innerHeight}px` : '';
      setX(scrollX());
    };

    const scheduleLayout = () => {
      if (layoutRaf) return;
      layoutRaf = requestAnimationFrame(() => {
        layoutRaf = 0;
        layout();
      });
    };

    window.addEventListener('scroll', () => {
      if (!desktop.matches || reduceMotion || dragging) return;
      setX(scrollX());
    }, { passive: true });

    window.addEventListener('resize', scheduleLayout);
    desktop.addEventListener('change', scheduleLayout);
    layout();

    track.addEventListener('pointerdown', (e) => {
      if (!desktop.matches || reduceMotion || e.button !== 0 || distance <= 0) return;
      dragging = true;
      dragStartX = e.clientX;
      dragStartPos = x;
      track.classList.add('is-dragging');
      track.setPointerCapture(e.pointerId);
    });

    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      setX(clamp(dragStartPos + (dragStartX - e.clientX), 0, distance));
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      const total = works.offsetHeight - window.innerHeight;
      if (total <= 0 || distance <= 0) return;
      const top = window.scrollY + works.getBoundingClientRect().top;
      window.scrollTo({ top: top + (x / distance) * total });
    };

    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('dragstart', (e) => e.preventDefault());
  }

  /* ---------- Phone mask ---------- */
  const formatPhone = (input) => {
    let digits = input.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!digits.startsWith('7')) digits = '7' + digits;
    digits = digits.slice(0, 11);
    let out = '+7';
    if (digits.length > 1) out += ' ' + digits.slice(1, 4);
    if (digits.length > 4) out += ' ' + digits.slice(4, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    if (digits.length > 9) out += '-' + digits.slice(9, 11);
    input.value = digits.length > 1 ? out : '';
  };
  const phoneDigits = (value) => value.replace(/\D/g, '').length;

  /* ---------- Services data ---------- */
  const SERVICES = {
    full: {
      label: 'Полный дизайн-проект', eyebrow: 'Услуга 01', rate: 3500,
      photos: [
        'assets/service-full-1.jpg',
        'assets/service-full-2.jpg',
        'assets/service-full-3.jpg',
        'assets/service-full-4.jpg'
      ],
      desc: 'Планировка, визуализация, чертежи',
      modalDesc: 'Создаю полный дизайн-проект квартиры под реализацию: изучаю ваши сценарии жизни и особенности квартиры, готовлю планировочные решения, подбираю материалы и мебель, выполняю фотореалистичные визуализации и комплект рабочих чертежей. Вы получаете понятный проект, по которому можно вести ремонт без импровизации.',
      priceText: '<b>3 500 ₽</b> / м²'
    },
    planning: {
      label: 'Планировочное решение', eyebrow: 'Услуга 02', rate: 400,
      photos: [
        'assets/service-planning-1.jpg',
        'assets/service-planning-2.jpg'
      ],
      desc: 'Варианты расстановки мебели',
      modalDesc: 'Разберусь с особенностями планировки и предложу варианты расстановки мебели под ваши привычки и сценарии жизни. Покажу, как разместить зоны, мебель и технику, учту проходы, хранение и инженерию. Вы получите планировочное решение, от которого можно отталкиваться на этапе ремонта или покупки мебели.',
      priceText: '<b>400 ₽</b> / м²'
    },
    realization: {
      label: 'Реализация', eyebrow: 'Услуга 03', rate: 17000, from: true,
      photos: [
        'assets/service-realization-1.jpg',
        'assets/service-realization-2.jpg',
        'assets/service-realization-3.jpg'
      ],
      desc: 'Полный цикл реализации под ключ',
      modalDesc: 'Возьму на себя полный цикл реализации под ключ: подберу материалы и мебель, проверю поставки, скоординирую бригаду и проконтролирую работы на всех этапах. Слежу за сроками, бюджетом и соответствием проекту, чтобы ремонт прошёл без лишних переделок, а вы получили готовую квартиру.',
      priceText: '<b>от 17 000 ₽</b> / м²'
    },
    sale: {
      label: 'Подготовка под сдачу/продажу', eyebrow: 'Услуга 04', rate: 0,
      photos: ['assets/service-sale.jpg'],
      desc: 'Предпродажная подготовка',
      modalDesc: 'Подготовлю квартиру к сдаче или продаже: оценю исходные данные, предложу планировочное решение, подберу материалы и мебель, которые сделают интерьер привлекательным для арендаторов или покупателей. Подготовлю визуализации и рекомендации по реализации, чтобы вложения в подготовку окупились.',
      priceText: '<b>По договоренности</b>'
    }
  };

  /* ---------- Cost calculator ---------- */
  const form = document.getElementById('bookForm');
  const serviceSelect = document.getElementById('serviceSelect');
  const areaRange = document.getElementById('areaRange');
  const areaValue = document.getElementById('areaValue');
  const sumPrice = document.getElementById('sumPrice');
  const sumTotal = document.getElementById('sumTotal');
  const sumLabel = form && form.querySelector('.book__sum-label');
  const breakdown = document.getElementById('breakdown');
  const nameInput = document.getElementById('nameInput');
  const phoneInput = document.getElementById('phoneInput');

  if (form && serviceSelect && areaRange) {
    const money = (n) => n.toLocaleString('ru-RU') + ' ₽';

    const calc = () => {
      const s = SERVICES[serviceSelect.value] || SERVICES.full;
      const area = Number(areaRange.value);
      const min = Number(areaRange.min);
      const max = Number(areaRange.max);

      areaValue.textContent = `${area} м²`;
      areaRange.style.setProperty('--fill', `${((area - min) / (max - min)) * 100}%`);

      if (!s.rate) {
        sumLabel.textContent = 'Стоимость';
        sumPrice.textContent = 'По договоренности';
        sumTotal.textContent = `Площадь квартиры — ${area} м²`;
        breakdown.innerHTML = `<li><span>${s.label}</span><span>по договоренности</span></li><li><span>Площадь</span><span>${area} м²</span></li>`;
        return;
      }

      const prefix = s.from ? 'от ' : '';
      sumLabel.textContent = 'Примерная стоимость';
      sumPrice.textContent = `${prefix}${money(s.rate * area)}`;
      sumTotal.textContent = `${prefix}${money(s.rate)} / м² · ${area} м²`;
      breakdown.innerHTML = `<li><span>${s.label}</span><span>${area} м²</span></li><li><span>Тариф</span><span>${prefix}${money(s.rate)} / м²</span></li>`;
    };

    serviceSelect.addEventListener('change', calc);
    areaRange.addEventListener('input', calc);
    phoneInput.addEventListener('input', () => formatPhone(phoneInput));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = SERVICES[serviceSelect.value] || SERVICES.full;
      const area = Number(areaRange.value);
      if (!nameInput.value.trim()) {
        showToast('Как вас зовут?', 'Укажите имя, чтобы мы знали, к кому обращаться.');
        nameInput.focus();
        return;
      }
      if (phoneDigits(phoneInput.value) < 11) {
        showToast('Проверьте телефон', 'Введите номер в формате +7 999 123-45-67.');
        phoneInput.focus();
        return;
      }
      showToast('Заявка отправлена', `${s.label} · ${area} м². Мы свяжемся с вами в течение рабочего дня.`);
      form.reset();
      calc();
    });

    calc();
  }

  /* ---------- Service modal ---------- */
  const houseModal = document.getElementById('houseModal');
  if (houseModal) {
    const modalImage = document.getElementById('modalImage');
    const modalThumbs = document.getElementById('modalThumbs');
    const modalTitle = document.getElementById('modalTitle');
    const modalEyebrow = document.getElementById('modalEyebrow');
    const modalDesc = document.getElementById('modalDesc');
    const modalPrice = document.getElementById('modalPrice');
    const modalBook = document.getElementById('modalBook');
    let lastCard = null;

    const closeServiceModal = () => {
      if (houseModal.hidden) return;
      houseModal.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastCard) lastCard.querySelector('.house__pick')?.focus({ preventScroll: true });
    };

    const setModalPhoto = (index) => {
      const info = SERVICES[modalBook.dataset.service];
      if (!info) return;
      const i = Math.min(Math.max(index, 0), info.photos.length - 1);
      modalImage.src = info.photos[i];
      modalImage.alt = `${info.label} — пример работы Марии Родионовой`;
      modalThumbs.querySelectorAll('.modal__thumb').forEach((btn, n) => {
        btn.setAttribute('aria-current', String(n === i));
      });
    };

    const openServiceModal = (key, card) => {
      const info = SERVICES[key];
      if (!info) return;
      lastCard = card || null;
      modalBook.dataset.service = key;
      modalTitle.textContent = info.label;
      modalEyebrow.textContent = info.eyebrow;
      modalDesc.textContent = info.modalDesc;
      modalPrice.innerHTML = info.priceText;
      modalThumbs.innerHTML = '';

      info.photos.forEach((src, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal__thumb';
        btn.dataset.photo = String(index);
        btn.setAttribute('aria-label', `Фото ${index + 1} из ${info.photos.length}`);
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        img.width = 64;
        img.height = 48;
        btn.append(img);
        modalThumbs.append(btn);
      });
      modalThumbs.hidden = info.photos.length <= 1;
      setModalPhoto(0);

      houseModal.hidden = false;
      document.body.classList.add('is-locked');
      modalBook.focus();
    };

    document.querySelectorAll('.house[data-house]').forEach((card) => {
      card.addEventListener('click', () => openServiceModal(card.dataset.house, card));
    });

    modalThumbs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-photo]');
      if (btn) setModalPhoto(Number(btn.dataset.photo));
    });

    modalBook.addEventListener('click', () => {
      const key = modalBook.dataset.service;
      closeServiceModal();
      if (SERVICES[key] && serviceSelect) {
        serviceSelect.value = key;
        serviceSelect.dispatchEvent(new Event('change'));
      }
      document.getElementById('booking')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });

    houseModal.querySelectorAll('[data-modal-close]').forEach((el) => {
      el.addEventListener('click', closeServiceModal);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeServiceModal();
    });
  }

  /* ---------- Cookie banner ---------- */
  const cookieBanner = document.getElementById('cookieBanner');
  const cookieAccept = document.getElementById('cookieAccept');
  if (cookieBanner && cookieAccept) {
    let accepted = false;
    try { accepted = localStorage.getItem('mariya-design-cookie') === '1'; } catch (e) { /* приватный режим */ }
    cookieBanner.hidden = accepted;
    cookieAccept.addEventListener('click', () => {
      cookieBanner.hidden = true;
      try { localStorage.setItem('mariya-design-cookie', '1'); } catch (e) { /* приватный режим */ }
    });
  }

  /* ---------- Mood picker ---------- */
  const MOODS = {
    turnkey: {
      service: 'full',
      title: 'Квартира под ключ',
      combo: 'Дизайн-проект + реализация',
      note: 'Полный дизайн-проект и реализация под ключ: планировка, визуализация, чертежи, подбор материалов и мебели, а затем ремонт и комплектация. Вы получаете готовую квартиру, а не просто папку с документами.'
    },
    sale: {
      service: 'sale',
      title: 'Под сдачу/продажу',
      combo: 'Предпродажная подготовка',
      note: 'Подготовлю квартиру к сдаче или продаже: предложу планировочное решение, подберу материалы, мебель и свет, чтобы интерьер выглядел дороже и привлекал арендаторов или покупателей.'
    },
    planning: {
      service: 'planning',
      title: 'Только планировка',
      combo: 'Планировочное решение',
      note: 'Если нужно начать с главного — предложу варианты расстановки мебели с учётом сценариев жизни, эргономики и инженерии. Стоимость планировочного решения — 400 ₽/м².'
    }
  };

  const moodRoot = document.getElementById('mood');
  const moodResult = document.getElementById('mood-result');
  if (moodRoot && moodResult) {
    const moodButtons = [...moodRoot.querySelectorAll('[data-mood]')];

    moodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const data = MOODS[btn.dataset.mood];
        if (!data) return;
        moodButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        moodResult.innerHTML = `
          <article class="mood__card">
            <p class="eyebrow">Ваш сценарий</p>
            <h3 class="mood__card-title">${data.title}</h3>
            <p class="mood__combo">${data.combo}</p>
            <p class="mood__note">${data.note}</p>
            <a class="btn btn--dark mood__link" href="#booking" data-service="${data.service}">Рассчитать стоимость</a>
          </article>`;
      });
    });

    moodResult.addEventListener('click', (e) => {
      const link = e.target.closest('[data-service]');
      if (!link || !serviceSelect) return;
      serviceSelect.value = link.dataset.service;
      serviceSelect.dispatchEvent(new Event('change'));
    });
  }

  /* ---------- Contact form ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const contactName = document.getElementById('contactName');
    const contactPhone = document.getElementById('contactPhone');
    contactPhone.addEventListener('input', () => formatPhone(contactPhone));
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactName.value.trim()) {
        showToast('Как вас зовут?', 'Укажите имя, чтобы мы знали, к кому обращаться.');
        contactName.focus();
        return;
      }
      if (phoneDigits(contactPhone.value) < 11) {
        showToast('Проверьте телефон', 'Введите номер в формате +7 999 123-45-67.');
        contactPhone.focus();
        return;
      }
      showToast('Заявка отправлена', 'Мы свяжемся с вами в течение рабочего дня для консультации.');
      contactForm.reset();
    });
  }
})();
