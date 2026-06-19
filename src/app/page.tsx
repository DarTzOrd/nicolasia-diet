'use client';

import { useEffect, useState } from 'react';
import { getEntries, getProducts, getProfile, deleteEntry } from '@/lib/db';
import { DailyEntry, Product, UserProfile } from '@/lib/types';
import { PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [today, setToday] = useState('');

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    setToday(todayStr);
    setProfile(getProfile());
    setProducts(getProducts());
    setEntries(getEntries(todayStr));
  }, []);

  const handleDelete = (id: string) => {
    deleteEntry(id);
    setEntries(getEntries(today));
  };

  if (!profile) return null;

  // Calculate TMB (Harris-Benedict equation for men roughly)
  const age = new Date().getFullYear() - new Date(profile.birthday).getFullYear();
  let tmb = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * age);
  
  // Activity multiplier
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };
  const maintenanceCalories = tmb * multipliers[profile.activityLevel];
  
  // Goal modifier (+500 for gain, -500 for lose)
  let targetCalories = maintenanceCalories;
  if (profile.goal === 'gain') targetCalories += 500;
  if (profile.goal === 'lose') targetCalories -= 500;

  // Macros targets (typical for hypertrophy: 2g/kg protein, 1g/kg fat, rest carbs)
  const targetProtein = profile.weight * 2;
  const targetFat = profile.weight * 1;
  const targetCarbs = (targetCalories - (targetProtein * 4) - (targetFat * 9)) / 4;

  // Calculate consumed
  let consumedCal = 0;
  let consumedPro = 0;
  let consumedCarb = 0;
  let consumedFat = 0;
  let dailyCost = 0;

  entries.forEach(entry => {
    const product = products.find(p => p.id === entry.productId);
    if (product) {
      const ratio = entry.consumedQuantity / product.servingSize;
      consumedCal += product.calories * ratio;
      consumedPro += product.protein * ratio;
      consumedCarb += product.carbs * ratio;
      consumedFat += product.fat * ratio;

      // Cost calculation
      if (product.totalQuantity > 0 && product.totalPrice > 0) {
        const costRatio = entry.consumedQuantity / product.totalQuantity;
        dailyCost += product.totalPrice * costRatio;
      }
    }
  });

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white">Resumo Diário</h1>
          <p className="text-zinc-400 mt-1">{new Date(today + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <Link 
          href="/products" 
          className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <PlusCircle className="w-5 h-5" />
          <span className="hidden sm:inline">Adicionar</span>
        </Link>
      </header>

      {/* Main Macros Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MacroCard title="Calorias" consumed={consumedCal} target={targetCalories} unit="kcal" color="bg-emerald-500" />
        <MacroCard title="Proteínas" consumed={consumedPro} target={targetProtein} unit="g" color="bg-blue-500" />
        <MacroCard title="Carboidratos" consumed={consumedCarb} target={targetCarbs} unit="g" color="bg-yellow-500" />
        <MacroCard title="Gorduras" consumed={consumedFat} target={targetFat} unit="g" color="bg-rose-500" />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-white">Refeições de Hoje</h2>
          {entries.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400">
              Nenhum alimento registrado hoje.
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-800">
              {entries.map(entry => {
                const product = products.find(p => p.id === entry.productId);
                if (!product) return null;
                const ratio = entry.consumedQuantity / product.servingSize;
                const costRatio = entry.consumedQuantity / product.totalQuantity;
                const cost = product.totalPrice * costRatio;

                return (
                  <div key={entry.id} className="p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-zinc-100">{product.name}</h3>
                      <p className="text-sm text-zinc-400 mt-1">
                        {entry.consumedQuantity}{product.type === 'weight' ? 'g' : ' un'} • {(product.calories * ratio).toFixed(0)} kcal
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-emerald-500">R$ {cost.toFixed(2)}</p>
                      </div>
                      <button 
                        onClick={() => handleDelete(entry.id)}
                        className="text-zinc-500 hover:text-rose-500 transition-colors p-2"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Custo Estimado</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <p className="text-sm text-zinc-400 mb-1">Custo Diário Hoje</p>
            <p className="text-3xl font-bold text-emerald-500">R$ {dailyCost.toFixed(2)}</p>
            <div className="mt-6 pt-6 border-t border-zinc-800">
              <p className="text-sm text-zinc-400 mb-1">Projeção Mensal (x30)</p>
              <p className="text-2xl font-semibold text-zinc-200">R$ {(dailyCost * 30).toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MacroCard({ title, consumed, target, unit, color }: { title: string, consumed: number, target: number, unit: string, color: string }) {
  const percentage = Math.min(100, Math.max(0, (consumed / target) * 100));
  const remaining = Math.max(0, target - consumed);
  
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <div className="flex justify-between items-start">
        <h3 className="text-zinc-400 text-sm font-medium">{title}</h3>
        <span className="text-xs font-medium text-zinc-500">Falta {remaining.toFixed(0)}{unit}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-white">{consumed.toFixed(0)}</span>
        <span className="text-zinc-500 text-sm">/ {target.toFixed(0)}{unit}</span>
      </div>
      <div className="mt-4 h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
