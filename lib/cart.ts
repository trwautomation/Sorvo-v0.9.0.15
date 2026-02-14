'use client';

export interface CartItem {
  variantId: string;
  quantity: number;
  productId?: string;
  title?: string;
  variantTitle?: string;
  image?: string;
  handle?: string;
}

interface LegacyCartItem extends CartItem {
  price?: string;
  currencyCode?: string;
}

const CART_STORAGE_KEY = 'shopify_cart';
const CART_VERSION_KEY = 'shopify_cart_version';
const CURRENT_CART_VERSION = 2;

function migrateCart(items: LegacyCartItem[]): CartItem[] {
  return items.map(item => ({
    variantId: item.variantId,
    quantity: item.quantity,
    productId: item.productId,
    title: item.title,
    variantTitle: item.variantTitle,
    image: item.image,
    handle: item.handle,
  }));
}

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const cart = localStorage.getItem(CART_STORAGE_KEY);
    if (!cart) return [];

    const items = JSON.parse(cart);
    const version = localStorage.getItem(CART_VERSION_KEY);

    if (!version || parseInt(version) < CURRENT_CART_VERSION) {
      const migratedItems = migrateCart(items);
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(migratedItems));
      localStorage.setItem(CART_VERSION_KEY, CURRENT_CART_VERSION.toString());
      return migratedItems;
    }

    return items;
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    localStorage.setItem(CART_VERSION_KEY, CURRENT_CART_VERSION.toString());
    window.dispatchEvent(new Event('cart-updated'));
  } catch (error) {
    console.error('Failed to save cart:', error);
  }
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1): CartItem[] {
  const cart = getCart();
  const existingItemIndex = cart.findIndex(
    (cartItem) => cartItem.variantId === item.variantId
  );

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({ ...item, quantity });
  }

  saveCart(cart);
  return cart;
}

export function removeFromCart(variantId: string): CartItem[] {
  const cart = getCart();
  const updatedCart = cart.filter((item) => item.variantId !== variantId);
  saveCart(updatedCart);
  return updatedCart;
}

export function updateCartItemQuantity(variantId: string, quantity: number): CartItem[] {
  const cart = getCart();
  const itemIndex = cart.findIndex((item) => item.variantId === variantId);

  if (itemIndex > -1) {
    if (quantity <= 0) {
      return removeFromCart(variantId);
    }
    cart[itemIndex].quantity = quantity;
    saveCart(cart);
  }

  return cart;
}

export function clearCart(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CART_STORAGE_KEY);
  window.dispatchEvent(new Event('cart-updated'));
}

export function getCartItemCount(cart: CartItem[]): number {
  return cart.reduce((count, item) => count + item.quantity, 0);
}
