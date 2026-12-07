import { createContext, useContext, useEffect, useState } from 'react';
import { MOCK_BRANCHES } from '../data/mockData';
import { branchApi } from '../services/api';

const BranchContext = createContext(null);

const STORAGE_KEY_BRANCH = 'portmed_selected_branch';

export function BranchProvider({ children }) {
  const [branches, setBranches] = useState(MOCK_BRANCHES);
  const [loading, setLoading] = useState(true);
  const [isLiveData, setIsLiveData] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_BRANCH);
    const parsed = saved ? Number(saved) : MOCK_BRANCHES[0]?.id;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : MOCK_BRANCHES[0]?.id;
  });

  useEffect(() => {
    let cancelled = false;
    branchApi
      .getAll()
      .then((res) => {
        if (cancelled) return;
        const list = res.data?.data;
        if (Array.isArray(list) && list.length > 0) {
          setBranches(list);
          setIsLiveData(true);
          setSelectedBranchId((prev) => {
            const exists = list.some((b) => Number(b.id) === Number(prev));
            const nextId = exists ? Number(prev) : Number(list[0].id);
            localStorage.setItem(STORAGE_KEY_BRANCH, String(nextId));
            return nextId;
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBranches(MOCK_BRANCHES);
          setIsLiveData(false);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectBranch = (branchId) => {
    const id = Number(branchId);
    setSelectedBranchId(id);
    localStorage.setItem(STORAGE_KEY_BRANCH, String(id));
  };

  const selectedBranch =
    branches.find((b) => Number(b.id) === Number(selectedBranchId)) || branches[0] || null;

  return (
    <BranchContext.Provider
      value={{
        branches,
        loading,
        isLiveData,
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
