(() => {
  const id = 'G-KVN9J2VWMX';
  const key = 'ecschema.analytics.v1';
  const production = ['ecschema.com', 'www.ecschema.com'].includes(location.hostname);
  if (!production) return;
  const indonesian = document.documentElement.lang === 'id';
  const text = indonesian ? {
    message: 'Izinkan Google Analytics untuk mengukur kunjungan secara agregat?', yes: 'Izinkan Analytics', no: 'Hanya yang esensial', title: 'Preferensi Analytics'
  } : { message: 'Allow Google Analytics to measure site visits in aggregate?', yes: 'Allow Analytics', no: 'Essential only', title: 'Analytics preferences' };
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Continue without persistent consent. */ }
  let installed = false;
  function gtag() { window.dataLayer.push(arguments); }
  function installTag() {
    window[`ga-disable-${id}`] = false;
    if (installed) return;
    installed = true;
    window.dataLayer = window.dataLayer || [];
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(script);
    gtag('js', new Date());
    gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + location.pathname });
  }
  const prompt = document.createElement('aside');
  prompt.className = 'analytics-choice';
  prompt.setAttribute('aria-label', text.title);
  const label = document.createElement('p');
  label.textContent = text.message;
  prompt.append(label);
  for (const [value, name] of [['yes', text.yes], ['no', text.no]]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => {
      choice = value;
      try { localStorage.setItem(key, value); } catch { /* The current page can still honor the setting. */ }
      if (value === 'yes') installTag();
      else {
        window[`ga-disable-${id}`] = true;
        for (const item of document.cookie.split(';')) {
          const name = item.split('=')[0].trim();
          if (/^_ga(?:_|$)/.test(name)) {
            document.cookie = `${name}=; Max-Age=0; Path=/`;
            document.cookie = `${name}=; Max-Age=0; Path=/; Domain=ecschema.com`;
          }
        }
      }
      prompt.hidden = true;
    });
    prompt.append(button);
  }
  for (const button of document.querySelectorAll('[data-analytics-preferences]')) {
    button.addEventListener('click', () => { prompt.hidden = false; prompt.querySelector('button').focus(); });
  }
  prompt.hidden = Boolean(choice);
  document.body.append(prompt);
  if (choice === 'yes') installTag();

  const tutorials = new Set(['tutorial_promo_click', 'tutorial_lab_open']);
  const courseLessons = new Map([
    ['class_ab_lab_open', new Set(['push-pull', 'crossover-distortion', 'bias', 'clipping', 'troubleshooting', 'assembly', 'workbench'])],
    ['sound_system_lab_open', new Set(['signal-path', 'mixer-gain', 'tone-bypass', 'output-stage', 'troubleshooting', 'assembly', 'workbench',
      'sound-system-input-open', 'sound-system-mixer-clips', 'sound-system-tone-fault', 'sound-system-load-open'])]
  ]);
  const locale = indonesian ? 'id' : 'en';
  const solarId = 'solar-battery-charger';
  const solarParams = { circuit_id: solarId, content_locale: locale };
  function listenForSolar(name, callback) {
    document.addEventListener(name, event => {
      if (choice === 'yes' && installed) callback(event);
    });
  }
  listenForSolar('ecschema-solar-complete', () => {
    if (location.pathname === `/${locale}/lab/` || location.pathname === `/${locale}/lab/${solarId}/`) {
      gtag('event', 'solar_charge_complete', solarParams);
    }
  });
  listenForSolar('ecschema-solar-share', event => {
    if (location.pathname === `/${locale}/circuits/${solarId}/` && ['copy_link', 'native_share'].includes(event.detail)) {
      gtag('event', 'share', { item_id: solarId, content_type: 'article', method: event.detail, content_locale: locale });
    }
  });
  for (const link of document.querySelectorAll('a[data-analytics-event]')) {
    const name = link.dataset.analyticsEvent;
    const lesson = link.dataset.analyticsLesson;
    const params = name === 'solar_charger_lab_open' ? solarParams : tutorials.has(name) ? { tutorial_locale: locale }
      : courseLessons.get(name)?.has(lesson) ? { course_locale: locale, lesson_id: lesson } : null;
    if (!params) continue;
    link.addEventListener('click', event => {
      if (event.defaultPrevented || choice !== 'yes' || !installed) return;
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (link.target && link.target !== '_self')) {
        gtag('event', name, params);
        return;
      }
      event.preventDefault();
      // Give the tag a moment to handle the event, with a fallback if it is blocked.
      const destination = link.href;
      let navigated = false;
      function follow() {
        if (navigated) return;
        navigated = true;
        clearTimeout(timer);
        location.assign(destination);
      }
      const timer = setTimeout(follow, 400);
      gtag('event', name, { ...params, event_callback: follow, event_timeout: 350 });
    });
  }
})();
