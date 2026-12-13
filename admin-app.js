/* ============================================================
   منطق لوحة التحكم (منتجات + إعدادات)
   ============================================================ */

import { supabase } from './supabase-client.js';

/* ===== التنقل بين الأقسام ===== */
const sideLinks = document.querySelectorAll('.side-link[data-section]');
const sections = document.querySelectorAll('.admin-section');
const pageTitle = document.getElementById('pageTitle');

sideLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.dataset.section;
    
    sideLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    
    sections.forEach(s => s.classList.remove('active'));
    document.getElementById(`section-${target}`).classList.add('active');
    
    pageTitle.textContent = link.querySelector('span').textContent;
    
    if (target === 'products') loadProductsTable();
    if (target === 'settings') loadSettings();
  });
});

/* ===== تسجيل الخروج ===== */
document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
  e.preventDefault();
  await supabase.auth.signOut();
  window.location.replace('index.html');
});

/* ============================================================
   إدارة المنتجات
   ============================================================ */
let editingProductId = null;

async function loadProductsTable() {
  const tbody = document.getElementById('productsTable');
  if (!tbody) return;
  
  tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px;">جارٍ التحميل...</td></tr>';

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !products) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#e74c3c;">فشل التحميل</td></tr>';
    return;
  }

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:40px;">لا توجد منتجات. أضف منتجاً للبدء.</td></tr>';
    return;
  }

  tbody.innerHTML = products.map(p => `
    <tr>
      <td><img src="${p.image_url}" style="width:60px;height:45px;object-fit:cover;border-radius:8px;"></td>
      <td><strong>${escapeHtml(p.name)}</strong></td>
      <td>${Number(p.price).toFixed(0)} ر.س</td>
      <td>
        <button class="icon-btn edit" onclick="editProduct('${p.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="icon-btn delete" onclick="deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

window.openProductForm = async function(id = null) {
  editingProductId = id;
  const modal = document.getElementById('adminModal');
  const title = document.getElementById('modalTitle');
  const fields = document.getElementById('dynamicFields');
  
  let p = null;
  if (id) {
    const { data } = await supabase.from('products').select('*').eq('id', id).single();
    p = data;
  }
  
  title.textContent = id ? 'تعديل المنتج' : 'إضافة منتج جديد';
  const specsText = p && Array.isArray(p.specs) ? p.specs.join('\n') : '';
  
  fields.innerHTML = `
    <div class="form-group"><label>اسم المنتج *</label><input type="text" name="name" class="form-control" required value="${p ? escapeHtml(p.name) : ''}"></div>
    <div class="form-group"><label>الوصف</label><textarea name="description" class="form-control" rows="2">${p ? escapeHtml(p.description || '') : ''}</textarea></div>
    <div class="form-row">
      <div class="form-group"><label>السعر (ر.س) *</label><input type="number" name="price" class="form-control" required min="0" step="0.01" value="${p ? p.price : ''}"></div>
      <div class="form-group"><label>السعر قبل الخصم</label><input type="number" name="old_price" class="form-control" min="0" step="0.01" value="${p && p.old_price ? p.old_price : ''}"></div>
    </div>
    <div class="form-group"><label>المواصفات (سطر لكل مواصفة)</label><textarea name="specs" class="form-control" rows="4">${escapeHtml(specsText)}</textarea></div>
    <div class="form-group"><label>التصنيف *</label>
      <select name="category" class="form-control" required>
        <option value="filters" ${p?.category === 'filters' ? 'selected' : ''}>فلاتر مياه</option>
        <option value="accessories" ${p?.category === 'accessories' ? 'selected' : ''}>إكسسوارات</option>
        <option value="supplies" ${p?.category === 'supplies' ? 'selected' : ''}>ملحقات</option>
        <option value="services" ${p?.category === 'services' ? 'selected' : ''}>خدمات</option>
      </select>
    </div>
    <div class="form-group"><label>الصورة *</label><input type="file" name="image_file" accept="image/*" class="form-control" ${id ? '' : 'required'}></div>
    <div class="form-group"><label style="display:flex;gap:10px;cursor:pointer;"><input type="checkbox" name="featured" ${p?.featured ? 'checked' : ''}> منتج مميز ⭐</label></div>
  `;
  
  modal.classList.add('open');
};

window.editProduct = (id) => window.openProductForm(id);

window.deleteProduct = async (id) => {
  if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return alert('فشل الحذف: ' + error.message);
  loadProductsTable();
};

// حفظ المنتج
document.getElementById('productForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const submitBtn = e.target.querySelector('button[type="submit"]');
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'جارٍ الحفظ...';
  
  try {
    let imageUrl = '';
    const file = formData.get('image_file');
    
    if (file && file.size > 0) {
      // رفع الصورة
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
      const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
      imageUrl = publicUrl;
    }
    
    const specs = (formData.get('specs') || '').split('\n').map(s => s.trim()).filter(Boolean);
    
    const productData = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: parseFloat(formData.get('price')),
      old_price: formData.get('old_price') ? parseFloat(formData.get('old_price')) : null,
      category: formData.get('category'),
      specs: specs,
      featured: formData.get('featured') === 'on'
    };
    
    if (imageUrl) {
      productData.image_url = imageUrl;
      productData.image_urls = { medium: imageUrl, large: imageUrl, thumbnail: imageUrl };
    }
    
    if (editingProductId) {
      const { error } = await supabase.from('products').update(productData).eq('id', editingProductId);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('products').insert(productData);
      if (error) throw error;
    }
    
    document.getElementById('adminModal').classList.remove('open');
    loadProductsTable();
    alert('✅ تم الحفظ بنجاح');
    
  } catch (err) {
    alert('خطأ: ' + err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> حفظ';
  }
});

// إغلاق المودال
document.querySelectorAll('[data-close-modal]').forEach(el => {
  el.addEventListener('click', () => document.getElementById('adminModal').classList.remove('open'));
});

/* ============================================================
   الإعدادات
   ============================================================ */
async function loadSettings() {
  const { data } = await supabase.from('site_settings').select('*').eq('id', 1).single();
  if (!data) return;
  
  const form = document.getElementById('settingsForm');
  Object.entries(data).forEach(([key, value]) => {
    const field = form.elements[key];
    if (!field) return;
    if (field.type === 'checkbox') field.checked = Boolean(value);
    else if (value !== null) field.value = value;
  });
  
  if (data.logo_url) {
    const img = document.getElementById('currentLogo');
    img.src = data.logo_url;
    img.style.display = 'block';
    document.getElementById('logoPlaceholder').style.display = 'none';
  }
}

// رفع الشعار
document.getElementById('logoInput')?.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const status = document.getElementById('saveStatus');
  status.textContent = 'جارٍ الرفع...';
  status.style.color = 'var(--accent)';
  
  const fileName = `logo-${Date.now()}.webp`;
  const { error } = await supabase.storage.from('site-assets').upload(fileName, file);
  
  if (error) { status.textContent = 'فشل الرفع'; return; }
  
  const { data: { publicUrl } } = supabase.storage.from('site-assets').getPublicUrl(fileName);
  await supabase.from('site_settings').update({ logo_url: publicUrl }).eq('id', 1);
  
  document.getElementById('currentLogo').src = publicUrl;
  document.getElementById('currentLogo').style.display = 'block';
  document.getElementById('logoPlaceholder').style.display = 'none';
  status.textContent = '✅ تم رفع الشعار';
  status.style.color = 'var(--accent)';
});

// حفظ الإعدادات
document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const updates = {};
  for (const [key, value] of formData.entries()) {
    if (key === 'logo_transparent') updates[key] = true;
    else if (key === 'logo_scale') updates[key] = parseFloat(value);
    else updates[key] = value.trim() || null;
  }
  updates.logo_transparent = document.getElementById('logoTransparent').checked;
  
  const { error } = await supabase.from('site_settings').update(updates).eq('id', 1);
  const status = document.getElementById('saveStatus');
  
  if (error) {
    status.textContent = '❌ فشل الحفظ';
    status.style.color = '#e74c3c';
  } else {
    status.textContent = '✅ تم حفظ الإعدادات';
    status.style.color = 'var(--accent)';
    setTimeout(() => status.textContent = '', 3000);
  }
});

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}

// تحميل مبدئي
loadProductsTable();