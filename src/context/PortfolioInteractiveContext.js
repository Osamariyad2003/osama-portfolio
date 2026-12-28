import { createContext, useContext } from "react";

const DEFAULT_INTERACTIVE = {
  hoveredSlug: null,
  setHoveredSlug: () => {},
  activeFilter: null,
  clearFilter: () => {},
  openAsk: () => {},
};

export const PortfolioInteractiveContext = createContext(DEFAULT_INTERACTIVE);

export function usePortfolioInteractive() {
  return useContext(PortfolioInteractiveContext);
}
