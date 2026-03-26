/**
 * Returns an ImageSource object for React Native's <Image> component.
 * For CardMarket S3 images, adds the required Referer header so the bucket
 * allows the request (without it, the image loads as a blank/error).
 */
export function getImageSource(uri: string | null | undefined) {
  if (!uri) return undefined;

  if (uri.includes('product-images.s3.cardmarket.com')) {
    return {
      uri,
      headers: { Referer: 'https://www.cardmarket.com/' },
    };
  }

  return { uri };
}
