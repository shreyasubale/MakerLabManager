import { Injectable } from '@nestjs/common';
import * as cheerio from 'cheerio';
import type { SupplierAdapter, SupplierProduct } from './supplier.interface';

@Injectable()
export class RobuAdapter implements SupplierAdapter {
  readonly name = 'robu';

  async search(query: string): Promise<SupplierProduct[]> {
    try {
      const url = `https://robu.in/?s=${encodeURIComponent(query)}&post_type=product`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MakerLabManager/1.0)',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) return [];

      const html = await res.text();
      const $ = cheerio.load(html);
      const products: SupplierProduct[] = [];

      // Robu uses WooCommerce - standard product card selectors
      $('li.product, .product-small, .product').each((_i, el) => {
        const $el = $(el);

        const nameEl = $el.find('.woocommerce-loop-product__title, h2, h3').first();
        const name = nameEl.text().trim();
        if (!name) return;

        const productUrl =
          $el.find('a.woocommerce-loop-product__link, a').first().attr('href') ?? '';

        const priceText = $el.find('.price .amount, .price bdi').first().text().trim();
        const price = this.parsePrice(priceText);

        const imageUrl =
          $el.find('img').first().attr('data-src') ??
          $el.find('img').first().attr('src') ??
          undefined;

        const inStock = !$el.hasClass('outofstock');

        products.push({
          name,
          description: '',
          price,
          currency: 'INR',
          availability: inStock,
          url: productUrl,
          imageUrl: imageUrl && !imageUrl.includes('placeholder') ? imageUrl : undefined,
        });
      });

      return products;
    } catch {
      return [];
    }
  }

  async getProduct(url: string): Promise<SupplierProduct | null> {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MakerLabManager/1.0)',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) return null;

      const html = await res.text();
      const $ = cheerio.load(html);

      const name = $('h1.product_title, .product_title').first().text().trim();
      if (!name) return null;

      const priceText = $('.price .amount, .price bdi').first().text().trim();
      const price = this.parsePrice(priceText);

      const description =
        $('.woocommerce-product-details__short-description, .short-description')
          .first()
          .text()
          .trim();

      const imageUrl =
        $('.woocommerce-product-gallery__image img').first().attr('data-src') ??
        $('.woocommerce-product-gallery__image img').first().attr('src') ??
        undefined;

      const sku = $('[itemprop="sku"], .sku').first().text().trim() || undefined;

      const inStock =
        $('.stock.in-stock').length > 0 ||
        !$('.stock.out-of-stock').length;

      return {
        name,
        description,
        price,
        currency: 'INR',
        availability: inStock,
        url,
        imageUrl: imageUrl && !imageUrl.includes('placeholder') ? imageUrl : undefined,
        partNumber: sku,
      };
    } catch {
      return null;
    }
  }

  private parsePrice(text: string): number {
    // Remove currency symbols (₹, Rs, INR) and commas, then parse
    const cleaned = text.replace(/[₹,\s]/g, '').replace(/[^0-9.]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }
}
