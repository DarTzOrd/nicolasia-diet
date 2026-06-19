export interface Product {
  id: string;
  name: string;
  type: 'weight' | 'unit';
  totalQuantity: number;
  totalPrice: number;
  servingSize: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyEntry {
  id: string;
  date: string; // YYYY-MM-DD
  productId: string;
  consumedQuantity: number;
}

export interface PlannedItem {
  id: string;
  productId: string;
  plannedQuantity: number;
  mealName: string; // ex: Cafe da Manhã, Almoço
}

export interface UserProfile {
  name: string;
  birthday: string;
  height: number;
  weight: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
}

export const defaultProfile: UserProfile = {
  name: 'Nicolas',
  birthday: '2006-11-06',
  height: 181,
  weight: 65,
  activityLevel: 'active',
  goal: 'gain',
};

export const initialProducts: Product[] = [
  {
    id: 'prod_1',
    name: 'Corn Sugar (Flocos de milho)',
    type: 'weight',
    totalQuantity: 1000,
    totalPrice: 21.99,
    servingSize: 100,
    calories: 380,
    carbs: 85,
    protein: 6.2,
    fat: 3.2,
  },
  {
    id: 'prod_2',
    name: 'Amendoim Granulado Mandubim',
    type: 'weight',
    totalQuantity: 1000,
    totalPrice: 17.19,
    servingSize: 100,
    calories: 615,
    carbs: 9.2,
    protein: 25,
    fat: 53,
  },
  {
    id: 'prod_3',
    name: 'Farofa Premium Costelinha Bom Gosto',
    type: 'weight',
    totalQuantity: 300,
    totalPrice: 6.79,
    servingSize: 100,
    calories: 426,
    carbs: 63,
    protein: 7,
    fat: 18,
  },
  {
    id: 'prod_4',
    name: 'Granola Tradicional Granonutre',
    type: 'weight',
    totalQuantity: 500,
    totalPrice: 5.99,
    servingSize: 100,
    calories: 400,
    carbs: 65,
    protein: 10,
    fat: 12,
  }
];
