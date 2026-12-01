import { createContext, useContext, useState } from 'react';
import { MOCK_BRANCHES } from '../data/mockData';

const BranchContext = createContext(null);

const STORAGE_KEY_BRANCH = 'portmed_selected_branch';

export function BranchProvider({ children }) {
  const [branches] = useState(MOCK_BRANCHES);
  const [selectedBranchId, setSelectedBranchId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_BRANCH);
    const parsed = saved ? Number(saved) : MOCK_BRANCHES[0]?.id;
    return branches.some((b) => b.id === parsed) ? parsed : MOCK_BRANCHES[0]?.id;
  });

  const selectBranch = (branchId) => {
    const id = Number(branchId);
    setSelectedBranchId(id);
    localStorage.setItem(STORAGE_KEY_BRANCH, String(id));
  };

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0] || null;

  return (
    <BranchContext.Provider
      value={{
        branches,
        selectedBranchId,
        selectedBranch,
        selectBranch,
      }}
    >
      {children}
    </BranchContext.Provider>
  );
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) {
    throw new Error('useBranch phải được dùng bên trong BranchProvider');
  }
  return ctx;
}
