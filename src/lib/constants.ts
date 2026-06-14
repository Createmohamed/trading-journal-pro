export const CURRENCY_PAIRS = [
  "EUR/USD",
  "GBP/USD",
  "USD/JPY",
  "USD/CHF",
  "AUD/USD",
  "USD/CAD",
  "NZD/USD",
  "EUR/JPY",
  "GBP/JPY",
  "EUR/GBP",
  "XAU/USD", // Gold
  "XAG/USD", // Silver
  "BTC/USD",
  "ETH/USD",
  "US30",
  "NAS100",
  "SPX500",
] as const;

export const TRADING_SESSIONS = [
  "Sydney",
  "Tokyo",
  "London",
  "New York",
  "London/NY Overlap",
] as const;

export const MARKET_STRUCTURES = [
  "Bullish Trend",
  "Bearish Trend",
  "Ranging",
  "Breakout",
  "Reversal",
  "Consolidation",
] as const;

export const BIAS_OPTIONS = ["Bullish", "Bearish", "Neutral"] as const;

export const SETUP_TYPES = [
  "Breakout",
  "Pullback",
  "Trend Continuation",
  "Reversal",
  "Support/Resistance",
  "Supply/Demand",
  "Order Block",
  "Fair Value Gap",
  "Liquidity Sweep",
  "Scalp",
] as const;

export const MOOD_OPTIONS = [
  "Calm",
  "Confident",
  "Focused",
  "Anxious",
  "Excited",
  "Fearful",
  "Greedy",
  "Frustrated",
  "Tired",
] as const;

export const TRADE_DIRECTIONS = ["BUY", "SELL"] as const;
export const TRADE_RESULTS = ["WIN", "LOSS", "BREAKEVEN"] as const;

export const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/trades", label: "Trades", icon: "ListOrdered" },
  { href: "/trades/new", label: "New Trade", icon: "PlusCircle" },
  { href: "/analytics", label: "Analytics", icon: "LineChart" },
  { href: "/settings", label: "Settings", icon: "Settings" },
  { href: "/profile", label: "Profile", icon: "User" },
] as const;
