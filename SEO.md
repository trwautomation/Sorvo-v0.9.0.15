# SEO Configuration for Sorvo

## Architecture Overview

Sorvo uses a fully headless ecommerce architecture:

- **sorvo.store** (Next.js) - Public-facing storefront with full SEO optimization
- **info.sorvo.store** (Shopify) - Backend and checkout only, not used for SEO

## Google Search Console Setup

### Important: Only Use Next.js Sitemap

When configuring Google Search Console for Sorvo:

1. **Add property for**: `sorvo.store` (use domain property type)
2. **Submit sitemap URL**: `https://sorvo.store/sitemap.xml`
3. **DO NOT submit** any Shopify sitemaps from:
   - `*.myshopify.com/sitemap.xml`
   - `info.sorvo.store/sitemap.xml`

### Why This Matters

The Shopify backend at info.sorvo.store is configured to:
- Be non-indexable (robots noindex)
- Redirect all non-checkout traffic to sorvo.store
- Serve only as a backend API and checkout processor

Only the Next.js frontend at sorvo.store should be indexed by search engines.

## SEO Implementation

### Product Pages
- Fully indexable with proper metadata
- Include Product JSON-LD structured data
- Include BreadcrumbList structured data
- Dynamic Open Graph and Twitter Card metadata
- Canonical URLs point to sorvo.store

### Collection/Listing Pages
- Fully indexable with proper metadata
- Include CollectionPage/ItemList structured data
- Dynamic metadata based on selected collection
- Canonical URLs point to sorvo.store

### Sitemap
- Includes all products from Shopify Storefront API
- Includes all collections
- Includes all static pages
- Only outputs sorvo.store URLs

### Robots.txt
- Allows crawling of product and collection pages
- Disallows /api/, /cart, and /account paths
- Points to Next.js sitemap at sorvo.store/sitemap.xml

## Verification

To verify SEO is working correctly:

1. Check product pages render with indexable metadata
2. Verify Product JSON-LD appears in page source
3. Confirm sitemap.xml includes product URLs
4. Test Open Graph tags using Facebook Sharing Debugger
5. Test Twitter Cards using Twitter Card Validator
6. Ensure all canonical URLs reference sorvo.store only
