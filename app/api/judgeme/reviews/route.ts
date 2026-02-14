import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface JudgeMeProduct {
  product: {
    id: number;
    reviews_count?: unknown;
    average_rating?: unknown;
  };
}

interface JudgeMeReview {
  id: number;
  rating: number;
  title: string;
  body: string;
  reviewer: {
    name: string;
  };
  created_at: string;
  pictures?: Array<{
    urls: {
      original: string;
    };
  }>;
}

interface JudgeMeReviewsResponse {
  reviews: JudgeMeReview[];
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const shopifyId = searchParams.get('shopifyId');
    const page = searchParams.get('page') || '1';

    if (!shopifyId) {
      return NextResponse.json(
        { error: 'Missing shopifyId parameter' },
        { status: 400 }
      );
    }

    const shopDomain = process.env.JUDGEME_SHOP_DOMAIN;
    const apiToken = process.env.JUDGEME_PRIVATE_TOKEN;

    if (!shopDomain || !apiToken) {
      return NextResponse.json(
        { error: 'Judge.me configuration missing' },
        { status: 500 }
      );
    }

    const externalId = shopifyId.split('/').pop();

    if (!externalId) {
      return NextResponse.json(
        { error: 'Invalid shopifyId format' },
        { status: 400 }
      );
    }

    const productUrl = new URL('https://api.judge.me/api/v1/products/-1');
    productUrl.searchParams.set('shop_domain', shopDomain);
    productUrl.searchParams.set('api_token', apiToken);
    productUrl.searchParams.set('external_id', externalId);

    let productResponse;
    try {
      productResponse = await fetch(productUrl.toString(), {
        cache: 'no-store',
      });
    } catch (error) {
      console.error('Judge.me product API network error:', error);
      return NextResponse.json(
        { error: 'Failed to connect to Judge.me API' },
        { status: 502 }
      );
    }

    if (!productResponse.ok) {
      console.error('Judge.me product not found:', externalId);
      return NextResponse.json(
        { error: 'Product not found in Judge.me' },
        { status: 404 }
      );
    }

    let productData: JudgeMeProduct;
    try {
      productData = await productResponse.json();
    } catch (error) {
      console.error('Failed to parse Judge.me product response:', error);
      return NextResponse.json(
        { error: 'Invalid response from Judge.me' },
        { status: 502 }
      );
    }

    if (process.env.NODE_ENV !== 'production') {
      console.log('[Judge.me API Debug]', {
        productKeys: Object.keys(productData.product),
        rawReviewsCount: productData.product.reviews_count,
        typeReviewsCount: typeof productData.product.reviews_count,
        rawAverageRating: productData.product.average_rating,
        typeAverageRating: typeof productData.product.average_rating,
      });
    }

    const judgeMeProductId = productData.product.id;

    const reviewsUrl = new URL('https://api.judge.me/api/v1/reviews');
    reviewsUrl.searchParams.set('shop_domain', shopDomain);
    reviewsUrl.searchParams.set('api_token', apiToken);
    reviewsUrl.searchParams.set('product_id', judgeMeProductId.toString());
    reviewsUrl.searchParams.set('per_page', '20');
    reviewsUrl.searchParams.set('page', page);

    let reviewsResponse;
    try {
      reviewsResponse = await fetch(reviewsUrl.toString(), {
        cache: 'no-store',
      });
    } catch (error) {
      console.error('Judge.me reviews API network error:', error);
      return NextResponse.json(
        { error: 'Failed to connect to Judge.me reviews API' },
        { status: 502 }
      );
    }

    if (!reviewsResponse.ok) {
      console.error('Judge.me reviews API error:', reviewsResponse.status);
      return NextResponse.json(
        { error: 'Failed to fetch reviews from Judge.me' },
        { status: 502 }
      );
    }

    let reviewsData: JudgeMeReviewsResponse;
    try {
      reviewsData = await reviewsResponse.json();
    } catch (error) {
      console.error('Failed to parse Judge.me reviews response:', error);
      return NextResponse.json(
        { error: 'Invalid reviews response from Judge.me' },
        { status: 502 }
      );
    }

    const mappedReviews = reviewsData.reviews.map((review) => ({
      id: review.id.toString(),
      rating: review.rating,
      title: review.title,
      body: review.body,
      reviewer: review.reviewer.name,
      created_at: review.created_at,
      photos: review.pictures?.map((pic) => pic.urls.original) || [],
    }));

    let aggregate = null;
    let aggregateSource = null;

    if (productData.product.reviews_count != null && productData.product.average_rating != null) {
      const rawCount = productData.product.reviews_count;
      const rawRating = productData.product.average_rating;

      let countStr = String(rawCount);
      let ratingStr = String(rawRating);

      if (typeof rawCount === 'string') {
        countStr = rawCount.replace(',', '.').trim();
      }
      if (typeof rawRating === 'string') {
        ratingStr = rawRating.replace(',', '.').trim();
      }

      const totalCount = parseInt(countStr, 10);
      const averageRating = parseFloat(ratingStr);

      const isValidCount = !isNaN(totalCount) &&
                           isFinite(totalCount) &&
                           totalCount >= 1;

      const isValidRating = !isNaN(averageRating) &&
                            isFinite(averageRating) &&
                            averageRating >= 1 &&
                            averageRating <= 5;

      if (isValidCount && isValidRating) {
        aggregate = {
          totalCount,
          averageRating,
        };
        aggregateSource = 'judgeMeStats';
      }
    }

    if (!aggregate && mappedReviews.length > 0) {
      const validReviews = mappedReviews.filter((review) => {
        const rating = review.rating;
        return typeof rating === 'number' &&
               isFinite(rating) &&
               rating >= 1 &&
               rating <= 5;
      });

      if (validReviews.length >= 1) {
        const sum = validReviews.reduce((acc, review) => acc + review.rating, 0);
        const average = sum / validReviews.length;
        const clampedAverage = Math.max(1, Math.min(5, average));

        aggregate = {
          totalCount: validReviews.length,
          averageRating: clampedAverage,
        };
        aggregateSource = 'computedFromReviews';
      }
    }

    if (process.env.NODE_ENV !== 'production' && aggregate) {
      console.log('[Judge.me Aggregate Source]', {
        source: aggregateSource,
        totalCount: aggregate.totalCount,
        averageRating: aggregate.averageRating,
        reviewsLength: mappedReviews.length,
      });
    }

    return NextResponse.json({ reviews: mappedReviews, aggregate }, { status: 200 });
  } catch (error) {
    console.error('Unexpected error in Judge.me API route:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
