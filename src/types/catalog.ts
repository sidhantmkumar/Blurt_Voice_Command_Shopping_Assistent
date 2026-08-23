export type GroceryCategory =
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Bakery'
  | 'Pantry & Spices'
  | 'Snacks & Sweets'
  | 'Beverages'
  | 'Meat & Seafood'
  | 'Household & Personal';

export interface GroceryItem {
  id: string;
  name: string;
  hindiNames: string[];
  category: GroceryCategory;
  aisle: number;
  aisleName: string;
  price: number;
  unit: string;
  tags: string[];
  inSeason?: boolean;
  seasonDescription?: string;
  substitutes?: string[];
  avgRepurchaseDays?: number;
  icon?: string;
}

export interface SearchFilterCriteria {
  query?: string;
  maxPrice?: number;
  category?: GroceryCategory;
  tags?: string[];
  onlyInSeason?: boolean;
}
