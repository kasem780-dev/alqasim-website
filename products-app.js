/* ============================================================
   صفحة المنتجات الديناميكية + واتساب
   ============================================================ */

import { supabase } from './supabase-client.js';

window.SITE_WHATSAPP = window.SITE_WHATSAPP || '963937435470';

async function loadProducts() {
  const grid = document.getElementById('productsGrid');

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px;"><i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; color: #e74c3c;"></i><p style="margin-top: 12px;">فشل تحميل المنتجات.</p></div>`;
    return;
  }

  if (!products || products.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px;"><i class="fa-solid fa-box-open" style="font-size: 3rem; color: var(--fog);"></i><h3 style="margin: 16px 0 8px;">لا توجد منتجات حالياً</h3></div>`;
    return;
  }

  grid.innerHTML = products.map(renderProductCard).join('');
  initFilters();
}

function renderProductCard(p) {
  const imgs = p.image_urls || {};
  const fallback = p.image_url || imgs.medium || '';
  const categoryLabel = getCategoryLabel(p.category);
  const discount = p.old_price && p.old_price > p.price;
  const specs = Array.isArray(p.specs) ? p.specs : [];

  return `
    <article class="product-card" data-category="${p.category}">
      <div class="product-img">
        <picture>
          <source media="(max-width: 480px)" srcset="${imgs.thumbnail || fallback}" type="image/webp">
          <source media="(max-width: 1024px)" srcset="${imgs.medium || fallback}" type="image/webp">
          <img src="${imgs.large || fallback}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async">
        </picture>
        ${p.featured ? '<span class="badge-featured">⭐ مميز</span>' : ''}
        ${discount ? `<span class="badge-sale">وفّر ${Math.round((1 - p.price / p.old_price) * 100)}%</span>` : ''}
      </div>
      <div class="product-info">
        <span class="product-category">${categoryLabel}</span>
        <h3>${escapeHtml(p.name)}</h3>
        <p class="product-desc">${escapeHtml(p.description || '')}</p>
        ${specs.length ? `
          <ul class="product-specs">
            ${specs.slice(0, 4).map(s => `<li><i class="fa-solid fa-check"></i> ${escapeHtml(s)}</li>`).join('')}
            ${specs.length > 4 ? `<li class="more-specs">+ ${specs.length - 4} مواصفات أخرى</li>` : ''}
          </ul>
        ` : ''}
        <div class="product-footer">
          <div class="price-box">
            <span class="price">${Number(p.price).toFixed(0)} <small>ر.س</small></span>
            ${discount ? `<del>${Number(p.old_price).toFixed(0)}</del>` : ''}
          </div>
          <a href="${buildWhatsAppUrl(p)}" target="_blank" rel="noopener noreferrer" class="btn-order-now">
            <i class="fa-brands fa-whatsapp"></i> اطلبه الآن
          </a>
        </div>
      </div>
    </article>
  `;
}

function buildWhatsAppUrl(product) {
  const number = window.SITE_WHATSAPP || '963937435470';
  const specs = Array.isArray(product.specs) ? product.specs : [];
  const specsText = specs.length ? `\n\n📋 *المواصفات:*\n${specs.map(s => `• ${s}`).join('\n')}` : '';
  const message = `مرحباً، أريد هذا المنتج:\n\n🛍️ *${product.name}*\n\n💰 *السعر:* ${Number(product.price).toFixed(0)} ر.س${product.old_price ? ` (بدلاً من ${product.old_price} ر.س)` : ''}${specsText}\n\n🖼️ *الصورة:*\n${product.image_urls?.large || product.image_url}\n\n✅ أريد هذا المنتج`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function getCategoryLabel(cat) {
  return { filters: '💧 فلاتر مياه', accessories: '🔧 إكسسوارات', supplies: '🧂 ملحقات', services: '🛠️ خدمات', other: '📦 أخرى' }[cat] || cat;
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}

function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.product-card').forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? 'flex' : 'none';
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', loadProducts);