import React, { useState } from 'react';
import { Check, Minus, Package, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { InventoryCategory, PlannerState, SupermarketAisle } from '../types/planner';

interface ShoppingInventoryViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

const AISLES: SupermarketAisle[] = [
  'Manav',
  'Süt & Kahvaltılık',
  'Et & Balık',
  'Fırın & Ekmek',
  'Kuru Gıda',
  'Dondurulmuş',
  'Temizlik',
  'Kişisel Bakım',
];

const INV_CATS: InventoryCategory[] = ['Kuru Gıda', 'Dondurucu', 'Temizlik Malzemesi'];

export const ShoppingInventoryView: React.FC<ShoppingInventoryViewProps> = ({
  state,
  setState,
}) => {
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [itemAisle, setItemAisle] = useState<SupermarketAisle>('Manav');

  const [invName, setInvName] = useState('');
  const [invCat, setInvCat] = useState<InventoryCategory>('Kuru Gıda');
  const [invQty, setInvQty] = useState('1');
  const [invUnit, setInvUnit] = useState('adet');
  const [invMin, setInvMin] = useState('1');

  const addShoppingItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    setState((prev) => ({
      ...prev,
      shoppingList: [
        {
          id: `sh-${Date.now()}`,
          name: itemName.trim(),
          quantity: itemQty.trim() || '1',
          aisle: itemAisle,
          checked: false,
        },
        ...prev.shoppingList,
      ],
    }));
    setItemName('');
    setItemQty('');
  };

  const toggleShoppingItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.map((i) =>
        i.id === id ? { ...i, checked: !i.checked } : i
      ),
    }));
  };

  const clearCheckedShopping = () => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.filter((i) => !i.checked),
    }));
  };

  const deleteShoppingItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.filter((i) => i.id !== id),
    }));
  };

  const addInventoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) return;
    setState((prev) => ({
      ...prev,
      inventory: [
        {
          id: `inv-${Date.now()}`,
          name: invName.trim(),
          category: invCat,
          quantity: Math.max(0, Number(invQty) || 0),
          unit: invUnit.trim() || 'adet',
          minQuantity: Math.max(0, Number(invMin) || 1),
        },
        ...prev.inventory,
      ],
    }));
    setInvName('');
  };

  const adjustInventory = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item
      ),
    }));
  };

  const deleteInventoryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2DACB] pb-5">
        <p className="text-xs font-medium text-[#4B6B50]">Ev · 07</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
          Alışveriş Listesi & Ev Stoğu
        </h1>
        <p className="text-sm text-[#70685D] mt-1">
          Market reyonlarına göre gruplanmış alışveriş listesi ve kuru gıda, dondurucu, temizlik malzemesi envanteri.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Market Shopping List by Aisles */}
        <section className="lg:col-span-7 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE0] pb-3">
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
              <ShoppingBasket className="w-4 h-4 text-[#4B6B50]" />
              Market Reyonlarına Göre Liste
            </h2>
            <button
              onClick={clearCheckedShopping}
              className="text-xs font-medium text-[#70685D] hover:text-[#1E1C19] no-print"
            >
              Alınanları Temizle
            </button>
          </div>

          <form onSubmit={addShoppingItem} className="flex flex-wrap gap-2 no-print">
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Ürün adı..."
              className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4B6B50]"
            />
            <input
              type="text"
              value={itemQty}
              onChange={(e) => setItemQty(e.target.value)}
              placeholder="Miktar (ör. 1 kg)"
              className="w-28 px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
            />
            <select
              value={itemAisle}
              onChange={(e) => setItemAisle(e.target.value as SupermarketAisle)}
              className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
            >
              {AISLES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium bg-[#4B6B50] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ekle
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AISLES.map((aisle) => {
              const items = state.shoppingList.filter((i) => i.aisle === aisle);
              if (items.length === 0) return null;
              return (
                <div
                  key={aisle}
                  className="p-4 rounded-xl border border-[#E2DACB] bg-[#FAF8F2] space-y-2.5"
                >
                  <h3 className="text-xs font-semibold text-[#57524A] border-b border-[#E5DEC9] pb-1">
                    {aisle}
                  </h3>
                  <div className="space-y-1.5">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <button
                          onClick={() => toggleShoppingItem(item.id)}
                          className="flex items-center gap-2 text-left flex-1 min-w-0"
                        >
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              item.checked
                                ? 'bg-[#4B6B50] border-[#4B6B50] text-white'
                                : 'border-[#C5BBA5] bg-white'
                            }`}
                          >
                            {item.checked && <Check className="w-3 h-3" />}
                          </span>
                          <span
                            className={`truncate ${
                              item.checked ? 'line-through text-[#A09788]' : 'text-[#1E1C19]'
                            }`}
                          >
                            {item.name}
                          </span>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs text-[#70685D] font-mono">{item.quantity}</span>
                          <button
                            onClick={() => deleteShoppingItem(item.id)}
                            className="text-[#C5BBA5] hover:text-red-600 no-print"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Home Stock Inventory */}
        <section className="lg:col-span-5 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2 border-b border-[#EFEAE0] pb-3">
            <Package className="w-4 h-4 text-[#4B6B50]" />
            Ev Envanteri & Stok
          </h2>

          <form onSubmit={addInventoryItem} className="space-y-2 no-print">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="Stok ürünü..."
                className="flex-1 min-w-[140px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
              />
              <select
                value={invCat}
                onChange={(e) => setInvCat(e.target.value as InventoryCategory)}
                className="px-2.5 py-2 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
              >
                {INV_CATS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="number"
                min={0}
                value={invQty}
                onChange={(e) => setInvQty(e.target.value)}
                placeholder="Miktar"
                className="w-20 min-w-0 px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={invUnit}
                onChange={(e) => setInvUnit(e.target.value)}
                placeholder="Birim (kg/adet)"
                className="flex-1 min-w-[100px] px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="number"
                min={0}
                value={invMin}
                onChange={(e) => setInvMin(e.target.value)}
                placeholder="Min"
                className="w-16 min-w-0 px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg"
                title="Uyarı alt sınırı"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-medium bg-[#4B6B50] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Ekle
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {INV_CATS.map((cat) => {
              const items = state.inventory.filter((i) => i.category === cat);
              return (
                <div key={cat} className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#70685D] border-b border-[#EFEAE0] pb-1">
                    {cat}
                  </h3>
                  {items.length === 0 ? (
                    <p className="text-xs text-[#A09788]">Kayıt yok.</p>
                  ) : (
                    items.map((item) => {
                      const low = item.quantity <= item.minQuantity;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 py-1.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#1E1C19] truncate">
                              {item.name}
                            </p>
                            {low && (
                              <span className="text-[11px] font-medium text-[#B47B2B]">
                                Azaldı (Min: {item.minQuantity} {item.unit})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => adjustInventory(item.id, -1)}
                              className="p-1 rounded border border-[#DDD5C5] bg-[#FAF8F2] hover:bg-[#EFEAE0] no-print"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-mono tabular-nums w-14 text-center">
                              {item.quantity} {item.unit}
                            </span>
                            <button
                              onClick={() => adjustInventory(item.id, 1)}
                              className="p-1 rounded border border-[#DDD5C5] bg-[#FAF8F2] hover:bg-[#EFEAE0] no-print"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteInventoryItem(item.id)}
                              className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
