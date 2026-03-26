/**
 * CardMarket scraper utility.
 * Fetches the HTML of a cardmarket.com product page and extracts:
 * - The og:image (product photo)
 * - The minimum price ("From €X,XX" / "ab X,XX €")
 *
 * No API key needed — React Native has no CORS restriction.
 */

export interface CardMarketData {
  image: string | null;
  price: number | null;
  name: string | null;
}

export async function fetchCardMarketData(url: string): Promise<CardMarketData> {
  if (!url.includes('cardmarket.com')) {
    throw new Error('URL non valido. Usa un link di cardmarket.com.');
  }

  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ' +
        'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'it-IT,it;q=0.9,en-US;q=0.8,en;q=0.7',
    },
  });

  if (!response.ok) {
    throw new Error(`Risposta non valida dal server (${response.status}). Riprova.`);
  }

  const html = await response.text();

  // ---- Image ----
  // CardMarket images are JS-rendered; we reconstruct the S3 URL by extracting IDs from HTML.
  // S3 pattern: https://product-images.s3.cardmarket.com/{catId}/{prodId}/{prodId}.{ext}
  //
  // Product ID → found in the "Contact Support" href: idReference=715465
  // Category ID → found in breadcrumb / internal links: /Products/53/ or /Pokemon/53/

  let image: string | null = null;

  // Strategy 1 – full S3 URL already in the HTML (some pages include it in data attrs)
  const s3Direct = html.match(
    /["'`](https:\/\/product-images\.s3\.cardmarket\.com\/\d+\/\d+\/\d+\.[a-z]{3,4})["'`]/i,
  );
  if (s3Direct) {
    image = s3Direct[1];
  }

  // Strategy 2 – reconstruct from idReference + category path in breadcrumbs / hrefs
  if (!image) {
    const prodIdMatch =
      html.match(/idReference=(\d+)/) ||
      html.match(/idProduct[=:\s"']+(\d+)/i) ||
      html.match(/["']idReference["']\s*:\s*(\d+)/i);

    const catIdMatch =
      html.match(/\/Products\/(\d+)[/"'?]/) ||
      html.match(/\/Pokemon\/(\d+)[/"'?]/) ||
      html.match(/idCategory[=:\s"']+(\d+)/i);

    if (prodIdMatch && catIdMatch) {
      const prodId = prodIdMatch[1];
      const catId  = catIdMatch[1];
      for (const ext of ['jpg', 'png', 'jpeg', 'webp']) {
        const candidate = `https://product-images.s3.cardmarket.com/${catId}/${prodId}/${prodId}.${ext}`;
        try {
          const probe = await fetch(candidate, { method: 'HEAD' });
          if (probe.ok) { image = candidate; break; }
        } catch (_) { /* continue */ }
      }
      if (!image) {
        image = `https://product-images.s3.cardmarket.com/${catId}/${prodId}/${prodId}.jpg`;
      }
    }
  }

  // Strategy 3 – og:image (last resort; filter known generic CardMarket images)
  if (!image) {
    const ogMatch =
      html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/) ||
      html.match(/<meta\s+content="([^"]+)"\s+property="og:image"/);
    const ogImage = ogMatch ? ogMatch[1] ?? null : null;
    if (ogImage && !/logo|background|mkm_bg|ssMain|banner/i.test(ogImage)) {
      image = ogImage;
    }
  }

  // ---- Product name (og:title) ----
  const titleMatch =
    html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/) ||
    html.match(/<meta\s+content="([^"]+)"\s+property="og:title"/);
  const rawName = titleMatch ? titleMatch[1].replace(/\s*\|\s*Cardmarket.*$/i, '').trim() : null;

  // ---- Price ----
  let price: number | null = null;
  const pricePatterns = [
    /[Ff]rom\s*€\s*(\d+[,.]\d{2})/,
    /[Ff]rom\s*(\d+[,.]\d{2})\s*€/,
    /\bab\s+(\d+[,.]\d{2})\s*€/i,
    /"price"\s*:\s*"?(\d+\.?\d*)"?/,
    /data-price="(\d+\.?\d*)"/,
    /(<span[^>]*color-primary[^>]*>|<dd[^>]*>)\s*[^<]*?(\d+[,.]\d{2})\s*€/,
  ];
  for (const pat of pricePatterns) {
    const m = html.match(pat);
    if (m) {
      const raw = (m[2] ?? m[1]).replace(',', '.');
      const num = parseFloat(raw);
      if (!isNaN(num) && num > 0) { price = num; break; }
    }
  }

  return { image, price, name: rawName };
}
