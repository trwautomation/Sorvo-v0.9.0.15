# Caching Strategy

This document outlines the caching strategy for the Sorvo Next.js storefront. The strategy is designed to balance performance with data freshness, ensuring users always see accurate product information while benefiting from fast page loads on static content.

## Overview

The caching strategy uses three tiers:

1. **Static Pages (ISR with 24h revalidation)** - Marketing and informational content
2. **Dynamic Pages (Always Fresh)** - Product catalog, user-specific data, transactional pages
3. **API Routes (Always Dynamic)** - All API endpoints for cart, account, and authentication

## Static Routes (ISR - 24 Hour Revalidation)

These pages use `export const revalidate = 86400;` (24 hours):

### Pages:
- **Homepage** (`/`) - Marketing landing page
- **Contact** (`/contact`) - Contact form page
- **Document Pages** (`/documents/*`):
  - Company Details (`/documents/company-details`)
  - Shipping Policy (`/documents/shipping`)
  - Returns Policy (`/documents/returns`)
  - Privacy Policy (`/documents/privacy`)
  - Terms of Service (`/documents/terms`)
  - FAQ (`/documents/faq`)
  - Disclaimer (`/documents/disclaimer`)

### Reasoning:
These pages contain purely informational content that changes infrequently. By caching them for 24 hours:
- First visitor after cache expiry triggers regeneration
- Subsequent visitors get instant cached response
- Reduces load on Shopify API
- Improves Core Web Vitals scores

## Dynamic Routes (Always Fresh, No Caching)

These pages use `export const dynamic = 'force-dynamic';`:

### Product Pages:
- **Product Listing** (`/products`) - Live inventory, pricing, availability
- **Product Detail** (`/products/[handle]`) - Live product data per item

### Account Pages:
- **Account Dashboard** (`/account`) - User-specific order history and profile

### Client Pages:
- **Cart** (`/cart`) - Client-rendered using localStorage, always shows current state

### Reasoning:
- **Product pages** must show real-time inventory, pricing, and availability from Shopify
- **Account pages** contain user-specific data that must never be cached or shared
- **Cart** uses client-side localStorage and must reflect immediate changes

## API Routes (Always Dynamic)

All API routes use `export const dynamic = 'force-dynamic';`:

### Cart API:
- `POST /api/cart/create` - Creates new Shopify cart
- `POST /api/cart/add` - Adds items to cart
- `POST /api/cart/update` - Updates cart quantities
- `GET /api/cart` - Retrieves cart by ID
- `GET /api/cart/checkout` - Gets checkout URL (legacy endpoint)
- `POST /api/cart/clear-cookie` - Clears stale cart cookie

### Account API:
- `GET /api/account` - Fetches customer profile and orders
- `POST /api/account/update` - Updates customer profile

### Authentication API:
- `GET /api/auth/shopify/login` - Initiates Shopify OAuth flow
- `GET /api/auth/shopify/callback` - Handles OAuth callback
- `POST /api/auth/shopify/logout` - Logs out customer (also supports GET for backwards compatibility)

### Reasoning:
- Cart operations must always reflect current state and never be cached
- Account data is user-specific and must never be shared between users
- Authentication flows require fresh cookies and tokens
- No caching ensures security and data consistency

## Shopify API Fetch Configuration

The `shopifyFetch` function in `lib/shopify.ts` uses:

```typescript
fetch(endpoint, {
  cache: 'no-store',
  next: { revalidate: 0 },
})
```

This ensures:
- Product catalog queries always fetch fresh data
- Cart and checkout operations never use stale data
- Works correctly with the page-level caching strategy

## Checkout Behavior

The checkout flow has been specifically designed to avoid "stuck checkout" issues:

### Problem:
Previously, the app could reuse stale Shopify checkout URLs stored in cookies, causing:
- Old cart contents appearing in checkout
- Cart changes not reflecting in checkout
- Unable to remove items from checkout

### Solution:
1. **Always create fresh checkout**: Never reuse existing checkout URLs
2. **Clear stale cookies**: Delete `cart_id` cookie before creating new checkout
3. **Sync with localStorage**: New checkout always matches current localStorage cart state

### Implementation:
When user clicks "Proceed to Checkout":
1. Call `/api/cart/clear-cookie` to delete stale `cart_id` cookie
2. Call `/api/cart/create` with current localStorage cart items
3. Redirect to fresh `checkoutUrl` from Shopify response

This ensures checkout always reflects the user's current cart state.

## Guidelines for Future Development

When adding new pages or routes:

### Static Marketing/Info Pages:
- Use `export const revalidate = 86400;` (24 hours)
- Examples: About page, blog posts, help articles
- Content changes infrequently
- No user-specific data

### Product Catalog Pages:
- Use `export const dynamic = 'force-dynamic';`
- Always fetch live data from Shopify
- Examples: Collections, search results, product recommendations
- Inventory and pricing must be real-time

### User-Specific Pages:
- Use `export const dynamic = 'force-dynamic';`
- Examples: Wishlist, order tracking, user preferences
- Never cache user data
- Security critical

### Transactional Pages:
- Use `export const dynamic = 'force-dynamic';`
- Examples: Checkout steps, payment processing, order confirmation
- Must always be fresh for correctness
- State management critical

## Cache Invalidation

Next.js ISR provides automatic revalidation after the specified period. Manual cache invalidation is not required because:

1. **Static pages** (24h cache) rarely need immediate updates
2. **Dynamic pages** are never cached
3. **Product data** comes fresh from Shopify on every request

If immediate cache invalidation is needed for static pages in the future, consider:
- On-demand revalidation via Next.js API route
- Shorter revalidation period for specific pages
- Edge function to clear cache on content updates

## Performance Considerations

This caching strategy provides:

- **Fast static pages**: Marketing content loads instantly from cache
- **Fresh product data**: Inventory and pricing always current
- **Secure user data**: No risk of cached user information leaking
- **Reliable checkout**: Always reflects current cart state

### Metrics to Monitor:
- Time to First Byte (TTFB) for static vs dynamic pages
- Shopify API call volume and rate limits
- Core Web Vitals (LCP, FID, CLS)
- Checkout completion rate
- Cart abandonment rate

## Troubleshooting

### Issue: Static page not updating
- Wait 24 hours for automatic revalidation
- Or implement on-demand revalidation

### Issue: Product page showing old data
- Verify `export const dynamic = 'force-dynamic';` is present
- Check `shopifyFetch` is not being cached upstream

### Issue: Checkout showing wrong items
- Verify `cart_id` cookie is being cleared before new checkout
- Check localStorage cart state matches checkout creation request
- Ensure no caching on `/api/cart/create` endpoint

### Issue: User seeing another user's data
- Immediately verify all user-specific routes have `export const dynamic = 'force-dynamic';`
- Check no caching headers are being added by middleware
- Verify Netlify deployment config doesn't override Next.js cache settings

## Deployment Notes

When deploying to Netlify:

1. Next.js cache settings are automatically respected
2. Edge caching follows the `cache-control` headers set by Next.js
3. ISR pages generate static HTML with revalidation metadata
4. Dynamic pages generate fresh HTML on each request
5. API routes are deployed as serverless functions with no caching

No additional Netlify configuration is required for this caching strategy to work correctly.

---

**Last Updated**: 2025-11-20
**Version**: 1.0
**Maintainer**: Development Team
