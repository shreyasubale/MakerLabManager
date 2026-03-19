const app = document.getElementById('app');

const DEFAULT_API_URL = 'http://localhost:3000';

// Load saved settings
async function getApiUrl() {
  const result = await chrome.storage.local.get('apiUrl');
  return result.apiUrl || DEFAULT_API_URL;
}

async function saveApiUrl(url) {
  await chrome.storage.local.set({ apiUrl: url });
}

// Try to extract product data from the active tab
async function extractFromTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return null;

  // First try: send message to content script (works on matched URLs)
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_PRODUCT' });
    if (response?.success && response.data?.name) {
      return response.data;
    }
  } catch {
    // Content script not injected on this page — try scripting API
  }

  // Second try: inject and execute extraction on any page
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        function parsePrice(text) {
          if (!text) return 0;
          const cleaned = text.replace(/[₹,\s]/g, '').replace(/[^0-9.]/g, '');
          return parseFloat(cleaned) || 0;
        }

        // Try JSON-LD
        const jsonLd = document.querySelector('script[type="application/ld+json"]');
        if (jsonLd) {
          try {
            const raw = JSON.parse(jsonLd.textContent);
            const product = raw['@type'] === 'Product' ? raw : raw['@graph']?.find(i => i['@type'] === 'Product');
            if (product) {
              return {
                name: product.name || '',
                description: (product.description || '').substring(0, 200),
                price: parsePrice(product.offers?.price?.toString() || '0'),
                currency: product.offers?.priceCurrency || 'INR',
                url: window.location.href,
                imageUrl: typeof product.image === 'string' ? product.image : product.image?.[0] || '',
                partNumber: product.sku || product.mpn || '',
              };
            }
          } catch { /* ignore */ }
        }

        // OG tags fallback
        const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
        const ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content');
        const title = ogTitle || document.querySelector('h1')?.textContent?.trim() || document.title;
        if (!title) return null;

        return {
          name: title,
          description: (ogDesc || '').substring(0, 200),
          price: 0,
          currency: 'INR',
          url: window.location.href,
          imageUrl: ogImage || '',
          partNumber: '',
        };
      },
    });

    const data = results?.[0]?.result;
    if (data?.name) return data;
  } catch {
    // Scripting failed (restricted page)
  }

  return null;
}

// Send component to MakerLabManager API
async function addToInventory(apiUrl, componentData) {
  const res = await fetch(`${apiUrl}/api/v1/components`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(componentData),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Failed to add component');
  }

  return res.json();
}

// Render the product form
function renderForm(productData) {
  const apiUrlFromStorage = DEFAULT_API_URL;

  app.innerHTML = `
    <!-- Settings -->
    <div class="settings">
      <label>API:</label>
      <input type="text" id="api-url" value="${apiUrlFromStorage}" placeholder="http://localhost:3000" />
    </div>

    <!-- Product preview -->
    ${productData.imageUrl ? `
    <div class="product-preview">
      <img src="${escapeHtml(productData.imageUrl)}" alt="" />
      <div class="product-name">${escapeHtml(productData.name)}</div>
      ${productData.price > 0 ? `<div class="product-price">₹${productData.price.toLocaleString('en-IN')}</div>` : ''}
      ${productData.partNumber ? `<div class="product-meta">Part: ${escapeHtml(productData.partNumber)}</div>` : ''}
    </div>
    ` : ''}

    <!-- Form -->
    <div id="error-container"></div>

    <div class="form-group">
      <label>Component Name *</label>
      <input type="text" id="f-name" value="${escapeAttr(productData.name)}" required />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Value (e.g. 10kΩ)</label>
        <input type="text" id="f-value" value="${escapeAttr(productData.description?.substring(0, 50) || '')}" />
      </div>
      <div class="form-group">
        <label>Package</label>
        <input type="text" id="f-package" placeholder="SMD0805, DIP-8" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Quantity</label>
        <input type="number" id="f-quantity" value="1" min="0" />
      </div>
      <div class="form-group">
        <label>Min Quantity</label>
        <input type="number" id="f-min-qty" placeholder="Low stock alert" min="0" />
      </div>
    </div>

    <div class="form-group">
      <label>Supplier Part No.</label>
      <input type="text" id="f-part-no" value="${escapeAttr(productData.partNumber || '')}" />
    </div>

    <div class="form-group">
      <label>Datasheet / Product URL</label>
      <input type="url" id="f-url" value="${escapeAttr(productData.url || '')}" />
    </div>

    <button class="btn btn-primary" id="btn-add">Add to Inventory</button>
    <button class="btn btn-secondary" id="btn-extract">Re-extract from Page</button>
  `;

  // Load saved API URL
  getApiUrl().then(url => {
    document.getElementById('api-url').value = url;
  });

  // Save API URL on change
  document.getElementById('api-url').addEventListener('change', (e) => {
    saveApiUrl(e.target.value.trim());
  });

  // Add to inventory button
  document.getElementById('btn-add').addEventListener('click', async () => {
    const btn = document.getElementById('btn-add');
    const errorContainer = document.getElementById('error-container');
    errorContainer.innerHTML = '';

    const name = document.getElementById('f-name').value.trim();
    if (!name) {
      errorContainer.innerHTML = '<div class="error-msg">Name is required</div>';
      return;
    }

    const apiUrl = document.getElementById('api-url').value.trim() || DEFAULT_API_URL;
    const data = {
      name,
      value: document.getElementById('f-value').value.trim() || null,
      package: document.getElementById('f-package').value.trim() || null,
      quantity: parseInt(document.getElementById('f-quantity').value) || 0,
      minQuantity: parseInt(document.getElementById('f-min-qty').value) || null,
      supplierPartNo: document.getElementById('f-part-no').value.trim() || null,
      datasheetUrl: document.getElementById('f-url').value.trim() || null,
    };

    btn.disabled = true;
    btn.textContent = 'Adding...';

    try {
      await addToInventory(apiUrl, data);
      renderSuccess(name);
    } catch (err) {
      errorContainer.innerHTML = `<div class="error-msg">${escapeHtml(err.message)}</div>`;
      btn.disabled = false;
      btn.textContent = 'Add to Inventory';
    }
  });

  // Re-extract button
  document.getElementById('btn-extract').addEventListener('click', () => {
    init();
  });
}

function renderSuccess(name) {
  app.innerHTML = `
    <div class="success-msg">
      <div class="icon">✅</div>
      <p style="font-size: 14px; font-weight: 600; margin-bottom: 4px;">Added!</p>
      <p style="color: #94a3b8; font-size: 12px;">"${escapeHtml(name)}" added to your inventory.</p>
    </div>
    <div style="padding: 0 16px 16px;">
      <button class="btn btn-secondary" id="btn-another">Add Another</button>
    </div>
  `;

  document.getElementById('btn-another').addEventListener('click', () => init());
}

function renderNoProduct() {
  app.innerHTML = `
    <div class="state-msg">
      <div class="icon">📦</div>
      <p><strong>No product detected</strong></p>
      <p style="margin-top: 4px;">Navigate to a product page on a supplier website (Robu.in, Electronicscomp, Amazon.in, or any site with product structured data).</p>
    </div>
    <div style="padding: 0 16px 16px;">
      <button class="btn btn-primary" id="btn-manual">Add Manually</button>
      <button class="btn btn-secondary" id="btn-retry">Retry Extraction</button>
    </div>
  `;

  document.getElementById('btn-manual').addEventListener('click', () => {
    renderForm({
      name: '',
      description: '',
      price: 0,
      currency: 'INR',
      url: '',
      imageUrl: '',
      partNumber: '',
    });
  });

  document.getElementById('btn-retry').addEventListener('click', () => init());
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function escapeAttr(text) {
  return (text || '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Main init
async function init() {
  app.innerHTML = `
    <div class="state-msg" id="loading-state">
      <div class="icon">⏳</div>
      <p>Extracting product data...</p>
    </div>
  `;

  const data = await extractFromTab();
  if (data && data.name) {
    renderForm(data);
  } else {
    renderNoProduct();
  }
}

init();
