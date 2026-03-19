/**
 * Content script — runs on supported supplier product pages.
 * Extracts product data and sends it to the popup when requested.
 */

// Inline the extractors (content scripts can't import modules)
function parsePrice(text) {
  if (!text) return 0;
  const cleaned = text.replace(/[₹,\s]/g, '').replace(/[^0-9.]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

function extractProductData() {
  const host = window.location.hostname;

  // Try site-specific extractors first
  let data = null;

  if (host.includes('robu.in')) {
    data = extractRobu();
  } else if (host.includes('electronicscomp.com')) {
    data = extractElectronicscomp();
  } else if (host.includes('amazon.in')) {
    data = extractAmazonIn();
  }

  // Fallback to generic extraction
  if (!data) {
    data = extractGeneric();
  }

  return data;
}

function extractRobu() {
  const name = document.querySelector('h1.product_title, .product_title')?.textContent?.trim();
  if (!name) return null;

  const priceText = document.querySelector('.price .amount, .price bdi, .summary .price')?.textContent?.trim() || '';
  const description = document.querySelector(
    '.woocommerce-product-details__short-description, .short-description'
  )?.textContent?.trim() || '';
  const imageUrl =
    document.querySelector('.woocommerce-product-gallery__image img')?.getAttribute('data-src') ||
    document.querySelector('.woocommerce-product-gallery__image img')?.getAttribute('src') || '';
  const sku = document.querySelector('.sku, [itemprop="sku"]')?.textContent?.trim() || '';

  return {
    name,
    description,
    price: parsePrice(priceText),
    currency: 'INR',
    url: window.location.href,
    imageUrl,
    partNumber: sku,
  };
}

function extractElectronicscomp() {
  const name = document.querySelector('h1, .product-name, [itemprop="name"]')?.textContent?.trim();
  if (!name) return null;

  const priceText = document.querySelector('.product-price, [itemprop="price"], .price')?.textContent?.trim() || '';
  const description = document.querySelector(
    '.product-description, [itemprop="description"], .short-description'
  )?.textContent?.trim() || '';
  const imageUrl =
    document.querySelector('.product-image img, [itemprop="image"]')?.getAttribute('src') || '';
  const sku = document.querySelector('.product-sku, [itemprop="sku"]')?.textContent?.trim() || '';

  return {
    name,
    description,
    price: parsePrice(priceText),
    currency: 'INR',
    url: window.location.href,
    imageUrl,
    partNumber: sku,
  };
}

function extractAmazonIn() {
  const name = document.querySelector('#productTitle')?.textContent?.trim();
  if (!name) return null;

  const priceText =
    document.querySelector('.a-price .a-offscreen, #priceblock_ourprice, #priceblock_dealprice')?.textContent?.trim() || '';
  const description = document.querySelector('#feature-bullets')?.textContent?.trim() || '';
  const imageUrl =
    document.querySelector('#landingImage, #imgBlkFront')?.getAttribute('src') || '';
  const asin = window.location.pathname.match(/\/dp\/([A-Z0-9]+)/)?.[1] || '';

  return {
    name,
    description: description.substring(0, 200),
    price: parsePrice(priceText),
    currency: 'INR',
    url: window.location.href,
    imageUrl,
    partNumber: asin,
  };
}

function extractGeneric() {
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

  // Fallback to OG tags
  const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
  const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
  const ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content');

  return {
    name: ogTitle || document.title || '',
    description: (ogDesc || '').substring(0, 200),
    price: 0,
    currency: 'INR',
    url: window.location.href,
    imageUrl: ogImage || '',
    partNumber: '',
  };
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'EXTRACT_PRODUCT') {
    const data = extractProductData();
    sendResponse({ success: !!data, data });
  }
  return true; // keep channel open for async response
});
