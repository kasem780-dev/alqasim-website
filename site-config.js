/* ============================================================
   تحميل إعدادات الموقع من Supabase وعرضها تلقائياً
   ============================================================ */

import { supabase } from './supabase-client.js';

let siteSettings = null;

async function loadSiteSettings() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) {
    console.warn('تعذر تحميل الإعدادات:', error);
    return null;
  }

  siteSettings = data;
  window.SITE_WHATSAPP = data.whatsapp || '963937435470';

  applyLogo(data);
  applyContact(data);
  applySocialLinks(data);
  applyAddress(data);
  applyColors(data);

  return data;
}

/* تطبيق الشعار */
function applyLogo(settings) {
  if (!settings.logo_url) return;

  const logos = document.querySelectorAll('[data-site-logo]');
  logos.forEach(el => {
    el.innerHTML = `
      <div class="site-logo-wrap ${settings.logo_transparent ? 'logo-transparent' : ''}">
        <img src="${settings.logo_url}" alt="${settings.site_name || 'القاسم'}"
             style="transform: scale(${settings.logo_scale || 1});">
      </div>
      ${settings.site_name ? `<span class="site-logo-text">${settings.site_name}</span>` : ''}
    `;
  });

  const favicon = document.querySelector('link[rel="icon"]') || document.createElement('link');
  favicon.rel = 'icon';
  favicon.href = settings.logo_url;
  document.head.appendChild(favicon);
}

/* تطبيق معلومات التواصل */
function applyContact(data) {
  document.querySelectorAll('[data-site-phone]').forEach(el => {
    el.textContent = data.phone || '';
    if (el.tagName === 'A') el.href = `tel:${data.phone || ''}`;
  });
  document.querySelectorAll('[data-site-whatsapp]').forEach(el => {
    el.href = `https://wa.me/${data.whatsapp || '963937435470'}`;
  });
  document.querySelectorAll('[data-site-email]').forEach(el => {
    el.textContent = data.email || '';
    if (el.tagName === 'A' && data.email) el.href = `mailto:${data.email}`;
  });
}

/* تطبيق العنوان */
function applyAddress(data) {
  document.querySelectorAll('[data-site-address]').forEach(el => {
    el.textContent = data.address || '';
  });
  document.querySelectorAll('[data-site-hours]').forEach(el => {
    el.textContent = data.working_hours || '';
  });
}

/* تطبيق روابط التواصل */
function applySocialLinks(data) {
  const socials = {
    facebook: data.facebook_url,
    instagram: data.instagram_url,
    twitter: data.twitter_url,
    tiktok: data.tiktok_url,
    telegram: data.telegram_url
  };
  Object.entries(socials).forEach(([platform, url]) => {
    document.querySelectorAll(`[data-social="${platform}"]`).forEach(link => {
      if (url) {
        link.href = url;
        link.style.display = 'flex';
      } else {
        link.style.display = 'none';
      }
    });
  });
}

/* تطبيق الألوان */
function applyColors(data) {
  if (data.color_primary) document.documentElement.style.setProperty('--primary', data.color_primary);
  if (data.color_secondary) document.documentElement.style.setProperty('--accent', data.color_secondary);
}

document.addEventListener('DOMContentLoaded', loadSiteSettings);
export { loadSiteSettings, siteSettings };