/**
 * Categories pinned in the navbar (as their own tabs, before "বিভাগসমূহ") and given their own
 * sections on the home page — in this order. Values are `categories.id` in the database:
 *   4 = আক্বীদাহ, 6 = ফিক্বহ, 8 = ইসলামী আমল সমূহ
 * Change the list to pin other categories; an id that no longer exists is simply skipped.
 */
export const PINNED_CATEGORY_IDS: (number | string)[] = [4, 6, 8];

/** how many posts each pinned category shows on the home page */
export const PINNED_CATEGORY_POSTS = 3;

