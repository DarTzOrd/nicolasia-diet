'use client';

import { useEffect, useState } from 'react';
import { getProfile, saveProfile } from '@/lib/db';
import { UserProfile } from '@/lib/types';
import { Save } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setProfile(getProfile());
  }, []);

  if (!profile) return null;

  const handleChange = (field: keyof UserProfile, value: string | number) => {
    setProfile(prev => prev ? { ...prev, [field]: value } : null);
    setSaved(false);
  };

  const handleSave = () => {
    if (profile) {
      saveProfile(profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Calculate stats for preview
  const age = new Date().getFullYear() - new Date(profile.birthday).getFullYear();
  let tmb = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * age);
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };
  const maintenance = tmb * multipliers[profile.activityLevel];
  let target = maintenance;
  if (profile.goal === 'gain') target += 500;
  if (profile.goal === 'lose') target -= 500;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white">Perfil e TMB</h1>
          <p className="text-zinc-400 mt-1">Ajuste suas informações corporais</p>
        </div>
        <button 
          onClick={handleSave}
          className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <Save className="w-5 h-5" />
          <span className="hidden sm:inline">{saved ? 'Salvo!' : 'Salvar'}</span>
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Nome</label>
            <input 
              type="text" 
              value={profile.name}
              onChange={e => handleChange('name', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Nascimento</label>
              <input 
                type="date" 
                value={profile.birthday}
                onChange={e => handleChange('birthday', e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Altura (cm)</label>
              <input 
                type="number" 
                value={profile.height}
                onChange={e => handleChange('height', Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Peso Atual (kg)</label>
            <input 
              type="number" 
              value={profile.weight}
              onChange={e => handleChange('weight', Number(e.target.value))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Nível de Atividade</label>
            <select 
              value={profile.activityLevel}
              onChange={e => handleChange('activityLevel', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="sedentary">Sedentário (pouco ou nenhum exercício)</option>
              <option value="light">Leve (exercício 1-3 dias/semana)</option>
              <option value="moderate">Moderado (exercício 3-5 dias/semana)</option>
              <option value="active">Ativo (exercício 6-7 dias/semana)</option>
              <option value="very_active">Muito Ativo (exercício pesado diário)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Objetivo</label>
            <div className="grid grid-cols-3 gap-2">
              <GoalBtn active={profile.goal === 'lose'} onClick={() => handleChange('goal', 'lose')}>Emagrecer</GoalBtn>
              <GoalBtn active={profile.goal === 'maintain'} onClick={() => handleChange('goal', 'maintain')}>Manter</GoalBtn>
              <GoalBtn active={profile.goal === 'gain'} onClick={() => handleChange('goal', 'gain')}>Hipertrofia</GoalBtn>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-emerald-500 mb-4">Sua TMB Estimada</h2>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-white">{tmb.toFixed(0)}</span>
              <span className="text-emerald-500/70">kcal / dia</span>
            </div>
            <p className="text-sm text-zinc-400 mt-2">Esta é a quantidade de energia que seu corpo gasta apenas para existir (Taxa Metabólica Basal).</p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Gasto de Manutenção</h2>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-zinc-200">{maintenance.toFixed(0)}</span>
              <span className="text-zinc-500">kcal / dia</span>
            </div>
            <p className="text-sm text-zinc-400 mt-2">Sua TMB multiplicada pelo fator do seu nível de atividade física.</p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Meta Calórica (Alvo)</h2>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-emerald-500">{target.toFixed(0)}</span>
              <span className="text-zinc-500">kcal / dia</span>
            </div>
            <p className="text-sm text-zinc-400 mt-2">
              {profile.goal === 'gain' ? 'Adicionado superávit de +500 kcal para ganho de massa.' : 
               profile.goal === 'lose' ? 'Reduzido déficit de -500 kcal para queima de gordura.' : 
               'Meta mantida igual ao gasto calórico para manutenção de peso.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoalBtn({ active, onClick, children }: { active: boolean, onClick: () => void, children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors border ${
        active 
          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' 
          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
      }`}
    >
      {children}
    </button>
  );
}
