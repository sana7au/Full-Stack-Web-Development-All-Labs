import {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useToast } from "./ToastContext.jsx";

const BasketContext = createContext(null);

export const MAX_BOOKS = 3;

function basketReducer(state, action) {
  switch (action.type) {
    case "add": {
      const { id, title, author, icon, category } = action.book;
      return [...state, { id, title, author, icon, category }];
    }
    case "remove":
      return state.filter((book) => book.id !== action.id);
    case "clear":
      return [];
    default:
      return state;
  }
}

function loadBasket() {
  try {
    const saved = localStorage.getItem("basket");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function BasketProvider({ children }) {
  const [basket, dispatch] = useReducer(basketReducer, [], loadBasket);
  const basketRef = useRef(basket);
  const { showToast } = useToast();

  useEffect(() => {
    basketRef.current = basket;
    localStorage.setItem("basket", JSON.stringify(basket));
  }, [basket]);

  const addToBasket = useCallback(
    (book) => {
      const current = basketRef.current;
      if (book.available < 1) {
        showToast(`${book.title} is not available right now`);
      } else if (current.some((item) => item.id === book.id)) {
        showToast(`${book.title} is already in the basket`);
      } else if (current.length >= MAX_BOOKS) {
        showToast(`Only ${MAX_BOOKS} books can be issued at a time`);
      } else {
        dispatch({ type: "add", book });
        showToast(`${book.title} added to the basket`);
      }
    },
    [showToast]
  );

  const totals = useMemo(
    () => ({ count: basket.length, remaining: MAX_BOOKS - basket.length }),
    [basket]
  );

  const value = useMemo(
    () => ({ basket, dispatch, addToBasket, totals }),
    [basket, addToBasket, totals]
  );

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket() {
  return useContext(BasketContext);
}
