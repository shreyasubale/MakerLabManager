/**
 * Site-specific product data extractors.
 * Each extractor returns { name, description, price, currency, url, imageUrl, partNumber }
 * or null if it can't extract data from the current page.
 */

function extractRobu() {
  const name = document.querySelector('h1.product_title, .product_title')?.textContent?.trim();
  if (!name) return null;

  const priceText = document.querySelector('.price .amount, .price bdi, .summary .price')?.textContent?.trim() || '';
  const price = parsePrice(priceText);

  const description = document.querySelector(
    '.woocommerce-product-details__short-description, .short-description'
  )?.textContent?.trim() || '';

  const imageUrl =
    document.querySelector('.woocommerce-product-gallery__image img')?.getAttribute('data-src') ||
    document.querySelector('.woocommerce-product-gallery__image img')?.getAttribute('src') ||
    '';

  const sku = document.querySelector('.sku, [itemprop="sku"]')?.textContent?.trim() || '';

  return {
    name,
    description,
    price,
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
  const price = parsePrice(priceText);

  const description = document.querySelector(
    '.product-description, [itemprop="description"], .short-description'
  )?.textContent?.trim() || '';

  const imageUrl =
    document.querySelector('.product-image img, [itemprop="image"]')?.getAttribute('src') || '';

  const sku = document.querySelector('.product-sku, [itemprop="sku"]')?.textContent?.trim() || '';

  return {
    name,
    description,
    price,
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
  const price = parsePrice(priceText);

  const description = document.querySelector('#feature-bullets')?.textContent?.trim() || '';

  const imageUrl =
    document.querySelector('#landingImage, #imgBlkFront')?.getAttribute('src') || '';

  const asin = window.location.pathname.match(/\/dp\/([A-Z0-9]+)/)?.[1] || '';

  return {
    name,
    description: description.substring(0, 200),
    price,
    currency: 'INR',
    url: window.location.href,
    imageUrl,
    partNumber: asin,
  };
}

/**
 * Generic fallback extractor using structured data (JSON-LD, Open Graph, meta tags)
 */
function extractGeneric() {
  // Try JSON-LD first
  const jsonLd = document.querySelector('script[type="application/ld+json"]');
  if (jsonLd) {
    try {
      const data = JSON.parse(jsonLd.textContent);
      const product = data['@type'] === 'Product' ? data : data['@graph']?.find(i => i['@type'] === 'Product');
      if (product) {
        return {
          name: product.name || '',
          description: (product.description || '').substring(0, 200),
          price: parsePrice(product.offers?.price?.toString() || product.offers?.lowPrice?.toString() || '0'),
          currency: product.offers?.priceCurrency || 'INR',
          url: window.location.href,
          imageUrl: typeof product.image === 'string' ? product.image : product.image?.[0] || '',
          partNumber: product.sku || product.mpn || '',
        };
      }
    } catch { /* ignore parse errors */ }
  }

  // Fallback to Open Graph / meta tags
  const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
  const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
  const ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content');
  const title = ogTitle || document.title;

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
}

function parsePrice(text) {
  if (!text) return 0;
  const cleaned = text.replace(/[₹,\s]/g, '').replace(/[^0-9.]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

function extractProductData() {
  const host = window.location.hostname;

  if (host.includes('robu.in')) return extractRobu();
  if (host.includes('electronicscomp.com')) return extractElectronicscomp();
  if (host.includes('amazon.in')) return extractAmazonIn();

  // Generic fallback for any site
  return extractGeneric();
}

// Make available to content script
if (typeof window !== 'undefined') {
  window.__mlmExtractors = { extractProductData };
}
