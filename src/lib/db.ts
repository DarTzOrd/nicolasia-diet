'use client';

import { Product, DailyEntry, UserProfile, defaultProfile, initialProducts, PlannedItem } from './types';

const PRODUCTS_KEY = 'nicolasia_products';
const ENTRIES_KEY = 'nicolasia_entries';
const PROFILE_KEY = 'nicolasia_profile';
const PLAN_KEY = 'nicolasia_plan';

export const getProducts = (): Product[] => {
  if (typeof window === 'undefined') return initialProducts;
  const data = localStorage.getItem(PRODUCTS_KEY);
  if (!data) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initialProducts));
    return initialProducts;
  }
  return JSON.parse(data);
};

export const saveProduct = (product: Product) => {
  const products = getProducts();
  const index = products.findIndex((p) => p.id === product.id);
  if (index > -1) {
    products[index] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

export const getEntries = (date?: string): DailyEntry[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(ENTRIES_KEY);
  const entries: DailyEntry[] = data ? JSON.parse(data) : [];
  if (date) {
    return entries.filter((e) => e.date === date);
  }
  return entries;
};

export const saveEntry = (entry: DailyEntry) => {
  const entries = getEntries();
  entries.push(entry);
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
};

export const deleteEntry = (id: string) => {
  const entries = getEntries();
  const newEntries = entries.filter((e) => e.id !== id);
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(newEntries));
};

export const getProfile = (): UserProfile => {
  if (typeof window === 'undefined') return defaultProfile;
  const data = localStorage.getItem(PROFILE_KEY);
  if (!data) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile));
    return defaultProfile;
  }
  return JSON.parse(data);
};

export const saveProfile = (profile: UserProfile) => {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
};

export const getPlannedItems = (): PlannedItem[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(PLAN_KEY);
  return data ? JSON.parse(data) : [];
};

export const savePlannedItem = (item: PlannedItem) => {
  const items = getPlannedItems();
  items.push(item);
  localStorage.setItem(PLAN_KEY, JSON.stringify(items));
};

export const deletePlannedItem = (id: string) => {
  const items = getPlannedItems();
  const newItems = items.filter(i => i.id !== id);
  localStorage.setItem(PLAN_KEY, JSON.stringify(newItems));
};
