import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  DemoNavigationTarget,
  PRODUCT_DEMO_ITEMS,
  PRODUCT_DEMO_MAP,
  ProductDemoItem,
} from '../data/productDemoData';

export type DemoDockPosition = 'left' | 'right' | 'top';

interface SelectItemOptions {
  navigate?: boolean;
}

interface ProductDemoContextValue {
  isOpen: boolean;
  activeItemId: string;
  activeItem: ProductDemoItem;
  activeIndex: number;
  totalItems: number;
  dockPosition: DemoDockPosition;
  sidebarOpen: boolean;
  pickMode: boolean;
  openDemo: (initialItemId?: string) => void;
  closeDemo: () => void;
  selectItem: (id: string, options?: SelectItemOptions) => void;
  nextItem: () => void;
  prevItem: () => void;
  setDockPosition: (pos: DemoDockPosition) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  togglePickMode: () => void;
  setPickMode: (enabled: boolean) => void;
  registerNavigateHandler: (handler: ((target: DemoNavigationTarget) => void) | null) => void;
}

const ProductDemoContext = createContext<ProductDemoContextValue | null>(null);

export function ProductDemoProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeItemId, setActiveItemId] = useState<string>(PRODUCT_DEMO_ITEMS[0].id);
  const [dockPosition, setDockPosition] = useState<DemoDockPosition>('right');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [pickMode, setPickMode] = useState<boolean>(true);
  const [navigateHandler, setNavigateHandler] = useState<
    ((target: DemoNavigationTarget) => void) | null
  >(null);

  const registerNavigateHandler = useCallback(
    (handler: ((target: DemoNavigationTarget) => void) | null) => {
      setNavigateHandler(() => handler);
    },
    []
  );

  const activeIndex = useMemo(() => {
    const idx = PRODUCT_DEMO_ITEMS.findIndex((i) => i.id === activeItemId);
    return idx >= 0 ? idx : 0;
  }, [activeItemId]);

  const activeItem = PRODUCT_DEMO_MAP[activeItemId] ?? PRODUCT_DEMO_ITEMS[0];

  const selectItem = useCallback(
    (id: string, options: SelectItemOptions = { navigate: true }) => {
      const targetItem = PRODUCT_DEMO_MAP[id];
      if (!targetItem) return;
      setActiveItemId(targetItem.id);
      if (options.navigate !== false && targetItem.navigationTarget && navigateHandler) {
        navigateHandler(targetItem.navigationTarget);
      }
    },
    [navigateHandler]
  );

  const openDemo = useCallback(
    (initialItemId?: string) => {
      if (initialItemId && PRODUCT_DEMO_MAP[initialItemId]) {
        setActiveItemId(initialItemId);
      }
      setIsOpen(true);
    },
    []
  );

  const closeDemo = useCallback(() => {
    setIsOpen(false);
  }, []);

  const nextItem = useCallback(() => {
    const nextIdx = (activeIndex + 1) % PRODUCT_DEMO_ITEMS.length;
    const item = PRODUCT_DEMO_ITEMS[nextIdx];
    if (item) {
      selectItem(item.id, { navigate: true });
    }
  }, [activeIndex, selectItem]);

  const prevItem = useCallback(() => {
    const prevIdx =
      (activeIndex - 1 + PRODUCT_DEMO_ITEMS.length) % PRODUCT_DEMO_ITEMS.length;
    const item = PRODUCT_DEMO_ITEMS[prevIdx];
    if (item) {
      selectItem(item.id, { navigate: true });
    }
  }, [activeIndex, selectItem]);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((p) => !p);
  }, []);

  const togglePickMode = useCallback(() => {
    setPickMode((p) => !p);
  }, []);

  const value = useMemo<ProductDemoContextValue>(
    () => ({
      isOpen,
      activeItemId: activeItem.id,
      activeItem,
      activeIndex,
      totalItems: PRODUCT_DEMO_ITEMS.length,
      dockPosition,
      sidebarOpen,
      pickMode,
      openDemo,
      closeDemo,
      selectItem,
      nextItem,
      prevItem,
      setDockPosition,
      toggleSidebar,
      setSidebarOpen,
      togglePickMode,
      setPickMode,
      registerNavigateHandler,
    }),
    [
      isOpen,
      activeItem,
      activeIndex,
      dockPosition,
      sidebarOpen,
      pickMode,
      openDemo,
      closeDemo,
      selectItem,
      nextItem,
      prevItem,
      toggleSidebar,
      togglePickMode,
      registerNavigateHandler,
    ]
  );

  return (
    <ProductDemoContext.Provider value={value}>
      {children}
    </ProductDemoContext.Provider>
  );
}

export function useProductDemo(): ProductDemoContextValue {
  const ctx = useContext(ProductDemoContext);
  if (!ctx) {
    throw new Error('useProductDemo must be used inside ProductDemoProvider');
  }
  return ctx;
}
