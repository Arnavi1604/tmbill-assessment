import { create } from 'zustand';

interface StoreSelectionState {
  selectedStoreId: string;
  setSelectedStoreId: (storeId: string) => void;
}

export const useStoreSelectionStore = create<StoreSelectionState>((set) => ({
  selectedStoreId: 'store_A', // Default to Store A
  setSelectedStoreId: (storeId) => set({ selectedStoreId: storeId }),
}));
