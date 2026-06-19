'use client';

import { useEffect, useState } from 'react';
import { getPlannedItems, getProducts, savePlannedItem, deletePlannedItem } from '@/lib/db';
import { PlannedItem, Product } from '@/lib/types';
import { PlusCircle, Trash2 } from 'lucide-react';

export default function PlanPage() {
  const [planned, setPlanned] = useState<PlannedItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  useEffect(() => {
    setPlanned(getPlannedItems());
    setProducts(getProducts());
  }, []);

  const handleAdd = (product: Product) => {
    const meal = prompt('Qual o nome da refeição? (Ex: Café da Manhã, Almoço)');
    if (!meal) return;
    const qty = prompt(`Quantidade de ${product.name} planejada? (${product.type === 'weight' ? 'gramas' : 'unidades'})`);
    if (qty && !isNaN(Number(qty))) {
      savePlannedItem({
        id: 'plan_' + Date.now(),
        productId: product.id,
        plannedQuantity: Number(qty),
        mealName: meal
      });
      setPlanned(getPlannedItems());
    }
  };

  const handleDelete = (id: string) => {
    deletePlannedItem(id);
    setPlanned(getPlannedItems());
  };

  // Group by meal
  const meals = planned.reduce((acc, item) => {
    if (!acc[item.mealName]) acc[item.mealName] = [];
    acc[item.mealName].push(item);
    return acc;
  }, {} as Record<string, PlannedItem[]>);

  // Total planned macros
  let plannedCal = 0;
  let plannedPro = 0;
  let plannedCarb = 0;
  let plannedFat = 0;

  planned.forEach(item => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      const ratio = item.plannedQuantity / product.servingSize;
      plannedCal += product.calories * ratio;
      plannedPro += product.protein * ratio;
      plannedCarb += product.carbs * ratio;
      plannedFat += product.fat * ratio;
    }
  });

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white">Dieta Prevista</h1>
        <p className="text-zinc-400 mt-1">Monte o seu cardápio diário ideal.</p>
      </header>

      {/* Planned Totals */}
      <div className="grid grid-cols-4 gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <div>
          <p className="text-zinc-500 text-sm">Calorias (kcal)</p>
          <p className="text-2xl font-bold text-white">{plannedCal.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-sm">Proteínas (g)</p>
          <p className="text-2xl font-bold text-blue-500">{plannedPro.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-sm">Carbs (g)</p>
          <p className="text-2xl font-bold text-yellow-500">{plannedCarb.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-zinc-500 text-sm">Gorduras (g)</p>
          <p className="text-2xl font-bold text-rose-500">{plannedFat.toFixed(0)}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-white">Suas Refeições</h2>
          {Object.entries(meals).length === 0 ? (
             <p className="text-zinc-400">Nenhuma refeição planejada ainda. Adicione produtos da despensa.</p>
          ) : (
            Object.entries(meals).map(([mealName, items]) => (
              <div key={mealName} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <h3 className="font-semibold text-emerald-500 mb-3">{mealName}</h3>
                <div className="space-y-3 divide-y divide-zinc-800">
                  {items.map(item => {
                    const product = products.find(p => p.id === item.productId);
                    if (!product) return null;
                    const ratio = item.plannedQuantity / product.servingSize;
                    return (
                      <div key={item.id} className="pt-3 first:pt-0 flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium text-white">{product.name}</p>
                          <p className="text-xs text-zinc-400">{item.plannedQuantity}{product.type === 'weight' ? 'g' : 'un'} • {(product.calories * ratio).toFixed(0)} kcal</p>
                        </div>
                        <button onClick={() => handleDelete(item.id)} className="text-zinc-500 hover:text-rose-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white mb-6">Despensa (Adicionar)</h2>
          <div className="space-y-3">
            {products.map(product => (
              <div key={product.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-white">{product.name}</p>
                  <p className="text-xs text-zinc-400">{product.calories} kcal / {product.servingSize}{product.type === 'weight' ? 'g' : 'un'}</p>
                </div>
                <button 
                  onClick={() => handleAdd(product)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white p-2 rounded-lg"
                >
                  <PlusCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
