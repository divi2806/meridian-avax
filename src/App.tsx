import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Camera,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  Maximize2,
  Menu,
  RefreshCcw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Wallet,
  X,
} from "lucide-react";
import { CandlestickSeries, ColorType, createChart, LineSeries } from "lightweight-charts";
import type { UTCTimestamp } from "lightweight-charts";

type WalletState = "idle" | "connecting" | "connected" | "error";
type ChartMarket = {
  symbol: string;
  name: string;
  assetClass: "crypto" | "stocks" | "metals" | "fx" | "energy";
  fallbackPrice: number;
  fallbackChange: number;
  feedId: string;
  endpoint: string;
  maxLeverage: number;
  chain: string;
  logoUrl?: string;
};

type LiveMarket = {
  price: number;
  previousPrice: number;
  history: number[];
  publishTime?: number;
};

type ChartCandle = {
  x: number;
  open: number;
  close: number;
  high: number;
  low: number;
};

const navLinks = [
  { label: "Markets", href: "#markets" },
  { label: "RWA Perps", href: "#chart" },
  { label: "AI Intent", href: "#intent" },
  { label: "Vault", href: "#markets" },
];

const BETA_ENDPOINT = "https://hermes-beta.pyth.network";
const HERMES_ENDPOINT = "https://hermes.pyth.network";

const marketCatalog: ChartMarket[] = [
  {
    symbol: "AVAX/USD",
    name: "Avalanche",
    assetClass: "crypto",
    fallbackPrice: 28.42,
    fallbackChange: 4.8,
    feedId: "93da3352f9f1d105fdfe4971cfa80e9dd777bfc5d0f683ebb6e1294b92137bb7",
    endpoint: HERMES_ENDPOINT,
    maxLeverage: 10,
    chain: "Avalanche C-Chain",
    logoUrl: "https://cryptologos.cc/logos/avalanche-avax-logo.svg?v=040",
  },
  {
    symbol: "BTC/USD",
    name: "Bitcoin",
    assetClass: "crypto",
    fallbackPrice: 60358.28,
    fallbackChange: 1.8,
    feedId: "f9c0172ba10dfa4d19088d94f5bf61d3b54d5bd7483a322a982e1373ee8ea31b",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 10,
    chain: "Avalanche C-Chain",
    logoUrl: "https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=040",
  },
  {
    symbol: "ETH/USD",
    name: "Ethereum",
    assetClass: "crypto",
    fallbackPrice: 1649.04,
    fallbackChange: -0.62,
    feedId: "ca80ba6dc32e08d06f1aa886011eed1d77c77be9eb761cc10d72b7d0a2fd57a6",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 10,
    chain: "Avalanche C-Chain",
    logoUrl: "https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=040",
  },
  {
    symbol: "SUI/USD",
    name: "Sui",
    assetClass: "crypto",
    fallbackPrice: 0.7385,
    fallbackChange: 2.34,
    feedId: "50c67b3fd225db8912a424dd4baed60ffdde625ed2feaaf283724f9608fea266",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 10,
    chain: "Avalanche C-Chain",
    logoUrl: "https://cryptologos.cc/logos/sui-sui-logo.svg?v=040",
  },
  {
    symbol: "TSLA/USD",
    name: "Tesla",
    assetClass: "stocks",
    fallbackPrice: 401,
    fallbackChange: -2.6,
    feedId: "7dac7cafc583cc4e1ce5c6772c444b8cd7addeecd5bedb341dfa037c770ae71e",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "Tokenized equities",
    logoUrl: "https://cdn.simpleicons.org/tesla/E82127",
  },
  {
    symbol: "AAPL/USD",
    name: "Apple",
    assetClass: "stocks",
    fallbackPrice: 297.27,
    fallbackChange: 2.1,
    feedId: "afcc9a5bb5eefd55e12b6f0b4c8e6bccf72b785134ee232a5d175afd082e8832",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "Tokenized equities",
    logoUrl: "https://cdn.simpleicons.org/apple/ffffff",
  },
  {
    symbol: "MSFT/USD",
    name: "Microsoft",
    assetClass: "stocks",
    fallbackPrice: 468.7,
    fallbackChange: 1.6,
    feedId: "4e10201a9ad79892f1b4e9a468908f061f330272c7987ddc6506a254f77becd7",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "Tokenized equities",
    logoUrl: "https://cdn.simpleicons.org/microsoft/ffffff",
  },
  {
    symbol: "NVDA/USD",
    name: "NVIDIA",
    assetClass: "stocks",
    fallbackPrice: 142.2,
    fallbackChange: 3.4,
    feedId: "16e38262485de554be6a09b0c1d4d86eb2151a7af265f867d769dee359cec32e",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "Tokenized equities",
    logoUrl: "https://cdn.simpleicons.org/nvidia/76B900",
  },
  {
    symbol: "XAU/USD",
    name: "Gold",
    assetClass: "metals",
    fallbackPrice: 4152.35,
    fallbackChange: 0.44,
    feedId: "30a19158f5a54c0adf8fb7560627343f22a1bc852b89d56be1accdc5dbf96d0e",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "RWA metals",
  },
  {
    symbol: "EUR/USD",
    name: "Euro",
    assetClass: "fx",
    fallbackPrice: 1.17,
    fallbackChange: -0.2,
    feedId: "c1b12769f6633798d45adfd62bfc70114839232e2949b01fb3d3f927d2606154",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "FX",
  },
  {
    symbol: "USOIL/USD",
    name: "Oil",
    assetClass: "energy",
    fallbackPrice: 81.42,
    fallbackChange: 1.8,
    feedId: "24d84a7ab973231e4394015ece17a2155174123be2f8e38c751e17fbd2fcedad",
    endpoint: BETA_ENDPOINT,
    maxLeverage: 8,
    chain: "Energy",
  },
];

const chartMarkets = marketCatalog.filter((market) => ["AVAX/USD", "BTC/USD", "TSLA/USD"].includes(market.symbol));

const rwaMarkets = [
  { symbol: "AAPL/USD", name: "Apple", price: "$297.27", change: "+2.1%", logo: "https://cdn.simpleicons.org/apple/ffffff" },
  { symbol: "TSLA/USD", name: "Tesla", price: "$401.00", change: "-2.6%", logo: "https://cdn.simpleicons.org/tesla/E82127" },
  { symbol: "NVDA/USD", name: "NVIDIA", price: "$142.20", change: "+3.4%", logo: "https://cdn.simpleicons.org/nvidia/76B900" },
  { symbol: "MSFT/USD", name: "Microsoft", price: "$468.70", change: "+1.6%", logo: "" },
];

const intentSteps = [
  {
    title: "Ask",
    copy: "Describe the position in plain English.",
    detail: "Example: long tokenized Apple with 250 collateral at 3x when the market opens.",
  },
  {
    title: "Review",
    copy: "See market, side, collateral, and leverage before signing.",
    detail: "Meridian translates the request into a clean execution card before anything routes.",
  },
  {
    title: "Route",
    copy: "Send the approved intent into the Meridian trading flow.",
    detail: "The approved order moves into the chart surface with wallet and market context intact.",
  },
];

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value >= 1000 ? 2 : 2,
    maximumFractionDigits: value >= 1000 ? 2 : 2,
  }).format(value);
}

function formatChange(value: number) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function seedHistory(price: number) {
  let current = price * 0.992;
  const values = Array.from({ length: 180 }, (_, index) => {
    const regime = Math.sin(index * 0.075) * price * 0.00034;
    const chop = Math.sin(index * 0.62) * price * 0.00078 + Math.cos(index * 1.17) * price * 0.00046;
    const shock = index % 43 === 0 ? price * (index % 86 === 0 ? 0.0068 : -0.0052) : 0;
    const meanRevert = (price - current) * 0.012;
    current = Math.max(price * 0.82, current + meanRevert + regime + chop + shock);
    return current;
  });
  return [...values, price];
}

async function fetchHermesPrice(market: ChartMarket) {
  const url = new URL("/v2/updates/price/latest", market.endpoint);
  url.searchParams.append("ids[]", market.feedId);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Hermes price fetch failed for ${market.symbol}`);
  const data = await response.json();
  const parsed = data.parsed?.find((item: { id: string }) => item.id.replace(/^0x/, "").toLowerCase() === market.feedId.toLowerCase());
  if (!parsed?.price) throw new Error(`Hermes did not return ${market.symbol}`);
  return {
    price: Number(parsed.price.price) * 10 ** Number(parsed.price.expo),
    publishTime: Number(parsed.price.publish_time),
  };
}

function buildCandles(history: number[]): ChartCandle[] {
  const candleCount = 150;
  const values = history.slice(-candleCount);
  const padded = values.length >= candleCount ? values : [...Array.from({ length: candleCount - values.length }, () => values[0] ?? 1), ...values];

  return padded.map((close, index) => {
    const previous = padded[index - 1] ?? close * 0.998;
    const rhythm = Math.sin(index * 0.93) * 0.5 + Math.cos(index * 0.51) * 0.5;
    const spread = Math.max(Math.abs(close - previous) * 0.78, close * (0.0005 + Math.abs(rhythm) * 0.00042));
    return {
      x: 54 + index * 12.2,
      open: previous,
      close,
      high: Math.max(previous, close) + spread * (0.45 + Math.abs(Math.sin(index * 0.64)) * 0.34),
      low: Math.min(previous, close) - spread * (0.45 + Math.abs(Math.cos(index * 0.61)) * 0.34),
    };
  });
}

function App() {
  const [activeView, setActiveView] = useState<"landing" | "dex">("landing");
  const [menuOpen, setMenuOpen] = useState(false);
  const [walletState, setWalletState] = useState<WalletState>("idle");
  const [walletAddress, setWalletAddress] = useState("");
  const [timeframe, setTimeframe] = useState("15m");
  const [selectedMarket, setSelectedMarket] = useState(chartMarkets[0]);
  const [orderSide, setOrderSide] = useState<"long" | "short">("long");
  const [collateral, setCollateral] = useState("500");
  const [leverage, setLeverage] = useState(5);
  const [activeIntentStep, setActiveIntentStep] = useState(1);
  const [chartTick, setChartTick] = useState(0);
  const [liveMarkets, setLiveMarkets] = useState<Record<string, LiveMarket>>(() =>
    Object.fromEntries(
      marketCatalog.map((market) => [
        market.symbol,
        {
          price: market.fallbackPrice,
          previousPrice: market.fallbackPrice / (1 + market.fallbackChange / 100),
          history: seedHistory(market.fallbackPrice),
        },
      ]),
    ),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIntentStep((step) => (step + 1) % intentSteps.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setChartTick((tick) => tick + 1);
    }, 900);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function refreshPrices() {
      const results = await Promise.allSettled(
        marketCatalog.map(async (market) => ({
          market,
          ...(await fetchHermesPrice(market)),
        })),
      );

      if (!active) return;

      setLiveMarkets((current) => {
        const next = { ...current };
        for (const result of results) {
          if (result.status !== "fulfilled") continue;
          const { market, price, publishTime } = result.value;
          const existing = next[market.symbol];
          const previousPrice = existing?.publishTime ? existing.price : price;
          const history =
            existing?.publishTime && existing.publishTime !== publishTime
              ? [...existing.history, price].slice(-180)
              : existing?.publishTime
                ? existing.history
                : seedHistory(price);
          next[market.symbol] = { price, previousPrice, history, publishTime };
        }
        return next;
      });
    }

    void refreshPrices();
    const timer = window.setInterval(refreshPrices, 4000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const selectedLiveMarket = liveMarkets[selectedMarket.symbol];
  const selectedPrice = selectedLiveMarket?.price ?? selectedMarket.fallbackPrice;
  const selectedCandles = useMemo(() => buildCandles(selectedLiveMarket?.history ?? seedHistory(selectedPrice)), [selectedLiveMarket?.history, selectedPrice]);
  const selectedChange = useMemo(() => {
    const previous = selectedLiveMarket?.previousPrice ?? selectedMarket.fallbackPrice / (1 + selectedMarket.fallbackChange / 100);
    return previous > 0 ? ((selectedPrice - previous) / previous) * 100 : selectedMarket.fallbackChange;
  }, [selectedLiveMarket?.previousPrice, selectedMarket.fallbackChange, selectedMarket.fallbackPrice, selectedPrice]);

  const walletLabel = useMemo(() => {
    if (walletState === "connecting") return "Connecting";
    if (walletState === "connected" && walletAddress) return `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`;
    if (walletState === "error") return "Try again";
    return "Connect Avalanche";
  }, [walletAddress, walletState]);

  async function connectWallet() {
    if (!window.ethereum) {
      setWalletState("error");
      return;
    }

    setWalletState("connecting");
    try {
      const accounts = await window.ethereum.request<string[]>({ method: "eth_requestAccounts" });
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0xa86a" }],
        });
      } catch {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0xa86a",
              chainName: "Avalanche C-Chain",
              nativeCurrency: { name: "Avalanche", symbol: "AVAX", decimals: 18 },
              rpcUrls: ["https://api.avax.network/ext/bc/C/rpc"],
              blockExplorerUrls: ["https://snowtrace.io"],
            },
          ],
        });
      }
      setWalletAddress(accounts[0] ?? "");
      setWalletState("connected");
    } catch {
      setWalletState("error");
    }
  }

  if (activeView === "dex") {
    return (
      <PerpDexView
        walletLabel={walletLabel}
        walletState={walletState}
        onConnect={connectWallet}
        onBack={() => setActiveView("landing")}
        markets={marketCatalog}
        liveMarkets={liveMarkets}
        selectedMarket={selectedMarket}
        selectedPrice={selectedPrice}
        selectedChange={selectedChange}
        selectedCandles={selectedCandles}
        chartTick={chartTick}
        timeframe={timeframe}
        setTimeframe={setTimeframe}
        setSelectedMarket={setSelectedMarket}
        orderSide={orderSide}
        setOrderSide={setOrderSide}
        collateral={collateral}
        setCollateral={setCollateral}
        leverage={leverage}
        setLeverage={setLeverage}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-black text-white">
      <VideoBackdrop />
      <div className="bottom-blur-mask pointer-events-none fixed inset-0 z-[1] backdrop-blur-lg" aria-hidden="true" />

      <header className="absolute inset-x-0 top-0 z-50 flex items-center justify-between border-b border-white/10 bg-transparent px-4 py-4 sm:px-6 md:px-12 md:py-5">
        <a
          href="#"
          className="animate-blur-fade-up flex h-10 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          style={{ animationDelay: "0ms" }}
          aria-label="Meridian Avalanche home"
        >
          <span className="text-lg font-light leading-none tracking-[0.32em] md:text-xl">
            MERID<span className="font-semibold">IAN</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {navLinks.map((link, index) => (
            <a
              key={link.label}
              href={link.href}
              onClick={
                link.label === "Markets"
                  ? (event) => {
                      event.preventDefault();
                      setActiveView("dex");
                    }
                  : undefined
              }
              className="animate-blur-fade-up text-sm text-white/78 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              style={{ animationDelay: `${100 + index * 50}ms` }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={connectWallet}
            disabled={walletState === "connecting"}
            className="liquid-glass animate-blur-fade-up hidden min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium disabled:cursor-wait disabled:opacity-70 sm:flex md:px-6"
            style={{ animationDelay: "400ms" }}
          >
            <Wallet size={18} aria-hidden="true" />
            {walletLabel}
          </button>
          <button
            type="button"
            className="liquid-glass animate-blur-fade-up flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
            style={{ animationDelay: "350ms" }}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="relative h-[18px] w-[18px]">
              <Menu
                size={18}
                className={`absolute inset-0 transition duration-300 ease-out ${menuOpen ? "rotate-180 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
                aria-hidden="true"
              />
              <X
                size={18}
                className={`absolute inset-0 transition duration-300 ease-out ${menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-180 scale-50 opacity-0"}`}
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-[72px] z-40 border-y border-white/10 bg-black/90 shadow-2xl backdrop-blur-lg transition duration-300 ease-out lg:hidden ${
          menuOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-4 opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile">
          {navLinks.map((link, index) => (
            <a
              key={link.label}
              href={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(event) => {
                setMenuOpen(false);
                if (link.label === "Markets") {
                  event.preventDefault();
                  setActiveView("dex");
                }
              }}
              className={`rounded-lg px-3 py-3 text-sm transition duration-300 ease-out hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                menuOpen ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              }`}
              style={{ transitionDelay: menuOpen ? `${index * 50}ms` : "0ms" }}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3 border-t border-white/10 px-4 py-4 sm:hidden">
          <button
            type="button"
            onClick={connectWallet}
            disabled={walletState === "connecting"}
            className="liquid-glass flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm disabled:cursor-wait disabled:opacity-70"
          >
            <Wallet size={18} aria-hidden="true" />
            Wallet
          </button>
        </div>
      </div>

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 pb-12 pt-24 sm:px-6 md:px-12">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-5">
          <section className="flex max-w-6xl flex-col items-center text-center">
            <div
              className="animate-blur-fade-up mb-4 flex flex-wrap items-center justify-center gap-3 text-xs text-white/78 sm:gap-5 sm:text-sm"
              style={{ animationDelay: "300ms" }}
            >
              <span className="flex items-center gap-2 font-medium text-white">
                <Snowflake size={16} className="text-[#E84142]" aria-hidden="true" />
                Avalanche C-Chain
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} aria-hidden="true" />
                RWA perps
              </span>
              <span className="flex items-center gap-2">
                <Activity size={16} aria-hidden="true" />
                AI intent engine
              </span>
            </div>

            <h1
              className="headline-font animate-blur-fade-up mb-3 max-w-none text-[42px] font-normal leading-[0.96] tracking-[-0.035em] sm:text-6xl lg:whitespace-nowrap xl:text-[82px]"
              style={{ animationDelay: "400ms" }}
            >
              RWA perp trading with AI intent.
            </h1>
            <p
              className="animate-blur-fade-up mb-5 max-w-none text-base leading-7 text-white/72 sm:text-lg lg:whitespace-nowrap xl:text-xl"
              style={{ animationDelay: "500ms" }}
            >
              Trade crypto, FX, metals, and equities from one Avalanche-native chart surface.
            </p>

            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={connectWallet}
                disabled={walletState === "connecting"}
                className="animate-blur-fade-up flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-2.5 font-medium text-black transition-colors duration-150 hover:bg-white/88 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-wait disabled:opacity-80 sm:px-8 sm:py-3"
                style={{ animationDelay: "600ms" }}
              >
                <Wallet size={18} aria-hidden="true" />
                {walletState === "connected" ? "Avalanche connected" : "Connect wallet"}
              </button>
              <a
                href="#markets"
                onClick={(event) => {
                  event.preventDefault();
                  setActiveView("dex");
                }}
                className="liquid-glass animate-blur-fade-up flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 font-medium sm:px-8 sm:py-3"
                style={{ animationDelay: "700ms" }}
              >
                View markets
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>

            {walletState === "error" ? (
              <p className="mt-3 text-sm text-[#ffb4b4]">Install Core, Rabby, MetaMask, or another EVM wallet to connect Avalanche.</p>
            ) : null}
          </section>

        </div>
      </main>

      <section id="chart" className="relative z-10 min-h-screen scroll-mt-24 px-4 pb-24 pt-16 sm:px-6 sm:pt-18 md:px-12 md:pt-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4">
          <div className="scroll-reveal text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#ff6f70]">Live chart surface</p>
            <h2 className="headline-font mt-3 text-4xl tracking-[-0.035em] sm:text-6xl">Charts that move with intent.</h2>
          </div>
          <section className="scroll-reveal w-full max-w-6xl" aria-label="Meridian Avalanche trading terminal preview">
            <div className="relative mx-auto min-h-[370px] overflow-hidden rounded-[30px] border border-white/14 px-3 py-3 backdrop-blur-[2px] sm:min-h-[570px] sm:px-6 sm:py-5">
              <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedMarket((current) => chartMarkets[(chartMarkets.indexOf(current) + 1) % chartMarkets.length])}
                  className="rounded-2xl px-2 py-1 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <p className="text-xs uppercase tracking-[0.28em] text-white/48">{selectedMarket.symbol} - Meridian</p>
                  <p className="font-mono text-4xl font-semibold tracking-[-0.04em] text-white sm:text-6xl">{formatPrice(selectedPrice)}</p>
                </button>
                <div className="flex rounded-full bg-white/8 p-1 text-xs font-semibold backdrop-blur">
                  {["1m", "5m", "15m", "1h"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTimeframe(item)}
                      className={`min-h-9 rounded-full px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        timeframe === item ? "bg-white text-black" : "text-white/62 hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMarket((current) => chartMarkets[(chartMarkets.indexOf(current) + 1) % chartMarkets.length])}
                className="chart-click-zone absolute inset-x-3 bottom-24 top-24 z-[2] rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:inset-x-8 sm:bottom-28 sm:top-28"
                aria-label="Cycle chart market"
              >
                <div className="chart-stage">
                  <ChartSvg key={selectedMarket.symbol} candles={selectedCandles} price={selectedPrice} priceLabel={formatPrice(selectedPrice).replace("$", "")} tick={chartTick} />
                </div>
              </button>
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:mt-4">
              {chartMarkets.map((row) => (
                <button
                  key={row.symbol}
                  type="button"
                  onClick={() => setSelectedMarket(row)}
                  className={`rounded-full border px-3 py-1.5 text-xs backdrop-blur transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    selectedMarket.symbol === row.symbol ? "border-white/40 bg-white/14 text-white" : "border-white/10 bg-black/24 text-white/74 hover:bg-white/10"
                  }`}
                >
                  <span className="font-semibold text-white">{row.symbol}</span> {formatPrice(liveMarkets[row.symbol]?.price ?? row.fallbackPrice)}{" "}
                  {(() => {
                    const live = liveMarkets[row.symbol];
                    const price = live?.price ?? row.fallbackPrice;
                    const previous = live?.previousPrice ?? row.fallbackPrice / (1 + row.fallbackChange / 100);
                    const change = previous > 0 ? ((price - previous) / previous) * 100 : row.fallbackChange;
                    return <span className={change >= 0 ? "text-[#9eff64]" : "text-[#ff7778]"}>{formatChange(change)}</span>;
                  })()}
                </button>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section id="markets" className="relative z-10 min-h-screen scroll-mt-24 border-t border-white/10 px-4 py-28 sm:px-6 md:px-12">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
          <div className="scroll-reveal">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#ff6f70]">RWA markets</p>
            <h2 className="headline-font mt-3 max-w-xl text-4xl font-normal tracking-[-0.035em] text-white sm:text-6xl">
              One terminal for assets that normally live apart.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-white/62">
              Meridian packages crypto, equities, FX, metals, and energy into one clean perp interface.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {rwaMarkets.map((market) => (
              <div key={market.symbol} className="scroll-reveal">
                <button
                  type="button"
                  className="market-card group w-full rounded-3xl border border-white/10 bg-white/[0.045] p-5 text-left backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/36 transition-transform duration-150 ease-out group-hover:scale-110">
                        {market.name === "Microsoft" ? (
                          <span className="grid h-7 w-7 shrink-0 grid-cols-2 gap-1" aria-label="Microsoft logo" role="img">
                            <span className="rounded-[3px] bg-[#F25022]" />
                            <span className="rounded-[3px] bg-[#7FBA00]" />
                            <span className="rounded-[3px] bg-[#00A4EF]" />
                            <span className="rounded-[3px] bg-[#FFB900]" />
                          </span>
                        ) : (
                          <img src={market.logo} alt={`${market.name} logo`} className="h-7 w-7 object-contain" />
                        )}
                      </span>
                      <div>
                        <p className="text-sm text-white/48">{market.name}</p>
                        <p className="text-xs uppercase tracking-[0.24em] text-white/34">{market.symbol}</p>
                      </div>
                    </div>
                    <span className={market.change.startsWith("+") ? "text-sm text-[#a8ff3e]" : "text-sm text-[#ff7778]"}>{market.change}</span>
                  </div>
                  <p className="relative z-10 mt-8 font-mono text-3xl font-semibold">{market.price}</p>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="intent" className="relative z-10 min-h-screen scroll-mt-24 px-4 py-28 sm:px-6 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="scroll-reveal mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#ff6f70]">AI intent flow</p>
              <h2 className="headline-font mt-3 text-4xl tracking-[-0.035em] sm:text-6xl">Swipe through the trade path.</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveIntentStep((step) => (step + intentSteps.length - 1) % intentSteps.length)}
                className="liquid-glass flex h-12 w-12 items-center justify-center rounded-full"
                aria-label="Show previous intent step"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIntentStep((step) => (step + 1) % intentSteps.length)}
                className="liquid-glass flex h-12 w-12 items-center justify-center rounded-full"
                aria-label="Show next intent step"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="intent-carousel scroll-reveal" aria-label="AI intent workflow carousel">
            <button
              type="button"
              onClick={() => setActiveIntentStep((step) => (step + intentSteps.length - 1) % intentSteps.length)}
              className="intent-side-arrow intent-side-arrow--left"
              aria-label="Show previous intent step"
            >
              <ChevronLeft size={28} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIntentStep((step) => (step + 1) % intentSteps.length)}
              className="intent-side-arrow intent-side-arrow--right"
              aria-label="Show next intent step"
            >
              <ChevronRight size={28} aria-hidden="true" />
            </button>
            {intentSteps.map((step, index) => {
              const offset = index - activeIntentStep;
              const wrappedOffset =
                offset > intentSteps.length / 2
                  ? offset - intentSteps.length
                  : offset < -intentSteps.length / 2
                    ? offset + intentSteps.length
                    : offset;
              return (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => setActiveIntentStep(index)}
                  className={`intent-card ${wrappedOffset === 0 ? "is-active" : ""}`}
                  style={
                    {
                      "--offset": wrappedOffset,
                      "--abs-offset": Math.abs(wrappedOffset),
                      zIndex: 10 - Math.abs(wrappedOffset),
                    } as CSSProperties
                  }
                  aria-label={`Show ${step.title} step`}
                  aria-pressed={activeIntentStep === index}
                >
                  <span className="intent-card__surface">
                    <span className="intent-card__number">{index + 1}</span>
                    <span className="intent-card__eyebrow">Step {index + 1}</span>
                    <span className="intent-card__title">{step.title}</span>
                    <span className="intent-card__copy">{step.copy}</span>
                    <span className="intent-card__detail">{step.detail}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex justify-center gap-2" aria-label="Select intent step">
            {intentSteps.map((step, index) => (
              <button
                key={step.title}
                type="button"
                onClick={() => setActiveIntentStep(index)}
                className={`h-2.5 rounded-full transition-[width,background-color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  activeIntentStep === index ? "w-10 bg-[#E84142]" : "w-2.5 bg-white/28 hover:bg-white/50"
                }`}
                aria-label={`Go to ${step.title} step`}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function PerpDexView({
  walletLabel,
  walletState,
  onConnect,
  onBack,
  markets,
  liveMarkets,
  selectedMarket,
  selectedPrice,
  selectedChange,
  selectedCandles,
  chartTick,
  timeframe,
  setTimeframe,
  setSelectedMarket,
  orderSide,
  setOrderSide,
  collateral,
  setCollateral,
  leverage,
  setLeverage,
}: {
  walletLabel: string;
  walletState: WalletState;
  onConnect: () => void;
  onBack: () => void;
  markets: ChartMarket[];
  liveMarkets: Record<string, LiveMarket>;
  selectedMarket: ChartMarket;
  selectedPrice: number;
  selectedChange: number;
  selectedCandles: ChartCandle[];
  chartTick: number;
  timeframe: string;
  setTimeframe: (value: string) => void;
  setSelectedMarket: (market: ChartMarket) => void;
  orderSide: "long" | "short";
  setOrderSide: (side: "long" | "short") => void;
  collateral: string;
  setCollateral: (value: string) => void;
  leverage: number;
  setLeverage: (value: number) => void;
}) {
  const [marketMenuOpen, setMarketMenuOpen] = useState(false);
  const collateralValue = Number(collateral) || 0;
  const notional = collateralValue * leverage;
  const fee = notional * 0.0008;
  const liquidation =
    orderSide === "long"
      ? selectedPrice * (1 - 0.78 / Math.max(leverage, 1))
      : selectedPrice * (1 + 0.78 / Math.max(leverage, 1));
  const previous = liveMarkets[selectedMarket.symbol]?.previousPrice ?? selectedMarket.fallbackPrice / (1 + selectedMarket.fallbackChange / 100);
  const capacity = selectedMarket.assetClass === "crypto" ? "$38.0M" : selectedMarket.assetClass === "stocks" ? "$12.0M" : "$8.0M";
  const latestCandle = selectedCandles[selectedCandles.length - 1];
  const openPrice = latestCandle?.open ?? selectedPrice;
  const highPrice = latestCandle?.high ?? selectedPrice;
  const lowPrice = latestCandle?.low ?? selectedPrice;
  const liveOhlcChange = openPrice > 0 ? ((selectedPrice - openPrice) / openPrice) * 100 : selectedChange;
  const rsiLinePoints = useMemo(() => {
    const values = selectedCandles.slice(-40).map((candle, index) => {
      const base = 52 + Math.sin(index * 0.42) * 12 + Math.cos(index * 0.19) * 6 + liveOhlcChange * 0.8;
      return Math.max(18, Math.min(82, base));
    });
    return values.map((value, index) => {
      const x = values.length <= 1 ? 0 : (index / (values.length - 1)) * 100;
      const y = 82 - value * 0.72;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(" ");
  }, [liveOhlcChange, selectedCandles]);
  const rsiValue = Math.max(18, Math.min(82, 52 + liveOhlcChange * 1.4));

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050709] text-white">
      <VideoBackdrop />
      <div className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(5,7,9,0.92),rgba(5,7,9,0.76)),radial-gradient(circle_at_35%_15%,rgba(232,65,66,0.22),transparent_36%)]" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="flex min-h-16 items-center justify-between border-b border-white/10 bg-black/18 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="text-lg font-light tracking-[0.32em]">
              MERID<span className="font-semibold">IAN</span>
            </span>
            <span className="hidden rounded-full border border-[#E84142]/40 bg-[#E84142]/12 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#ff8c8d] sm:inline">
              Avalanche Perps
            </span>
          </button>

          <nav className="hidden items-center gap-5 text-sm text-white/62 lg:flex" aria-label="Perp terminal">
            <button type="button" className="text-white">Trade</button>
            <button type="button" className="transition-colors hover:text-white">Markets</button>
            <button type="button" className="transition-colors hover:text-white">Portfolio</button>
            <button type="button" className="transition-colors hover:text-white">AI Intent</button>
          </nav>

          <button
            type="button"
            onClick={onConnect}
            disabled={walletState === "connecting"}
            className="flex min-h-11 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.055] px-3 text-sm font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-wait disabled:opacity-70 sm:px-4"
          >
            <Wallet size={17} aria-hidden="true" />
            {walletLabel}
          </button>
        </header>

        <section className="relative grid border-b border-white/10 bg-black/30 backdrop-blur-xl lg:grid-cols-[280px_1fr]">
          <button
            type="button"
            onClick={() => setMarketMenuOpen((open) => !open)}
            aria-expanded={marketMenuOpen}
            className="flex min-h-20 items-center justify-between border-b border-white/10 px-4 text-left transition-colors hover:bg-white/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:border-b-0 lg:border-r"
          >
            <div className="flex items-center gap-3">
              <MarketMark market={selectedMarket} large />
              <div>
                <p className="text-lg font-black">{selectedMarket.symbol}</p>
                <p className="text-sm text-white/48">{selectedMarket.name}</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-white/42" aria-hidden="true" />
          </button>

          {marketMenuOpen ? (
            <div className="absolute left-2 top-[88px] z-[1000] w-[min(276px,calc(100vw-16px))] overflow-hidden rounded-2xl border border-white/14 bg-[#070708] shadow-2xl shadow-black/70 lg:w-[276px]">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#0d0b0b] px-4 py-3">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#ff7778]">Markets</p>
                  <p className="text-xs text-white/54">Live frontend feeds</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMarketMenuOpen(false)}
                  className="flex min-h-10 min-w-10 items-center justify-center rounded-full text-white/62 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Close market selector"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="max-h-[520px] overflow-auto p-2">
                {markets.map((market) => {
                  const live = liveMarkets[market.symbol];
                  const price = live?.price ?? market.fallbackPrice;
                  const prior = live?.previousPrice ?? market.fallbackPrice / (1 + market.fallbackChange / 100);
                  const change = prior > 0 ? ((price - prior) / prior) * 100 : market.fallbackChange;
                  return (
                    <button
                      key={market.symbol}
                      type="button"
                      onClick={() => {
                        setSelectedMarket(market);
                        setLeverage(Math.min(leverage, market.maxLeverage));
                        setMarketMenuOpen(false);
                      }}
                      className={`flex min-h-[58px] w-full items-center gap-3 rounded-xl px-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        selectedMarket.symbol === market.symbol ? "bg-[#1c1a1d]" : "hover:bg-white/[0.055]"
                      }`}
                    >
                      <MarketMark market={market} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-black">{market.symbol}</span>
                        <span className="block truncate text-xs text-white/45">{market.name}</span>
                      </span>
                      <span className="hidden text-right font-mono sm:block">
                        <span className="block text-xs text-white">{formatPrice(price)}</span>
                        <span className={`text-xs ${change >= 0 ? "text-[#a8ff3e]" : "text-[#ff7778]"}`}>{formatChange(change)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
            <DexHeaderStat label="Price" value={formatPrice(selectedPrice)} />
            <DexHeaderStat label="24h change" value={formatChange(selectedChange)} tone={selectedChange >= 0 ? "green" : "red"} />
            <DexHeaderStat label="Chain" value={selectedMarket.chain} />
            <DexHeaderStat label="Capacity" value={capacity} />
            <DexHeaderStat label="Max lev." value={`${selectedMarket.maxLeverage}x`} />
            <DexHeaderStat label="Status" value="Live" tone="green" />
          </div>
        </section>

        <main className="grid flex-1 gap-2 p-2 lg:grid-cols-[280px_1fr]">
          <aside className="rounded-2xl border border-white/10 bg-[#0d1016]/92">
            <div className="grid grid-cols-2 border-b border-white/10">
              {(["long", "short"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setOrderSide(side)}
                  className={`min-h-12 border-b-2 text-base font-black capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    orderSide === side
                      ? side === "long"
                        ? "border-white bg-white/[0.09] text-white"
                        : "border-[#ff5152] bg-[#ff5152]/12 text-[#ff7778]"
                      : "border-transparent text-white/62 hover:bg-white/[0.035]"
                  }`}
                >
                  {side}
                </button>
              ))}
            </div>

            <div className="space-y-3 p-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#ff7778]">Order ticket</p>
                  <p className="mt-1 text-xs text-white/48">Live Pyth review flow</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.045] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/48">
                  Preview
                </span>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-white/60">Collateral</span>
                <span className="mt-1.5 flex min-h-10 items-center rounded-xl border border-white/10 bg-black/34 px-3">
                  <input
                    value={collateral}
                    onChange={(event) => setCollateral(event.target.value)}
                    inputMode="decimal"
                    className="w-full bg-transparent font-mono text-base text-white outline-none"
                    aria-label="Collateral amount"
                  />
                  <span className="text-xs font-bold text-white/42">USDC</span>
                </span>
              </label>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/60">Leverage</span>
                  <span className="font-mono text-sm text-[#ffb24a]">{leverage.toFixed(1)}x / {selectedMarket.maxLeverage}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max={selectedMarket.maxLeverage}
                  step="0.5"
                  value={Math.min(leverage, selectedMarket.maxLeverage)}
                  onChange={(event) => setLeverage(Number(event.target.value))}
                  className="w-full accent-[#E84142]"
                  aria-label="Leverage"
                />
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[2, 5, selectedMarket.maxLeverage].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setLeverage(value)}
                      className="min-h-9 rounded-lg border border-white/10 bg-white/[0.045] text-xs font-bold text-white/70 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {value === selectedMarket.maxLeverage ? "Max" : `${value}x`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/28 p-3 font-mono text-xs">
                <DexRow label="Size" value={formatPrice(notional)} />
                <DexRow label="Entry estimate" value={formatPrice(selectedPrice)} />
                <DexRow label="Liquidation estimate" value={formatPrice(liquidation)} />
                <DexRow label="Open fee" value={formatPrice(fee)} />
                <DexRow label="Live delta" value={formatChange(previous > 0 ? ((selectedPrice - previous) / previous) * 100 : 0)} />
              </div>

              <button
                type="button"
                className="min-h-11 w-full rounded-xl bg-[#E84142] text-sm font-black text-white transition-transform hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Review {orderSide} perp
              </button>
            </div>
          </aside>

          <section className="grid gap-3">
            <div className="overflow-hidden rounded-2xl border border-[#263241] bg-[#080c12]/96 shadow-2xl shadow-black/35">
              <div className="flex min-h-12 flex-wrap items-center gap-2 border-b border-[#263241] bg-[#0b1017] px-3 py-1.5">
                <div className="flex items-center gap-1 text-sm font-bold text-white/58">
                  {["1m", "5m", "15m", "1h", "4h", "1d"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTimeframe(item)}
                      className={`min-h-9 rounded-lg px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        timeframe === item ? "bg-white/[0.075] text-white" : "hover:bg-white/[0.045] hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="mx-2 hidden h-8 w-px bg-[#263241] md:block" />

                <button
                  type="button"
                  className="flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-bold text-white/62 transition-colors hover:bg-white/[0.045] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <BarChart3 size={17} aria-hidden="true" />
                  Indicators
                </button>
                <button
                  type="button"
                  className="min-h-9 rounded-lg px-2.5 text-sm font-bold text-white/62 transition-colors hover:bg-white/[0.045] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Compare
                </button>

                <div className="ml-auto flex rounded-lg bg-white/[0.045] p-1 text-sm font-black">
                  <button type="button" className="min-h-8 rounded-md bg-white/[0.085] px-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    Last Price
                  </button>
                  <button type="button" className="min-h-8 rounded-md px-3 text-white/58 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    Mark Price
                  </button>
                </div>

                <div className="flex items-center gap-1 text-white/58">
                  {[
                    { icon: RefreshCcw, label: "Refresh chart" },
                    { icon: Eye, label: "Toggle visibility" },
                    { icon: Maximize2, label: "Fullscreen" },
                    { icon: Settings, label: "Chart settings" },
                    { icon: Camera, label: "Snapshot" },
                  ].map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      type="button"
                      className="flex min-h-9 min-w-9 items-center justify-center rounded-lg transition-colors hover:bg-white/[0.045] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      aria-label={label}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative min-h-[530px] overflow-hidden bg-[#090d13]">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.055)_1px,transparent_1px)] bg-[size:92px_60px]" aria-hidden="true" />

                <div className="absolute bottom-[100px] left-0 top-0 z-20 flex w-12 flex-col border-r border-[#263241]/80 bg-[#0b1017]/82">
                  {[
                    { icon: Crosshair, label: "Crosshair" },
                    { icon: SlidersHorizontal, label: "Chart tools" },
                    { icon: Settings, label: "Tool settings" },
                    { icon: Eye, label: "Overlays" },
                    { icon: Maximize2, label: "Expand chart" },
                  ].map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      type="button"
                      className="flex min-h-12 items-center justify-center border-b border-[#263241]/55 text-white/64 transition-colors hover:bg-white/[0.045] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      aria-label={label}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <div className={`absolute left-16 top-6 z-20 rounded-xl border border-white/8 bg-[#070b11]/70 px-4 py-3 backdrop-blur-md ${marketMenuOpen ? "hidden" : ""}`}>
                  <p className="text-base font-black tracking-[-0.01em] text-white/86">{selectedMarket.symbol} <span className="ml-2 rounded-md bg-white/[0.07] px-2 py-1 text-xs text-white/60">{timeframe}</span> <span className="ml-2 rounded-md bg-[#E84142]/20 px-2 py-1 text-xs uppercase tracking-[0.12em] text-[#ff8c8d]">Pyth live</span></p>
                  <p className="mt-3 font-mono text-sm text-[#2dd4a8]">
                    O {openPrice.toFixed(selectedPrice >= 100 ? 2 : 4)} H {highPrice.toFixed(selectedPrice >= 100 ? 2 : 4)} L {lowPrice.toFixed(selectedPrice >= 100 ? 2 : 4)} C {selectedPrice.toFixed(selectedPrice >= 100 ? 2 : 4)} {formatChange(liveOhlcChange)}
                  </p>
                  <p className="mt-2 font-mono text-xs text-white/54">Vol <span className="text-[#2dd4a8]">0</span></p>
                </div>

                <div className="absolute inset-x-0 bottom-[100px] top-[58px] pl-12">
                  <TradingViewCandles candles={selectedCandles} price={selectedPrice} tick={chartTick} timeframe={timeframe} />
                </div>

                <div className="absolute bottom-[108px] left-4 z-20 font-black text-white/90">
                  <span className="text-2xl leading-none tracking-[-0.12em]">TV</span>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 h-[100px] border-t border-[#263241] bg-[#090c12]/96 pl-12">
                  <div className="absolute left-16 top-3 text-sm font-black text-white/62">RSI (14)</div>
                  <svg className="absolute bottom-4 left-16 right-4 top-9 h-[52px] w-[calc(100%-5rem)] overflow-visible" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="0" y1="18" x2="100" y2="18" stroke="rgba(168,85,247,0.28)" strokeDasharray="2 3" />
                    <line x1="0" y1="46" x2="100" y2="46" stroke="rgba(168,85,247,0.22)" strokeDasharray="2 3" />
                    <polyline points={rsiLinePoints} fill="none" stroke="#a855f7" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="absolute right-4 top-5 font-mono text-sm font-black text-[#a8ff3e]">{rsiValue.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <div className="rounded-2xl border border-white/10 bg-[#0d1016]/92">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <h2 className="font-black">Open positions</h2>
                  <span className="rounded-full border border-white/10 bg-white/[0.055] px-2 py-1 text-xs font-bold text-white/54">Frontend preview</span>
                </div>
                <div className="overflow-auto">
                  <div className="grid min-w-[720px] grid-cols-[1.2fr_0.8fr_1fr_1fr_1fr_1fr] border-b border-white/10 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-white/38">
                    <span>Market</span>
                    <span>Side</span>
                    <span>Size</span>
                    <span>Entry</span>
                    <span>Mark</span>
                    <span>PnL</span>
                  </div>
                  <div className="grid min-w-[720px] grid-cols-[1.2fr_0.8fr_1fr_1fr_1fr_1fr] items-center px-4 py-4 text-sm">
                    <span className="flex items-center gap-2">
                      <MarketMark market={selectedMarket} />
                      <span>
                        <span className="block font-bold">{selectedMarket.symbol}</span>
                        <span className="block text-xs text-white/42">{selectedMarket.name}</span>
                      </span>
                    </span>
                    <span className={orderSide === "long" ? "text-white" : "text-[#ff7778]"}>{orderSide.toUpperCase()}</span>
                    <span className="font-mono">{formatPrice(notional)}</span>
                    <span className="font-mono">{formatPrice(selectedPrice)}</span>
                    <span className="font-mono">{formatPrice(selectedPrice)}</span>
                    <span className={selectedChange >= 0 ? "font-mono text-[#8ff06a]" : "font-mono text-[#ff7778]"}>{formatPrice(selectedChange * 8.2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function DexHeaderStat({ label, value, tone }: { label: string; value: string; tone?: "green" | "red" }) {
  return (
    <div className="bg-[#0d0f14] px-4 py-4">
      <p className="text-xs font-black uppercase tracking-[0.12em] text-white/48">{label}</p>
      <p className={`mt-1 truncate font-mono text-lg font-black ${tone === "green" ? "text-[#a8ff3e]" : tone === "red" ? "text-[#ff7778]" : "text-white"}`}>{value}</p>
    </div>
  );
}

function DexRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-white/48">{label}</span>
      <span className="text-white">{value}</span>
    </div>
  );
}

function MarketMark({ market, large = false }: { market: ChartMarket; large?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const label = market.symbol.split("/")[0].slice(0, 3);
  const sizeClass = large ? "h-14 w-14 rounded-2xl" : "h-11 w-11 rounded-xl";
  const microsoftTiles = market.name === "Microsoft";
  const iconSize = large ? "h-8 w-8" : "h-6 w-6";

  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-[#171313] shadow-lg shadow-black/30 ${sizeClass}`}>
      {microsoftTiles ? (
        <span className={`${large ? "h-7 w-7" : "h-6 w-6"} grid grid-cols-2 gap-[2px]`}>
          <span className="bg-[#f25022]" />
          <span className="bg-[#7fba00]" />
          <span className="bg-[#00a4ef]" />
          <span className="bg-[#ffb900]" />
        </span>
      ) : market.name === "Gold" ? (
        <span className={`${iconSize} relative flex items-end justify-center gap-[2px]`} aria-label="Gold logo" role="img">
          <span className="h-[38%] w-[28%] rounded-[2px] bg-[#f7c948]" />
          <span className="h-[62%] w-[28%] rounded-[2px] bg-[#ffd866]" />
          <span className="h-[48%] w-[28%] rounded-[2px] bg-[#d99a22]" />
        </span>
      ) : market.name === "Euro" ? (
        <span className={`${iconSize} flex items-center justify-center rounded-full bg-[#77e6c2]/14 font-serif text-[1.35rem] font-black leading-none text-[#77e6c2]`} aria-label="Euro logo" role="img">
          €
        </span>
      ) : market.name === "Oil" ? (
        <span className={`${iconSize} relative flex items-center justify-center`} aria-label="Oil logo" role="img">
          <span className="h-[82%] w-[58%] rotate-45 rounded-[70%_45%_70%_45%] bg-gradient-to-br from-[#c77dff] to-[#6d28d9] shadow-[0_0_18px_rgba(199,125,255,0.35)]" />
          <span className="absolute top-[27%] h-[20%] w-[18%] rounded-full bg-white/55" />
        </span>
      ) : market.logoUrl && !imageFailed ? (
        <img
          src={market.logoUrl}
          alt=""
          className={`${large ? "h-9 w-9" : "h-7 w-7"} object-contain`}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className={`font-black text-white ${large ? "text-sm" : "text-[10px]"}`}>{label}</span>
      )}
    </span>
  );
}

function DemoPosition({ market, side, size, pnl }: { market: ChartMarket; side: "long" | "short"; size: number; pnl: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/24 p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MarketMark market={market} />
          <div>
            <p className="font-bold">{market.symbol}</p>
            <p className="text-xs text-white/42">{side.toUpperCase()} perp</p>
          </div>
        </div>
        <span className={pnl >= 0 ? "font-mono text-[#a8ff3e]" : "font-mono text-[#ff7778]"}>{pnl >= 0 ? "+" : ""}{formatPrice(pnl)}</span>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-white/48">
        <span>Size {formatPrice(size)}</span>
        <span>{market.maxLeverage}x max</span>
      </div>
    </div>
  );
}

function VideoBackdrop() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        tabIndex={-1}
      >
        <source src="/assets/hf_20260406_094145_4a271a6c-3869-4f1c-8aa7-aeb0cb227994.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(232,65,66,0.18),transparent_34%),linear-gradient(180deg,rgba(0,0,0,0.18),rgba(0,0,0,0.72))]" />
    </div>
  );
}

function TradingViewCandles({
  candles,
  price,
  tick,
  timeframe,
}: {
  candles: ChartCandle[];
  price: number;
  tick: number;
  timeframe: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);
  const candleSeriesRef = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);
  const lineSeriesRef = useRef<ReturnType<ReturnType<typeof createChart>["addSeries"]> | null>(null);

  const chartData = useMemo(() => {
    const secondsByFrame: Record<string, number> = { "1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 };
    const step = secondsByFrame[timeframe] ?? 900;
    const baseTime = Math.floor(Date.now() / 1000) - candles.length * step;
    const liveWave = Math.sin(tick * 0.95) * price * 0.00022 + Math.cos(tick * 0.42) * price * 0.00012;
    const liveClose = price + liveWave;
    const terminalCandles = candles.map((candle, index) => {
      if (index !== candles.length - 1) return candle;
      const open = candles[index - 1]?.close ?? price;
      const spread = Math.max(Math.abs(liveClose - open), price * 0.00048);
      return {
        ...candle,
        open,
        close: liveClose,
        high: Math.max(open, liveClose) + spread * 0.5,
        low: Math.min(open, liveClose) - spread * 0.5,
      };
    });

    const ohlc = terminalCandles.map((candle, index) => ({
      time: (baseTime + index * step) as UTCTimestamp,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
    }));

    const average = ohlc.map((candle, index) => {
      const window = ohlc.slice(Math.max(0, index - 9), index + 1);
      return {
        time: candle.time,
        value: window.reduce((sum, item) => sum + item.close, 0) / window.length,
      };
    });

    return { ohlc, average };
  }, [candles, price, tick, timeframe]);

  useEffect(() => {
    if (!containerRef.current || chartRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(229, 231, 235, 0.58)",
        fontFamily: "Inter, sans-serif",
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.13)" },
        horzLines: { color: "rgba(148, 163, 184, 0.16)" },
      },
      crosshair: {
        mode: 1,
        vertLine: { color: "rgba(255, 255, 255, 0.35)", style: 2, width: 1, labelBackgroundColor: "#18181b" },
        horzLine: { color: "rgba(255, 255, 255, 0.35)", style: 2, width: 1, labelBackgroundColor: "#18181b" },
      },
      rightPriceScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        scaleMargins: { top: 0.08, bottom: 0.12 },
      },
      timeScale: {
        borderColor: "rgba(255, 255, 255, 0.1)",
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 8,
        barSpacing: 5.5,
        minBarSpacing: 3,
      },
      handleScroll: true,
      handleScale: true,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderUpColor: "#22c55e",
      borderDownColor: "#ef4444",
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
      priceLineColor: "#ef4444",
      lastValueVisible: true,
    });
    const lineSeries = chart.addSeries(LineSeries, {
      color: "#38bdf8",
      lineWidth: 3,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    lineSeriesRef.current = lineSeries;

    return () => {
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      lineSeriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    candleSeriesRef.current?.setData(chartData.ohlc);
    lineSeriesRef.current?.setData(chartData.average);
    chartRef.current?.timeScale().fitContent();
  }, [chartData]);

  return <div ref={containerRef} className="h-full min-h-[320px] w-full" aria-label="TradingView style OHLCV chart" />;
}

function ChartSvg({ candles, price, priceLabel, tick }: { candles: ChartCandle[]; price: number; priceLabel: string; tick: number }) {
  const liveWave = Math.sin(tick * 0.9) * price * 0.00028 + Math.cos(tick * 0.37) * price * 0.00016;
  const liveClose = price + liveWave;
  const visibleCandles = candles.slice(-92);
  const animatedCandles = visibleCandles.map((candle, index) => {
    if (index !== visibleCandles.length - 1) return candle;
    const open = visibleCandles[index - 1]?.close ?? price;
    const spread = Math.max(Math.abs(liveClose - open), price * 0.00058);
    return {
      ...candle,
      open,
      close: liveClose,
      high: Math.max(open, liveClose) + spread * 0.52,
      low: Math.min(open, liveClose) - spread * 0.52,
    };
  });
  const plotLeft = 116;
  const plotRight = 864;
  const xStep = animatedCandles.length > 1 ? (plotRight - plotLeft) / (animatedCandles.length - 1) : 0;
  const plottedCandles = animatedCandles.map((candle, index) => ({
    ...candle,
    x: plotLeft + index * xStep,
  }));
  const rawMinPrice = Math.min(...plottedCandles.map((candle) => candle.low), price);
  const rawMaxPrice = Math.max(...plottedCandles.map((candle) => candle.high), price);
  const rawRange = Math.max(rawMaxPrice - rawMinPrice, price * 0.01);
  const minPrice = rawMinPrice - rawRange * 0.22;
  const maxPrice = rawMaxPrice + rawRange * 0.22;
  const priceRange = maxPrice - minPrice;
  const chartTop = 50;
  const chartBottom = 360;
  const chartHeight = chartBottom - chartTop;
  const priceToY = (value: number) => chartBottom - ((value - minPrice) / priceRange) * chartHeight;
  const averagePath = plottedCandles
    .map((candle, index) => {
      const window = plottedCandles.slice(Math.max(0, index - 5), index + 1);
      const average = window.reduce((sum, item) => sum + item.close, 0) / window.length;
      return `${index === 0 ? "M" : "L"} ${candle.x} ${priceToY(average)}`;
    })
    .join(" ");
  const priceLineY = priceToY(price);
  const gridY = [0, 1, 2, 3, 4].map((index) => chartTop + index * (chartHeight / 4));
  const gridX = [116, 222, 328, 434, 540, 646, 752, 864];

  return (
    <svg className="floating-chart h-full w-full" viewBox="0 0 980 420" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Candlestick chart showing live market movement">
      <defs>
        <filter id="chartGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {gridY.map((y) => (
        <line key={`y-${y}`} className="chart-grid-line" x1="28" x2="952" y1={y} y2={y} />
      ))}
      {gridX.map((x) => (
        <line key={`x-${x}`} className="chart-grid-line chart-grid-line-vertical" x1={x} x2={x} y1={chartTop - 8} y2={chartBottom + 12} />
      ))}
      <path className="chart-line" d={averagePath} fill="none" stroke="#35c7ff" strokeWidth="3" filter="url(#chartGlow)" />
      {plottedCandles.map((candle, index) => {
        const up = candle.close >= candle.open;
        const color = up ? "#a8ff3e" : "#ff5152";
        const openY = priceToY(candle.open);
        const closeY = priceToY(candle.close);
        const highY = priceToY(candle.high);
        const lowY = priceToY(candle.low);
        const bodyY = Math.min(openY, closeY);
        const height = Math.max(Math.abs(closeY - openY), 3.2);
        const liveClass = index === plottedCandles.length - 1 ? (up ? "live-candle live-candle-green" : "live-candle live-candle-red") : "";
        return (
          <g key={candle.x} className={`candle ${liveClass}`} style={{ animationDelay: `${index * 26}ms` }}>
            <line className="wick" x1={candle.x} x2={candle.x} y1={highY} y2={lowY} stroke={color} strokeWidth="1.35" />
            <rect className="body" x={candle.x - 4.1} y={bodyY} width="8.2" height={height} rx="1.4" fill={color} />
          </g>
        );
      })}
      <line className="price-line" x1="30" x2="952" y1={priceLineY} y2={priceLineY} stroke="#ff5152" strokeDasharray="5 5" opacity="0.78" />
      <rect x="884" y={Math.max(18, Math.min(382, priceLineY - 13))} width="78" height="22" rx="4" fill={liveClose >= price ? "#22c55e" : "#ff5152"} opacity="0.95" />
      <text x="894" y={Math.max(33, Math.min(397, priceLineY + 2))} fill="#ffffff" fontSize="11" fontFamily="monospace" fontWeight="700" letterSpacing="0">
        {priceLabel}
      </text>
    </svg>
  );
}

export default App;
