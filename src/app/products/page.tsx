'use client';

import { useEffect, useState } from 'react';
import { getProducts, saveProduct, saveEntry } from '@/lib/db';
import { Product } from '@/lib/types';
import { Search, Sparkles, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [aiQuery, setAiQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    setProducts(getProducts());
  }, []);

  const handleAISearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery) return;
    
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: aiQuery })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Erro ao buscar');

      const newProduct: Product = {
        id: 'prod_' + Date.now(),
        name: data.name,
        type: data.type,
        servingSize: data.servingSize,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        totalPrice: 0,
        totalQuantity: 0,
      };

      saveProduct(newProduct);
      setProducts(getProducts());
      setAiQuery('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConsume = (product: Product) => {
    const qty = prompt(`Quanto de ${product.name} você consumiu? (${product.type === 'weight' ? 'gramas' : 'unidades'})`);
    if (qty && !isNaN(Number(qty))) {
      const today = new Date().toISOString().split('T')[0];
      saveEntry({
        id: 'entry_' + Date.now(),
        date: today,
        productId: product.id,
        consumedQuantity: Number(qty)
      });
      alert('Adicionado ao diário!');
      router.push('/');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Produtos e IA</h1>
        <p className="text-zinc-400 mt-1">Busque alimentos novos ou veja sua despensa.</p>
      </div>

      {/* AI Search Card */}
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-emerald-500 flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5" />
          Busca Inteligente
        </h2>
        <form onSubmit={handleAISearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500/50" />
            <input 
              type="text" 
              placeholder="Ex: 1 Banana Prata média..." 
              value={aiQuery}
              onChange={e => setAiQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-emerald-500/20 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 placeholder:text-zinc-600"
            />
          </div>
          <button 
            disabled={isLoading}
            type="submit" 
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-zinc-950 px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            {isLoading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>
        {error && <p className="text-rose-500 text-sm mt-3">{error}</p>}
      </div>

      {/* Product List */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Sua Despensa</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {products.map(product => (
            <div key={product.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-lg text-zinc-100">{product.name}</h3>
                <div className="mt-3 flex gap-4 text-sm text-zinc-400">
                  <span>{product.calories} kcal / {product.servingSize}{product.type === 'weight' ? 'g' : 'un'}</span>
                  <span>{product.protein}g P</span>
                  <span>{product.carbs}g C</span>
                  <span>{product.fat}g G</span>
                </div>
                {product.totalPrice > 0 && (
                  <p className="mt-2 text-sm font-medium text-emerald-500">
                    Custo: R$ {product.totalPrice.toFixed(2)} / {product.totalQuantity}{product.type === 'weight' ? 'g' : 'un'}
                  </p>
                )}
              </div>
              <button 
                onClick={() => handleConsume(product)}
                className="mt-4 flex items-center justify-center gap-2 w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Consumir
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
