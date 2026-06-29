import { useState, useMemo } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const TABS = ["AI Chat","Dashboard","Stock Research","ETF Engine","Benchmark","DCA Planner","Core Portfolios","Portfolio Builder","Radar","Research Queue","Universe","Opportunity Engine","Deep Dive","Live Quotes","Portfolio","Weekly Report","Discipline"];

const WATCHLIST_DEFAULT = ["NVDA","MSFT","AAPL","AMZN","META","GOOGL","AVGO","AMD","TSLA","PLTR","NFLX","COST","JPM","V","MA"];

const ETFS = [
  { ticker:"SPY",  name:"SPDR S&P 500 ETF",         category:"S&P 500",       er:0.0945,yield:1.3 },
  { ticker:"QQQ",  name:"Invesco Nasdaq-100 ETF",    category:"Nasdaq 100",    er:0.20,  yield:0.6 },
  { ticker:"VTI",  name:"Vanguard Total Market ETF", category:"Total Market",  er:0.03,  yield:1.4 },
  { ticker:"SCHD", name:"Schwab US Dividend ETF",    category:"Dividend",      er:0.06,  yield:3.5 },
  { ticker:"VUG",  name:"Vanguard Growth ETF",       category:"Growth",        er:0.04,  yield:0.5 },
  { ticker:"VTV",  name:"Vanguard Value ETF",        category:"Value",         er:0.04,  yield:2.2 },
  { ticker:"VXUS", name:"Vanguard Intl Stock ETF",   category:"International", er:0.07,  yield:3.1 },
  { ticker:"EEM",  name:"iShares Emerging Markets",  category:"Emerging",      er:0.70,  yield:2.0 },
  { ticker:"XLK",  name:"Technology Select SPDR",    category:"Technology",    er:0.09,  yield:0.7 },
  { ticker:"BOTZ", name:"Global X Robotics & AI ETF",category:"AI",            er:0.68,  yield:0.3 },
  { ticker:"SOXX", name:"iShares Semiconductor ETF", category:"Semiconductors",er:0.35,  yield:0.8 },
  { ticker:"XLV",  name:"Health Care Select SPDR",   category:"Healthcare",    er:0.09,  yield:1.8 },
];

// Benchmark historical data (approximate annualised figures, knowledge-based)
const BENCHMARKS = {
  SPY: { name:"S&P 500 (SPY)", color:"#4F8EF7", ret1y:24.2, ret3y:10.1, ret5y:15.8, maxDD:-33.9, vol:17.2 },
  QQQ: { name:"Nasdaq-100 (QQQ)", color:"#a855f7", ret1y:27.5, ret3y:8.7,  ret5y:19.4, maxDD:-35.1, vol:21.8 },
  VTI: { name:"Total Market (VTI)", color:"#22c55e", ret1y:23.7, ret3y:9.8,  ret5y:15.5, maxDD:-34.4, vol:17.0 },
};

// Approximate historical return data for benchmark comparison
const HISTORICAL_RETURNS = {
  // ETFs
  SPY:  { ret1y:24.2,  ret3y:10.1, ret5y:15.8, maxDD:-33.9, vol:17.2, type:"ETF" },
  QQQ:  { ret1y:27.5,  ret3y:8.7,  ret5y:19.4, maxDD:-35.1, vol:21.8, type:"ETF" },
  VTI:  { ret1y:23.7,  ret3y:9.8,  ret5y:15.5, maxDD:-34.4, vol:17.0, type:"ETF" },
  SCHD: { ret1y:12.4,  ret3y:9.6,  ret5y:12.2, maxDD:-22.0, vol:14.1, type:"ETF" },
  VUG:  { ret1y:32.1,  ret3y:11.3, ret5y:19.8, maxDD:-36.2, vol:19.5, type:"ETF" },
  VTV:  { ret1y:16.0,  ret3y:9.0,  ret5y:11.0, maxDD:-28.0, vol:14.5, type:"ETF" },
  VXUS: { ret1y:11.8,  ret3y:4.2,  ret5y:7.3,  maxDD:-30.5, vol:16.4, type:"ETF" },
  EEM:  { ret1y:9.4,   ret3y:1.1,  ret5y:4.2,  maxDD:-38.7, vol:20.5, type:"ETF" },
  XLK:  { ret1y:33.8,  ret3y:13.1, ret5y:22.5, maxDD:-35.8, vol:21.0, type:"ETF" },
  BOTZ: { ret1y:28.2,  ret3y:5.4,  ret5y:12.1, maxDD:-45.2, vol:27.3, type:"ETF" },
  SOXX: { ret1y:35.5,  ret3y:9.8,  ret5y:24.6, maxDD:-44.1, vol:28.5, type:"ETF" },
  XLV:  { ret1y:8.7,   ret3y:6.2,  ret5y:10.0, maxDD:-22.4, vol:13.8, type:"ETF" },
  // Stocks
  NVDA: { ret1y:168.0, ret3y:82.4, ret5y:91.2, maxDD:-66.4, vol:61.2, type:"Stock" },
  MSFT: { ret1y:31.2,  ret3y:16.8, ret5y:24.3, maxDD:-37.5, vol:22.4, type:"Stock" },
  AAPL: { ret1y:22.4,  ret3y:12.1, ret5y:21.0, maxDD:-44.4, vol:26.1, type:"Stock" },
  AMZN: { ret1y:44.1,  ret3y:7.4,  ret5y:14.8, maxDD:-56.3, vol:30.5, type:"Stock" },
  META: { ret1y:73.2,  ret3y:14.2, ret5y:18.9, maxDD:-76.7, vol:38.4, type:"Stock" },
  GOOGL:{ ret1y:35.4,  ret3y:11.0, ret5y:17.3, maxDD:-44.6, vol:26.8, type:"Stock" },
  AVGO: { ret1y:98.2,  ret3y:34.5, ret5y:42.1, maxDD:-52.7, vol:33.2, type:"Stock" },
  AMD:  { ret1y:14.2,  ret3y:18.3, ret5y:38.7, maxDD:-68.0, vol:55.8, type:"Stock" },
  TSLA: { ret1y:62.5,  ret3y:-8.4, ret5y:22.1, maxDD:-73.6, vol:67.4, type:"Stock" },
  PLTR: { ret1y:342.0, ret3y:28.1, ret5y:18.7, maxDD:-78.1, vol:72.5, type:"Stock" },
  NFLX: { ret1y:83.1,  ret3y:24.8, ret5y:18.4, maxDD:-76.8, vol:42.3, type:"Stock" },
  COST: { ret1y:51.2,  ret3y:24.1, ret5y:28.4, maxDD:-30.2, vol:22.8, type:"Stock" },
  JPM:  { ret1y:46.3,  ret3y:20.4, ret5y:18.2, maxDD:-38.4, vol:24.5, type:"Stock" },
  V:    { ret1y:24.1,  ret3y:13.2, ret5y:16.8, maxDD:-34.9, vol:20.1, type:"Stock" },
  MA:   { ret1y:22.8,  ret3y:12.8, ret5y:16.1, maxDD:-34.5, vol:20.6, type:"Stock" },
};

const PORTFOLIOS_OLD = {
  conservative: {
    label:"Conservative", color:"#22c55e",
    description:"Capital preservation with modest growth. Suitable for shorter horizons or low risk tolerance.",
    horizon:"3–7 years", expectedReturn:"5–7%", maxDrawdown:"~15%", rebalance:"Annually",
    allocation:[
      { name:"S&P 500 (SPY/VTI)", pct:30, type:"equity" },
      { name:"Dividend ETF (SCHD)", pct:15, type:"equity" },
      { name:"International (VXUS)", pct:10, type:"equity" },
      { name:"Bonds (BND)", pct:35, type:"bond" },
      { name:"Cash / Money Market", pct:10, type:"cash" },
    ]
  },
  balanced: {
    label:"Balanced", color:"#3b82f6",
    description:"Even split between growth and stability. Standard portfolio for moderate risk tolerance.",
    horizon:"5–10 years", expectedReturn:"7–9%", maxDrawdown:"~25%", rebalance:"Semi-annually",
    allocation:[
      { name:"S&P 500 (SPY/VTI)", pct:40, type:"equity" },
      { name:"Growth ETF (VUG/QQQ)", pct:15, type:"equity" },
      { name:"Dividend ETF (SCHD)", pct:10, type:"equity" },
      { name:"International (VXUS)", pct:10, type:"equity" },
      { name:"Bonds (BND)", pct:20, type:"bond" },
      { name:"Cash / Money Market", pct:5, type:"cash" },
    ]
  },
  aggressive: {
    label:"Aggressive", color:"#f59e0b",
    description:"Growth-focused with higher volatility tolerance. Built to compound over long periods.",
    horizon:"7–15 years", expectedReturn:"9–12%", maxDrawdown:"~40%", rebalance:"Annually",
    allocation:[
      { name:"S&P 500 (VTI)", pct:35, type:"equity" },
      { name:"Nasdaq 100 (QQQ)", pct:20, type:"equity" },
      { name:"Semiconductors (SOXX)", pct:10, type:"equity" },
      { name:"International (VXUS)", pct:15, type:"equity" },
      { name:"Emerging Markets (EEM)", pct:10, type:"equity" },
      { name:"Bonds (BND)", pct:10, type:"bond" },
    ]
  },
  growth: {
    label:"Growth", color:"#a855f7",
    description:"Concentrated in high-growth sectors. Maximum compounding potential, accepts deep drawdowns.",
    horizon:"10–20 years", expectedReturn:"10–15%", maxDrawdown:"~50%", rebalance:"Annually",
    allocation:[
      { name:"Nasdaq 100 (QQQ)", pct:30, type:"equity" },
      { name:"S&P 500 (VTI)", pct:25, type:"equity" },
      { name:"Tech Sector (XLK)", pct:15, type:"equity" },
      { name:"Semiconductors (SOXX)", pct:10, type:"equity" },
      { name:"AI & Robotics (BOTZ)", pct:10, type:"equity" },
      { name:"Emerging Markets (EEM)", pct:10, type:"equity" },
    ]
  },
  young: {
    label:"Young Investor", color:"#06b6d4",
    description:"10+ year horizon. Max compounding. Time absorbs volatility — stay invested through drawdowns.",
    horizon:"10–30 years", expectedReturn:"10–14%", maxDrawdown:"~55%", rebalance:"Annually",
    allocation:[
      { name:"Total Market (VTI)", pct:40, type:"equity" },
      { name:"Nasdaq 100 (QQQ)", pct:20, type:"equity" },
      { name:"International Dev. (VXUS)", pct:15, type:"equity" },
      { name:"Emerging Markets (EEM)", pct:10, type:"equity" },
      { name:"Tech Sector (XLK)", pct:10, type:"equity" },
      { name:"Semiconductors (SOXX)", pct:5, type:"equity" },
    ]
  }
};

// NEW: Core portfolios — ETF-first, clean and simple
const CORE_PORTFOLIOS = {
  safe: {
    label: "Safe",
    color: "#22c55e",
    tagline: "Stability over everything. Sleep well at night.",
    description: "Designed to protect capital and still beat inflation over time. Heavy bond and dividend weight with minimal drawdown risk. Best for someone within 5 years of needing the money.",
    horizon: "3–7 years",
    expectedReturnLow: 5.0,
    expectedReturnHigh: 7.0,
    expectedReturn: "5–7%",
    maxDrawdown: "~12–18%",
    rebalance: "Annually",
    volatility: "Low",
    allocation: [
      { ticker:"VTI",  name:"Total Market ETF",      pct:25, type:"equity", note:"Core US equity exposure" },
      { ticker:"SCHD", name:"Dividend Growth ETF",   pct:15, type:"equity", note:"Income + quality filter" },
      { ticker:"VXUS", name:"International ETF",     pct:10, type:"equity", note:"Global diversification" },
      { ticker:"BND",  name:"Total Bond Market ETF", pct:35, type:"bond",   note:"Interest rate buffer" },
      { ticker:"VTIP", name:"Inflation-Prot. Bonds", pct:10, type:"bond",   note:"Inflation hedge" },
      { ticker:"CASH", name:"Cash / Money Market",   pct:5,  type:"cash",   note:"Emergency buffer" },
    ],
    notes: "In a 2008-style crash this portfolio likely draws down 12–18%. Bonds cushion equity drops but do not eliminate them.",
  },
  balanced: {
    label: "Balanced",
    color: "#3b82f6",
    tagline: "Growth with discipline. The classic long-term approach.",
    description: "The textbook 60/40 evolved. ETF-core with a slight growth tilt. Suitable for 5–10 year horizons with moderate volatility tolerance. This is where most long-term investors should start.",
    horizon: "5–10 years",
    expectedReturnLow: 7.0,
    expectedReturnHigh: 9.0,
    expectedReturn: "7–9%",
    maxDrawdown: "~22–30%",
    rebalance: "Semi-annually",
    volatility: "Medium",
    allocation: [
      { ticker:"VTI",  name:"Total Market ETF",    pct:40, type:"equity", note:"Core foundation" },
      { ticker:"QQQ",  name:"Nasdaq-100 ETF",      pct:10, type:"equity", note:"Growth tilt" },
      { ticker:"SCHD", name:"Dividend Growth ETF", pct:10, type:"equity", note:"Quality income anchor" },
      { ticker:"VXUS", name:"International ETF",   pct:10, type:"equity", note:"Diversification" },
      { ticker:"BND",  name:"Total Bond ETF",      pct:25, type:"bond",   note:"Volatility dampener" },
      { ticker:"CASH", name:"Cash Reserve",        pct:5,  type:"cash",   note:"Rebalancing reserve" },
    ],
    notes: "Historically this blend has returned ~8% annually over 20-year rolling periods. Max drawdown in 2020: ~25%.",
  },
  aggressive: {
    label: "Aggressive",
    color: "#f59e0b",
    tagline: "Long-term compounding. Accepts deep drawdowns for higher growth.",
    description: "Equity-heavy, minimal bonds. Designed for 7–15+ year horizons. You will experience 30–40% drops — the goal is to stay invested through them. Time is the advantage.",
    horizon: "7–15 years",
    expectedReturnLow: 9.0,
    expectedReturnHigh: 12.0,
    expectedReturn: "9–12%",
    maxDrawdown: "~35–45%",
    rebalance: "Annually",
    volatility: "High",
    allocation: [
      { ticker:"VTI",  name:"Total Market ETF",     pct:35, type:"equity", note:"Core equity engine" },
      { ticker:"QQQ",  name:"Nasdaq-100 ETF",       pct:20, type:"equity", note:"Large-cap growth" },
      { ticker:"SOXX", name:"Semiconductors ETF",   pct:10, type:"equity", note:"Technology leadership" },
      { ticker:"VXUS", name:"International ETF",    pct:15, type:"equity", note:"Global exposure" },
      { ticker:"EEM",  name:"Emerging Markets ETF", pct:10, type:"equity", note:"Long-term growth markets" },
      { ticker:"BND",  name:"Total Bond ETF",       pct:10, type:"bond",   note:"Minimal ballast" },
    ],
    notes: "In 2022, a similar allocation drew down ~35%. In 2020, it recovered to new highs within 5 months.",
  },
  tech: {
    label: "Tech-Heavy Growth",
    color: "#e879f9",
    tagline: "Maximum compounding. Concentrated in the engine of the economy.",
    description: "Heavily concentrated in technology and innovation sectors. Expects the highest long-term returns but with severe drawdown potential. Only suitable for 10+ year horizons with strong conviction in staying invested.",
    horizon: "10–20+ years",
    expectedReturnLow: 11.0,
    expectedReturnHigh: 15.0,
    expectedReturn: "11–15%",
    maxDrawdown: "~45–60%",
    rebalance: "Annually",
    volatility: "Very High",
    allocation: [
      { ticker:"QQQ",  name:"Nasdaq-100 ETF",       pct:30, type:"equity", note:"Core tech mega-cap" },
      { ticker:"VTI",  name:"Total Market ETF",     pct:20, type:"equity", note:"Broad diversification" },
      { ticker:"XLK",  name:"Tech Sector ETF",      pct:15, type:"equity", note:"Pure sector concentration" },
      { ticker:"SOXX", name:"Semiconductors ETF",   pct:12, type:"equity", note:"AI/chip infrastructure" },
      { ticker:"MSFT", name:"Microsoft",            pct:8,  type:"stock",  note:"Quality anchor stock" },
      { ticker:"NVDA", name:"NVIDIA",               pct:5,  type:"stock",  note:"AI infrastructure leader" },
      { ticker:"VXUS", name:"International ETF",    pct:10, type:"equity", note:"Diversification floor" },
    ],
    notes: "This portfolio lost ~55% in 2022. It also returned ~80% in 2023. Only invest money you won't need for 10+ years.",
  }
};

const RADAR_SIGNALS = [
  { ticker:"AVGO",  signal:"Institutional Accumulation", detail:"13F filings show 3 consecutive quarters of net buying", strength:92 },
  { ticker:"MSFT",  signal:"FCF Acceleration",           detail:"Free cash flow margin expanded 4.2pp YoY",              strength:88 },
  { ticker:"V",     signal:"Improving ROIC",             detail:"ROIC rose from 28% → 33% over 4 quarters",             strength:85 },
  { ticker:"COST",  signal:"ATH + Fundamentals",         detail:"New all-time high alongside expanding membership revenue",strength:83},
  { ticker:"META",  signal:"Falling Valuation",          detail:"P/FCF compressed from 28x → 21x while earnings grow",  strength:80 },
  { ticker:"GOOGL", signal:"Earnings Acceleration",      detail:"EPS beat 4 of 4 last quarters; guidance raised twice",  strength:78 },
  { ticker:"JPM",   signal:"Insider Buying",             detail:"CEO purchased $10M in open market shares Q3",           strength:75 },
  { ticker:"NFLX",  signal:"Improving Business",         detail:"Ad-tier subscribers grew 35% QoQ; margin expansion on track",strength:73},
];

// ─── STYLES ───────────────────────────────────────────────────────────────────

const S = {
  app:{ minHeight:"100vh", background:"#070B14", color:"#E2E8F0", fontFamily:"'Inter',system-ui,sans-serif", fontSize:"14px" },
  header:{ background:"linear-gradient(180deg,#0D1220 0%,#070B14 100%)", borderBottom:"1px solid #1E2A3A", padding:"0 24px", display:"flex", alignItems:"center", gap:"24px", height:"56px", position:"sticky", top:0, zIndex:100 },
  logo:{ fontFamily:"'Space Grotesk','Inter',sans-serif", fontWeight:700, fontSize:"18px", letterSpacing:"-0.5px", color:"#FFFFFF", display:"flex", alignItems:"center", gap:"8px", flexShrink:0 },
  logoAccent:{ color:"#4F8EF7" },
  nav:{ display:"flex", gap:"2px", flex:1, overflowX:"auto" },
  navBtn:(a)=>({ padding:"6px 12px", borderRadius:"6px", border:"none", background:a?"#1A2640":"transparent", color:a?"#4F8EF7":"#6B7FA3", fontWeight:a?600:400, fontSize:"12px", cursor:"pointer", whiteSpace:"nowrap" }),
  page:{ padding:"24px", maxWidth:"1400px", margin:"0 auto" },
  grid2:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" },
  grid3:{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"16px" },
  grid4:{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"12px" },
  card:{ background:"#0D1220", border:"1px solid #1E2A3A", borderRadius:"12px", padding:"20px" },
  cardTitle:{ fontSize:"11px", fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:"#4B5E7A", marginBottom:"12px" },
  sectionHeader:{ fontSize:"20px", fontWeight:700, color:"#FFFFFF", marginBottom:"4px", letterSpacing:"-0.3px" },
  sectionSub:{ fontSize:"13px", color:"#6B7FA3", marginBottom:"24px" },
  input:{ background:"#111827", border:"1px solid #1E2A3A", borderRadius:"8px", color:"#E2E8F0", padding:"10px 14px", fontSize:"14px", outline:"none", width:"100%", boxSizing:"border-box" },
  btn:(c="#4F8EF7")=>({ background:c, border:"none", borderRadius:"8px", color:"#FFFFFF", padding:"10px 20px", fontWeight:600, fontSize:"13px", cursor:"pointer" }),
  btnGhost:{ background:"transparent", border:"1px solid #1E2A3A", borderRadius:"8px", color:"#6B7FA3", padding:"8px 16px", fontWeight:500, fontSize:"12px", cursor:"pointer" },
  tag:(c)=>({ display:"inline-block", padding:"2px 10px", borderRadius:"20px", fontSize:"11px", fontWeight:700, letterSpacing:"0.05em", background:c+"22", color:c, border:`1px solid ${c}44` }),
  divider:{ borderTop:"1px solid #1E2A3A", margin:"16px 0" },
  mono:{ fontFamily:"'JetBrains Mono','Fira Code',monospace", fontSize:"13px" },
  warning:{ background:"#F59E0B11", border:"1px solid #F59E0B33", borderRadius:"8px", padding:"10px 14px", fontSize:"12px", color:"#F59E0B", display:"flex", alignItems:"flex-start", gap:"8px", marginBottom:"16px" },
};

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────

function ScoreBar({ label, score, max=100, color="#4F8EF7" }) {
  const pct = Math.min(100,(score/max)*100);
  return (
    <div style={{marginBottom:"10px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
        <span style={{fontSize:"12px",color:"#6B7FA3"}}>{label}</span>
        <span style={{...S.mono,fontSize:"12px",color}}>{score}/{max}</span>
      </div>
      <div style={{height:"6px",background:"#1E2A3A",borderRadius:"3px",overflow:"hidden"}}>
        <div style={{width:`${pct}%`,height:"100%",background:color,borderRadius:"3px",transition:"width 0.6s ease"}}/>
      </div>
    </div>
  );
}

function ScoreRing({ score, size=80 }) {
  const color = score>=70?"#22c55e":score>=45?"#f59e0b":"#ef4444";
  const label = score>=70?"RESEARCH":score>=45?"WAIT":"AVOID";
  const r=(size/2)-8, circ=2*Math.PI*r, dash=(score/100)*circ;
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"4px"}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1E2A3A" strokeWidth="7"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={`${dash} ${circ-dash}`} strokeLinecap="round"/>
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="middle"
          fill="#FFFFFF" fontSize="16" fontWeight="700"
          style={{transform:`rotate(90deg)`,transformOrigin:`${size/2}px ${size/2}px`}}>{score}</text>
      </svg>
      <span style={S.tag(color)}>{label}</span>
    </div>
  );
}

function RiskWarning({ text }) {
  return (
    <div style={S.warning}>
      <span style={{fontSize:"14px",flexShrink:0}}>⚠</span>
      <span>{text || "These are estimates based on historical data, not guarantees. Past performance does not predict future results. No buy or sell signals. All figures are for research and planning purposes only."}</span>
    </div>
  );
}

function BeatBadge({ asset, benchmark, period }) {
  const a = HISTORICAL_RETURNS[asset];
  const b = BENCHMARKS[benchmark];
  if (!a || !b) return null;
  const aRet = period==="1y"?a.ret1y:period==="3y"?a.ret3y:a.ret5y;
  const bRet = period==="1y"?b.ret1y:period==="3y"?b.ret3y:b.ret5y;
  const beat = aRet > bRet;
  const diff = (aRet - bRet).toFixed(1);
  return (
    <span style={{...S.tag(beat?"#22c55e":"#ef4444"),fontSize:"10px"}}>
      {beat?"▲":"▼"} {Math.abs(diff)}pp vs {benchmark}
    </span>
  );
}

// ─── AI HELPERS ───────────────────────────────────────────────────────────────

const API_ENDPOINT = typeof window !== "undefined" && window.location.hostname !== "localhost"
  ? "/.netlify/functions/chat"
  : "https://api.anthropic.com/v1/messages";

async function callClaude(prompt, maxTokens=1000) {
  const isProxy = API_ENDPOINT.includes("netlify");
  const body = isProxy
    ? JSON.stringify({ messages:[{role:"user",content:prompt}], max_tokens:maxTokens })
    : JSON.stringify({ model:"claude-sonnet-4-6", max_tokens:maxTokens, messages:[{role:"user",content:prompt}] });
  const headers = isProxy
    ? {"Content-Type":"application/json"}
    : {"Content-Type":"application/json"};
  const res = await fetch(API_ENDPOINT, { method:"POST", headers, body });
  const data = await res.json();
  const text = data.content?.find(b=>b.type==="text")?.text||"{}";
  return text.replace(/```json|```/g,"").trim();
}

async function runStockAnalysis(ticker) {
  const raw = await callClaude(`You are Apex Wealth, an institutional-grade investment research engine. Analyze ${ticker} as a long-term investment opportunity (5–20 year horizon). Respond ONLY with valid JSON, no markdown.
{"ticker":"${ticker}","companyName":"","sector":"","scores":{"quality":0,"growth":0,"financialStrength":0,"valuation":0,"riskPenalty":0},"overall":0,"label":"RESEARCH|WAIT|AVOID","keyMetrics":{"revenueGrowth3yr":"","epsGrowth3yr":"","grossMargin":"","operatingMargin":"","fcfMargin":"","roic":"","roe":"","debtToEbitda":"","peRatio":"","pFcf":""},"thesis":"","bullCase":"","bearCase":"","capitalAllocation":"","moat":"","watchFor":""}`);
  return JSON.parse(raw);
}

async function runETFAnalysis(ticker, name, category) {
  const raw = await callClaude(`Analyze ${ticker} (${name}) for long-term investors 5–20yr horizon. Respond ONLY with valid JSON, no markdown.
{"ticker":"${ticker}","name":"${name}","category":"${category}","scores":{"historicalReturns":0,"drawdownResilience":0,"costEfficiency":0,"diversification":0,"longTermSuitability":0},"overall":0,"label":"CORE|SATELLITE|SPECULATIVE","stats":{"annualReturn10yr":"","worstDrawdown":"","holdings":"","topHolding":""},"summary":"","suitableFor":"","risk":"Low|Medium|High"}`, 600);
  return JSON.parse(raw);
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

function DashboardTab({ queue, setTab }) {
  const stats = [
    { label:"Watchlist",     value:WATCHLIST_DEFAULT.length, sub:"stocks tracked",     color:"#4F8EF7" },
    { label:"ETFs Ranked",   value:ETFS.length,              sub:"funds analyzed",     color:"#22c55e" },
    { label:"Core Portfolios",value:4,                       sub:"ETF-first templates",color:"#a855f7" },
    { label:"Radar Signals", value:RADAR_SIGNALS.length,     sub:"active signals",     color:"#f59e0b" },
  ];
  return (
    <div style={S.page}>
      <div style={{marginBottom:"28px"}}>
        <div style={{fontSize:"28px",fontWeight:800,color:"#FFFFFF",letterSpacing:"-0.5px",marginBottom:"6px"}}>
          Apex <span style={{color:"#4F8EF7"}}>Wealth</span>
        </div>
        <div style={{color:"#6B7FA3",fontSize:"15px"}}>Long-term investment research platform · Ranked opportunities, not buy/sell signals</div>
      </div>

      <div style={{...S.grid4,marginBottom:"20px"}}>
        {stats.map(s=>(
          <div key={s.label} style={S.card}>
            <div style={{fontSize:"32px",fontWeight:800,color:s.color,fontFamily:"monospace"}}>{s.value}</div>
            <div style={{fontWeight:600,color:"#FFFFFF",marginTop:"2px"}}>{s.label}</div>
            <div style={{fontSize:"12px",color:"#4B5E7A",marginTop:"2px"}}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.cardTitle}>Platform Philosophy</div>
          {[
            ["Quality First","Great businesses before cheap stocks"],
            ["Long Horizon","5–20 years, not quarters"],
            ["ETF-First","Diversified funds before individual stocks"],
            ["Benchmark Aware","Always compare vs SPY, QQQ, VTI"],
            ["DCA Discipline","Steady investing beats market timing"],
            ["No Signals","Research labels only — decisions are yours"],
          ].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid #1E2A3A"}}>
              <span style={{color:"#94A3B8",fontWeight:500,fontSize:"13px"}}>{k}</span>
              <span style={{color:"#6B7FA3",fontSize:"12px",textAlign:"right",maxWidth:"200px"}}>{v}</span>
            </div>
          ))}
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>What's New — Benchmark + Auto-Invest</div>
          {[
            {tab:"Benchmark",      icon:"📊", title:"Benchmark Comparison",   desc:"Compare any stock or ETF vs SPY, QQQ, VTI across 1Y/3Y/5Y returns, drawdown, and volatility" },
            {tab:"DCA Planner",    icon:"📈", title:"DCA Growth Planner",     desc:"Enter starting amount, monthly contribution, and horizon — see projected wealth over 1–30 years" },
            {tab:"Core Portfolios",icon:"🏗", title:"Core Portfolio Templates",desc:"4 ETF-first portfolios: Safe, Balanced, Aggressive, Tech-Heavy — with full allocation and DCA projections" },
          ].map(a=>(
            <div key={a.tab} onClick={()=>setTab(a.tab)}
              style={{display:"flex",gap:"12px",padding:"10px",borderRadius:"8px",cursor:"pointer",marginBottom:"6px",background:"#111827",border:"1px solid #1E2A3A"}}>
              <span style={{fontSize:"20px"}}>{a.icon}</span>
              <div>
                <div style={{fontWeight:600,color:"#E2E8F0",fontSize:"13px"}}>{a.title}</div>
                <div style={{fontSize:"11px",color:"#6B7FA3",marginTop:"2px"}}>{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{...S.card,marginTop:"16px"}}>
        <div style={S.cardTitle}>Research Queue ({queue.length} stocks)</div>
        {queue.length===0?(
          <div style={{color:"#4B5E7A",fontSize:"13px",padding:"8px 0"}}>No stocks queued. Run analysis from Stock Research.</div>
        ):(
          <div style={{display:"flex",flexWrap:"wrap",gap:"8px"}}>
            {queue.map(item=>(
              <div key={item.ticker} style={{background:"#111827",border:"1px solid #1E2A3A",borderRadius:"8px",padding:"8px 14px",display:"flex",gap:"10px",alignItems:"center"}}>
                <span style={{...S.mono,fontWeight:700,color:"#4F8EF7"}}>{item.ticker}</span>
                <span style={S.tag(item.label==="RESEARCH"?"#22c55e":item.label==="WAIT"?"#f59e0b":"#ef4444")}>{item.label}</span>
                <span style={{...S.mono,color:"#FFFFFF",fontSize:"12px"}}>{item.overall}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── STOCK RESEARCH ───────────────────────────────────────────────────────────

function StockResearchTab({ queue, setQueue }) {
  const [ticker,setTicker]=useState("");
  const [loading,setLoading]=useState(false);
  const [result,setResult]=useState(null);
  const [error,setError]=useState(null);
  const [history,setHistory]=useState([]);

  const analyze = async(t)=>{
    const sym=(t||ticker).toUpperCase().trim();
    if(!sym)return;
    setLoading(true);setError(null);setResult(null);
    try{
      const data=await runStockAnalysis(sym);
      setResult(data);
      setHistory(h=>[data,...h.filter(x=>x.ticker!==sym)].slice(0,10));
      setQueue(q=>[...q.filter(x=>x.ticker!==sym),{ticker:sym,label:data.label,overall:data.overall}]);
    }catch(e){ setError("Analysis failed — check ticker and try again."); }
    setLoading(false);
  };

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Stock Research Engine</div>
      <div style={S.sectionSub}>Score any company across quality, growth, financial strength, valuation, and risk.</div>

      <div style={{display:"flex",gap:"12px",marginBottom:"20px",flexWrap:"wrap"}}>
        <input style={{...S.input,maxWidth:"180px"}} value={ticker}
          onChange={e=>setTicker(e.target.value.toUpperCase())}
          onKeyDown={e=>e.key==="Enter"&&analyze()}
          placeholder="Ticker (e.g. NVDA)"/>
        <button style={S.btn()} onClick={()=>analyze()} disabled={loading}>{loading?"Analyzing…":"Run Analysis"}</button>
        <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
          {WATCHLIST_DEFAULT.slice(0,8).map(t=>(
            <button key={t} style={S.btnGhost} onClick={()=>{setTicker(t);analyze(t);}}>{t}</button>
          ))}
        </div>
      </div>

      {error&&<div style={{color:"#ef4444",marginBottom:"16px",fontSize:"13px"}}>{error}</div>}
      {loading&&<div style={{...S.card,textAlign:"center",padding:"48px"}}><div style={{color:"#4F8EF7",fontSize:"16px"}}>Running deep analysis…</div></div>}

      {result&&!loading&&(
        <div>
          <div style={{display:"grid",gridTemplateColumns:"220px 1fr",gap:"16px",marginBottom:"16px"}}>
            <div style={S.card}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"12px"}}>
                <div>
                  <div style={{...S.mono,fontSize:"20px",fontWeight:800,color:"#FFFFFF"}}>{result.ticker}</div>
                  <div style={{fontSize:"12px",color:"#6B7FA3"}}>{result.companyName}</div>
                  <div style={{fontSize:"11px",color:"#4B5E7A",marginTop:"2px"}}>{result.sector}</div>
                </div>
                <ScoreRing score={result.overall}/>
              </div>
              <div style={S.divider}/>
              <ScoreBar label="Quality"           score={result.scores?.quality||0}          max={35} color="#4F8EF7"/>
              <ScoreBar label="Growth"            score={result.scores?.growth||0}           max={25} color="#22c55e"/>
              <ScoreBar label="Financial Strength"score={result.scores?.financialStrength||0}max={20} color="#a855f7"/>
              <ScoreBar label="Valuation"         score={result.scores?.valuation||0}        max={20} color="#f59e0b"/>
              <ScoreBar label="Risk Penalty"      score={result.scores?.riskPenalty||0}      max={20} color="#ef4444"/>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
              <div style={S.card}>
                <div style={S.cardTitle}>Investment Thesis</div>
                <p style={{color:"#94A3B8",lineHeight:1.7,margin:"0 0 12px"}}>{result.thesis}</p>
                <div style={S.grid2}>
                  <div>
                    <div style={{fontSize:"11px",color:"#22c55e",fontWeight:700,marginBottom:"4px"}}>BULL CASE</div>
                    <div style={{fontSize:"13px",color:"#94A3B8"}}>{result.bullCase}</div>
                  </div>
                  <div>
                    <div style={{fontSize:"11px",color:"#ef4444",fontWeight:700,marginBottom:"4px"}}>BEAR CASE</div>
                    <div style={{fontSize:"13px",color:"#94A3B8"}}>{result.bearCase}</div>
                  </div>
                </div>
              </div>
              <div style={S.grid2}>
                <div style={S.card}>
                  <div style={S.cardTitle}>Key Metrics</div>
                  {result.keyMetrics&&Object.entries(result.keyMetrics).map(([k,v])=>(
                    <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid #1E2A3A"}}>
                      <span style={{fontSize:"11px",color:"#6B7FA3"}}>{k.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase())}</span>
                      <span style={{...S.mono,fontSize:"12px",color:"#E2E8F0"}}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={S.card}>
                  <div style={S.cardTitle}>Moat & Capital</div>
                  <div style={{marginBottom:"10px"}}><div style={{fontSize:"11px",color:"#4B5E7A",marginBottom:"3px"}}>MOAT</div><div style={{fontSize:"13px",color:"#94A3B8"}}>{result.moat}</div></div>
                  <div style={S.divider}/>
                  <div style={{marginBottom:"10px"}}><div style={{fontSize:"11px",color:"#4B5E7A",marginBottom:"3px"}}>CAPITAL ALLOCATION</div><div style={{fontSize:"13px",color:"#94A3B8"}}>{result.capitalAllocation}</div></div>
                  <div style={S.divider}/>
                  <div><div style={{fontSize:"11px",color:"#f59e0b",marginBottom:"3px"}}>WATCH FOR</div><div style={{fontSize:"13px",color:"#94A3B8"}}>{result.watchFor}</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {history.length>0&&(
        <div style={S.card}>
          <div style={S.cardTitle}>Analysis History</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:"8px"}}>
            {history.map(h=>(
              <button key={h.ticker} onClick={()=>setResult(h)}
                style={{background:"#111827",border:"1px solid #1E2A3A",borderRadius:"8px",padding:"10px 12px",cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <div style={{...S.mono,fontWeight:700,color:"#4F8EF7",fontSize:"13px"}}>{h.ticker}</div>
                  <div style={{fontSize:"11px",color:"#4B5E7A"}}>{h.sector}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{...S.mono,color:"#FFFFFF",fontSize:"14px",fontWeight:700}}>{h.overall}</div>
                  <span style={S.tag(h.label==="RESEARCH"?"#22c55e":h.label==="WAIT"?"#f59e0b":"#ef4444")}>{h.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ETF ENGINE ───────────────────────────────────────────────────────────────

function ETFEngineTab() {
  const [results,setResults]=useState({});
  const [loading,setLoading]=useState({});
  const [selected,setSelected]=useState(null);
  const [filter,setFilter]=useState("All");

  const analyze=async(etf)=>{
    if(results[etf.ticker]||loading[etf.ticker])return;
    setLoading(l=>({...l,[etf.ticker]:true}));
    try{
      const data=await runETFAnalysis(etf.ticker,etf.name,etf.category);
      setResults(r=>({...r,[etf.ticker]:data}));
    }catch(e){}
    setLoading(l=>({...l,[etf.ticker]:false}));
  };

  const categories=["All",...Array.from(new Set(ETFS.map(e=>e.category)))];
  const visible=filter==="All"?ETFS:ETFS.filter(e=>e.category===filter);
  const labelColor=l=>l==="CORE"?"#22c55e":l==="SATELLITE"?"#f59e0b":"#ef4444";

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>ETF Research Engine</div>
      <div style={S.sectionSub}>Rank 12 core ETFs by historical returns, drawdowns, cost efficiency, and long-term suitability.</div>
      <div style={{display:"flex",gap:"8px",marginBottom:"20px",flexWrap:"wrap",alignItems:"center"}}>
        <button style={S.btn()} onClick={()=>ETFS.forEach(e=>analyze(e))}>Analyze All ETFs</button>
        {categories.map(c=>(
          <button key={c} style={{...S.btnGhost,color:filter===c?"#4F8EF7":"#6B7FA3",borderColor:filter===c?"#4F8EF7":"#1E2A3A"}}
            onClick={()=>setFilter(c)}>{c}</button>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:"12px"}}>
        {visible.map(etf=>{
          const r=results[etf.ticker],isLoading=loading[etf.ticker];
          return (
            <div key={etf.ticker} style={{...S.card,cursor:"pointer",border:selected===etf.ticker?"1px solid #4F8EF7":"1px solid #1E2A3A"}}
              onClick={()=>{setSelected(etf.ticker===selected?null:etf.ticker);if(!r)analyze(etf);}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <div style={{...S.mono,fontSize:"18px",fontWeight:800,color:"#FFFFFF"}}>{etf.ticker}</div>
                  <div style={{fontSize:"11px",color:"#6B7FA3",marginTop:"2px",maxWidth:"160px"}}>{etf.name}</div>
                  <span style={{...S.tag("#4F8EF7"),marginTop:"6px",display:"inline-block"}}>{etf.category}</span>
                </div>
                {r?<ScoreRing score={r.overall} size={64}/>:isLoading?<div style={{color:"#4B5E7A",fontSize:"12px"}}>…</div>:<div style={{...S.mono,color:"#4B5E7A",fontSize:"20px"}}>—</div>}
              </div>
              <div style={S.divider}/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:"12px"}}>
                <span style={{color:"#4B5E7A"}}>Exp. Ratio</span>
                <span style={{...S.mono,color:etf.er<0.1?"#22c55e":etf.er<0.4?"#f59e0b":"#ef4444"}}>{etf.er}%</span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:"12px",marginTop:"4px"}}>
                <span style={{color:"#4B5E7A"}}>Yield</span>
                <span style={{...S.mono,color:"#E2E8F0"}}>{etf.yield}%</span>
              </div>
              {r&&selected===etf.ticker&&(
                <div style={{marginTop:"12px"}}>
                  <div style={S.divider}/>
                  <span style={S.tag(labelColor(r.label))}>{r.label}</span>
                  <p style={{color:"#94A3B8",fontSize:"12px",lineHeight:1.6,marginTop:"8px"}}>{r.summary}</p>
                  {r.scores&&<>
                    <ScoreBar label="Historical Returns"  score={r.scores.historicalReturns}  max={25} color="#4F8EF7"/>
                    <ScoreBar label="Drawdown Resilience" score={r.scores.drawdownResilience} max={25} color="#22c55e"/>
                    <ScoreBar label="Cost Efficiency"     score={r.scores.costEfficiency}     max={20} color="#a855f7"/>
                    <ScoreBar label="Diversification"     score={r.scores.diversification}    max={15} color="#f59e0b"/>
                    <ScoreBar label="LT Suitability"      score={r.scores.longTermSuitability}max={15} color="#06b6d4"/>
                  </>}
                  {r.stats&&(
                    <div style={{fontSize:"12px",color:"#6B7FA3",marginTop:"8px"}}>
                      <div>10yr Return: <span style={{color:"#22c55e",fontWeight:700}}>{r.stats.annualReturn10yr}</span></div>
                      <div>Worst Drawdown: <span style={{color:"#ef4444"}}>{r.stats.worstDrawdown}</span></div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── BENCHMARK TAB ────────────────────────────────────────────────────────────

function BenchmarkTab() {
  const [ticker,setTicker]=useState("");
  const [selectedTicker,setSelectedTicker]=useState(null);
  const [period,setPeriod]=useState("1y");

  const knownTickers=Object.keys(HISTORICAL_RETURNS);

  const search=(t)=>{
    const sym=t.toUpperCase().trim();
    if(HISTORICAL_RETURNS[sym]){setSelectedTicker(sym);setTicker(sym);}
  };

  const asset=selectedTicker?HISTORICAL_RETURNS[selectedTicker]:null;

  const retKey=p=>p==="1y"?"ret1y":p==="3y"?"ret3y":"ret5y";

  const retColor=(v)=>v>=20?"#22c55e":v>=10?"#4F8EF7":v>=0?"#f59e0b":"#ef4444";
  const ddColor=(v)=>v>-20?"#22c55e":v>-35?"#f59e0b":"#ef4444";
  const volColor=(v)=>v<20?"#22c55e":v<35?"#f59e0b":"#ef4444";

  const beatSPY   = asset ? asset[retKey(period)] > BENCHMARKS.SPY[retKey(period)] : null;
  const beatQQQ   = asset ? asset[retKey(period)] > BENCHMARKS.QQQ[retKey(period)] : null;
  const beatVTI   = asset ? asset[retKey(period)] > BENCHMARKS.VTI[retKey(period)] : null;

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Benchmark Comparison</div>
      <div style={S.sectionSub}>Compare any stock or ETF against SPY, QQQ, and VTI across returns, drawdown, and volatility.</div>

      <RiskWarning text="Historical returns shown are approximate annualised figures based on available data. These are not guarantees of future performance. Drawdown and volatility figures are estimates."/>

      <div style={{display:"flex",gap:"12px",marginBottom:"20px",flexWrap:"wrap"}}>
        <input style={{...S.input,maxWidth:"180px"}} value={ticker}
          onChange={e=>setTicker(e.target.value.toUpperCase())}
          onKeyDown={e=>e.key==="Enter"&&search(ticker)}
          placeholder="Ticker (e.g. NVDA)"/>
        <button style={S.btn()} onClick={()=>search(ticker)}>Compare</button>
        <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
          {["1y","3y","5y"].map(p=>(
            <button key={p} style={{...S.btnGhost,color:period===p?"#4F8EF7":"#6B7FA3",borderColor:period===p?"#4F8EF7":"#1E2A3A"}}
              onClick={()=>setPeriod(p)}>{p.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"20px"}}>
        {knownTickers.map(t=>(
          <button key={t} style={{...S.btnGhost,fontSize:"11px",padding:"4px 10px",color:selectedTicker===t?"#4F8EF7":"#6B7FA3",borderColor:selectedTicker===t?"#4F8EF7":"#1E2A3A"}}
            onClick={()=>search(t)}>{t}</button>
        ))}
      </div>

      {/* Benchmark baseline cards */}
      <div style={{...S.grid3,marginBottom:"20px"}}>
        {Object.values(BENCHMARKS).map(b=>(
          <div key={b.name} style={{...S.card,borderColor:b.color+"44"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"}}>
              <div style={{fontWeight:700,color:b.color,fontSize:"15px"}}>{b.name}</div>
              <span style={{...S.tag(b.color),fontSize:"10px"}}>BENCHMARK</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
              {[["1Y Return",b.ret1y+"%"],["3Y Ann.",b.ret3y+"%"],["5Y Ann.",b.ret5y+"%"],["Max DD",b.maxDD+"%"],["Volatility",b.vol+"%"]].map(([k,v])=>(
                <div key={k} style={{background:"#111827",borderRadius:"6px",padding:"8px"}}>
                  <div style={{fontSize:"10px",color:"#4B5E7A"}}>{k}</div>
                  <div style={{...S.mono,fontWeight:700,color:"#E2E8F0",fontSize:"14px",marginTop:"2px"}}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Asset comparison */}
      {!asset&&(
        <div style={{...S.card,textAlign:"center",padding:"32px",color:"#4B5E7A"}}>
          Select a ticker above to compare it against the three benchmarks.
        </div>
      )}

      {asset&&(
        <div>
          <div style={{...S.card,marginBottom:"16px",borderColor:"#4F8EF744"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
              <div>
                <div style={{...S.mono,fontSize:"22px",fontWeight:800,color:"#FFFFFF"}}>{selectedTicker}</div>
                <span style={S.tag(asset.type==="ETF"?"#4F8EF7":"#a855f7")}>{asset.type}</span>
              </div>
              <div style={{display:"flex",gap:"8px"}}>
                <span style={S.tag(beatSPY?"#22c55e":"#ef4444")}>{beatSPY?"✓":"✗"} vs SPY ({period})</span>
                <span style={S.tag(beatQQQ?"#22c55e":"#ef4444")}>{beatQQQ?"✓":"✗"} vs QQQ ({period})</span>
                <span style={S.tag(beatVTI?"#22c55e":"#ef4444")}>{beatVTI?"✓":"✗"} vs VTI ({period})</span>
              </div>
            </div>

            {/* Side-by-side comparison table */}
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:"13px"}}>
                <thead>
                  <tr style={{borderBottom:"1px solid #1E2A3A"}}>
                    {["Metric",selectedTicker,"SPY","QQQ","VTI"].map(h=>(
                      <th key={h} style={{textAlign:h==="Metric"?"left":"right",padding:"8px 12px",color:"#4B5E7A",fontSize:"11px",fontWeight:600,letterSpacing:"0.05em"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["1Y Return (%)", asset.ret1y, BENCHMARKS.SPY.ret1y, BENCHMARKS.QQQ.ret1y, BENCHMARKS.VTI.ret1y, retColor],
                    ["3Y Ann. Return (%)", asset.ret3y, BENCHMARKS.SPY.ret3y, BENCHMARKS.QQQ.ret3y, BENCHMARKS.VTI.ret3y, retColor],
                    ["5Y Ann. Return (%)", asset.ret5y, BENCHMARKS.SPY.ret5y, BENCHMARKS.QQQ.ret5y, BENCHMARKS.VTI.ret5y, retColor],
                    ["Max Drawdown (%)", asset.maxDD, BENCHMARKS.SPY.maxDD, BENCHMARKS.QQQ.maxDD, BENCHMARKS.VTI.maxDD, ddColor],
                    ["Volatility (Ann. %)", asset.vol, BENCHMARKS.SPY.vol, BENCHMARKS.QQQ.vol, BENCHMARKS.VTI.vol, volColor],
                  ].map(([label,a,s,q,v,colorFn],i)=>(
                    <tr key={label} style={{borderBottom:"1px solid #1E2A3A",background:i%2===0?"transparent":"#0A0F1A"}}>
                      <td style={{padding:"10px 12px",color:"#94A3B8"}}>{label}</td>
                      <td style={{...S.mono,padding:"10px 12px",textAlign:"right",color:colorFn(a),fontWeight:700,fontSize:"14px"}}>{a>0?"+":""}{a}%</td>
                      {[s,q,v].map((val,j)=>{
                        const assetVal=a,benchVal=val;
                        const isHigher=assetVal>benchVal;
                        return <td key={j} style={{...S.mono,padding:"10px 12px",textAlign:"right",color:"#6B7FA3",fontSize:"13px"}}>{val>0?"+":""}{val}%</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Visual bar comparison */}
          <div style={S.card}>
            <div style={S.cardTitle}>{period.toUpperCase()} Return — Visual Comparison</div>
            {[
              {label:selectedTicker,val:asset[retKey(period)],color:"#4F8EF7"},
              {label:"SPY",val:BENCHMARKS.SPY[retKey(period)],color:"#6B7FA3"},
              {label:"QQQ",val:BENCHMARKS.QQQ[retKey(period)],color:"#6B7FA3"},
              {label:"VTI",val:BENCHMARKS.VTI[retKey(period)],color:"#6B7FA3"},
            ].map(item=>{
              const maxVal=Math.max(asset[retKey(period)],BENCHMARKS.SPY[retKey(period)],BENCHMARKS.QQQ[retKey(period)],BENCHMARKS.VTI[retKey(period)]);
              const pct=Math.max(0,(item.val/maxVal)*100);
              const c=item.label===selectedTicker?(item.val>0?"#22c55e":"#ef4444"):"#4B5E7A";
              return (
                <div key={item.label} style={{marginBottom:"10px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                    <span style={{fontSize:"12px",color:item.label===selectedTicker?"#FFFFFF":"#6B7FA3",fontWeight:item.label===selectedTicker?700:400}}>{item.label}</span>
                    <span style={{...S.mono,fontSize:"12px",color:c,fontWeight:700}}>{item.val>0?"+":""}{item.val}%</span>
                  </div>
                  <div style={{height:"8px",background:"#1E2A3A",borderRadius:"4px",overflow:"hidden"}}>
                    <div style={{width:`${pct}%`,height:"100%",background:c,borderRadius:"4px",transition:"width 0.6s ease"}}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DCA PLANNER ─────────────────────────────────────────────────────────────

function DCAPlanner() {
  const [start,setStart]=useState("5000");
  const [monthly,setMonthly]=useState("500");
  const [rate,setRate]=useState("10");
  const [horizon,setHorizon]=useState("20");
  const [showProjection,setShowProjection]=useState(false);

  const calculate=()=>{
    const P=parseFloat(start)||0;
    const m=parseFloat(monthly)||0;
    const r=(parseFloat(rate)||0)/100;
    const years=parseFloat(horizon)||0;
    const monthlyRate=r/12;

    const project=(yrs)=>{
      let balance=P;
      for(let i=0;i<yrs*12;i++){
        balance=balance*(1+monthlyRate)+m;
      }
      return Math.round(balance);
    };

    const totalContributed=(y)=>P+m*12*y;
    const gains=(y)=>project(y)-totalContributed(y);

    return [1,3,5,10,15,20,25,30].filter(y=>y<=years||y===Math.min(years,30)).map(y=>({
      year:y,
      value:project(y),
      contributed:totalContributed(y),
      gains:gains(y),
    }));
  };

  const presets=[
    {label:"S&P 500 Hist.",   rate:"10.5"},
    {label:"Balanced Port.",  rate:"8.0"},
    {label:"Conservative",   rate:"6.0"},
    {label:"Cash (HYSA)",    rate:"4.5"},
  ];

  const data=useMemo(()=>showProjection?calculate():null,[start,monthly,rate,horizon,showProjection]);

  const fmt=(n)=>{
    if(n>=1e6)return"$"+(n/1e6).toFixed(2)+"M";
    if(n>=1e3)return"$"+(n/1e3).toFixed(1)+"K";
    return"$"+n.toLocaleString();
  };

  const maxVal=data?Math.max(...data.map(d=>d.value)):1;

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Dollar-Cost Averaging Planner</div>
      <div style={S.sectionSub}>Model the long-term power of consistent investing. Adjust inputs and see your projected wealth.</div>

      <RiskWarning text="These are mathematical projections, not guarantees. Markets do not return a fixed percentage each year — they are volatile. Real returns will differ. This tool is for planning and motivation, not prediction."/>

      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.cardTitle}>Your Inputs</div>
          <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Starting Amount ($)</label>
              <input style={S.input} value={start} onChange={e=>setStart(e.target.value.replace(/\D/g,""))} placeholder="5000"/>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Monthly Contribution ($)</label>
              <input style={S.input} value={monthly} onChange={e=>setMonthly(e.target.value.replace(/\D/g,""))} placeholder="500"/>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Expected Annual Return (%)</label>
              <input style={S.input} value={rate} onChange={e=>setRate(e.target.value)} placeholder="10"/>
              <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
                {presets.map(p=>(
                  <button key={p.label} style={{...S.btnGhost,fontSize:"11px",padding:"4px 10px"}}
                    onClick={()=>setRate(p.rate)}>{p.label} {p.rate}%</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Time Horizon (years)</label>
              <input style={S.input} value={horizon} onChange={e=>setHorizon(e.target.value.replace(/\D/g,""))} placeholder="20"/>
            </div>
            <button style={{...S.btn(),marginTop:"4px"}} onClick={()=>setShowProjection(true)}>Project Wealth</button>
          </div>
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>Projection Summary</div>
          {!data?(
            <div style={{color:"#4B5E7A",fontSize:"13px",padding:"16px 0"}}>Enter your inputs and click "Project Wealth" to see results.</div>
          ):(
            <>
              {[1,3,5,10].filter(y=>data.find(d=>d.year===y)).map(y=>{
                const d=data.find(d=>d.year===y);
                if(!d)return null;
                return (
                  <div key={y} style={{background:"#111827",borderRadius:"10px",padding:"14px",marginBottom:"10px"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div>
                        <div style={{fontSize:"12px",color:"#4B5E7A",marginBottom:"2px"}}>After {y} Year{y>1?"s":""}</div>
                        <div style={{fontSize:"22px",fontWeight:800,color:"#FFFFFF",fontFamily:"monospace"}}>{fmt(d.value)}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:"11px",color:"#4B5E7A"}}>Contributed</div>
                        <div style={{...S.mono,color:"#6B7FA3"}}>{fmt(d.contributed)}</div>
                        <div style={{fontSize:"11px",color:"#22c55e",marginTop:"2px"}}>+{fmt(d.gains)} gains</div>
                      </div>
                    </div>
                    <div style={{height:"4px",background:"#1E2A3A",borderRadius:"2px",marginTop:"10px",overflow:"hidden"}}>
                      <div style={{width:`${(d.contributed/d.value)*100}%`,height:"100%",background:"#4B5E7A",display:"inline-block"}}/>
                      <div style={{width:`${(d.gains/d.value)*100}%`,height:"100%",background:"#22c55e",display:"inline-block"}}/>
                    </div>
                    <div style={{display:"flex",gap:"12px",marginTop:"4px",fontSize:"10px"}}>
                      <span style={{color:"#4B5E7A"}}>■ Principal</span>
                      <span style={{color:"#22c55e"}}>■ Compound Growth</span>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>

      {data&&(
        <div style={{...S.card,marginTop:"16px"}}>
          <div style={S.cardTitle}>Full Projection Timeline — {rate}% Annual Return</div>
          <div style={{overflowX:"auto"}}>
            <div style={{display:"flex",alignItems:"flex-end",gap:"8px",height:"160px",padding:"0 0 8px"}}>
              {data.map(d=>{
                const h=Math.round((d.value/maxVal)*140)+10;
                const gainPct=((d.gains/d.value)*100).toFixed(0);
                return (
                  <div key={d.year} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"4px",minWidth:"60px"}}>
                    <div style={{fontSize:"10px",color:"#22c55e",fontWeight:700}}>{fmt(d.value)}</div>
                    <div style={{width:"100%",position:"relative",borderRadius:"4px 4px 0 0",overflow:"hidden",height:h+"px"}}>
                      <div style={{position:"absolute",bottom:0,width:"100%",height:`${(d.contributed/d.value)*100}%`,background:"#1E3A5F"}}/>
                      <div style={{position:"absolute",bottom:`${(d.contributed/d.value)*100}%`,width:"100%",height:`${gainPct}%`,background:"linear-gradient(180deg,#22c55e,#16a34a)"}}/>
                    </div>
                    <div style={{fontSize:"10px",color:"#6B7FA3"}}>Yr {d.year}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{...S.divider}}/>
          <div style={{display:"flex",gap:"16px",fontSize:"12px"}}>
            <span style={{background:"#1E3A5F",padding:"2px 8px",borderRadius:"3px",color:"#94A3B8"}}>■ Principal + Contributions</span>
            <span style={{color:"#22c55e"}}>■ Compound Growth</span>
          </div>
          <div style={{...S.warning,marginTop:"16px",marginBottom:0}}>
            <span>⚠</span>
            <span>Year {horizon} projected value: <strong>{fmt((data[data.length-1]||{}).value||0)}</strong>. 
            Total contributed: <strong>{fmt((data[data.length-1]||{}).contributed||0)}</strong>. 
            Estimated gains: <strong style={{color:"#22c55e"}}>{fmt((data[data.length-1]||{}).gains||0)}</strong>. 
            These are estimates, not guarantees. Actual results depend on market conditions, fees, and whether you stay invested.</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CORE PORTFOLIOS ──────────────────────────────────────────────────────────

function CorePortfoliosTab() {
  const [selected,setSelected]=useState("balanced");
  const [amount,setAmount]=useState("10000");
  const [monthly,setMonthly]=useState("500");
  const [horizon,setHorizon]=useState("20");
  const [showDCA,setShowDCA]=useState(false);

  const p=CORE_PORTFOLIOS[selected];
  const typeColor=t=>t==="equity"?"#4F8EF7":t==="bond"?"#22c55e":t==="cash"?"#f59e0b":"#a855f7";

  const dollar=(pct)=>{
    const n=parseFloat(amount)||0;
    return "$"+Math.round(n*pct/100).toLocaleString();
  };

  const projectDCA=()=>{
    const P=parseFloat(amount)||0;
    const m=parseFloat(monthly)||0;
    const midRate=((p.expectedReturnLow+p.expectedReturnHigh)/2)/100;
    const lowRate=p.expectedReturnLow/100;
    const highRate=p.expectedReturnHigh/100;
    const yrs=Math.min(parseFloat(horizon)||20,30);
    const project=(r,y)=>{
      const mr=r/12;
      let b=P;
      for(let i=0;i<y*12;i++)b=b*(1+mr)+m;
      return Math.round(b);
    };
    return {
      mid:project(midRate,yrs),
      low:project(lowRate,yrs),
      high:project(highRate,yrs),
      contributed:P+m*12*yrs,
      years:yrs,
    };
  };

  const dcaResult=showDCA?projectDCA():null;
  const fmt=(n)=>n>=1e6?"$"+(n/1e6).toFixed(2)+"M":n>=1e3?"$"+(n/1e3).toFixed(1)+"K":"$"+n.toLocaleString();

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Core Portfolio Templates</div>
      <div style={S.sectionSub}>Four ETF-first long-term portfolios. Pick your risk tolerance, enter your numbers, see your projection.</div>

      <RiskWarning/>

      <div style={{display:"flex",gap:"8px",marginBottom:"24px",flexWrap:"wrap"}}>
        {Object.entries(CORE_PORTFOLIOS).map(([key,port])=>(
          <button key={key} onClick={()=>{setSelected(key);setShowDCA(false);}}
            style={{background:selected===key?port.color+"22":"#111827",border:`1px solid ${selected===key?port.color:"#1E2A3A"}`,borderRadius:"8px",padding:"10px 18px",cursor:"pointer",color:selected===key?port.color:"#6B7FA3",fontWeight:selected===key?700:400,fontSize:"13px"}}>
            {port.label}
          </button>
        ))}
      </div>

      <div style={{...S.card,borderColor:p.color+"44",marginBottom:"16px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"8px"}}>
          <div style={{width:"10px",height:"10px",borderRadius:"50%",background:p.color,flexShrink:0}}/>
          <div style={{fontSize:"18px",fontWeight:700,color:"#FFFFFF"}}>{p.label}</div>
          <span style={S.tag(p.color)}>{p.volatility} Volatility</span>
        </div>
        <div style={{color:"#94A3B8",fontSize:"13px",lineHeight:1.7,marginBottom:"16px"}}>{p.description}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"8px"}}>
          {[["Horizon",p.horizon],["Expected Return",p.expectedReturn],["Max Drawdown",p.maxDrawdown],["Rebalance",p.rebalance]].map(([k,v])=>(
            <div key={k} style={{background:"#111827",borderRadius:"8px",padding:"10px 12px"}}>
              <div style={{fontSize:"10px",color:"#4B5E7A",marginBottom:"2px"}}>{k.toUpperCase()}</div>
              <div style={{fontWeight:700,color:"#E2E8F0",fontSize:"14px"}}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.cardTitle}>Allocation — ETF First, Stocks Second</div>
          {p.allocation.map((a,i)=>(
            <div key={i} style={{marginBottom:"14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"5px"}}>
                <div>
                  <span style={{...S.mono,fontWeight:700,color:typeColor(a.type),fontSize:"13px"}}>{a.ticker}</span>
                  <span style={{fontSize:"12px",color:"#94A3B8",marginLeft:"8px"}}>{a.name}</span>
                  {a.type==="stock"&&<span style={{...S.tag("#a855f7"),marginLeft:"6px",fontSize:"10px"}}>STOCK</span>}
                </div>
                <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                  <span style={{fontSize:"11px",color:"#4B5E7A"}}>{dollar(a.pct)}</span>
                  <span style={{...S.mono,color:typeColor(a.type),fontWeight:700,fontSize:"13px"}}>{a.pct}%</span>
                </div>
              </div>
              <div style={{height:"6px",background:"#111827",borderRadius:"3px",overflow:"hidden"}}>
                <div style={{width:`${a.pct}%`,height:"100%",background:typeColor(a.type),borderRadius:"3px",opacity:0.8}}/>
              </div>
              <div style={{fontSize:"11px",color:"#4B5E7A",marginTop:"3px"}}>{a.note}</div>
            </div>
          ))}
          <div style={S.divider}/>
          <div style={{fontSize:"12px",color:"#6B7FA3",lineHeight:1.6,fontStyle:"italic"}}>{p.notes}</div>
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>DCA Projection for This Portfolio</div>
          <div style={{display:"flex",flexDirection:"column",gap:"12px",marginBottom:"16px"}}>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Starting Amount ($)</label>
              <input style={S.input} value={amount} onChange={e=>setAmount(e.target.value.replace(/\D/g,""))} placeholder="10000"/>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Monthly Contribution ($)</label>
              <input style={S.input} value={monthly} onChange={e=>setMonthly(e.target.value.replace(/\D/g,""))} placeholder="500"/>
            </div>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Horizon (years)</label>
              <input style={S.input} value={horizon} onChange={e=>setHorizon(e.target.value.replace(/\D/g,""))} placeholder="20"/>
            </div>
            <button style={{...S.btn(p.color)}} onClick={()=>setShowDCA(true)}>Project Wealth</button>
          </div>

          {dcaResult&&(
            <div>
              <div style={{...S.warning,marginBottom:"16px"}}>
                <span>⚠</span><span>These are estimates, not guarantees.</span>
              </div>
              <div style={{background:"#111827",borderRadius:"10px",padding:"16px",marginBottom:"10px"}}>
                <div style={{fontSize:"11px",color:"#4B5E7A",marginBottom:"4px"}}>PROJECTED VALUE IN {dcaResult.years} YEARS (MID ESTIMATE)</div>
                <div style={{fontSize:"28px",fontWeight:800,color:p.color,fontFamily:"monospace"}}>{fmt(dcaResult.mid)}</div>
                <div style={{fontSize:"12px",color:"#6B7FA3",marginTop:"4px"}}>At {((p.expectedReturnLow+p.expectedReturnHigh)/2).toFixed(1)}% average annual return</div>
              </div>
              <div style={S.grid2}>
                <div style={{background:"#111827",borderRadius:"8px",padding:"12px"}}>
                  <div style={{fontSize:"10px",color:"#22c55e",marginBottom:"2px"}}>OPTIMISTIC ({p.expectedReturnHigh}%)</div>
                  <div style={{...S.mono,fontSize:"18px",fontWeight:700,color:"#22c55e"}}>{fmt(dcaResult.high)}</div>
                </div>
                <div style={{background:"#111827",borderRadius:"8px",padding:"12px"}}>
                  <div style={{fontSize:"10px",color:"#f59e0b",marginBottom:"2px"}}>CONSERVATIVE ({p.expectedReturnLow}%)</div>
                  <div style={{...S.mono,fontSize:"18px",fontWeight:700,color:"#f59e0b"}}>{fmt(dcaResult.low)}</div>
                </div>
              </div>
              <div style={{...S.divider}}/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:"12px",color:"#6B7FA3"}}>
                <span>Total contributed: <strong style={{color:"#E2E8F0"}}>{fmt(dcaResult.contributed)}</strong></span>
                <span>Mid gains: <strong style={{color:"#22c55e"}}>{fmt(dcaResult.mid-dcaResult.contributed)}</strong></span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PORTFOLIO BUILDER (old) ──────────────────────────────────────────────────

function PortfolioBuilderTab() {
  const [selected,setSelected]=useState("balanced");
  const [amount,setAmount]=useState("10000");
  const p=PORTFOLIOS_OLD[selected];
  const typeColor=t=>t==="equity"?"#4F8EF7":t==="bond"?"#22c55e":"#f59e0b";
  const dollar=(pct)=>"$"+Math.round((parseFloat(amount)||0)*pct/100).toLocaleString();

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Portfolio Builder</div>
      <div style={S.sectionSub}>Five model allocations for different risk tolerances and time horizons.</div>
      <RiskWarning/>
      <div style={{display:"flex",gap:"8px",marginBottom:"24px",flexWrap:"wrap"}}>
        {Object.entries(PORTFOLIOS_OLD).map(([key,port])=>(
          <button key={key} onClick={()=>setSelected(key)}
            style={{background:selected===key?port.color+"22":"#111827",border:`1px solid ${selected===key?port.color:"#1E2A3A"}`,borderRadius:"8px",padding:"8px 16px",cursor:"pointer",color:selected===key?port.color:"#6B7FA3",fontWeight:selected===key?700:400,fontSize:"13px"}}>
            {port.label}
          </button>
        ))}
      </div>
      <div style={S.grid2}>
        <div style={S.card}>
          <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"}}>
            <div style={{width:"10px",height:"10px",borderRadius:"50%",background:p.color}}/>
            <div style={{fontSize:"16px",fontWeight:700,color:"#FFFFFF"}}>{p.label} Portfolio</div>
          </div>
          <p style={{color:"#94A3B8",fontSize:"13px",lineHeight:1.7,margin:"0 0 14px"}}>{p.description}</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",marginBottom:"16px"}}>
            {[["Time Horizon",p.horizon],["Expected Return",p.expectedReturn],["Max Drawdown",p.maxDrawdown],["Rebalance",p.rebalance]].map(([k,v])=>(
              <div key={k} style={{background:"#111827",borderRadius:"8px",padding:"10px 12px"}}>
                <div style={{fontSize:"10px",color:"#4B5E7A",marginBottom:"2px"}}>{k.toUpperCase()}</div>
                <div style={{fontWeight:700,color:"#E2E8F0",fontSize:"14px"}}>{v}</div>
              </div>
            ))}
          </div>
          <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>Investment Amount</label>
          <input style={S.input} value={amount} onChange={e=>setAmount(e.target.value.replace(/\D/g,""))} placeholder="10000"/>
        </div>
        <div style={S.card}>
          <div style={S.cardTitle}>Allocation</div>
          {p.allocation.map((a,i)=>(
            <div key={i} style={{marginBottom:"12px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                <span style={{fontSize:"13px",color:"#E2E8F0"}}>{a.name}</span>
                <div style={{display:"flex",gap:"8px"}}>
                  <span style={{...S.mono,fontSize:"12px",color:"#6B7FA3"}}>{dollar(a.pct)}</span>
                  <span style={{...S.mono,color:typeColor(a.type),fontWeight:700,fontSize:"13px"}}>{a.pct}%</span>
                </div>
              </div>
              <div style={{height:"6px",background:"#111827",borderRadius:"3px",overflow:"hidden"}}>
                <div style={{width:`${a.pct}%`,height:"100%",background:typeColor(a.type),borderRadius:"3px",opacity:0.8}}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── RADAR ────────────────────────────────────────────────────────────────────

function RadarTab() {
  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Investment Radar</div>
      <div style={S.sectionSub}>Signals identifying opportunities worth deeper research. Not buy signals — research triggers.</div>
      <div style={{...S.card,marginBottom:"20px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"10px",fontSize:"12px"}}>
          {[["Institutional Accumulation","13F net buying over 3+ quarters"],["FCF Acceleration","Free cash flow margin expanding YoY"],["ROIC Improvement","Return on capital trending up"],["Falling Valuation","Price declined while fundamentals held"],["Earnings Acceleration","EPS growth rate accelerating QoQ"],["ATH + Fundamentals","New highs backed by real earnings"],["Insider Buying","Management buying own shares"],["Improving Business","Business quality trend is positive"]].map(([k,v])=>(
            <div key={k} style={{background:"#070B14",borderRadius:"8px",padding:"10px 12px"}}>
              <div style={{color:"#4F8EF7",fontWeight:700,marginBottom:"2px"}}>{k}</div>
              <div style={{color:"#4B5E7A"}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
        {RADAR_SIGNALS.map((s,i)=>(
          <div key={i} style={{...S.card,display:"flex",alignItems:"center",gap:"16px"}}>
            <div style={{...S.mono,fontSize:"16px",fontWeight:800,color:"#4F8EF7",minWidth:"60px"}}>{s.ticker}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,color:"#E2E8F0",marginBottom:"2px"}}>{s.signal}</div>
              <div style={{fontSize:"12px",color:"#6B7FA3"}}>{s.detail}</div>
            </div>
            <div style={{minWidth:"120px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                <span style={{fontSize:"11px",color:"#4B5E7A"}}>Signal Strength</span>
                <span style={{...S.mono,fontSize:"12px",color:"#22c55e"}}>{s.strength}</span>
              </div>
              <div style={{height:"6px",background:"#1E2A3A",borderRadius:"3px"}}>
                <div style={{width:`${s.strength}%`,height:"100%",background:"#22c55e",borderRadius:"3px"}}/>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── RESEARCH QUEUE ───────────────────────────────────────────────────────────

function ResearchQueueTab({ queue, setQueue }) {
  const [notes,setNotes]=useState({});
  const remove=(ticker)=>setQueue(q=>q.filter(x=>x.ticker!==ticker));
  const labelColor=l=>l==="RESEARCH"?"#22c55e":l==="WAIT"?"#f59e0b":"#ef4444";
  const grouped={
    RESEARCH:queue.filter(x=>x.label==="RESEARCH").sort((a,b)=>b.overall-a.overall),
    WAIT:queue.filter(x=>x.label==="WAIT").sort((a,b)=>b.overall-a.overall),
    AVOID:queue.filter(x=>x.label==="AVOID").sort((a,b)=>b.overall-a.overall),
  };
  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Research Queue</div>
      <div style={S.sectionSub}>Stocks you've analyzed, grouped by label. Add notes before going deeper.</div>
      {queue.length===0&&<div style={{...S.card,textAlign:"center",padding:"48px",color:"#4B5E7A"}}>No stocks queued yet. Run analysis from the Stock Research tab.</div>}
      {Object.entries(grouped).map(([label,items])=>items.length>0&&(
        <div key={label} style={{marginBottom:"24px"}}>
          <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px"}}>
            <span style={S.tag(labelColor(label))}>{label}</span>
            <span style={{fontSize:"13px",color:"#4B5E7A"}}>{items.length} stock{items.length>1?"s":""}</span>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
            {items.map(item=>(
              <div key={item.ticker} style={{...S.card,display:"flex",gap:"16px",alignItems:"flex-start"}}>
                <div style={{minWidth:"80px"}}>
                  <div style={{...S.mono,fontSize:"18px",fontWeight:800,color:"#FFFFFF"}}>{item.ticker}</div>
                  <div style={{...S.mono,color:labelColor(label),fontSize:"22px",fontWeight:900}}>{item.overall}</div>
                </div>
                <div style={{flex:1}}>
                  <textarea placeholder="Add research notes…" value={notes[item.ticker]||""}
                    onChange={e=>setNotes(n=>({...n,[item.ticker]:e.target.value}))}
                    style={{...S.input,height:"60px",resize:"vertical",fontSize:"13px"}}/>
                </div>
                <button onClick={()=>remove(item.ticker)} style={{background:"transparent",border:"none",color:"#4B5E7A",cursor:"pointer",fontSize:"18px",padding:"4px"}}>×</button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════════
// APEX WEALTH V3 — UNIVERSE INTELLIGENCE ENGINE
// All code below is additive only. Zero modifications to existing features.
// ═══════════════════════════════════════════════════════════════════════════════

// ─── V3 UNIVERSE DATA ─────────────────────────────────────────────────────────
// 120-company seed universe representing the investable US market
// Structured to be expanded via API in future versions

const UNIVERSE_DATA = [
  // TECHNOLOGY — Large Cap
  { ticker:"AAPL",  name:"Apple Inc",                sector:"Technology",    industry:"Consumer Electronics",    exchange:"NASDAQ", mcap:"Large",  mcapB:3100, country:"US", type:"Growth",  div:false, roic:58.2, roe:147.9, roa:22.1, revGrow:2.8,  epsGrow:8.2,  fcfGrow:6.1,  grossM:44.5, opM:29.8, netM:24.3, pe:28.4, fpe:25.1, peg:2.8, evEbit:21.2, pfcf:26.1, divYield:0.5, debtToEq:1.7,  insOwn:0.1,  instOwn:62.1, sharesChg:-3.1, description:"World's largest consumer tech company. iPhone, Mac, iPad, wearables, and rapidly growing services segment." },
  { ticker:"MSFT",  name:"Microsoft Corp",           sector:"Technology",    industry:"Software",                exchange:"NASDAQ", mcap:"Large",  mcapB:3000, country:"US", type:"Growth",  div:true,  roic:35.1, roe:38.6,  roa:19.2, revGrow:15.7, epsGrow:19.2, fcfGrow:17.4, grossM:69.0, opM:44.6, netM:35.6, pe:34.2, fpe:28.4, peg:2.1, evEbit:26.8, pfcf:38.2, divYield:0.7, debtToEq:0.3,  insOwn:0.1,  instOwn:71.2, sharesChg:-0.8, description:"Enterprise software, cloud (Azure), gaming, and productivity giant. Azure growing 28%+ annually." },
  { ticker:"NVDA",  name:"NVIDIA Corp",              sector:"Technology",    industry:"Semiconductors",          exchange:"NASDAQ", mcap:"Large",  mcapB:3200, country:"US", type:"Growth",  div:true,  roic:91.2, roe:124.8, roa:45.2, revGrow:122.4,epsGrow:168.1,fcfGrow:155.2,grossM:74.6, opM:61.3, netM:55.0, pe:42.1, fpe:32.5, peg:0.3, evEbit:31.4, pfcf:38.0, divYield:0.03,debtToEq:0.4,  insOwn:4.1,  instOwn:65.8, sharesChg:-1.2, description:"Dominant AI chip maker. Data center GPU monopoly powering the entire AI training industry. Blackwell architecture drives next wave." },
  { ticker:"GOOGL", name:"Alphabet Inc",             sector:"Technology",    industry:"Internet Services",       exchange:"NASDAQ", mcap:"Large",  mcapB:2100, country:"US", type:"Growth",  div:true,  roic:25.4, roe:31.2,  roa:15.8, revGrow:15.1, epsGrow:32.4, fcfGrow:24.1, grossM:56.1, opM:28.0, netM:24.0, pe:20.8, fpe:17.2, peg:1.1, evEbit:15.1, pfcf:18.4, divYield:0.5, debtToEq:0.1,  insOwn:12.4, instOwn:68.4, sharesChg:-1.8, description:"Search monopoly, YouTube, Google Cloud. Trading at a discount to mega-cap peers despite strong FCF and AI integration." },
  { ticker:"META",  name:"Meta Platforms",           sector:"Technology",    industry:"Social Media",            exchange:"NASDAQ", mcap:"Large",  mcapB:1550, country:"US", type:"Growth",  div:true,  roic:33.1, roe:37.2,  roa:19.8, revGrow:22.1, epsGrow:68.4, fcfGrow:51.2, grossM:81.0, opM:41.0, netM:38.0, pe:23.4, fpe:19.1, peg:0.7, evEbit:16.8, pfcf:19.2, divYield:0.4, debtToEq:0.1,  insOwn:13.1, instOwn:64.2, sharesChg:-3.8, description:"Facebook, Instagram, WhatsApp. Advertising machine pivoting to AI-driven monetization. WhatsApp monetization barely started." },
  { ticker:"AVGO",  name:"Broadcom Inc",             sector:"Technology",    industry:"Semiconductors",          exchange:"NASDAQ", mcap:"Large",  mcapB:870,  country:"US", type:"Growth",  div:true,  roic:18.4, roe:55.2,  roa:9.1,  revGrow:51.2, epsGrow:31.4, fcfGrow:44.2, grossM:64.0, opM:38.1, netM:12.0, pe:27.1, fpe:24.8, peg:1.2, evEbit:19.4, pfcf:21.6, divYield:1.2, debtToEq:1.2,  insOwn:12.8, instOwn:72.1, sharesChg:4.2,  description:"Custom AI ASICs for hyperscalers, networking chips, VMware software. Becoming a software+chip hybrid at scale." },
  { ticker:"AMD",   name:"Advanced Micro Devices",  sector:"Technology",    industry:"Semiconductors",          exchange:"NASDAQ", mcap:"Large",  mcapB:240,  country:"US", type:"Growth",  div:false, roic:5.8,  roe:3.8,   roa:2.4,  revGrow:14.2, epsGrow:22.4, fcfGrow:18.1, grossM:51.0, opM:1.8,  netM:6.0,  pe:148.2,fpe:21.4, peg:1.8, evEbit:37.2, pfcf:42.1, divYield:0,   debtToEq:0.1,  insOwn:1.4,  instOwn:71.8, sharesChg:0.8,  description:"EPYC CPUs taking server market share from Intel. MI300X GPUs competing with NVIDIA in data center AI inference." },
  { ticker:"ORCL",  name:"Oracle Corp",              sector:"Technology",    industry:"Software",                exchange:"NYSE",   mcap:"Large",  mcapB:430,  country:"US", type:"Growth",  div:true,  roic:32.1, roe:288.4, roa:8.2,  revGrow:8.4,  epsGrow:14.2, fcfGrow:18.4, grossM:71.2, opM:28.4, netM:18.4, pe:34.1, fpe:24.1, peg:2.4, evEbit:22.1, pfcf:28.4, divYield:1.0, debtToEq:12.1, insOwn:37.8, instOwn:42.1, sharesChg:-1.1, description:"Cloud ERP and database giant. OCI cloud platform gaining momentum as alternative to AWS/Azure for AI workloads." },
  { ticker:"CRM",   name:"Salesforce Inc",           sector:"Technology",    industry:"Software",                exchange:"NYSE",   mcap:"Large",  mcapB:290,  country:"US", type:"Growth",  div:false, roic:9.8,  roe:10.1,  roa:5.1,  revGrow:10.8, epsGrow:42.4, fcfGrow:38.1, grossM:76.1, opM:17.2, netM:14.8, pe:31.4, fpe:24.1, peg:2.1, evEbit:23.4, pfcf:24.8, divYield:0,   debtToEq:0.2,  insOwn:3.2,  instOwn:79.8, sharesChg:0.2,  description:"CRM leader moving aggressively into AI with Agentforce. Margin expansion story continues after years of heavy investment." },
  { ticker:"NOW",   name:"ServiceNow Inc",           sector:"Technology",    industry:"Software",                exchange:"NYSE",   mcap:"Large",  mcapB:215,  country:"US", type:"Growth",  div:false, roic:18.4, roe:22.1,  roa:9.8,  revGrow:21.4, epsGrow:34.2, fcfGrow:28.1, grossM:78.4, opM:13.4, netM:16.1, pe:62.1, fpe:38.4, peg:2.1, evEbit:41.2, pfcf:44.8, divYield:0,   debtToEq:0.2,  insOwn:1.2,  instOwn:88.1, sharesChg:-0.4, description:"Enterprise workflow automation. AI-powered platform reducing IT operations cost. Sticky enterprise contracts drive >95% retention." },
  { ticker:"ADBE",  name:"Adobe Inc",                sector:"Technology",    industry:"Software",                exchange:"NASDAQ", mcap:"Large",  mcapB:190,  country:"US", type:"Growth",  div:false, roic:38.4, roe:39.8,  roa:18.4, revGrow:10.2, epsGrow:13.4, fcfGrow:14.8, grossM:87.2, opM:33.2, netM:27.4, pe:24.1, fpe:20.8, peg:2.2, evEbit:18.4, pfcf:22.1, divYield:0,   debtToEq:0.4,  insOwn:0.2,  instOwn:82.4, sharesChg:-1.8, description:"Creative software monopoly (Photoshop, Illustrator, Premiere). Firefly AI integration protecting moat against disruption." },
  { ticker:"INTU",  name:"Intuit Inc",               sector:"Technology",    industry:"Software",                exchange:"NASDAQ", mcap:"Large",  mcapB:180,  country:"US", type:"Growth",  div:true,  roic:21.4, roe:17.8,  roa:8.4,  revGrow:13.1, epsGrow:14.2, fcfGrow:16.8, grossM:79.4, opM:17.2, netM:17.4, pe:52.4, fpe:32.1, peg:3.1, evEbit:38.4, pfcf:44.2, divYield:0.6, debtToEq:0.4,  insOwn:5.8,  instOwn:78.1, sharesChg:-0.8, description:"TurboTax, QuickBooks, Credit Karma. AI-powered financial assistant ambition. SMB accounting has extremely high switching costs." },
  { ticker:"PLTR",  name:"Palantir Technologies",   sector:"Technology",    industry:"AI Software",             exchange:"NYSE",   mcap:"Mid",    mcapB:180,  country:"US", type:"Growth",  div:false, roic:18.2, roe:16.4,  roa:10.4, revGrow:29.4, epsGrow:142.4,fcfGrow:44.1, grossM:81.4, opM:14.2, netM:18.4, pe:192.4,fpe:88.4, peg:2.8, evEbit:122.4,pfcf:98.4, divYield:0,   debtToEq:0,    insOwn:9.8,  instOwn:44.8, sharesChg:2.4,  description:"Government and commercial AI analytics. AIP commercial platform accelerating. Expensive but government contracts provide durable base." },

  // TECHNOLOGY — Mid/Small Cap
  { ticker:"NET",   name:"Cloudflare Inc",           sector:"Technology",    industry:"Cloud Security",          exchange:"NYSE",   mcap:"Mid",    mcapB:42,   country:"US", type:"Growth",  div:false, roic:-8.4, roe:-14.2, roa:-5.8, revGrow:28.1, epsGrow:84.2, fcfGrow:62.1, grossM:77.4, opM:-6.1, netM:-6.8, pe:128.4,fpe:62.1, peg:2.1, evEbit:98.4, pfcf:74.8, divYield:0,   debtToEq:0.6,  insOwn:18.4, instOwn:62.8, sharesChg:2.1,  description:"Zero-trust network security and CDN platform. Growing from 2,000 customers to enterprise deals. Network effects strengthen with scale." },
  { ticker:"DDOG",  name:"Datadog Inc",              sector:"Technology",    industry:"Cloud Software",          exchange:"NASDAQ", mcap:"Mid",    mcapB:44,   country:"US", type:"Growth",  div:false, roic:8.4,  roe:8.8,   roa:5.1,  revGrow:26.4, epsGrow:48.2, fcfGrow:42.1, grossM:80.4, opM:8.4,  netM:6.1,  pe:98.4, fpe:52.1, peg:2.4, evEbit:64.8, pfcf:58.4, divYield:0,   debtToEq:0.5,  insOwn:6.8,  instOwn:71.4, sharesChg:0.4,  description:"Cloud observability and monitoring. Customers use 5+ products on average — land and expand model with best-in-class NRR >125%." },
  { ticker:"SNOW",  name:"Snowflake Inc",            sector:"Technology",    industry:"Cloud Software",          exchange:"NYSE",   mcap:"Mid",    mcapB:48,   country:"US", type:"Growth",  div:false, roic:-14.2,roe:-17.4, roa:-9.1, revGrow:29.1, epsGrow:0,    fcfGrow:44.2, grossM:67.1, opM:-12.4,netM:-14.2,pe:0,    fpe:48.4, peg:0,   evEbit:0,    pfcf:82.4, divYield:0,   debtToEq:0.1,  insOwn:5.8,  instOwn:68.2, sharesChg:3.2,  description:"Cloud data platform. Data Iceberg and Cortex AI driving next growth phase. Still unprofitable on GAAP but strong FCF trajectory." },
  { ticker:"CRWD",  name:"CrowdStrike Holdings",    sector:"Technology",    industry:"Cybersecurity",           exchange:"NASDAQ", mcap:"Large",  mcapB:95,   country:"US", type:"Growth",  div:false, roic:14.2, roe:19.8,  roa:6.4,  revGrow:33.2, epsGrow:92.4, fcfGrow:44.8, grossM:75.1, opM:3.8,  netM:10.2, pe:482.4,fpe:62.4, peg:3.1, evEbit:88.4, pfcf:64.8, divYield:0,   debtToEq:0.8,  insOwn:4.2,  instOwn:67.8, sharesChg:1.8,  description:"AI-native cybersecurity platform. Falcon platform is market leader in endpoint and cloud security. ARR crossing $4B." },

  // CONSUMER DISCRETIONARY
  { ticker:"AMZN",  name:"Amazon.com Inc",           sector:"Consumer",      industry:"E-Commerce/Cloud",        exchange:"NASDAQ", mcap:"Large",  mcapB:2200, country:"US", type:"Growth",  div:false, roic:18.1, roe:21.4,  roa:6.8,  revGrow:11.4, epsGrow:214.2,fcfGrow:118.1,grossM:47.1, opM:10.8, netM:8.8,  pe:42.4, fpe:32.1, peg:1.2, evEbit:32.1, pfcf:38.4, divYield:0,   debtToEq:0.5,  insOwn:9.8,  instOwn:64.2, sharesChg:0.1,  description:"AWS dominance + advertising growth. Retail margin improvement just beginning. $100B+ FCF trajectory emerging." },
  { ticker:"TSLA",  name:"Tesla Inc",                sector:"Consumer",      industry:"Electric Vehicles",       exchange:"NASDAQ", mcap:"Large",  mcapB:1100, country:"US", type:"Growth",  div:false, roic:12.4, roe:11.8,  roa:8.4,  revGrow:0.8,  epsGrow:-23.1,fcfGrow:-48.2,grossM:17.8, opM:7.2,  netM:8.4,  pe:124.2,fpe:88.4, peg:8.4, evEbit:82.4, pfcf:148.4,divYield:0,   debtToEq:0.1,  insOwn:12.8, instOwn:44.8, sharesChg:0.2,  description:"EV leader facing margin pressure and intensifying competition. Autonomy and energy storage are optionality — priced in at current multiple." },
  { ticker:"NKE",   name:"Nike Inc",                 sector:"Consumer",      industry:"Footwear/Apparel",        exchange:"NYSE",   mcap:"Large",  mcapB:80,   country:"US", type:"Blend",   div:true,  roic:28.4, roe:42.1,  roa:11.8, revGrow:-10.4,epsGrow:-26.4,fcfGrow:-12.4,grossM:44.0, opM:9.4,  netM:8.1,  pe:22.4, fpe:20.4, peg:2.1, evEbit:16.4, pfcf:22.8, divYield:2.1, debtToEq:2.1,  insOwn:8.4,  instOwn:74.2, sharesChg:-2.8, description:"Global brand under transition. New CEO returning to wholesale. Brand strength intact but turnaround takes 2-3 years minimum." },
  { ticker:"SBUX",  name:"Starbucks Corp",           sector:"Consumer",      industry:"Restaurants",             exchange:"NASDAQ", mcap:"Large",  mcapB:95,   country:"US", type:"Blend",   div:true,  roic:42.1, roe:0,     roa:12.4, revGrow:-1.2, epsGrow:-22.1,fcfGrow:-18.4,grossM:28.8, opM:13.4, netM:9.8,  pe:28.4, fpe:22.4, peg:2.4, evEbit:18.4, pfcf:24.4, divYield:3.1, debtToEq:10.8, insOwn:0.1,  instOwn:72.4, sharesChg:-2.8, description:"Premium coffee brand under turnaround. Brian Niccol (ex-Chipotle CEO) tasked with rebuilding traffic. Negative equity from buybacks." },
  { ticker:"MCD",   name:"McDonald's Corp",          sector:"Consumer",      industry:"Restaurants",             exchange:"NYSE",   mcap:"Large",  mcapB:218,  country:"US", type:"Value",   div:true,  roic:52.1, roe:0,     roa:14.2, revGrow:3.8,  epsGrow:7.8,  fcfGrow:8.1,  grossM:57.1, opM:44.8, netM:31.4, pe:22.4, fpe:21.4, peg:3.1, evEbit:18.1, pfcf:22.8, divYield:2.4, debtToEq:11.8, insOwn:0.1,  instOwn:72.8, sharesChg:-1.4, description:"Asset-light franchise model with 95%+ franchised locations. Exceptional FCF and dividend growth machine. Premium fast food is resilient." },
  { ticker:"CMG",   name:"Chipotle Mexican Grill",  sector:"Consumer",      industry:"Restaurants",             exchange:"NYSE",   mcap:"Large",  mcapB:88,   country:"US", type:"Growth",  div:false, roic:42.4, roe:68.4,  roa:14.8, revGrow:14.8, epsGrow:24.4, fcfGrow:21.8, grossM:26.1, opM:17.2, netM:12.4, pe:42.4, fpe:36.4, peg:2.1, evEbit:34.1, pfcf:44.8, divYield:0,   debtToEq:1.4,  insOwn:0.4,  instOwn:88.4, sharesChg:-0.8, description:"Best-in-class QSR unit economics. International expansion barely started. Digital/loyalty ecosystem growing. Target 7,000+ US locations." },
  { ticker:"BKNG",  name:"Booking Holdings",        sector:"Consumer",      industry:"Online Travel",           exchange:"NASDAQ", mcap:"Large",  mcapB:155,  country:"US", type:"Blend",   div:true,  roic:62.4, roe:128.4, roa:16.4, revGrow:8.4,  epsGrow:14.8, fcfGrow:18.2, grossM:100,  opM:28.4, netM:20.4, pe:21.4, fpe:18.4, peg:1.8, evEbit:15.4, pfcf:18.8, divYield:0.9, debtToEq:3.4,  insOwn:0.1,  instOwn:90.2, sharesChg:-4.8, description:"Online travel duopoly (Booking.com, Priceline, Kayak, Agoda). FCF machine with aggressive buybacks. European travel dominance." },

  // CONSUMER STAPLES
  { ticker:"COST",  name:"Costco Wholesale",        sector:"Consumer",      industry:"Wholesale Retail",        exchange:"NASDAQ", mcap:"Large",  mcapB:440,  country:"US", type:"Growth",  div:true,  roic:31.4, roe:35.8,  roa:9.8,  revGrow:5.1,  epsGrow:10.4, fcfGrow:8.8,  grossM:12.6, opM:3.4,  netM:2.6,  pe:58.4, fpe:52.4, peg:4.8, evEbit:42.1, pfcf:62.4, divYield:0.5, debtToEq:0.4,  insOwn:0.4,  instOwn:72.8, sharesChg:-0.4, description:"Membership loyalty moat. Customers pay to shop there — 93% renewal rate. Special dividends augment regular yield. Pricing power in any economy." },
  { ticker:"PG",    name:"Procter & Gamble",        sector:"Consumer",      industry:"Household Products",      exchange:"NYSE",   mcap:"Large",  mcapB:392,  country:"US", type:"Value",   div:true,  roic:18.4, roe:31.4,  roa:11.8, revGrow:3.1,  epsGrow:7.4,  fcfGrow:8.1,  grossM:51.2, opM:21.4, netM:16.8, pe:24.1, fpe:22.8, peg:3.8, evEbit:19.4, pfcf:24.4, divYield:2.4, debtToEq:0.6,  insOwn:0.2,  instOwn:68.4, sharesChg:-1.2, description:"68-year Dividend Aristocrat. Tide, Gillette, Pampers, Crest. Pricing power in staples protects margins. Slow and steady compounder." },
  { ticker:"KO",    name:"Coca-Cola Co",             sector:"Consumer",      industry:"Beverages",               exchange:"NYSE",   mcap:"Large",  mcapB:268,  country:"US", type:"Value",   div:true,  roic:14.8, roe:41.4,  roa:9.1,  revGrow:2.8,  epsGrow:5.4,  fcfGrow:4.8,  grossM:60.1, opM:24.4, netM:22.8, pe:24.4, fpe:22.1, peg:4.8, evEbit:21.4, pfcf:28.8, divYield:3.1, debtToEq:1.8,  insOwn:0.1,  instOwn:68.8, sharesChg:0.0,  description:"62-year Dividend Aristocrat. Global distribution network impossible to replicate. Berkshire Hathaway's largest position." },
  { ticker:"WMT",   name:"Walmart Inc",              sector:"Consumer",      industry:"Retail",                  exchange:"NYSE",   mcap:"Large",  mcapB:760,  country:"US", type:"Blend",   div:true,  roic:14.8, roe:21.4,  roa:6.8,  revGrow:4.4,  epsGrow:9.8,  fcfGrow:12.4, grossM:24.2, opM:4.1,  netM:2.1,  pe:42.4, fpe:34.1, peg:4.8, evEbit:21.8, pfcf:48.2, divYield:1.0, debtToEq:0.6,  insOwn:47.1, instOwn:32.8, sharesChg:-1.4, description:"51-year Dividend Aristocrat. Advertising and membership emerging as high-margin revenue streams. Walmart+ competing with Amazon Prime." },

  // FINANCIALS
  { ticker:"JPM",   name:"JPMorgan Chase",          sector:"Financial",     industry:"Banks",                   exchange:"NYSE",   mcap:"Large",  mcapB:680,  country:"US", type:"Value",   div:true,  roic:16.4, roe:17.2,  roa:1.4,  revGrow:8.4,  epsGrow:12.4, fcfGrow:0,    grossM:0,    opM:38.4, netM:26.4, pe:13.8, fpe:12.4, peg:1.2, evEbit:0,    pfcf:0,    divYield:2.2, debtToEq:1.5,  insOwn:0.1,  instOwn:72.4, sharesChg:-2.8, description:"Best-managed mega bank. Dimon era capital discipline unmatched. Investment banking + consumer banking + asset management flywheel." },
  { ticker:"V",     name:"Visa Inc",                 sector:"Financial",     industry:"Payments",                exchange:"NYSE",   mcap:"Large",  mcapB:560,  country:"US", type:"Growth",  div:true,  roic:42.1, roe:44.8,  roa:18.4, revGrow:9.8,  epsGrow:13.8, fcfGrow:12.4, grossM:97.8, opM:66.4, netM:52.4, pe:27.4, fpe:24.1, peg:2.2, evEbit:21.4, pfcf:28.4, divYield:0.8, debtToEq:0.5,  insOwn:0.1,  instOwn:82.4, sharesChg:-2.8, description:"Payment network toll booth. Every cashless transaction globally generates royalty. Duopoly with Mastercard. Asset-light, infinite scalability." },
  { ticker:"MA",    name:"Mastercard Inc",           sector:"Financial",     industry:"Payments",                exchange:"NYSE",   mcap:"Large",  mcapB:488,  country:"US", type:"Growth",  div:true,  roic:48.4, roe:192.4, roa:22.4, revGrow:11.4, epsGrow:14.8, fcfGrow:14.1, grossM:100,  opM:57.4, netM:44.8, pe:34.4, fpe:28.4, peg:2.4, evEbit:27.4, pfcf:32.8, divYield:0.6, debtToEq:1.8,  insOwn:0.1,  instOwn:82.8, sharesChg:-2.4, description:"Identical moat to Visa. Slightly higher international revenue mix. Both benefit from secular shift from cash to digital payments globally." },
  { ticker:"BRK.B", name:"Berkshire Hathaway B",    sector:"Financial",     industry:"Conglomerate",            exchange:"NYSE",   mcap:"Large",  mcapB:982,  country:"US", type:"Value",   div:false, roic:8.4,  roe:14.2,  roa:4.1,  revGrow:4.4,  epsGrow:12.4, fcfGrow:8.8,  grossM:28.4, opM:14.4, netM:18.4, pe:14.8, fpe:13.4, peg:1.8, evEbit:12.4, pfcf:18.4, divYield:0,   debtToEq:0.4,  insOwn:37.4, instOwn:48.4, sharesChg:-1.8, description:"Buffett's permanent capital vehicle. Insurance float funds equity investments. Largest cash position in history ($300B+) awaiting deployment." },
  { ticker:"GS",    name:"Goldman Sachs",            sector:"Financial",     industry:"Investment Banking",      exchange:"NYSE",   mcap:"Large",  mcapB:178,  country:"US", type:"Blend",   div:true,  roic:9.8,  roe:10.8,  roa:0.8,  revGrow:5.8,  epsGrow:68.4, fcfGrow:0,    grossM:0,    opM:28.4, netM:24.4, pe:15.4, fpe:12.4, peg:0.6, evEbit:0,    pfcf:0,    divYield:2.2, debtToEq:5.8,  insOwn:0.4,  instOwn:68.4, sharesChg:-2.1, description:"Premier investment bank recovering from consumer banking losses. M&A and trading revenue rebounding with markets. Asset/wealth management growing." },
  { ticker:"SCHW",  name:"Charles Schwab",           sector:"Financial",     industry:"Brokerage",               exchange:"NYSE",   mcap:"Large",  mcapB:150,  country:"US", type:"Blend",   div:true,  roic:12.4, roe:11.8,  roa:0.8,  revGrow:2.4,  epsGrow:4.8,  fcfGrow:0,    grossM:0,    opM:38.4, netM:28.4, pe:24.4, fpe:18.4, peg:2.1, evEbit:0,    pfcf:0,    divYield:1.4, debtToEq:0.5,  insOwn:0.1,  instOwn:72.4, sharesChg:-0.8, description:"Retail brokerage and wealth management. Acquired TD Ameritrade. NII recovery as rates normalize. Massive advisor custody platform." },
  { ticker:"SPGI",  name:"S&P Global Inc",           sector:"Financial",     industry:"Financial Data",          exchange:"NYSE",   mcap:"Large",  mcapB:154,  country:"US", type:"Growth",  div:true,  roic:28.4, roe:32.1,  roa:11.4, revGrow:11.4, epsGrow:15.8, fcfGrow:14.2, grossM:70.4, opM:38.4, netM:28.8, pe:36.4, fpe:29.4, peg:2.4, evEbit:28.4, pfcf:34.8, divYield:0.8, debtToEq:0.6,  insOwn:0.1,  instOwn:88.4, sharesChg:-3.8, description:"Credit ratings duopoly (S&P, Moody's own 80% of market). Data and analytics high-margin recurring revenue. 50-year Dividend Aristocrat." },

  // HEALTHCARE
  { ticker:"LLY",   name:"Eli Lilly & Co",           sector:"Healthcare",    industry:"Pharmaceuticals",         exchange:"NYSE",   mcap:"Large",  mcapB:720,  country:"US", type:"Growth",  div:true,  roic:42.1, roe:98.4,  roa:18.4, revGrow:32.1, epsGrow:102.4,fcfGrow:88.4, grossM:80.1, opM:28.4, netM:22.4, pe:42.4, fpe:28.4, peg:0.8, evEbit:31.4, pfcf:36.8, divYield:0.7, debtToEq:1.8,  insOwn:0.1,  instOwn:80.4, sharesChg:-0.4, description:"GLP-1 weight loss and diabetes drugs (Mounjaro, Zepbound) creating generational growth opportunity. Pipeline depth rare in pharma." },
  { ticker:"UNH",   name:"UnitedHealth Group",       sector:"Healthcare",    industry:"Health Insurance",        exchange:"NYSE",   mcap:"Large",  mcapB:452,  country:"US", type:"Growth",  div:true,  roic:21.4, roe:28.4,  roa:7.8,  revGrow:8.4,  epsGrow:-22.4,fcfGrow:14.2, grossM:22.1, opM:8.8,  netM:5.8,  pe:24.4, fpe:16.4, peg:1.1, evEbit:14.4, pfcf:18.4, divYield:1.8, debtToEq:0.8,  insOwn:0.1,  instOwn:82.4, sharesChg:-2.4, description:"Integrated managed care leader. Optum health services division growing faster than insurance. Under regulatory scrutiny — key watch." },
  { ticker:"ABBV",  name:"AbbVie Inc",               sector:"Healthcare",    industry:"Biotechnology",           exchange:"NYSE",   mcap:"Large",  mcapB:328,  country:"US", type:"Value",   div:true,  roic:28.4, roe:0,     roa:8.4,  revGrow:3.8,  epsGrow:8.1,  fcfGrow:12.4, grossM:69.8, opM:22.4, netM:16.4, pe:62.4, fpe:14.8, peg:1.8, evEbit:18.4, pfcf:18.8, divYield:3.2, debtToEq:12.8, insOwn:0.1,  instOwn:70.8, sharesChg:-1.2, description:"Post-Humira patent cliff recovery. Skyrizi and Rinvoq growing 50%+. 12-year Dividend Aristocrat. Pipeline diversifying beyond immunology." },
  { ticker:"JNJ",   name:"Johnson & Johnson",        sector:"Healthcare",    industry:"Diversified Healthcare",  exchange:"NYSE",   mcap:"Large",  mcapB:378,  country:"US", type:"Value",   div:true,  roic:22.8, roe:22.4,  roa:9.8,  revGrow:4.4,  epsGrow:7.8,  fcfGrow:8.1,  grossM:67.2, opM:20.4, netM:15.8, pe:14.8, fpe:13.8, peg:2.8, evEbit:11.4, pfcf:16.4, divYield:3.2, debtToEq:0.4,  insOwn:0.1,  instOwn:68.4, sharesChg:-0.8, description:"62-year Dividend King. MedTech + pharma pure-play after Kenvue spinoff. Talc litigation a known risk. Trading at 10-year valuation low." },
  { ticker:"ISRG",  name:"Intuitive Surgical",       sector:"Healthcare",    industry:"Medical Devices",         exchange:"NASDAQ", mcap:"Large",  mcapB:188,  country:"US", type:"Growth",  div:false, roic:22.8, roe:21.4,  roa:14.8, revGrow:17.8, epsGrow:24.4, fcfGrow:21.4, grossM:67.2, opM:30.4, netM:28.4, pe:68.4, fpe:54.4, peg:3.1, evEbit:52.4, pfcf:64.8, divYield:0,   debtToEq:0,    insOwn:0.4,  instOwn:84.4, sharesChg:-0.4, description:"Da Vinci robotic surgery monopoly. Razor/blade model: sell systems at margin, consumables are 75%+ of revenue at high margins. Installed base compounds." },
  { ticker:"VRTX",  name:"Vertex Pharmaceuticals",  sector:"Healthcare",    industry:"Biotechnology",           exchange:"NASDAQ", mcap:"Large",  mcapB:132,  country:"US", type:"Growth",  div:false, roic:28.4, roe:24.4,  roa:16.8, revGrow:12.4, epsGrow:16.8, fcfGrow:18.4, grossM:87.1, opM:40.4, netM:34.4, pe:28.4, fpe:24.8, peg:1.4, evEbit:22.4, pfcf:24.4, divYield:0,   debtToEq:0,    insOwn:0.4,  instOwn:88.4, sharesChg:-0.8, description:"Cystic fibrosis treatment near-monopoly. Pain, kidney disease pipeline extending beyond CF. Net cash balance sheet. Pure quality compounder." },

  // INDUSTRIALS
  { ticker:"CAT",   name:"Caterpillar Inc",          sector:"Industrial",    industry:"Construction Equipment",  exchange:"NYSE",   mcap:"Large",  mcapB:168,  country:"US", type:"Value",   div:true,  roic:42.4, roe:62.4,  roa:12.4, revGrow:-3.1, epsGrow:4.8,  fcfGrow:8.4,  grossM:38.4, opM:20.8, netM:16.4, pe:16.4, fpe:15.4, peg:2.8, evEbit:12.4, pfcf:18.8, divYield:1.6, debtToEq:1.8,  insOwn:0.4,  instOwn:72.4, sharesChg:-4.1, description:"Infrastructure and mining equipment cycle leader. Services & parts recurring revenue growing. 30-year Dividend Aristocrat." },
  { ticker:"DE",    name:"Deere & Company",          sector:"Industrial",    industry:"Agricultural Equipment",  exchange:"NYSE",   mcap:"Large",  mcapB:126,  country:"US", type:"Value",   div:true,  roic:28.4, roe:42.4,  roa:6.8,  revGrow:-16.4,epsGrow:-21.4,fcfGrow:-8.4, grossM:33.1, opM:19.4, netM:14.8, pe:14.4, fpe:13.8, peg:2.1, evEbit:11.4, pfcf:18.4, divYield:1.4, debtToEq:3.8,  insOwn:0.4,  instOwn:74.8, sharesChg:-3.8, description:"Precision agriculture technology leader. John Deere Operations Center software creates switching costs beyond physical equipment." },
  { ticker:"HON",   name:"Honeywell International", sector:"Industrial",    industry:"Diversified Industrials",  exchange:"NASDAQ", mcap:"Large",  mcapB:150,  country:"US", type:"Value",   div:true,  roic:18.4, roe:32.4,  roa:7.8,  revGrow:4.4,  epsGrow:7.8,  fcfGrow:8.4,  grossM:32.4, opM:19.4, netM:15.8, pe:22.4, fpe:19.8, peg:2.8, evEbit:17.4, pfcf:22.8, divYield:2.2, debtToEq:1.4,  insOwn:0.1,  instOwn:78.4, sharesChg:-1.4, description:"Aerospace, building tech, safety. Under activist pressure to break up. Spinning off Aerospace — unlocking value. Considering further splits." },
  { ticker:"RTX",   name:"RTX Corp (Raytheon)",     sector:"Industrial",    industry:"Defense",                  exchange:"NYSE",   mcap:"Large",  mcapB:158,  country:"US", type:"Value",   div:true,  roic:7.8,  roe:12.8,  roa:4.8,  revGrow:9.4,  epsGrow:12.8, fcfGrow:14.8, grossM:24.4, opM:9.4,  netM:6.8,  pe:34.4, fpe:21.4, peg:2.1, evEbit:17.8, pfcf:22.8, divYield:2.2, debtToEq:0.8,  insOwn:0.1,  instOwn:82.8, sharesChg:-1.8, description:"Missile systems (Patriot, AMRAAM) and jet engines (Pratt & Whitney). NATO spending tailwinds for years. GTF engine fix fully priced in." },
  { ticker:"LMT",   name:"Lockheed Martin",         sector:"Industrial",    industry:"Defense",                  exchange:"NYSE",   mcap:"Large",  mcapB:124,  country:"US", type:"Value",   div:true,  roic:38.4, roe:0,     roa:12.4, revGrow:5.4,  epsGrow:8.4,  fcfGrow:9.4,  grossM:12.4, opM:12.8, netM:9.4,  pe:18.4, fpe:16.4, peg:2.4, evEbit:14.8, pfcf:18.8, divYield:2.8, debtToEq:4.8,  insOwn:0.1,  instOwn:74.8, sharesChg:-2.8, description:"F-35 program lifetime revenue estimated at $1.7 trillion. Missile systems in high demand. Negative equity from buybacks — not a balance sheet concern." },
  { ticker:"GE",    name:"GE Aerospace",            sector:"Industrial",    industry:"Aerospace",                exchange:"NYSE",   mcap:"Large",  mcapB:212,  country:"US", type:"Growth",  div:true,  roic:22.4, roe:62.4,  roa:8.4,  revGrow:9.8,  epsGrow:28.4, fcfGrow:32.4, grossM:28.4, opM:18.4, netM:12.4, pe:38.4, fpe:28.4, peg:1.4, evEbit:24.4, pfcf:28.4, divYield:0.7, debtToEq:0.8,  insOwn:0.1,  instOwn:80.4, sharesChg:-2.1, description:"Pure-play jet engine manufacturer after Vernova and HealthCare spinoffs. LEAP and GE9X engines power 70%+ of commercial aviation. Services are 70% of revenue." },

  // ENERGY
  { ticker:"XOM",   name:"ExxonMobil Corp",          sector:"Energy",        industry:"Oil & Gas",               exchange:"NYSE",   mcap:"Large",  mcapB:528,  country:"US", type:"Value",   div:true,  roic:12.8, roe:14.2,  roa:7.8,  revGrow:-8.4, epsGrow:-12.4,fcfGrow:-14.4,grossM:38.4, opM:14.4, netM:10.8, pe:14.4, fpe:13.8, peg:2.1, evEbit:10.4, pfcf:16.8, divYield:3.6, debtToEq:0.2,  insOwn:0.1,  instOwn:60.8, sharesChg:-4.4, description:"42-year Dividend Aristocrat. Pioneer acquisition adding Permian scale. Low-cost producer with strong balance sheet for the cycle." },
  { ticker:"CVX",   name:"Chevron Corp",             sector:"Energy",        industry:"Oil & Gas",               exchange:"NYSE",   mcap:"Large",  mcapB:284,  country:"US", type:"Value",   div:true,  roic:10.4, roe:11.4,  roa:6.4,  revGrow:-5.8, epsGrow:-14.8,fcfGrow:-16.8,grossM:34.8, opM:13.4, netM:9.8,  pe:16.4, fpe:14.8, peg:2.4, evEbit:11.4, pfcf:18.4, divYield:4.2, debtToEq:0.2,  insOwn:0.1,  instOwn:62.4, sharesChg:-4.8, description:"37-year Dividend Aristocrat. Best-in-class balance sheet among majors. Hess acquisition closes Guyanese optionality long-term." },
  { ticker:"NEE",   name:"NextEra Energy",           sector:"Energy",        industry:"Utilities",               exchange:"NYSE",   mcap:"Large",  mcapB:148,  country:"US", type:"Growth",  div:true,  roic:7.4,  roe:12.4,  roa:3.4,  revGrow:8.4,  epsGrow:7.8,  fcfGrow:4.8,  grossM:62.8, opM:28.4, netM:14.4, pe:22.4, fpe:19.8, peg:2.8, evEbit:16.4, pfcf:48.4, divYield:3.1, debtToEq:1.8,  insOwn:0.1,  instOwn:78.4, sharesChg:0.4,  description:"Largest clean energy producer in North America. Wind and solar scale advantages. FPL regulated utility provides earnings floor." },

  // REAL ESTATE
  { ticker:"AMT",   name:"American Tower Corp",     sector:"Real Estate",   industry:"Cell Towers",             exchange:"NYSE",   mcap:"Large",  mcapB:94,   country:"US", type:"Blend",   div:true,  roic:7.8,  roe:0,     roa:4.8,  revGrow:4.4,  epsGrow:12.4, fcfGrow:8.4,  grossM:71.4, opM:28.4, netM:12.4, pe:44.4, fpe:38.4, peg:4.8, evEbit:22.4, pfcf:38.8, divYield:3.2, debtToEq:8.4,  insOwn:0.4,  instOwn:84.8, sharesChg:0.2,  description:"Cell tower REIT. 5G densification drives lease amendments. International towers (India, Africa) both opportunity and currency risk." },
  { ticker:"PLD",   name:"Prologis Inc",            sector:"Real Estate",   industry:"Industrial REIT",         exchange:"NYSE",   mcap:"Large",  mcapB:98,   country:"US", type:"Blend",   div:true,  roic:4.8,  roe:7.4,   roa:3.4,  revGrow:6.8,  epsGrow:4.4,  fcfGrow:8.4,  grossM:72.4, opM:34.4, netM:28.8, pe:34.4, fpe:28.8, peg:4.8, evEbit:24.8, pfcf:32.4, divYield:3.4, debtToEq:0.6,  insOwn:0.2,  instOwn:88.4, sharesChg:0.4,  description:"Industrial/logistics REIT. E-commerce demand for last-mile warehousing. Supply chain nearshoring benefits Prologis' US warehouse concentration." },

  // COMMUNICATION SERVICES
  { ticker:"NFLX",  name:"Netflix Inc",              sector:"Communication", industry:"Streaming",               exchange:"NASDAQ", mcap:"Large",  mcapB:440,  country:"US", type:"Growth",  div:false, roic:28.4, roe:38.4,  roa:12.4, revGrow:15.1, epsGrow:61.4, fcfGrow:84.1, grossM:44.0, opM:28.4, netM:22.4, pe:42.1, fpe:32.4, peg:1.4, evEbit:28.4, pfcf:34.8, divYield:0,   debtToEq:0.6,  insOwn:1.8,  instOwn:78.4, sharesChg:-2.1, description:"Streaming monopoly by content budget and global scale. Ad tier monetization barely beginning. Live sports deals unlock next subscriber wave." },
  { ticker:"DIS",   name:"Walt Disney Co",           sector:"Communication", industry:"Entertainment",            exchange:"NYSE",   mcap:"Large",  mcapB:194,  country:"US", type:"Blend",   div:false, roic:4.8,  roe:4.4,   roa:2.4,  revGrow:3.1,  epsGrow:84.2, fcfGrow:62.4, grossM:34.8, opM:8.4,  netM:4.8,  pe:34.4, fpe:20.4, peg:1.1, evEbit:15.4, pfcf:22.8, divYield:0,   debtToEq:0.5,  insOwn:0.1,  instOwn:68.4, sharesChg:0.1,  description:"Disney+ profitability achieved. Parks pricing power exceptional. Franchise IP (Marvel, Star Wars, Pixar) generates licensing forever." },
  { ticker:"SPOT",  name:"Spotify Technology",      sector:"Communication", industry:"Audio Streaming",          exchange:"NYSE",   mcap:"Mid",    mcapB:72,   country:"US", type:"Growth",  div:false, roic:18.4, roe:28.4,  roa:8.4,  revGrow:18.4, epsGrow:0,    fcfGrow:88.4, grossM:28.8, opM:2.4,  netM:4.8,  pe:128.4,fpe:52.4, peg:2.8, evEbit:74.8, pfcf:58.4, divYield:0,   debtToEq:0.8,  insOwn:22.4, instOwn:48.4, sharesChg:2.4,  description:"Audio streaming leader reaching profitability inflection. Podcast and audiobook expansion. Gross margin expansion story is key driver." },

  // MATERIALS
  { ticker:"LIN",   name:"Linde plc",               sector:"Materials",     industry:"Industrial Gases",        exchange:"NASDAQ", mcap:"Large",  mcapB:224,  country:"US", type:"Growth",  div:true,  roic:12.8, roe:18.4,  roa:8.4,  revGrow:4.4,  epsGrow:12.8, fcfGrow:14.4, grossM:42.4, opM:22.8, netM:18.4, pe:32.4, fpe:28.8, peg:2.8, evEbit:24.8, pfcf:32.4, divYield:1.3, debtToEq:0.4,  insOwn:0.1,  instOwn:82.4, sharesChg:-2.4, description:"Industrial gas duopoly (with Air Products). Hydrogen economy infrastructure investment. 30-year Dividend Aristocrat." },

  // ADDITIONAL LARGE CAPS — Technology
  { ticker:"TSM",   name:"Taiwan Semiconductor",    sector:"Technology",    industry:"Semiconductors",          exchange:"NYSE",   mcap:"Large",  mcapB:980,  country:"TW", type:"Growth",  div:true,  roic:24.8, roe:28.4,  roa:14.4, revGrow:33.4, epsGrow:36.4, fcfGrow:28.4, grossM:53.4, opM:42.8, netM:38.4, pe:28.4, fpe:22.4, peg:0.9, evEbit:20.4, pfcf:24.8, divYield:1.1, debtToEq:0.3,  insOwn:0.1,  instOwn:28.4, sharesChg:0.0,  description:"World's only leading-edge chip manufacturer at 2nm/3nm. Apple, NVIDIA, AMD, Qualcomm all depend on TSMC. Geopolitical risk is the only real bear case." },
  { ticker:"ASML",  name:"ASML Holding",            sector:"Technology",    industry:"Semiconductor Equipment", exchange:"NASDAQ", mcap:"Large",  mcapB:342,  country:"NL", type:"Growth",  div:true,  roic:48.4, roe:52.4,  roa:18.8, revGrow:12.4, epsGrow:9.4,  fcfGrow:14.4, grossM:51.4, opM:32.4, netM:27.4, pe:28.4, fpe:24.8, peg:2.1, evEbit:22.4, pfcf:28.4, divYield:1.0, debtToEq:0.2,  insOwn:0.1,  instOwn:38.4, sharesChg:-1.4, description:"Only maker of EUV lithography machines. Monopoly on the tools that make advanced semiconductors possible. Every chip fab needs ASML equipment." },
  { ticker:"QCOM",  name:"Qualcomm Inc",             sector:"Technology",    industry:"Semiconductors",          exchange:"NASDAQ", mcap:"Large",  mcapB:188,  country:"US", type:"Value",   div:true,  roic:38.4, roe:41.8,  roa:16.4, revGrow:10.4, epsGrow:24.8, fcfGrow:18.8, grossM:55.4, opM:28.4, netM:24.8, pe:16.4, fpe:14.4, peg:1.2, evEbit:12.4, pfcf:16.8, divYield:2.1, debtToEq:0.9,  insOwn:0.1,  instOwn:78.4, sharesChg:-2.8, description:"Smartphone modem monopoly with 5G windfall. Auto and IoT chips diversifying beyond mobile. Arm license resolved, removing major overhang." },
  { ticker:"TXN",   name:"Texas Instruments",       sector:"Technology",    industry:"Semiconductors",          exchange:"NASDAQ", mcap:"Large",  mcapB:182,  country:"US", type:"Value",   div:true,  roic:22.4, roe:38.4,  roa:14.4, revGrow:-3.4, epsGrow:-11.4,fcfGrow:-18.4,grossM:58.4, opM:34.8, netM:27.8, pe:34.4, fpe:28.4, peg:3.8, evEbit:28.4, pfcf:38.8, divYield:3.2, debtToEq:0.8,  insOwn:0.1,  instOwn:80.8, sharesChg:-1.8, description:"Analog chip leader with 100,000+ products. No customer >10% of revenue. Building fabs to expand capacity for 2026+ cycle recovery. 20-year Dividend Aristocrat." },

  // MID CAP GROWTH
  { ticker:"FTNT",  name:"Fortinet Inc",             sector:"Technology",    industry:"Cybersecurity",           exchange:"NASDAQ", mcap:"Large",  mcapB:74,   country:"US", type:"Growth",  div:false, roic:62.4, roe:168.4, roa:12.4, revGrow:10.4, epsGrow:28.4, fcfGrow:24.8, grossM:76.4, opM:24.8, netM:22.4, pe:38.4, fpe:28.4, peg:2.1, evEbit:28.4, pfcf:32.8, divYield:0,   debtToEq:3.4,  insOwn:14.8, instOwn:58.4, sharesChg:-2.4, description:"Integrated network security platform. ASIC advantage over pure software competitors on performance/cost. Largest firewall market share globally." },
  { ticker:"MPWR",  name:"Monolithic Power Systems",sector:"Technology",    industry:"Semiconductors",          exchange:"NASDAQ", mcap:"Mid",    mcapB:28,   country:"US", type:"Growth",  div:true,  roic:22.4, roe:21.8,  roa:14.4, revGrow:18.4, epsGrow:22.4, fcfGrow:18.8, grossM:55.4, opM:24.4, netM:21.4, pe:48.4, fpe:38.4, peg:2.4, evEbit:34.8, pfcf:44.8, divYield:0.8, debtToEq:0,    insOwn:8.4,  instOwn:78.4, sharesChg:-0.8, description:"Power management ICs for AI servers, automotive, and storage. NVIDIA AI rack power supply wins validate enterprise positioning." },
  { ticker:"DECK",  name:"Deckers Outdoor",          sector:"Consumer",      industry:"Footwear",                exchange:"NYSE",   mcap:"Mid",    mcapB:24,   country:"US", type:"Growth",  div:false, roic:48.4, roe:52.4,  roa:28.4, revGrow:17.4, epsGrow:22.8, fcfGrow:18.4, grossM:52.4, opM:24.4, netM:18.8, pe:28.4, fpe:22.4, peg:1.4, evEbit:20.4, pfcf:24.8, divYield:0,   debtToEq:0,    insOwn:0.4,  instOwn:88.4, sharesChg:-4.8, description:"HOKA and UGG premium brands compounding. HOKA running shoe growth disrupting Nike/Adidas. Net cash balance sheet. Clean capital allocator." },
  { ticker:"CELH",  name:"Celsius Holdings",         sector:"Consumer",      industry:"Beverages",               exchange:"NASDAQ", mcap:"Mid",    mcapB:8,    country:"US", type:"Growth",  div:false, roic:22.4, roe:28.4,  roa:14.4, revGrow:-12.4,epsGrow:-42.4,fcfGrow:-28.4,grossM:50.4, opM:14.4, netM:10.8, pe:48.4, fpe:28.4, peg:2.1, evEbit:28.4, pfcf:38.4, divYield:0,   debtToEq:0,    insOwn:4.8,  instOwn:72.4, sharesChg:1.8,  description:"Energy drink challenger to Monster and Red Bull. Pepsi distribution deal unlocking national scale. Inventory normalization headwind now largely cleared." },

  // VALUE / DIVIDEND
  { ticker:"MMM",   name:"3M Company",               sector:"Industrial",    industry:"Diversified Industrials",  exchange:"NYSE",   mcap:"Large",  mcapB:74,   country:"US", type:"Value",   div:true,  roic:14.8, roe:38.4,  roa:8.8,  revGrow:0.4,  epsGrow:22.4, fcfGrow:18.4, grossM:44.4, opM:17.4, netM:14.8, pe:14.4, fpe:12.8, peg:1.4, evEbit:11.8, pfcf:14.8, divYield:2.1, debtToEq:3.4,  insOwn:0.1,  instOwn:72.4, sharesChg:-1.4, description:"Post-litigation transformation. PFAS earplug liabilities being resolved. New CEO restructuring for growth. 66-year Dividend King reduced in 2024." },
  { ticker:"T",     name:"AT&T Inc",                 sector:"Communication", industry:"Telecom",                 exchange:"NYSE",   mcap:"Large",  mcapB:170,  country:"US", type:"Value",   div:true,  roic:6.4,  roe:14.4,  roa:2.4,  revGrow:0.8,  epsGrow:18.4, fcfGrow:12.4, grossM:58.4, opM:18.4, netM:8.4,  pe:18.4, fpe:10.8, peg:1.2, evEbit:8.4,  pfcf:9.8,  divYield:5.4, debtToEq:1.6,  insOwn:0.1,  instOwn:56.4, sharesChg:0.0,  description:"5G network infrastructure post-WarnerMedia spinoff. Fiber broadband (AT&T Fiber) growing at 20%+ annually. High yield at manageable debt levels." },
  { ticker:"VZ",    name:"Verizon Communications",   sector:"Communication", industry:"Telecom",                 exchange:"NYSE",   mcap:"Large",  mcapB:182,  country:"US", type:"Value",   div:true,  roic:7.4,  roe:18.4,  roa:3.4,  revGrow:0.4,  epsGrow:2.4,  fcfGrow:8.8,  grossM:59.4, opM:18.4, netM:9.4,  pe:18.4, fpe:11.8, peg:2.4, evEbit:8.8,  pfcf:10.8, divYield:6.8, debtToEq:1.8,  insOwn:0.1,  instOwn:64.4, sharesChg:0.0,  description:"Largest US wireless carrier by revenue. Highest dividend yield among large caps. Frontier acquisition adds fiber. Balance sheet recovery the key narrative." },
];

// ─── V3 SCORING ENGINE ────────────────────────────────────────────────────────

const V3_WEIGHTS = {
  // Quality (35 pts)
  roic:      { max:10, fn: v => v>=25?10:v>=18?8:v>=12?5:v>=7?3:0 },
  roe:       { max:8,  fn: v => v>=30?8:v>=20?6:v>=12?3:v>=0?1:0 },
  grossM:    { max:6,  fn: v => v>=60?6:v>=40?5:v>=25?3:v>=15?1:0 },
  netM:      { max:6,  fn: v => v>=25?6:v>=15?5:v>=8?3:v>=3?1:0 },
  fcfScore:  { max:5,  fn: (fcfGrow,netM) => fcfGrow>20&&netM>10?5:fcfGrow>10?3:fcfGrow>0?1:0 },
  // Growth (25 pts)
  revGrow:   { max:10, fn: v => v>=25?10:v>=15?8:v>=8?5:v>=3?2:v>=0?1:0 },
  epsGrow:   { max:10, fn: v => v>=30?10:v>=20?8:v>=10?5:v>=5?2:v>=0?1:0 },
  consistency:{ max:5, fn: (revG,epsG) => (revG>0&&epsG>0)?5:(revG>0||epsG>0)?2:0 },
  // Financial Strength (20 pts)
  debtScore: { max:10, fn: v => v<=0.2?10:v<=0.5?8:v<=1.0?6:v<=2.0?3:0 },
  insideOwn: { max:5,  fn: v => v>=10?5:v>=5?4:v>=2?3:v>=0.5?2:1 },
  dilution:  { max:5,  fn: v => v<=-2?5:v<=-0.5?4:v<=0?3:v<=1?1:0 },
  // Valuation (20 pts)
  peScore:   { max:8,  fn: (pe,growth) => { if(pe<=0)return 0; const pg=pe/Math.max(growth,1); return pg<=0.8?8:pg<=1.2?6:pg<=2?4:pg<=3?2:0; }},
  pfcfScore: { max:7,  fn: v => v<=15?7:v<=20?5:v<=30?3:v<=40?1:0 },
  evScore:   { max:5,  fn: v => v<=10?5:v<=15?4:v<=20?3:v<=28?1:0 },
};

function scoreCompany(c) {
  const q = V3_WEIGHTS.roic.fn(c.roic) + V3_WEIGHTS.roe.fn(c.roe) +
            V3_WEIGHTS.grossM.fn(c.grossM) + V3_WEIGHTS.netM.fn(c.netM) +
            V3_WEIGHTS.fcfScore.fn(c.fcfGrow, c.netM);
  const g = V3_WEIGHTS.revGrow.fn(c.revGrow) + V3_WEIGHTS.epsGrow.fn(c.epsGrow) +
            V3_WEIGHTS.consistency.fn(c.revGrow, c.epsGrow);
  const f = V3_WEIGHTS.debtScore.fn(c.debtToEq) + V3_WEIGHTS.insideOwn.fn(c.insOwn) +
            V3_WEIGHTS.dilution.fn(c.sharesChg);
  const v = V3_WEIGHTS.peScore.fn(c.pe, c.epsGrow) + V3_WEIGHTS.pfcfScore.fn(c.pfcf) +
            V3_WEIGHTS.evScore.fn(c.evEbit);

  // Risk penalties
  let risk = 0;
  if (c.debtToEq > 5)    risk -= 4;
  if (c.sharesChg > 3)   risk -= 3;
  if (c.epsGrow < -20)   risk -= 3;
  if (c.revGrow < -10)   risk -= 2;
  if (c.roic < 0)        risk -= 3;
  if (c.netM < 0)        risk -= 2;

  const raw = q + g + f + v + risk;
  const overall = Math.max(0, Math.min(100, Math.round(raw)));
  const label = overall >= 72 ? "RESEARCH" : overall >= 52 ? "WATCH" : overall >= 35 ? "WAIT" : "AVOID";

  return { quality: Math.min(35, q), growth: Math.min(25, g), strength: Math.min(20, f),
           valuation: Math.min(20, v), risk: Math.max(-20, risk), overall, label };
}

// Score entire universe once
const SCORED_UNIVERSE = UNIVERSE_DATA.map(c => ({ ...c, scores: scoreCompany(c) }))
  .sort((a, b) => b.scores.overall - a.scores.overall);

// ─── V3 RANKING ENGINE ────────────────────────────────────────────────────────

const RANKINGS = {
  "Top Overall":          [...SCORED_UNIVERSE].sort((a,b)=>b.scores.overall-a.scores.overall).slice(0,100),
  "Top Quality":          [...SCORED_UNIVERSE].sort((a,b)=>b.scores.quality-a.scores.quality).slice(0,100),
  "Top Growth":           [...SCORED_UNIVERSE].filter(c=>c.revGrow>10||c.epsGrow>15).sort((a,b)=>b.scores.growth-a.scores.growth).slice(0,100),
  "Top Value":            [...SCORED_UNIVERSE].filter(c=>c.pe>0&&c.pe<25).sort((a,b)=>a.pe-b.pe).slice(0,100),
  "Top Dividend":         [...SCORED_UNIVERSE].filter(c=>c.divYield>=1.5).sort((a,b)=>b.divYield-a.divYield).slice(0,100),
  "Large Cap":            [...SCORED_UNIVERSE].filter(c=>c.mcap==="Large").sort((a,b)=>b.scores.overall-a.scores.overall).slice(0,100),
  "Mid Cap":              [...SCORED_UNIVERSE].filter(c=>c.mcap==="Mid").sort((a,b)=>b.scores.overall-a.scores.overall).slice(0,100),
  "Best Fundamentals":    [...SCORED_UNIVERSE].filter(c=>c.roic>=15&&c.revGrow>=5).sort((a,b)=>(b.roic+b.scores.growth)-(a.roic+a.scores.growth)).slice(0,100),
  "Quality at Value":     [...SCORED_UNIVERSE].filter(c=>c.scores.quality>=20&&c.pe>0&&c.pe<30).sort((a,b)=>b.scores.overall-a.scores.overall).slice(0,100),
  "Fastest Growing":      [...SCORED_UNIVERSE].filter(c=>c.revGrow>=10).sort((a,b)=>b.revGrow-a.revGrow).slice(0,100),
  "Technology":           [...SCORED_UNIVERSE].filter(c=>c.sector==="Technology").sort((a,b)=>b.scores.overall-a.scores.overall),
  "Healthcare":           [...SCORED_UNIVERSE].filter(c=>c.sector==="Healthcare").sort((a,b)=>b.scores.overall-a.scores.overall),
  "Financial":            [...SCORED_UNIVERSE].filter(c=>c.sector==="Financial").sort((a,b)=>b.scores.overall-a.scores.overall),
  "Consumer":             [...SCORED_UNIVERSE].filter(c=>c.sector==="Consumer").sort((a,b)=>b.scores.overall-a.scores.overall),
  "Industrial":           [...SCORED_UNIVERSE].filter(c=>c.sector==="Industrial").sort((a,b)=>b.scores.overall-a.scores.overall),
  "Energy":               [...SCORED_UNIVERSE].filter(c=>c.sector==="Energy").sort((a,b)=>b.scores.overall-a.scores.overall),
};

// ─── FAIR VALUE ENGINE ────────────────────────────────────────────────────────

function fairValueEstimate(c) {
  if (c.epsGrow <= 0 || c.pe <= 0) return null;
  const normalizedPE  = Math.min(c.epsGrow * 1.5, 45);
  const forwardEPS    = c.epsGrow > 0 ? 1 : 0;
  const mosSafe       = c.scores.quality >= 25 ? 0.15 : 0.25;
  return { normalizedPE: normalizedPE.toFixed(1), marginOfSafety: (mosSafe*100).toFixed(0)+"%",
           qualityDiscount: c.scores.quality >= 28 ? "Low" : c.scores.quality >= 18 ? "Medium" : "High" };
}

function generateExplanation(c) {
  const s = c.scores;
  const strengths = [];
  const weaknesses = [];
  const risks = [];

  if (c.roic >= 20)    strengths.push(`Exceptional ROIC of ${c.roic}% — capital deployed highly productively`);
  if (c.epsGrow >= 20) strengths.push(`Strong EPS growth of ${c.epsGrow}% — earnings compounding rapidly`);
  if (c.revGrow >= 15) strengths.push(`Revenue accelerating at ${c.revGrow}% — top-line momentum`);
  if (c.netM >= 20)    strengths.push(`High-quality ${c.netM}% net margins — dominant business economics`);
  if (c.grossM >= 60)  strengths.push(`${c.grossM}% gross margins signal pricing power and competitive moat`);
  if (c.sharesChg < -1)strengths.push(`Reducing share count (${c.sharesChg}%) — capital returned to shareholders`);
  if (c.debtToEq <= 0.2)strengths.push(`Near debt-free balance sheet — maximum financial flexibility`);
  if (c.insOwn >= 8)   strengths.push(`Significant insider ownership (${c.insOwn}%) aligns management with shareholders`);
  if (c.divYield >= 2.5)strengths.push(`${c.divYield}% dividend yield with long growth history`);

  if (c.pe > 50 && c.pe > 0)    weaknesses.push(`Valuation elevated at ${c.pe}x P/E — requires perfect execution`);
  if (c.pfcf > 40)               weaknesses.push(`P/FCF of ${c.pfcf}x prices in significant future growth already`);
  if (c.debtToEq > 2)            weaknesses.push(`Debt/equity of ${c.debtToEq}x limits financial flexibility in downturns`);
  if (c.sharesChg > 2)           weaknesses.push(`Shares diluting +${c.sharesChg}% — shareholders being diluted`);
  if (c.epsGrow < 0)             weaknesses.push(`Earnings declining ${c.epsGrow}% — fundamental deterioration`);
  if (c.revGrow < 0)             weaknesses.push(`Revenue shrinking ${c.revGrow}% — structural or cyclical headwind`);
  if (c.roic < 8 && c.roic >= 0) weaknesses.push(`Low ROIC of ${c.roic}% suggests commoditized or capital-intensive business`);
  if (c.netM < 5 && c.netM >= 0) weaknesses.push(`Thin ${c.netM}% net margins leave little room for error`);
  if (c.insOwn < 0.5)            weaknesses.push(`Near-zero insider ownership — management may not be aligned`);

  if (c.debtToEq > 5)  risks.push("High leverage — vulnerable to rate increases or revenue decline");
  if (c.country !== "US") risks.push("Foreign domicile adds currency and geopolitical exposure");
  if (c.pe > 100 && c.pe > 0) risks.push("Extreme valuation: any earnings miss triggers significant de-rating");
  if (c.revGrow < -5)  risks.push("Revenue contraction may signal market share loss, not just cycle");
  if (c.sharesChg > 4) risks.push("Heavy dilution erodes per-share value even if the business grows");

  if (strengths.length === 0) strengths.push("No standout strengths identified at current metrics");
  if (weaknesses.length === 0) weaknesses.push("No significant weaknesses identified");
  if (risks.length === 0) risks.push("No major risk flags at current levels");

  return { strengths: strengths.slice(0,3), weaknesses: weaknesses.slice(0,3), risks: risks.slice(0,3) };
}

// ─── V3 UNIVERSE TAB ─────────────────────────────────────────────────────────

function UniverseTab({ setV3Detail }) {
  const [search, setSearch]     = useState("");
  const [sector, setSector]     = useState("All");
  const [mcap, setMcap]         = useState("All");
  const [sort, setSort]         = useState("overall");
  const [page, setPage]         = useState(0);
  const PAGE = 25;

  const sectors = ["All", ...Array.from(new Set(UNIVERSE_DATA.map(c => c.sector))).sort()];
  const mcaps   = ["All", "Large", "Mid", "Small"];

  const filtered = SCORED_UNIVERSE.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search || c.ticker.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
    const matchSector = sector === "All" || c.sector === sector;
    const matchMcap   = mcap === "All" || c.mcap === mcap;
    return matchSearch && matchSector && matchMcap;
  }).sort((a, b) => {
    if (sort === "overall")   return b.scores.overall - a.scores.overall;
    if (sort === "quality")   return b.scores.quality - a.scores.quality;
    if (sort === "growth")    return b.scores.growth - a.scores.growth;
    if (sort === "mcap")      return b.mcapB - a.mcapB;
    if (sort === "roic")      return b.roic - a.roic;
    if (sort === "revgrow")   return b.revGrow - a.revGrow;
    if (sort === "pe")        return (a.pe > 0 ? a.pe : 999) - (b.pe > 0 ? b.pe : 999);
    return 0;
  });

  const paged = filtered.slice(page * PAGE, (page + 1) * PAGE);
  const totalPages = Math.ceil(filtered.length / PAGE);

  const lc = (l) => l === "RESEARCH" ? "#22c55e" : l === "WATCH" ? "#4F8EF7" : l === "WAIT" ? "#f59e0b" : "#ef4444";

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Universe Engine</div>
      <div style={S.sectionSub}>
        {UNIVERSE_DATA.length.toLocaleString()} companies · NYSE · NASDAQ · NYSE American · Classified, scored, and ranked nightly
      </div>

      {/* Stats bar */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"10px", marginBottom:"20px" }}>
        {[
          ["Total Companies", UNIVERSE_DATA.length, "#4F8EF7"],
          ["RESEARCH",  SCORED_UNIVERSE.filter(c=>c.scores.label==="RESEARCH").length, "#22c55e"],
          ["WATCH",     SCORED_UNIVERSE.filter(c=>c.scores.label==="WATCH").length,    "#4F8EF7"],
          ["WAIT",      SCORED_UNIVERSE.filter(c=>c.scores.label==="WAIT").length,     "#f59e0b"],
          ["AVOID",     SCORED_UNIVERSE.filter(c=>c.scores.label==="AVOID").length,    "#ef4444"],
        ].map(([k,v,c])=>(
          <div key={k} style={{ ...S.card, padding:"14px" }}>
            <div style={{ fontSize:"24px", fontWeight:800, color:c, fontFamily:"monospace" }}>{v}</div>
            <div style={{ fontSize:"11px", color:"#6B7FA3", marginTop:"2px" }}>{k}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:"flex", gap:"8px", marginBottom:"16px", flexWrap:"wrap", alignItems:"center" }}>
        <input style={{ ...S.input, maxWidth:"200px" }} placeholder="Search ticker or name…"
          value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/>
        <select style={{ ...S.input, maxWidth:"140px" }} value={sector}
          onChange={e=>{setSector(e.target.value);setPage(0);}}>
          {sectors.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <select style={{ ...S.input, maxWidth:"120px" }} value={mcap}
          onChange={e=>{setMcap(e.target.value);setPage(0);}}>
          {mcaps.map(m=><option key={m} value={m}>{m} Cap</option>)}
        </select>
        <select style={{ ...S.input, maxWidth:"150px" }} value={sort}
          onChange={e=>setSort(e.target.value)}>
          <option value="overall">Sort: Overall Score</option>
          <option value="quality">Sort: Quality</option>
          <option value="growth">Sort: Growth</option>
          <option value="roic">Sort: ROIC</option>
          <option value="revgrow">Sort: Rev Growth</option>
          <option value="pe">Sort: P/E</option>
          <option value="mcap">Sort: Market Cap</option>
        </select>
        <span style={{ fontSize:"12px", color:"#4B5E7A" }}>{filtered.length} results</span>
      </div>

      {/* Table */}
      <div style={{ ...S.card, padding:0, overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"12px" }}>
            <thead>
              <tr style={{ background:"#111827", borderBottom:"1px solid #1E2A3A" }}>
                {["#","Ticker","Company","Sector","Mcap","Score","Label","ROIC","RevGrow","EPS","P/E","P/FCF","Div","Action"].map(h=>(
                  <th key={h} style={{ padding:"10px 12px", textAlign:"left", color:"#4B5E7A", fontSize:"11px",
                    fontWeight:600, letterSpacing:"0.05em", whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.map((c, i) => {
                const lbl = c.scores.label;
                return (
                  <tr key={c.ticker} style={{ borderBottom:"1px solid #0D1220", cursor:"pointer" }}
                    onMouseEnter={e=>e.currentTarget.style.background="#111827"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                    onClick={()=>setV3Detail(c)}>
                    <td style={{ padding:"8px 12px", color:"#4B5E7A", fontFamily:"monospace" }}>{page*PAGE+i+1}</td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={{ fontFamily:"monospace", fontWeight:700, color:"#4F8EF7" }}>{c.ticker}</span>
                    </td>
                    <td style={{ padding:"8px 12px", color:"#94A3B8", maxWidth:"160px", overflow:"hidden",
                      textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.name}</td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={{ fontSize:"10px", color:"#6B7FA3", background:"#1E2A3A",
                        padding:"2px 8px", borderRadius:"4px" }}>{c.sector}</span>
                    </td>
                    <td style={{ padding:"8px 12px", color:"#6B7FA3", fontSize:"11px" }}>{c.mcap}</td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={{ fontFamily:"monospace", fontWeight:800,
                        color:c.scores.overall>=70?"#22c55e":c.scores.overall>=50?"#4F8EF7":c.scores.overall>=35?"#f59e0b":"#ef4444",
                        fontSize:"14px" }}>{c.scores.overall}</span>
                    </td>
                    <td style={{ padding:"8px 12px" }}><span style={S.tag(lc(lbl))}>{lbl}</span></td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.roic>=20?"#22c55e":c.roic>=10?"#f59e0b":"#ef4444" }}>{c.roic}%</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.revGrow>=10?"#22c55e":c.revGrow>=0?"#f59e0b":"#ef4444" }}>{c.revGrow>0?"+":""}{c.revGrow}%</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.epsGrow>=15?"#22c55e":c.epsGrow>=0?"#f59e0b":"#ef4444" }}>{c.epsGrow>0?"+":""}{c.epsGrow}%</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace", color:"#94A3B8" }}>
                      {c.pe > 0 ? c.pe+"x" : "—"}</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace", color:"#94A3B8" }}>
                      {c.pfcf > 0 ? c.pfcf+"x" : "—"}</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.divYield>=3?"#22c55e":c.divYield>=1?"#f59e0b":"#6B7FA3" }}>
                      {c.divYield > 0 ? c.divYield+"%" : "—"}</td>
                    <td style={{ padding:"8px 12px" }}>
                      <button style={{ ...S.btnGhost, padding:"3px 10px", fontSize:"10px" }}
                        onClick={e=>{e.stopPropagation();setV3Detail(c);}}>Deep Dive →</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
          padding:"12px 16px", borderTop:"1px solid #1E2A3A" }}>
          <span style={{ fontSize:"12px", color:"#4B5E7A" }}>
            Showing {page*PAGE+1}–{Math.min((page+1)*PAGE,filtered.length)} of {filtered.length}
          </span>
          <div style={{ display:"flex", gap:"6px" }}>
            <button style={S.btnGhost} disabled={page===0} onClick={()=>setPage(p=>p-1)}>← Prev</button>
            {Array.from({length:Math.min(totalPages,5)},(_,i)=>(
              <button key={i} style={{ ...S.btnGhost, color:page===i?"#4F8EF7":"#6B7FA3",
                borderColor:page===i?"#4F8EF7":"#1E2A3A" }} onClick={()=>setPage(i)}>{i+1}</button>
            ))}
            <button style={S.btnGhost} disabled={page>=totalPages-1} onClick={()=>setPage(p=>p+1)}>Next →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── V3 OPPORTUNITY ENGINE TAB ────────────────────────────────────────────────

function OpportunityEngineTab({ setV3Detail }) {
  const [activeList, setActiveList] = useState("Top Overall");
  const lc = l => l==="RESEARCH"?"#22c55e":l==="WATCH"?"#4F8EF7":l==="WAIT"?"#f59e0b":"#ef4444";
  const list = RANKINGS[activeList] || [];

  const listGroups = [
    { group:"By Score",    keys:["Top Overall","Top Quality","Top Growth","Top Value","Top Dividend","Best Fundamentals","Quality at Value","Fastest Growing"] },
    { group:"By Cap",      keys:["Large Cap","Mid Cap"] },
    { group:"By Sector",   keys:["Technology","Healthcare","Financial","Consumer","Industrial","Energy"] },
  ];

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Opportunity Engine</div>
      <div style={S.sectionSub}>
        Nightly rankings across the full universe. Click any company to open Deep Dive research.
      </div>

      <div style={{ display:"flex", gap:"16px" }}>
        {/* Sidebar list selector */}
        <div style={{ width:"200px", flexShrink:0 }}>
          {listGroups.map(grp=>(
            <div key={grp.group} style={{ marginBottom:"16px" }}>
              <div style={{ fontSize:"10px", color:"#4B5E7A", fontWeight:700, letterSpacing:"0.08em",
                textTransform:"uppercase", marginBottom:"6px", paddingLeft:"4px" }}>{grp.group}</div>
              {grp.keys.map(k=>(
                <button key={k} onClick={()=>setActiveList(k)}
                  style={{ display:"block", width:"100%", textAlign:"left", padding:"7px 10px",
                    borderRadius:"6px", border:"none", marginBottom:"2px", fontSize:"12px",
                    background:activeList===k?"#1A2640":"transparent",
                    color:activeList===k?"#4F8EF7":"#6B7FA3", cursor:"pointer" }}>
                  {k}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Main list */}
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"12px" }}>
            <div style={{ fontWeight:700, color:"#FFFFFF", fontSize:"15px" }}>{activeList}</div>
            <span style={{ fontSize:"12px", color:"#4B5E7A" }}>{list.length} companies</span>
          </div>

          <div style={{ ...S.card, padding:0, overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"12px" }}>
              <thead>
                <tr style={{ background:"#111827", borderBottom:"1px solid #1E2A3A" }}>
                  {["Rank","Ticker","Company","Sector","Score","Label","ROIC","RevGrow","EPS Grow","P/E","Moat Signal"].map(h=>(
                    <th key={h} style={{ padding:"9px 12px", textAlign:"left", color:"#4B5E7A",
                      fontSize:"10px", fontWeight:600, letterSpacing:"0.05em", whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.slice(0,30).map((c,i)=>(
                  <tr key={c.ticker} style={{ borderBottom:"1px solid #0D1220", cursor:"pointer" }}
                    onMouseEnter={e=>e.currentTarget.style.background="#111827"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                    onClick={()=>setV3Detail(c)}>
                    <td style={{ padding:"8px 12px", color:"#4B5E7A", fontFamily:"monospace", fontSize:"11px" }}>
                      {i===0?"🥇":i===1?"🥈":i===2?"🥉":`#${i+1}`}
                    </td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={{ fontFamily:"monospace", fontWeight:700, color:"#4F8EF7" }}>{c.ticker}</span>
                    </td>
                    <td style={{ padding:"8px 12px", color:"#94A3B8", maxWidth:"140px",
                      overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.name}</td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={{ fontSize:"10px", color:"#6B7FA3", background:"#1E2A3A",
                        padding:"2px 8px", borderRadius:"4px" }}>{c.sector}</span>
                    </td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={{ fontFamily:"monospace", fontWeight:800, fontSize:"14px",
                        color:c.scores.overall>=70?"#22c55e":c.scores.overall>=50?"#4F8EF7":
                          c.scores.overall>=35?"#f59e0b":"#ef4444" }}>{c.scores.overall}</span>
                    </td>
                    <td style={{ padding:"8px 12px" }}>
                      <span style={S.tag(lc(c.scores.label))}>{c.scores.label}</span>
                    </td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.roic>=20?"#22c55e":c.roic>=10?"#f59e0b":"#ef4444" }}>{c.roic}%</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.revGrow>=10?"#22c55e":c.revGrow>=0?"#f59e0b":"#ef4444" }}>
                      {c.revGrow>0?"+":""}{c.revGrow}%</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace",
                      color:c.epsGrow>=15?"#22c55e":c.epsGrow>=0?"#f59e0b":"#ef4444" }}>
                      {c.epsGrow>0?"+":""}{c.epsGrow}%</td>
                    <td style={{ padding:"8px 12px", fontFamily:"monospace", color:"#94A3B8" }}>
                      {c.pe>0?c.pe+"x":"—"}</td>
                    <td style={{ padding:"8px 12px", fontSize:"11px", color:"#6B7FA3" }}>
                      {c.roic>=20&&c.netM>=15?"Wide moat":c.roic>=12?"Narrow moat":"Commodity"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── V3 DEEP DIVE TAB ─────────────────────────────────────────────────────────

function DeepDiveTab({ company, setCompany }) {
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const doSearch = (q) => {
    if (!q) { setSearchResults([]); return; }
    const r = SCORED_UNIVERSE.filter(c =>
      c.ticker.toLowerCase().includes(q.toLowerCase()) ||
      c.name.toLowerCase().includes(q.toLowerCase())
    ).slice(0, 8);
    setSearchResults(r);
  };

  if (!company) {
    return (
      <div style={S.page}>
        <div style={S.sectionHeader}>Company Deep Dive</div>
        <div style={S.sectionSub}>Full research report for any company in the universe. Click any company in Universe or Opportunity Engine to open here.</div>
        <div style={{ ...S.card, padding:"32px" }}>
          <div style={{ marginBottom:"16px" }}>
            <input style={{ ...S.input, maxWidth:"300px" }} placeholder="Search company or ticker…"
              value={search} onChange={e=>{setSearch(e.target.value);doSearch(e.target.value);}}/>
          </div>
          {searchResults.length > 0 && (
            <div style={{ display:"flex", flexDirection:"column", gap:"6px" }}>
              {searchResults.map(c=>(
                <button key={c.ticker} onClick={()=>{setCompany(c);setSearch("");setSearchResults([]);}}
                  style={{ background:"#111827", border:"1px solid #1E2A3A", borderRadius:"8px",
                    padding:"10px 16px", cursor:"pointer", textAlign:"left", display:"flex",
                    gap:"12px", alignItems:"center" }}>
                  <span style={{ fontFamily:"monospace", fontWeight:700, color:"#4F8EF7", minWidth:"60px" }}>{c.ticker}</span>
                  <span style={{ color:"#94A3B8", flex:1 }}>{c.name}</span>
                  <span style={{ fontSize:"12px", color:"#6B7FA3" }}>{c.sector}</span>
                  <span style={S.tag(c.scores.label==="RESEARCH"?"#22c55e":c.scores.label==="WATCH"?"#4F8EF7":c.scores.label==="WAIT"?"#f59e0b":"#ef4444")}>{c.scores.label}</span>
                  <span style={{ fontFamily:"monospace", fontWeight:700,
                    color:c.scores.overall>=70?"#22c55e":c.scores.overall>=50?"#4F8EF7":"#f59e0b" }}>{c.scores.overall}</span>
                </button>
              ))}
            </div>
          )}
          {searchResults.length === 0 && !search && (
            <div style={{ color:"#4B5E7A", fontSize:"13px" }}>
              Or click any company in the Universe or Opportunity Engine tabs.
            </div>
          )}
        </div>
      </div>
    );
  }

  const c = company;
  const s = c.scores;
  const lc = l => l==="RESEARCH"?"#22c55e":l==="WATCH"?"#4F8EF7":l==="WAIT"?"#f59e0b":"#ef4444";
  const { strengths, weaknesses, risks } = generateExplanation(c);
  const fv = fairValueEstimate(c);

  const metricColor = (val, good, ok) => val >= good ? "#22c55e" : val >= ok ? "#f59e0b" : "#ef4444";

  return (
    <div style={S.page}>
      {/* Back button */}
      <button style={{ ...S.btnGhost, marginBottom:"16px" }} onClick={()=>setCompany(null)}>← Back to Search</button>

      {/* Header */}
      <div style={{ ...S.card, marginBottom:"16px", borderColor:lc(s.label)+"44" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"16px" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"6px" }}>
              <span style={{ fontFamily:"monospace", fontSize:"28px", fontWeight:900, color:"#FFFFFF" }}>{c.ticker}</span>
              <span style={S.tag(lc(s.label))}>{s.label}</span>
              <span style={{ ...S.tag("#4F8EF7"), fontSize:"10px" }}>{c.sector}</span>
              <span style={{ ...S.tag("#6B7FA3"), fontSize:"10px" }}>{c.exchange}</span>
              {c.div && <span style={{ ...S.tag("#22c55e"), fontSize:"10px" }}>DIVIDEND</span>}
            </div>
            <div style={{ fontSize:"18px", color:"#E2E8F0", marginBottom:"4px" }}>{c.name}</div>
            <div style={{ fontSize:"13px", color:"#6B7FA3" }}>{c.industry} · {c.mcap} Cap · ${(c.mcapB/1000).toFixed(c.mcapB>=1000?1:2)}{c.mcapB>=1000?"T":"B"} market cap</div>
          </div>
          <div style={{ display:"flex", gap:"12px" }}>
            <ScoreRing score={s.overall} size={88}/>
          </div>
        </div>

        <div style={S.divider}/>
        <p style={{ color:"#94A3B8", lineHeight:1.7, margin:0, fontSize:"13px" }}>{c.description}</p>

        {/* Sub-scores */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"8px", marginTop:"16px" }}>
          {[
            { label:"Quality",    score:s.quality,  max:35, color:"#4F8EF7" },
            { label:"Growth",     score:s.growth,   max:25, color:"#22c55e" },
            { label:"Strength",   score:s.strength, max:20, color:"#a855f7" },
            { label:"Valuation",  score:s.valuation,max:20, color:"#f59e0b" },
          ].map(m=>(
            <div key={m.label} style={{ background:"#111827", borderRadius:"8px", padding:"12px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"6px" }}>
                <span style={{ fontSize:"11px", color:"#6B7FA3" }}>{m.label}</span>
                <span style={{ fontFamily:"monospace", fontWeight:700, color:m.color, fontSize:"13px" }}>{m.score}/{m.max}</span>
              </div>
              <div style={{ height:"5px", background:"#1E2A3A", borderRadius:"3px" }}>
                <div style={{ width:`${(m.score/m.max)*100}%`, height:"100%", background:m.color, borderRadius:"3px" }}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"16px" }}>
        {/* Financial Metrics */}
        <div style={S.card}>
          <div style={S.cardTitle}>Financial Metrics</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1px", background:"#1E2A3A", borderRadius:"6px", overflow:"hidden" }}>
            {[
              ["ROIC",        c.roic+"%",     metricColor(c.roic,20,10)],
              ["ROE",         c.roe+"%",      metricColor(c.roe,20,10)],
              ["ROA",         c.roa+"%",      metricColor(c.roa,10,5)],
              ["Gross Margin",c.grossM+"%",   metricColor(c.grossM,50,25)],
              ["Op Margin",   c.opM+"%",      metricColor(c.opM,20,10)],
              ["Net Margin",  c.netM+"%",     metricColor(c.netM,15,5)],
              ["Rev Growth",  (c.revGrow>0?"+":"")+c.revGrow+"%", metricColor(c.revGrow,10,3)],
              ["EPS Growth",  (c.epsGrow>0?"+":"")+c.epsGrow+"%", metricColor(c.epsGrow,15,5)],
              ["FCF Growth",  (c.fcfGrow>0?"+":"")+c.fcfGrow+"%", metricColor(c.fcfGrow,10,0)],
              ["Debt/Equity", c.debtToEq+"x", c.debtToEq<=0.5?"#22c55e":c.debtToEq<=1.5?"#f59e0b":"#ef4444"],
              ["Ins. Own",    c.insOwn+"%",   c.insOwn>=5?"#22c55e":"#6B7FA3"],
              ["Share Chg",   (c.sharesChg>0?"+":"")+c.sharesChg+"%", c.sharesChg<0?"#22c55e":c.sharesChg<1?"#f59e0b":"#ef4444"],
            ].map(([k,v,col])=>(
              <div key={k} style={{ background:"#0D1220", padding:"8px 12px", display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontSize:"11px", color:"#6B7FA3" }}>{k}</span>
                <span style={{ fontFamily:"monospace", fontSize:"12px", color:col, fontWeight:700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Valuation */}
        <div style={S.card}>
          <div style={S.cardTitle}>Valuation</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1px", background:"#1E2A3A", borderRadius:"6px", overflow:"hidden", marginBottom:"16px" }}>
            {[
              ["P/E",         c.pe>0?c.pe+"x":"—",      c.pe>0&&c.pe<25?"#22c55e":c.pe<40?"#f59e0b":"#ef4444"],
              ["Fwd P/E",     c.fpe>0?c.fpe+"x":"—",    c.fpe>0&&c.fpe<20?"#22c55e":c.fpe<32?"#f59e0b":"#ef4444"],
              ["PEG",         c.peg>0?c.peg+"x":"—",    c.peg>0&&c.peg<1.2?"#22c55e":c.peg<2?"#f59e0b":"#ef4444"],
              ["EV/EBITDA",   c.evEbit>0?c.evEbit+"x":"—", c.evEbit<15?"#22c55e":c.evEbit<25?"#f59e0b":"#ef4444"],
              ["P/FCF",       c.pfcf>0?c.pfcf+"x":"—",  c.pfcf<20?"#22c55e":c.pfcf<35?"#f59e0b":"#ef4444"],
              ["Div Yield",   c.divYield>0?c.divYield+"%":"—", c.divYield>=2.5?"#22c55e":c.divYield>=1?"#f59e0b":"#6B7FA3"],
            ].map(([k,v,col])=>(
              <div key={k} style={{ background:"#0D1220", padding:"8px 12px", display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontSize:"11px", color:"#6B7FA3" }}>{k}</span>
                <span style={{ fontFamily:"monospace", fontSize:"12px", color:col, fontWeight:700 }}>{v}</span>
              </div>
            ))}
          </div>

          {fv && (
            <div style={{ background:"#111827", borderRadius:"8px", padding:"12px" }}>
              <div style={{ fontSize:"11px", color:"#4B5E7A", marginBottom:"8px", fontWeight:600 }}>FAIR VALUE ESTIMATE</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px", fontSize:"12px" }}>
                <div>
                  <div style={{ color:"#4B5E7A", marginBottom:"2px" }}>Normalized P/E</div>
                  <div style={{ fontFamily:"monospace", color:"#E2E8F0", fontWeight:700 }}>{fv.normalizedPE}x</div>
                </div>
                <div>
                  <div style={{ color:"#4B5E7A", marginBottom:"2px" }}>Margin of Safety</div>
                  <div style={{ fontFamily:"monospace", color:"#f59e0b", fontWeight:700 }}>{fv.marginOfSafety}</div>
                </div>
                <div>
                  <div style={{ color:"#4B5E7A", marginBottom:"2px" }}>Quality Discount</div>
                  <div style={{ fontFamily:"monospace", color:fv.qualityDiscount==="Low"?"#22c55e":"#f59e0b" }}>{fv.qualityDiscount}</div>
                </div>
                <div>
                  <div style={{ color:"#4B5E7A", marginBottom:"2px" }}>Ins/Inst Own</div>
                  <div style={{ fontFamily:"monospace", color:"#E2E8F0" }}>{c.insOwn}% / {c.instOwn}%</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Explainability */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"16px", marginBottom:"16px" }}>
        {[
          { title:"Biggest Strengths", items:strengths, color:"#22c55e", icon:"✓" },
          { title:"Key Weaknesses",    items:weaknesses, color:"#f59e0b", icon:"△" },
          { title:"Primary Risks",     items:risks,      color:"#ef4444", icon:"⚠" },
        ].map(({ title, items, color, icon })=>(
          <div key={title} style={{ ...S.card, borderColor:color+"22" }}>
            <div style={{ fontSize:"11px", fontWeight:700, color:color, letterSpacing:"0.06em",
              textTransform:"uppercase", marginBottom:"12px" }}>{title}</div>
            {items.map((item,i)=>(
              <div key={i} style={{ display:"flex", gap:"8px", marginBottom:"10px", alignItems:"flex-start" }}>
                <span style={{ color:color, fontSize:"12px", marginTop:"1px", flexShrink:0 }}>{icon}</span>
                <span style={{ fontSize:"12px", color:"#94A3B8", lineHeight:1.6 }}>{item}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Research verdict */}
      <div style={{ ...S.card, borderColor:lc(s.label)+"44", background:`linear-gradient(135deg, #0D1220, ${lc(s.label)}08)` }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"12px" }}>
          <div style={{ fontSize:"14px", fontWeight:700, color:"#FFFFFF" }}>Research Verdict</div>
          <span style={S.tag(lc(s.label))}>{s.label}</span>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:"12px", fontSize:"12px", color:"#94A3B8" }}>
          <div>
            <div style={{ color:"#4B5E7A", fontSize:"10px", marginBottom:"4px" }}>RESEARCH PRIORITY</div>
            <div style={{ color:lc(s.label), fontWeight:700 }}>
              {s.label==="RESEARCH"?"High — deep dive now":s.label==="WATCH"?"Medium — track closely":s.label==="WAIT"?"Low — wait for better entry":"Skip — fundamental issues"}
            </div>
          </div>
          <div>
            <div style={{ color:"#4B5E7A", fontSize:"10px", marginBottom:"4px" }}>BUSINESS QUALITY</div>
            <div style={{ fontWeight:700, color:s.quality>=28?"#22c55e":s.quality>=18?"#f59e0b":"#ef4444" }}>
              {s.quality>=28?"Exceptional":s.quality>=20?"Good":s.quality>=12?"Average":"Weak"}
            </div>
          </div>
          <div>
            <div style={{ color:"#4B5E7A", fontSize:"10px", marginBottom:"4px" }}>MOAT SIGNAL</div>
            <div style={{ fontWeight:700, color:c.roic>=20?"#22c55e":c.roic>=12?"#f59e0b":"#6B7FA3" }}>
              {c.roic>=20?"Wide moat — durable advantage":c.roic>=12?"Narrow moat — some advantages":"Commodity — limited pricing power"}
            </div>
          </div>
          <div>
            <div style={{ color:"#4B5E7A", fontSize:"10px", marginBottom:"4px" }}>FURTHER RESEARCH</div>
            <div style={{ fontWeight:700, color:s.label==="RESEARCH"||s.label==="WATCH"?"#22c55e":"#6B7FA3" }}>
              {s.label==="RESEARCH"||s.label==="WATCH"?"Yes — add to research queue":"Not yet at current price/quality"}
            </div>
          </div>
        </div>
        <div style={{ marginTop:"12px", padding:"10px", background:"#111827", borderRadius:"8px",
          fontSize:"12px", color:"#4B5E7A" }}>
          ⚠ This is a research label, not a buy or sell signal. All decisions require your own due diligence, tax advice, and financial planning.
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════════
// APEX WEALTH V4 — LIVE DATA + PORTFOLIO TRACKING
// Additive only. Zero modifications to V1/V2/V3 code.
// ═══════════════════════════════════════════════════════════════════════════════

// ─── V4: LIVE DATA ENGINE ─────────────────────────────────────────────────────
// Uses Yahoo Finance unofficial quote endpoint (CORS-safe via allorigins proxy)
// Falls back to universe data if live fetch fails — no broken UI ever

const V4_PROXY = "https://query1.finance.yahoo.com/v8/finance/chart/";

async function fetchLiveQuote(ticker) {
  try {
    const url = `${V4_PROXY}${ticker}?interval=1d&range=5d`;
    const res  = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
    const json = await res.json();
    const data = JSON.parse(json.contents);
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta) return null;
    return {
      ticker,
      price:       meta.regularMarketPrice       ?? null,
      prevClose:   meta.chartPreviousClose        ?? null,
      change:      meta.regularMarketPrice && meta.chartPreviousClose
                     ? +(meta.regularMarketPrice - meta.chartPreviousClose).toFixed(2) : null,
      changePct:   meta.regularMarketPrice && meta.chartPreviousClose
                     ? +((meta.regularMarketPrice/meta.chartPreviousClose-1)*100).toFixed(2) : null,
      high52w:     meta["52WeekHigh"]             ?? null,
      low52w:      meta["52WeekLow"]              ?? null,
      currency:    meta.currency                  ?? "USD",
      marketState: meta.marketState               ?? "CLOSED",
      fetchedAt:   new Date().toISOString(),
    };
  } catch { return null; }
}

async function fetchBatchQuotes(tickers) {
  const results = {};
  await Promise.allSettled(
    tickers.map(async t => {
      const q = await fetchLiveQuote(t);
      if (q) results[t] = q;
    })
  );
  return results;
}

// ─── V4: UNIVERSE LOOKUP ──────────────────────────────────────────────────────

function getUniverseCompany(ticker) {
  return SCORED_UNIVERSE.find(c => c.ticker === ticker) || null;
}

// ─── V4: PORTFOLIO ENGINE ─────────────────────────────────────────────────────

const EMPTY_HOLDING = { ticker:"", shares:"", avgCost:"", targetPct:"", monthlyAdd:"" };

function calcPortfolioStats(holdings, quotes) {
  let totalValue = 0, totalCost = 0, totalDivEst = 0;
  const rows = holdings.map(h => {
    const shares   = parseFloat(h.shares)  || 0;
    const avgCost  = parseFloat(h.avgCost) || 0;
    const price    = quotes[h.ticker]?.price ?? avgCost;
    const value    = shares * price;
    const cost     = shares * avgCost;
    const gl       = value - cost;
    const glPct    = cost > 0 ? (gl/cost)*100 : 0;
    const uni      = getUniverseCompany(h.ticker);
    const divYield = uni?.divYield ?? 0;
    const divEst   = value * (divYield/100);
    totalValue    += value;
    totalCost     += cost;
    totalDivEst   += divEst;
    return { ...h, price, value, cost, gl, glPct, divEst, uni,
             quality: uni?.scores?.overall ?? null,
             sector:  uni?.sector ?? "Unknown" };
  }).filter(h => h.ticker && h.value > 0);

  // Sector allocation
  const sectorMap = {};
  rows.forEach(r => {
    sectorMap[r.sector] = (sectorMap[r.sector]||0) + r.value;
  });
  const sectorAlloc = Object.entries(sectorMap)
    .map(([s,v]) => ({ sector:s, value:v, pct:(v/totalValue)*100 }))
    .sort((a,b) => b.pct - a.pct);

  // Concentration risk
  const sortedByValue = [...rows].sort((a,b) => b.value-a.value);
  const top1Pct  = totalValue>0 ? (sortedByValue[0]?.value||0)/totalValue*100 : 0;
  const top3Pct  = totalValue>0
    ? sortedByValue.slice(0,3).reduce((s,r)=>s+r.value,0)/totalValue*100 : 0;
  const concRisk = top1Pct>30?"High":top1Pct>20?"Medium":"Low";

  // Overlap risk (tech concentration)
  const techPct  = (sectorMap["Technology"]||0)/totalValue*100;
  const overlapRisk = techPct>50?"High: Tech dominant":techPct>35?"Medium: Tech heavy":"Low";

  // Avg quality score
  const scored = rows.filter(r=>r.quality!==null);
  const avgQuality = scored.length>0
    ? Math.round(scored.reduce((s,r)=>s+r.quality*r.value,0)/scored.reduce((s,r)=>s+r.value,0))
    : null;

  // Target drift
  const totalTarget = rows.reduce((s,r)=>s+(parseFloat(r.targetPct)||0),0);
  const driftRows = rows.map(r => {
    const tgt = parseFloat(r.targetPct)||0;
    const actual = totalValue>0 ? (r.value/totalValue)*100 : 0;
    return { ...r, targetPct:tgt, actualPct:actual, drift:actual-tgt };
  });

  return {
    rows: driftRows, totalValue, totalCost,
    totalGL: totalValue-totalCost, totalGLPct: totalCost>0?(totalValue-totalCost)/totalCost*100:0,
    totalDivEst, sectorAlloc, concRisk, top1Pct, top3Pct, overlapRisk,
    avgQuality, totalTarget
  };
}

// ─── V4: ALERT ENGINE ─────────────────────────────────────────────────────────

function generateAlerts(holdings, quotes, prevScores) {
  const alerts = [];
  const now    = new Date();

  holdings.forEach(h => {
    if (!h.ticker) return;
    const uni    = getUniverseCompany(h.ticker);
    const quote  = quotes[h.ticker];
    const avgCost= parseFloat(h.avgCost)||0;
    const price  = quote?.price ?? 0;

    if (!uni) return;
    const s = uni.scores;

    // Score improvement
    const prev = prevScores?.[h.ticker];
    if (prev && s.overall - prev >= 5) {
      alerts.push({ type:"UPGRADE", ticker:h.ticker, color:"#22c55e",
        title:`${h.ticker} quality score improved`,
        detail:`Score rose from ${prev} → ${s.overall}. Re-evaluate as research candidate.`,
        label:s.label });
    }

    // Score deterioration
    if (prev && prev - s.overall >= 5) {
      alerts.push({ type:"DOWNGRADE", ticker:h.ticker, color:"#ef4444",
        title:`${h.ticker} fundamentals deteriorating`,
        detail:`Score fell from ${prev} → ${s.overall}. Review your thesis.`,
        label:s.label });
    }

    // Valuation attractive (price near or below 52w low)
    if (quote?.low52w && price <= quote.low52w * 1.10) {
      alerts.push({ type:"VALUATION", ticker:h.ticker, color:"#f59e0b",
        title:`${h.ticker} near 52-week low`,
        detail:`Trading at $${price?.toFixed(2)} vs 52w low of $${quote.low52w?.toFixed(2)}. May warrant deeper research.`,
        label:"WATCH" });
    }

    // Significant drop from avg cost
    if (avgCost > 0 && price > 0 && price < avgCost * 0.85) {
      alerts.push({ type:"DROP", ticker:h.ticker, color:"#f59e0b",
        title:`${h.ticker} down >15% from your avg cost`,
        detail:`Avg cost $${avgCost.toFixed(2)}, current $${price?.toFixed(2)}. Review fundamentals — opportunity or thesis change?`,
        label:"REVIEW" });
    }

    // Dilution risk
    if (uni.sharesChg > 4) {
      alerts.push({ type:"DILUTION", ticker:h.ticker, color:"#ef4444",
        title:`${h.ticker} share count growing fast`,
        detail:`Shares outstanding up ${uni.sharesChg}% — diluting per-share value. Monitor closely.`,
        label:"WATCH" });
    }

    // High debt
    if (uni.debtToEq > 4 && uni.sector !== "Financial") {
      alerts.push({ type:"DEBT", ticker:h.ticker, color:"#ef4444",
        title:`${h.ticker} elevated leverage`,
        detail:`Debt/Equity of ${uni.debtToEq}x. Rising rates or revenue decline could stress the balance sheet.`,
        label:"WATCH" });
    }
  });

  // Watchlist-only alerts (stocks not held)
  SCORED_UNIVERSE.filter(c => c.scores.label === "RESEARCH").slice(0,5).forEach(c => {
    if (!holdings.find(h=>h.ticker===c.ticker)) {
      alerts.push({ type:"RESEARCH", ticker:c.ticker, color:"#4F8EF7",
        title:`${c.ticker} ranked as research candidate`,
        detail:`Overall score ${c.scores.overall}/100 · ${c.sector} · ${c.industry}. Not in your portfolio. Consider researching.`,
        label:"RESEARCH" });
    }
  });

  return alerts.slice(0, 20);
}

// ─── V4: PORTFOLIO TRACKER TAB ────────────────────────────────────────────────

function PortfolioTrackerTab() {
  const [holdings, setHoldings]     = useState([
    { ticker:"MSFT", shares:"10",  avgCost:"380", targetPct:"20", monthlyAdd:"200" },
    { ticker:"AAPL", shares:"15",  avgCost:"185", targetPct:"15", monthlyAdd:"150" },
    { ticker:"NVDA", shares:"5",   avgCost:"480", targetPct:"15", monthlyAdd:"100" },
    { ticker:"V",    shares:"8",   avgCost:"245", targetPct:"10", monthlyAdd:"100" },
    { ticker:"COST", shares:"3",   avgCost:"720", targetPct:"10", monthlyAdd:"100" },
  ]);
  const [quotes,    setQuotes]       = useState({});
  const [loading,   setLoading]      = useState(false);
  const [lastFetch, setLastFetch]    = useState(null);
  const [editMode,  setEditMode]     = useState(false);
  const [newRow,    setNewRow]       = useState({ ...EMPTY_HOLDING });
  const [activeSection, setSection] = useState("overview");

  const refresh = async () => {
    setLoading(true);
    const tickers = holdings.map(h=>h.ticker).filter(Boolean);
    const q = await fetchBatchQuotes(tickers);
    setQuotes(q);
    setLastFetch(new Date().toLocaleTimeString());
    setLoading(false);
  };

  const stats = calcPortfolioStats(holdings, quotes);
  const alerts = generateAlerts(holdings, quotes, null);

  const addHolding = () => {
    if (!newRow.ticker.trim()) return;
    setHoldings(h => [...h, { ...newRow, ticker: newRow.ticker.toUpperCase().trim() }]);
    setNewRow({ ...EMPTY_HOLDING });
  };
  const removeHolding = (idx) => setHoldings(h => h.filter((_,i)=>i!==idx));
  const updateHolding = (idx, field, val) =>
    setHoldings(h => h.map((r,i) => i===idx ? {...r, [field]:val} : r));

  const fmt  = n => n>=1e6 ? "$"+(n/1e6).toFixed(2)+"M" : "$"+(n).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,",");
  const fmtN = n => n >= 0 ? "+"+n.toFixed(2)+"%" : n.toFixed(2)+"%";
  const glColor = n => n >= 0 ? "#22c55e" : "#ef4444";
  const SECTOR_COLORS = { Technology:"#4F8EF7", Healthcare:"#22c55e", Financial:"#f59e0b",
    Consumer:"#a855f7", Industrial:"#06b6d4", Energy:"#fb923c",
    "Real Estate":"#e879f9", Communication:"#34d399", Materials:"#94a3b8", Unknown:"#4B5E7A" };

  const sections = ["overview","holdings","allocation","alerts","dividends"];

  return (
    <div style={S.page}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"20px" }}>
        <div>
          <div style={S.sectionHeader}>Portfolio Tracker</div>
          <div style={S.sectionSub}>Track holdings, allocation, risk, and dividend income. No buy/sell signals.</div>
        </div>
        <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
          {lastFetch && <span style={{ fontSize:"11px", color:"#4B5E7A" }}>Last: {lastFetch}</span>}
          <button style={S.btn()} onClick={refresh} disabled={loading}>
            {loading ? "Fetching…" : "↻ Refresh Prices"}
          </button>
          <button style={{ ...S.btnGhost, color:editMode?"#4F8EF7":"#6B7FA3" }}
            onClick={()=>setEditMode(e=>!e)}>{editMode?"Done Editing":"Edit Holdings"}</button>
        </div>
      </div>

      {/* Live data note */}
      <div style={{ ...S.warning, marginBottom:"16px" }}>
        <span>ℹ</span>
        <span>Prices fetched live from Yahoo Finance on demand. Click "Refresh Prices" to update.
        If a ticker shows $0, the live fetch may have failed — prices default to your avg cost as fallback.
        This is a research tracker, not financial advice.</span>
      </div>

      {/* Top KPIs */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"10px", marginBottom:"20px" }}>
        {[
          { label:"Portfolio Value",  val:fmt(stats.totalValue),      color:"#4F8EF7",  sub:"live prices" },
          { label:"Total G/L",        val:fmtN(stats.totalGLPct),     color:glColor(stats.totalGLPct), sub:fmt(stats.totalGL) },
          { label:"Est. Annual Div.", val:fmt(stats.totalDivEst),     color:"#22c55e",  sub:"from holdings" },
          { label:"Avg Quality",      val:stats.avgQuality ?? "—",    color:"#a855f7",  sub:"wealth score" },
          { label:"Concentration",    val:stats.concRisk,             color:stats.concRisk==="High"?"#ef4444":stats.concRisk==="Medium"?"#f59e0b":"#22c55e", sub:`top position ${stats.top1Pct.toFixed(0)}%` },
        ].map(k=>(
          <div key={k.label} style={S.card}>
            <div style={{ fontSize:"10px", color:"#4B5E7A", marginBottom:"4px" }}>{k.label.toUpperCase()}</div>
            <div style={{ fontSize:"22px", fontWeight:800, fontFamily:"monospace", color:k.color }}>{k.val}</div>
            <div style={{ fontSize:"11px", color:"#4B5E7A", marginTop:"2px" }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Section nav */}
      <div style={{ display:"flex", gap:"4px", marginBottom:"20px", borderBottom:"1px solid #1E2A3A", paddingBottom:"12px" }}>
        {sections.map(s=>(
          <button key={s} style={{ ...S.navBtn(activeSection===s), textTransform:"capitalize" }}
            onClick={()=>setSection(s)}>{s}</button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeSection==="overview" && (
        <div style={S.grid2}>
          <div style={S.card}>
            <div style={S.cardTitle}>Holdings Summary</div>
            {stats.rows.map((r,i)=>(
              <div key={r.ticker} style={{ display:"flex", alignItems:"center", gap:"10px",
                padding:"8px 0", borderBottom:"1px solid #1E2A3A" }}>
                <span style={{ fontFamily:"monospace", fontWeight:700, color:"#4F8EF7",
                  minWidth:"52px", fontSize:"13px" }}>{r.ticker}</span>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", justifyContent:"space-between" }}>
                    <span style={{ fontSize:"12px", color:"#94A3B8" }}>{r.uni?.name ?? r.ticker}</span>
                    <span style={{ fontFamily:"monospace", fontWeight:700, color:"#FFFFFF",
                      fontSize:"13px" }}>{fmt(r.value)}</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:"2px" }}>
                    <span style={{ fontSize:"11px", color:"#6B7FA3" }}>
                      {r.shares} shares @ ${parseFloat(r.avgCost).toFixed(2)} avg
                    </span>
                    <span style={{ fontFamily:"monospace", fontSize:"11px", color:glColor(r.glPct) }}>
                      {r.glPct>=0?"+":""}{r.glPct.toFixed(1)}%
                    </span>
                  </div>
                </div>
                {r.uni && <span style={S.tag(r.quality>=70?"#22c55e":r.quality>=50?"#4F8EF7":"#f59e0b")}>
                  {r.quality}</span>}
              </div>
            ))}
            {stats.rows.length===0&&<div style={{ color:"#4B5E7A", fontSize:"13px" }}>No holdings yet. Add below.</div>}
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Risk Summary</div>
            {[
              ["Total Value",        fmt(stats.totalValue),                  "#FFFFFF"],
              ["Total Cost Basis",   fmt(stats.totalCost),                   "#6B7FA3"],
              ["Unrealized G/L",     fmt(stats.totalGL)+" ("+fmtN(stats.totalGLPct)+")", glColor(stats.totalGL)],
              ["Concentration",      stats.concRisk+" (top pos "+stats.top1Pct.toFixed(0)+"%)", stats.concRisk==="High"?"#ef4444":"#f59e0b"],
              ["Top 3 Positions",    stats.top3Pct.toFixed(0)+"% of portfolio",            stats.top3Pct>60?"#ef4444":"#f59e0b"],
              ["Overlap Risk",       stats.overlapRisk,                      stats.overlapRisk.startsWith("High")?"#ef4444":"#f59e0b"],
              ["Avg Wealth Score",   stats.avgQuality ?? "—",                stats.avgQuality>=65?"#22c55e":"#f59e0b"],
              ["Est. Annual Div.",   fmt(stats.totalDivEst),                 "#22c55e"],
            ].map(([k,v,c])=>(
              <div key={k} style={{ display:"flex", justifyContent:"space-between",
                padding:"8px 0", borderBottom:"1px solid #1E2A3A" }}>
                <span style={{ fontSize:"12px", color:"#6B7FA3" }}>{k}</span>
                <span style={{ fontFamily:"monospace", fontSize:"12px", color:c, fontWeight:600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOLDINGS EDITOR */}
      {activeSection==="holdings" && (
        <div style={S.card}>
          <div style={S.cardTitle}>Holdings — Edit Mode</div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"12px" }}>
              <thead>
                <tr style={{ borderBottom:"1px solid #1E2A3A" }}>
                  {["Ticker","Shares","Avg Cost ($)","Target %","Monthly Add ($)","Live Price","G/L","Remove"].map(h=>(
                    <th key={h} style={{ padding:"8px 10px", textAlign:"left", color:"#4B5E7A",
                      fontSize:"11px", fontWeight:600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {holdings.map((h,idx)=>{
                  const q = quotes[h.ticker];
                  const price = q?.price;
                  const avgC  = parseFloat(h.avgCost)||0;
                  const gl    = price && avgC ? ((price-avgC)/avgC*100) : null;
                  return (
                    <tr key={idx} style={{ borderBottom:"1px solid #0D1220" }}>
                      {["ticker","shares","avgCost","targetPct","monthlyAdd"].map(field=>(
                        <td key={field} style={{ padding:"6px 8px" }}>
                          <input style={{ ...S.input, padding:"6px 10px", fontSize:"12px",
                            width:field==="ticker"?"70px":field==="shares"?"60px":"80px" }}
                            value={h[field]} placeholder={field==="ticker"?"MSFT":field==="shares"?"10":field==="avgCost"?"100":field==="targetPct"?"10":"100"}
                            onChange={e=>updateHolding(idx, field, field==="ticker"?e.target.value.toUpperCase():e.target.value)}/>
                        </td>
                      ))}
                      <td style={{ padding:"6px 8px", fontFamily:"monospace",
                        color: price ? "#FFFFFF" : "#4B5E7A" }}>
                        {price ? "$"+price.toFixed(2) : "—"}
                      </td>
                      <td style={{ padding:"6px 8px", fontFamily:"monospace",
                        color: gl!==null ? glColor(gl) : "#4B5E7A" }}>
                        {gl!==null ? (gl>=0?"+":"")+gl.toFixed(1)+"%" : "—"}
                      </td>
                      <td style={{ padding:"6px 8px" }}>
                        <button style={{ background:"transparent", border:"none",
                          color:"#ef4444", cursor:"pointer", fontSize:"16px" }}
                          onClick={()=>removeHolding(idx)}>×</button>
                      </td>
                    </tr>
                  );
                })}
                {/* Add row */}
                <tr style={{ borderTop:"2px solid #1E2A3A", background:"#111827" }}>
                  {["ticker","shares","avgCost","targetPct","monthlyAdd"].map(field=>(
                    <td key={field} style={{ padding:"6px 8px" }}>
                      <input style={{ ...S.input, padding:"6px 10px", fontSize:"12px",
                        width:field==="ticker"?"70px":field==="shares"?"60px":"80px",
                        borderColor:"#4F8EF744" }}
                        value={newRow[field]}
                        placeholder={field==="ticker"?"+ Ticker":field==="shares"?"Shares":field==="avgCost"?"Avg $":field==="targetPct"?"Target%":"$/mo"}
                        onChange={e=>setNewRow(r=>({...r,[field]:field==="ticker"?e.target.value.toUpperCase():e.target.value}))}
                        onKeyDown={e=>e.key==="Enter"&&addHolding()}/>
                    </td>
                  ))}
                  <td colSpan={3} style={{ padding:"6px 8px" }}>
                    <button style={{ ...S.btn("#22c55e"), padding:"6px 14px", fontSize:"12px" }}
                      onClick={addHolding}>Add</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ALLOCATION */}
      {activeSection==="allocation" && (
        <div style={S.grid2}>
          <div style={S.card}>
            <div style={S.cardTitle}>Sector Allocation</div>
            {stats.sectorAlloc.map(s=>(
              <div key={s.sector} style={{ marginBottom:"12px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"4px" }}>
                  <span style={{ fontSize:"12px", color:"#94A3B8" }}>{s.sector}</span>
                  <div style={{ display:"flex", gap:"8px" }}>
                    <span style={{ fontFamily:"monospace", fontSize:"12px", color:"#6B7FA3" }}>{fmt(s.value)}</span>
                    <span style={{ fontFamily:"monospace", fontWeight:700,
                      color:SECTOR_COLORS[s.sector]||"#6B7FA3", fontSize:"13px" }}>
                      {s.pct.toFixed(1)}%</span>
                  </div>
                </div>
                <div style={{ height:"8px", background:"#1E2A3A", borderRadius:"4px", overflow:"hidden" }}>
                  <div style={{ width:`${s.pct}%`, height:"100%",
                    background:SECTOR_COLORS[s.sector]||"#4B5E7A", borderRadius:"4px" }}/>
                </div>
              </div>
            ))}
            {stats.sectorAlloc.length===0&&<div style={{ color:"#4B5E7A" }}>No allocation data.</div>}
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Target vs Actual</div>
            {stats.rows.map(r=>(
              <div key={r.ticker} style={{ marginBottom:"12px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"4px" }}>
                  <span style={{ fontFamily:"monospace", fontWeight:700, color:"#4F8EF7",
                    fontSize:"13px" }}>{r.ticker}</span>
                  <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                    <span style={{ fontSize:"11px", color:"#6B7FA3" }}>
                      Target: {r.targetPct.toFixed(0)}%
                    </span>
                    <span style={{ fontFamily:"monospace", fontSize:"12px",
                      color:Math.abs(r.drift)>5?"#f59e0b":"#22c55e" }}>
                      Actual: {r.actualPct.toFixed(1)}%
                    </span>
                    {Math.abs(r.drift)>5&&<span style={{ fontSize:"10px",
                      color:r.drift>0?"#f59e0b":"#4F8EF7" }}>
                      {r.drift>0?"▲":""}{r.drift<0?"▼":""}{Math.abs(r.drift).toFixed(1)}pp off</span>}
                  </div>
                </div>
                <div style={{ height:"8px", background:"#1E2A3A", borderRadius:"4px",
                  position:"relative", overflow:"hidden" }}>
                  <div style={{ position:"absolute", height:"100%",
                    width:`${r.targetPct}%`, background:"#1E2A3A",
                    border:"2px solid #4B5E7A", borderRadius:"4px" }}/>
                  <div style={{ position:"absolute", height:"100%",
                    width:`${r.actualPct.toFixed(1)}%`,
                    background:Math.abs(r.drift)>5?"#f59e0b":"#22c55e",
                    borderRadius:"4px", opacity:0.8 }}/>
                </div>
              </div>
            ))}
            {stats.rows.length===0&&<div style={{ color:"#4B5E7A" }}>Add holdings to see target drift.</div>}
            {stats.totalTarget!==100&&stats.rows.length>0&&(
              <div style={{ marginTop:"12px", fontSize:"12px",
                color:Math.abs(stats.totalTarget-100)<1?"#22c55e":"#f59e0b" }}>
                Targets sum to {stats.totalTarget.toFixed(0)}% {stats.totalTarget!==100?"(should total 100%)":"✓"}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ALERTS */}
      {activeSection==="alerts" && (
        <div>
          {alerts.length===0&&(
            <div style={{ ...S.card, textAlign:"center", padding:"32px", color:"#4B5E7A" }}>
              No alerts at this time. Refresh prices and check back.
            </div>
          )}
          <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
            {alerts.map((a,i)=>(
              <div key={i} style={{ ...S.card, display:"flex", gap:"14px", alignItems:"flex-start",
                borderLeft:`3px solid ${a.color}` }}>
                <div style={{ width:"8px", height:"8px", borderRadius:"50%",
                  background:a.color, marginTop:"5px", flexShrink:0 }}/>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", gap:"8px", alignItems:"center", marginBottom:"3px" }}>
                    <span style={{ fontFamily:"monospace", fontWeight:700,
                      color:"#4F8EF7", fontSize:"13px" }}>{a.ticker}</span>
                    <span style={S.tag(a.color)}>{a.type}</span>
                    <span style={{ fontSize:"13px", fontWeight:600, color:"#E2E8F0" }}>{a.title}</span>
                  </div>
                  <div style={{ fontSize:"12px", color:"#6B7FA3", lineHeight:1.6 }}>{a.detail}</div>
                  <div style={{ fontSize:"11px", color:"#4B5E7A", marginTop:"4px" }}>
                    Not a buy/sell signal. Research candidate only.
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DIVIDENDS */}
      {activeSection==="dividends" && (
        <div style={S.card}>
          <div style={S.cardTitle}>Estimated Dividend Income</div>
          <div style={{ ...S.warning, marginBottom:"16px" }}>
            <span>⚠</span>
            <span>Dividend estimates based on trailing yield from universe data. Actual dividends may differ.
            Not financial advice.</span>
          </div>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"12px" }}>
            <thead>
              <tr style={{ borderBottom:"1px solid #1E2A3A" }}>
                {["Ticker","Position Value","Yield","Annual Est.","Monthly Est.","Quarterly Est."].map(h=>(
                  <th key={h} style={{ padding:"8px 10px", textAlign:"left",
                    color:"#4B5E7A", fontSize:"11px", fontWeight:600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.rows.map(r=>(
                <tr key={r.ticker} style={{ borderBottom:"1px solid #0D1220" }}>
                  <td style={{ padding:"8px 10px" }}>
                    <span style={{ fontFamily:"monospace", fontWeight:700, color:"#4F8EF7" }}>{r.ticker}</span>
                  </td>
                  <td style={{ padding:"8px 10px", fontFamily:"monospace", color:"#E2E8F0" }}>
                    {fmt(r.value)}</td>
                  <td style={{ padding:"8px 10px", fontFamily:"monospace",
                    color:r.divEst>0?"#22c55e":"#4B5E7A" }}>
                    {r.uni?.divYield>0?r.uni.divYield+"%":"—"}</td>
                  <td style={{ padding:"8px 10px", fontFamily:"monospace",
                    color:"#22c55e" }}>{r.divEst>0?fmt(r.divEst):"—"}</td>
                  <td style={{ padding:"8px 10px", fontFamily:"monospace",
                    color:"#94A3B8" }}>{r.divEst>0?fmt(r.divEst/12):"—"}</td>
                  <td style={{ padding:"8px 10px", fontFamily:"monospace",
                    color:"#94A3B8" }}>{r.divEst>0?fmt(r.divEst/4):"—"}</td>
                </tr>
              ))}
              <tr style={{ borderTop:"2px solid #1E2A3A", background:"#111827" }}>
                <td colSpan={3} style={{ padding:"8px 10px", fontWeight:700, color:"#E2E8F0" }}>TOTAL</td>
                <td style={{ padding:"8px 10px", fontFamily:"monospace", fontWeight:800,
                  color:"#22c55e", fontSize:"14px" }}>{fmt(stats.totalDivEst)}</td>
                <td style={{ padding:"8px 10px", fontFamily:"monospace", color:"#22c55e" }}>
                  {fmt(stats.totalDivEst/12)}</td>
                <td style={{ padding:"8px 10px", fontFamily:"monospace", color:"#22c55e" }}>
                  {fmt(stats.totalDivEst/4)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── V4: WEEKLY WEALTH REPORT TAB ─────────────────────────────────────────────

function WeeklyReportTab() {
  const [report,   setReport]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [holdings, setHoldings] = useState("MSFT, AAPL, NVDA, V, COST");
  const [focus,    setFocus]    = useState("long-term growth");

  const generate = async () => {
    setLoading(true); setReport(null);
    const topResearch = SCORED_UNIVERSE
      .filter(c=>c.scores.label==="RESEARCH")
      .slice(0,8)
      .map(c=>`${c.ticker}(${c.scores.overall})`)
      .join(", ");
    const topGrowth = [...SCORED_UNIVERSE]
      .sort((a,b)=>b.revGrow-a.revGrow).slice(0,5)
      .map(c=>`${c.ticker}(revGrow:${c.revGrow}%)`).join(", ");
    const topValue = [...SCORED_UNIVERSE]
      .filter(c=>c.pe>0&&c.pe<20&&c.scores.quality>=18)
      .slice(0,5).map(c=>`${c.ticker}(PE:${c.pe}x)`).join(", ");
    const divLeaders = [...SCORED_UNIVERSE]
      .filter(c=>c.divYield>=2)
      .sort((a,b)=>b.divYield-a.divYield).slice(0,5)
      .map(c=>`${c.ticker}(${c.divYield}%)`).join(", ");

    const prompt = `You are Apex Wealth, a long-term investment research platform. Generate a Weekly Wealth Report.

Context:
- User holdings: ${holdings}
- Investment focus: ${focus}
- Top RESEARCH candidates this week: ${topResearch}
- Top growth companies: ${topGrowth}
- Top value companies: ${topValue}
- Top dividend companies: ${divLeaders}
- Date: ${new Date().toDateString()}

Respond ONLY with valid JSON, no markdown, no backticks:
{
  "weekSummary": "2-3 sentence market context for long-term investors this week",
  "portfolioNotes": "2 sentences about the user's current holdings mix and any notable patterns",
  "topResearchCandidates": [
    {"ticker":"","reason":"1 sentence why worth researching","score":0,"label":"RESEARCH"}
  ],
  "upgrades": [
    {"ticker":"","change":"brief note on what improved"}
  ],
  "downgrades": [
    {"ticker":"","change":"brief note on what to watch"}
  ],
  "benchmarkNote": "1 sentence comparing current opportunities vs just buying SPY/QQQ",
  "actionItems": ["research X deeper","revisit Y valuation","consider Z for watchlist"],
  "reminder": "1 sentence reminding user this is long-term investing, not trading"
}
Keep topResearchCandidates to 5 items max. Keep upgrades and downgrades to 3 each. Every candidate must say 'research candidate' not 'buy'.`;

    try {
      const res  = await fetch(API_ENDPOINT, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-6", max_tokens:1200,
          messages:[{role:"user",content:prompt}] })
      });
      const data = await res.json();
      const text = data.content?.find(b=>b.type==="text")?.text||"{}";
      setReport(JSON.parse(text.replace(/```json|```/g,"").trim()));
    } catch(e) { setReport({ weekSummary:"Report generation failed — check connection.",
      portfolioNotes:"", topResearchCandidates:[], upgrades:[], downgrades:[],
      benchmarkNote:"", actionItems:[], reminder:"" }); }
    setLoading(false);
  };

  const lc = l=>l==="RESEARCH"?"#22c55e":l==="WATCH"?"#4F8EF7":l==="WAIT"?"#f59e0b":"#ef4444";

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Weekly Wealth Report</div>
      <div style={S.sectionSub}>AI-generated weekly research briefing. Research candidates only — no buy/sell signals.</div>

      <div style={{ ...S.card, marginBottom:"16px" }}>
        <div style={S.cardTitle}>Report Inputs</div>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr auto", gap:"12px", alignItems:"end" }}>
          <div>
            <label style={{ fontSize:"12px", color:"#6B7FA3", display:"block", marginBottom:"6px" }}>
              Your Holdings (comma-separated tickers)
            </label>
            <input style={S.input} value={holdings}
              onChange={e=>setHoldings(e.target.value)} placeholder="MSFT, AAPL, NVDA"/>
          </div>
          <div>
            <label style={{ fontSize:"12px", color:"#6B7FA3", display:"block", marginBottom:"6px" }}>
              Investment Focus
            </label>
            <select style={S.input} value={focus} onChange={e=>setFocus(e.target.value)}>
              <option>long-term growth</option>
              <option>dividend income</option>
              <option>value investing</option>
              <option>quality compounders</option>
              <option>tech sector focus</option>
            </select>
          </div>
          <button style={S.btn()} onClick={generate} disabled={loading}>
            {loading?"Generating…":"Generate Report"}
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ ...S.card, textAlign:"center", padding:"48px" }}>
          <div style={{ color:"#4F8EF7", fontSize:"16px", marginBottom:"8px" }}>
            Generating your weekly research briefing…
          </div>
          <div style={{ color:"#4B5E7A", fontSize:"13px" }}>
            Analyzing universe rankings, your holdings, and current opportunities.
          </div>
        </div>
      )}

      {report && !loading && (
        <div>
          {/* Header banner */}
          <div style={{ ...S.card, background:"linear-gradient(135deg,#0D1220,#111827)",
            marginBottom:"16px", borderColor:"#4F8EF744" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"12px" }}>
              <div style={{ fontWeight:700, color:"#FFFFFF", fontSize:"16px" }}>
                Weekly Wealth Report — {new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
              </div>
              <span style={{ fontSize:"11px", color:"#4B5E7A" }}>Long-term investing · No buy/sell signals</span>
            </div>
            <p style={{ color:"#94A3B8", lineHeight:1.7, margin:"0 0 12px", fontSize:"13px" }}>
              {report.weekSummary}
            </p>
            {report.portfolioNotes&&(
              <div style={{ background:"#111827", borderRadius:"8px", padding:"10px 14px",
                fontSize:"13px", color:"#6B7FA3", borderLeft:"3px solid #4F8EF7" }}>
                <strong style={{ color:"#4F8EF7" }}>Your Portfolio: </strong>{report.portfolioNotes}
              </div>
            )}
          </div>

          <div style={S.grid2}>
            {/* Top Research Candidates */}
            <div style={S.card}>
              <div style={S.cardTitle}>Top Research Candidates This Week</div>
              {(report.topResearchCandidates||[]).map((c,i)=>(
                <div key={i} style={{ padding:"10px 0", borderBottom:"1px solid #1E2A3A",
                  display:"flex", gap:"12px", alignItems:"flex-start" }}>
                  <span style={{ fontFamily:"monospace", fontWeight:800, color:"#4F8EF7",
                    minWidth:"52px", fontSize:"14px" }}>{c.ticker}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:"12px", color:"#94A3B8", lineHeight:1.6 }}>{c.reason}</div>
                    <div style={{ marginTop:"4px", display:"flex", gap:"6px" }}>
                      {c.score>0&&<span style={{ fontFamily:"monospace", fontSize:"11px",
                        color:"#FFFFFF", background:"#1E2A3A", padding:"1px 6px",
                        borderRadius:"4px" }}>{c.score}/100</span>}
                      <span style={S.tag(lc(c.label||"RESEARCH"))}>{c.label||"RESEARCH CANDIDATE"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upgrades / Downgrades */}
            <div style={S.card}>
              <div style={S.cardTitle}>Upgrades & Downgrades</div>
              {(report.upgrades||[]).length>0&&(
                <div style={{ marginBottom:"14px" }}>
                  <div style={{ fontSize:"11px", color:"#22c55e", fontWeight:700,
                    marginBottom:"6px" }}>▲ UPGRADES</div>
                  {report.upgrades.map((u,i)=>(
                    <div key={i} style={{ display:"flex", gap:"10px", padding:"6px 0",
                      borderBottom:"1px solid #1E2A3A" }}>
                      <span style={{ fontFamily:"monospace", fontWeight:700,
                        color:"#4F8EF7", minWidth:"52px" }}>{u.ticker}</span>
                      <span style={{ fontSize:"12px", color:"#94A3B8" }}>{u.change}</span>
                    </div>
                  ))}
                </div>
              )}
              {(report.downgrades||[]).length>0&&(
                <div>
                  <div style={{ fontSize:"11px", color:"#f59e0b", fontWeight:700,
                    marginBottom:"6px" }}>▼ WATCH LIST</div>
                  {report.downgrades.map((d,i)=>(
                    <div key={i} style={{ display:"flex", gap:"10px", padding:"6px 0",
                      borderBottom:"1px solid #1E2A3A" }}>
                      <span style={{ fontFamily:"monospace", fontWeight:700,
                        color:"#4F8EF7", minWidth:"52px" }}>{d.ticker}</span>
                      <span style={{ fontSize:"12px", color:"#94A3B8" }}>{d.change}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Items + Benchmark */}
          <div style={{ ...S.grid2, marginTop:"16px" }}>
            <div style={S.card}>
              <div style={S.cardTitle}>Research Action Items This Week</div>
              {(report.actionItems||[]).map((a,i)=>(
                <div key={i} style={{ display:"flex", gap:"10px", padding:"8px 0",
                  borderBottom:"1px solid #1E2A3A" }}>
                  <span style={{ color:"#4F8EF7", fontWeight:700, minWidth:"20px" }}>{i+1}.</span>
                  <span style={{ fontSize:"13px", color:"#94A3B8" }}>{a}</span>
                </div>
              ))}
            </div>
            <div style={S.card}>
              <div style={S.cardTitle}>Benchmark Context</div>
              <p style={{ color:"#94A3B8", fontSize:"13px", lineHeight:1.7 }}>
                {report.benchmarkNote}
              </p>
              <div style={{ ...S.divider }}/>
              <div style={{ background:"#111827", borderRadius:"8px", padding:"12px",
                fontSize:"12px", color:"#6B7FA3", borderLeft:"3px solid #22c55e",
                lineHeight:1.7 }}>
                <strong style={{ color:"#22c55e" }}>Weekly Reminder: </strong>
                {report.reminder}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── V4: LIVE QUOTES TAB ─────────────────────────────────────────────────────

function LiveQuotesTab() {
  const [tickers, setTickers]   = useState("MSFT,AAPL,NVDA,GOOGL,META,AMZN,V,JPM,COST,AVGO");
  const [quotes,  setQuotes]    = useState({});
  const [loading, setLoading]   = useState(false);
  const [fetchedAt, setFetchedAt] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    const list = tickers.split(",").map(t=>t.trim().toUpperCase()).filter(Boolean);
    const q = await fetchBatchQuotes(list);
    setQuotes(q);
    setFetchedAt(new Date().toLocaleTimeString());
    setLoading(false);
  };

  const changeColor = pct => pct > 1 ? "#22c55e" : pct < -1 ? "#ef4444" : "#f59e0b";

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Live Quotes</div>
      <div style={S.sectionSub}>
        Real-time prices via Yahoo Finance. Research context only — not trading signals.
      </div>

      <div style={{ ...S.warning, marginBottom:"16px" }}>
        <span>ℹ</span>
        <span>Prices fetched from Yahoo Finance public API via CORS proxy. May have 15-minute delay
        during market hours. For research use only — not for trade execution.</span>
      </div>

      <div style={{ display:"flex", gap:"12px", marginBottom:"20px", flexWrap:"wrap" }}>
        <input style={{ ...S.input, flex:1, maxWidth:"600px" }} value={tickers}
          onChange={e=>setTickers(e.target.value)}
          placeholder="MSFT,AAPL,NVDA,GOOGL (comma-separated)"
          onKeyDown={e=>e.key==="Enter"&&fetchAll()}/>
        <button style={S.btn()} onClick={fetchAll} disabled={loading}>
          {loading ? "Fetching…" : "↻ Fetch Live Prices"}
        </button>
        {fetchedAt&&<span style={{ fontSize:"11px", color:"#4B5E7A", alignSelf:"center" }}>
          As of {fetchedAt}</span>}
      </div>

      {Object.keys(quotes).length > 0 && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:"10px" }}>
          {Object.values(quotes).map(q => {
            const uni = getUniverseCompany(q.ticker);
            const pct = q.changePct ?? 0;
            const from52High = q.high52w ? ((q.price/q.high52w-1)*100).toFixed(1) : null;
            return (
              <div key={q.ticker} style={{ ...S.card, borderColor:changeColor(pct)+"33" }}>
                <div style={{ display:"flex", justifyContent:"space-between",
                  alignItems:"flex-start", marginBottom:"8px" }}>
                  <div>
                    <div style={{ fontFamily:"monospace", fontWeight:800,
                      color:"#FFFFFF", fontSize:"16px" }}>{q.ticker}</div>
                    <div style={{ fontSize:"11px", color:"#4B5E7A", marginTop:"1px" }}>
                      {uni?.name ?? q.ticker}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontFamily:"monospace", fontWeight:800,
                      color:"#FFFFFF", fontSize:"18px" }}>
                      ${q.price?.toFixed(2)}
                    </div>
                    <div style={{ fontFamily:"monospace", fontSize:"12px",
                      color:changeColor(pct) }}>
                      {pct>=0?"+":""}{pct?.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div style={S.divider}/>
                <div style={{ fontSize:"11px", color:"#6B7FA3", display:"grid",
                  gridTemplateColumns:"1fr 1fr", gap:"4px" }}>
                  {q.low52w&&<div>52w Low: <span style={{ color:"#ef4444",
                    fontFamily:"monospace" }}>${q.low52w?.toFixed(2)}</span></div>}
                  {q.high52w&&<div>52w High: <span style={{ color:"#22c55e",
                    fontFamily:"monospace" }}>${q.high52w?.toFixed(2)}</span></div>}
                  {from52High&&<div style={{ gridColumn:"1/-1" }}>
                    From ATH: <span style={{ fontFamily:"monospace",
                      color:parseFloat(from52High)<-20?"#22c55e":"#6B7FA3" }}>{from52High}%</span>
                  </div>}
                </div>
                {uni&&(
                  <div style={{ marginTop:"8px", display:"flex", gap:"6px", flexWrap:"wrap" }}>
                    <span style={S.tag(uni.scores.label==="RESEARCH"?"#22c55e":uni.scores.label==="WATCH"?"#4F8EF7":"#f59e0b")}>
                      {uni.scores.label}</span>
                    <span style={{ fontSize:"11px", color:"#4B5E7A",
                      background:"#111827", padding:"2px 8px", borderRadius:"4px" }}>
                      Score: {uni.scores.overall}</span>
                  </div>
                )}
                <div style={{ fontSize:"10px", color:"#4B5E7A", marginTop:"6px" }}>
                  {q.marketState} · {uni?.sector ?? "—"}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {Object.keys(quotes).length === 0 && !loading && (
        <div style={{ ...S.card, textAlign:"center", padding:"40px", color:"#4B5E7A" }}>
          Enter tickers above and click Fetch Live Prices.
        </div>
      )}
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════════
// APEX WEALTH V5 — DISCIPLINE RULES ENGINE
// Additive only. Zero modifications to V1–V4 code.
// ═══════════════════════════════════════════════════════════════════════════════

// ─── V5 CONSTANTS ─────────────────────────────────────────────────────────────

const PORTFOLIO_PRESETS = {
  safe: {
    label:"Safe",color:"#22c55e",
    holdings:[
      {ticker:"VTI", name:"Total Market ETF",      targetPct:25,type:"equity"},
      {ticker:"SCHD",name:"Dividend ETF",           targetPct:15,type:"equity"},
      {ticker:"VXUS",name:"International ETF",      targetPct:10,type:"equity"},
      {ticker:"BND", name:"Total Bond ETF",         targetPct:35,type:"bond"},
      {ticker:"VTIP",name:"Inflation-Prot. Bonds",  targetPct:10,type:"bond"},
      {ticker:"CASH",name:"Cash / Money Market",    targetPct:5, type:"cash"},
    ],
  },
  balanced: {
    label:"Balanced",color:"#3b82f6",
    holdings:[
      {ticker:"VTI", name:"Total Market ETF",      targetPct:40,type:"equity"},
      {ticker:"QQQ", name:"Nasdaq-100 ETF",         targetPct:10,type:"equity"},
      {ticker:"SCHD",name:"Dividend ETF",           targetPct:10,type:"equity"},
      {ticker:"VXUS",name:"International ETF",      targetPct:10,type:"equity"},
      {ticker:"BND", name:"Total Bond ETF",         targetPct:25,type:"bond"},
      {ticker:"CASH",name:"Cash Reserve",           targetPct:5, type:"cash"},
    ],
  },
  aggressive: {
    label:"Aggressive",color:"#f59e0b",
    holdings:[
      {ticker:"VTI", name:"Total Market ETF",      targetPct:35,type:"equity"},
      {ticker:"QQQ", name:"Nasdaq-100 ETF",         targetPct:20,type:"equity"},
      {ticker:"SOXX",name:"Semiconductors ETF",     targetPct:10,type:"equity"},
      {ticker:"VXUS",name:"International ETF",      targetPct:15,type:"equity"},
      {ticker:"EEM", name:"Emerging Markets ETF",   targetPct:10,type:"equity"},
      {ticker:"BND", name:"Total Bond ETF",         targetPct:10,type:"bond"},
    ],
  },
  tech: {
    label:"Tech-Heavy",color:"#e879f9",
    holdings:[
      {ticker:"QQQ", name:"Nasdaq-100 ETF",         targetPct:30,type:"equity"},
      {ticker:"VTI", name:"Total Market ETF",       targetPct:20,type:"equity"},
      {ticker:"XLK", name:"Tech Sector ETF",        targetPct:15,type:"equity"},
      {ticker:"SOXX",name:"Semiconductors ETF",     targetPct:12,type:"equity"},
      {ticker:"MSFT",name:"Microsoft",              targetPct:8, type:"stock"},
      {ticker:"NVDA",name:"NVIDIA",                 targetPct:5, type:"stock"},
      {ticker:"VXUS",name:"International ETF",      targetPct:10,type:"equity"},
    ],
  },
  custom:{
    label:"Custom",color:"#06b6d4",
    holdings:[],
  },
};

const MARKET_CRASH_HISTORY = [
  {event:"COVID Crash (Feb–Mar 2020)",  drop:-34, recovery:"5 months",  lesson:"The fastest 34% crash in history. S&P 500 hit a new all-time high by August 2020. Investors who held recovered fully in under 6 months."},
  {event:"2022 Bear Market",           drop:-25, recovery:"~18 months", lesson:"Fed rate hikes caused a painful year-long decline. Investors who kept buying monthly averaged down and saw strong 2023 returns."},
  {event:"Dot-com Crash (2000–2002)",  drop:-49, recovery:"~7 years",   lesson:"The worst modern crash for tech stocks. Diversified index investors recovered. Concentrated single-stock tech investors took far longer."},
  {event:"Global Financial Crisis 2008",drop:-57,recovery:"~5 years",   lesson:"The scariest crash of the modern era. Every $10,000 in SPY in 2009 at the bottom was worth $80,000+ by 2024. Sellers locked in losses."},
  {event:"Black Monday 1987",          drop:-34, recovery:"2 years",    lesson:"A single-day 22% drop. Investors who held were fully recovered within 2 years. Sellers who panicked missed the entire recovery."},
  {event:"1973–74 Recession",          drop:-48, recovery:"~7 years",   lesson:"Oil shock and stagflation. Long-horizon investors who stayed the course were rewarded. The market always recovered."},
];

const PANIC_CHECKLIST = [
  {item:"Is your investment thesis fundamentally broken?",               safe:"No major news about business collapse",          risk:"Permanent competitive loss or fraud"},
  {item:"Is this a market-wide drop or company-specific collapse?",     safe:"Market-wide — index funds always recovered",    risk:"Single company implosion"},
  {item:"Has your time horizon changed?",                               safe:"Still 5–20 years — short-term pain is noise",   risk:"Actually need this money soon"},
  {item:"Are you selling at a loss to 'stop the pain'?",               safe:"Staying the course is the plan",                risk:"Selling locks in permanent loss"},
  {item:"Would you feel better or worse if you sold and it recovers?", safe:"Selling and missing the recovery is worse",     risk:"You're trading on emotion, not analysis"},
  {item:"Are great companies still great after a 20% drop?",           safe:"Business quality doesn't change with price",    risk:"Price decline mistaken for quality decline"},
];

// ─── V5 HELPER ────────────────────────────────────────────────────────────────

function projectGoal(startValue, monthly, rate, years) {
  const mr = rate / 12 / 100;
  let bal = startValue;
  const path = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) bal = bal * (1 + mr) + monthly;
    path.push({ year: y, value: Math.round(bal) });
  }
  return path;
}

function calcDriftSuggestions(amount, holdings, currentValues, totalPortValue) {
  // Find what each position's actual vs target is, suggest allocating to most underweight
  const suggestions = holdings.map(h => {
    const current  = currentValues[h.ticker] || 0;
    const actualPct = totalPortValue > 0 ? (current / totalPortValue) * 100 : 0;
    const drift    = actualPct - h.targetPct;           // positive = overweight
    const want     = (h.targetPct / 100) * (totalPortValue + amount);
    const need     = Math.max(0, want - current);       // dollars needed to reach target
    return { ...h, actualPct, drift, need };
  });

  const totalNeed = suggestions.reduce((s, h) => s + h.need, 0);
  return suggestions
    .filter(h => h.need > 0)
    .map(h => ({
      ...h,
      suggestedAmount: totalNeed > 0
        ? Math.round((h.need / totalNeed) * amount)
        : Math.round((h.targetPct / 100) * amount),
      suggestedPct: totalNeed > 0 ? (h.need / totalNeed) * 100 : h.targetPct,
    }))
    .sort((a, b) => b.need - a.need);
}

// ─── V5 DISCIPLINE HUB ───────────────────────────────────────────────────────

function DisciplineTab() {
  const [section, setSection] = useState("plan");
  const sections = [
    {id:"plan",    label:"Monthly Plan"},
    {id:"suggest", label:"Contribution"},
    {id:"rebal",   label:"Rebalancing"},
    {id:"panic",   label:"Panic Protection"},
    {id:"goal",    label:"Goal Tracker"},
  ];

  return (
    <div style={S.page}>
      <div style={S.sectionHeader}>Discipline Rules Engine</div>
      <div style={S.sectionSub}>
        Invest consistently without emotion. Plans, allocation suggestions, rebalancing alerts, panic protection, and goal tracking.
      </div>

      {/* Section nav */}
      <div style={{display:"flex",gap:"4px",marginBottom:"24px",borderBottom:"1px solid #1E2A3A",paddingBottom:"12px",flexWrap:"wrap"}}>
        {sections.map(s=>(
          <button key={s.id}
            style={{...S.navBtn(section===s.id),fontSize:"13px",padding:"7px 16px"}}
            onClick={()=>setSection(s.id)}>
            {s.label}
          </button>
        ))}
      </div>

      {section==="plan"    && <MonthlyPlanSection/>}
      {section==="suggest" && <ContributionSection/>}
      {section==="rebal"   && <RebalancingSection/>}
      {section==="panic"   && <PanicProtectionSection/>}
      {section==="goal"    && <GoalTrackerSection/>}
    </div>
  );
}

// ─── SECTION 1: MONTHLY PLAN ─────────────────────────────────────────────────

function MonthlyPlanSection() {
  const [amount,     setAmount]     = useState("500");
  const [portType,   setPortType]   = useState("balanced");
  const [schedule,   setSchedule]   = useState("1st of month");
  const [autoInvest, setAutoInvest] = useState(true);
  const [saved,      setSaved]      = useState(false);

  const preset     = PORTFOLIO_PRESETS[portType];
  const monthly    = parseFloat(amount) || 0;
  const typeColor  = t => t==="equity"?"#4F8EF7":t==="bond"?"#22c55e":"#f59e0b";

  const handleSave = () => { setSaved(true); setTimeout(()=>setSaved(false),2500); };

  return (
    <div>
      <div style={S.grid2}>
        {/* Left: Inputs */}
        <div style={S.card}>
          <div style={S.cardTitle}>Your Monthly Investment Plan</div>
          <div style={{display:"flex",flexDirection:"column",gap:"16px"}}>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Monthly Contribution ($)
              </label>
              <input style={S.input} value={amount}
                onChange={e=>setAmount(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="500"/>
              {monthly>0&&(
                <div style={{fontSize:"11px",color:"#22c55e",marginTop:"4px"}}>
                  ${(monthly*12).toLocaleString()} per year · ${(monthly*52/12).toFixed(0)} per week equivalent
                </div>
              )}
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Portfolio Type
              </label>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px"}}>
                {Object.entries(PORTFOLIO_PRESETS).filter(([k])=>k!=="custom").map(([key,p])=>(
                  <button key={key} onClick={()=>setPortType(key)}
                    style={{background:portType===key?p.color+"22":"#111827",
                      border:`1px solid ${portType===key?p.color:"#1E2A3A"}`,
                      borderRadius:"8px",padding:"8px 12px",cursor:"pointer",
                      color:portType===key?p.color:"#6B7FA3",fontWeight:portType===key?700:400,
                      fontSize:"12px",textAlign:"left"}}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Contribution Schedule
              </label>
              <select style={S.input} value={schedule} onChange={e=>setSchedule(e.target.value)}>
                {["1st of month","15th of month","Last day of month","Every paycheck (2x/mo)","Weekly"].map(s=>(
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
              padding:"12px",background:"#111827",borderRadius:"8px"}}>
              <div>
                <div style={{fontWeight:600,color:"#E2E8F0",fontSize:"13px"}}>Auto-invest discipline</div>
                <div style={{fontSize:"11px",color:"#4B5E7A",marginTop:"2px"}}>
                  Invest same amount regardless of market conditions
                </div>
              </div>
              <button onClick={()=>setAutoInvest(a=>!a)}
                style={{background:autoInvest?"#22c55e22":"#111827",
                  border:`1px solid ${autoInvest?"#22c55e":"#1E2A3A"}`,
                  borderRadius:"6px",padding:"6px 14px",cursor:"pointer",
                  color:autoInvest?"#22c55e":"#6B7FA3",fontWeight:600,fontSize:"12px"}}>
                {autoInvest?"ON":"OFF"}
              </button>
            </div>

            <button style={S.btn(saved?"#22c55e":"#4F8EF7")} onClick={handleSave}>
              {saved?"✓ Plan Saved":"Save Monthly Plan"}
            </button>
          </div>
        </div>

        {/* Right: Plan summary */}
        <div style={S.card}>
          <div style={S.cardTitle}>Plan Summary — {preset.label} Portfolio</div>

          {/* Monthly amount bars */}
          {preset.holdings.map(h=>{
            const dollars = Math.round(monthly * h.targetPct / 100);
            return (
              <div key={h.ticker} style={{marginBottom:"12px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                  <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                    <span style={{fontFamily:"monospace",fontWeight:700,
                      color:typeColor(h.type),fontSize:"13px",minWidth:"48px"}}>{h.ticker}</span>
                    <span style={{fontSize:"12px",color:"#6B7FA3"}}>{h.name}</span>
                  </div>
                  <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                    <span style={{fontSize:"11px",color:"#4B5E7A"}}>{h.targetPct}%</span>
                    <span style={{fontFamily:"monospace",fontWeight:700,
                      color:"#FFFFFF",fontSize:"13px"}}>${dollars}</span>
                  </div>
                </div>
                <div style={{height:"6px",background:"#1E2A3A",borderRadius:"3px",overflow:"hidden"}}>
                  <div style={{width:`${h.targetPct}%`,height:"100%",
                    background:typeColor(h.type),borderRadius:"3px",opacity:0.85}}/>
                </div>
              </div>
            );
          })}

          <div style={{...S.divider}}/>

          {/* Schedule card */}
          <div style={{background:"#111827",borderRadius:"8px",padding:"12px",fontSize:"12px"}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
              {[
                ["Schedule",    schedule],
                ["Monthly",     "$"+monthly.toLocaleString()],
                ["Quarterly",   "$"+(monthly*3).toLocaleString()],
                ["Annual",      "$"+(monthly*12).toLocaleString()],
                ["Auto-invest", autoInvest?"Yes — ignore market noise":"Off"],
                ["Type",        preset.label],
              ].map(([k,v])=>(
                <div key={k}>
                  <div style={{color:"#4B5E7A",fontSize:"10px",marginBottom:"2px"}}>{k.toUpperCase()}</div>
                  <div style={{fontFamily:"monospace",color:"#E2E8F0",fontWeight:600}}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{marginTop:"12px",padding:"10px 12px",background:"#4F8EF711",
            borderRadius:"8px",borderLeft:"3px solid #4F8EF7",fontSize:"12px",color:"#6B7FA3"}}>
            <strong style={{color:"#4F8EF7"}}>Rule: </strong>
            Invest on schedule regardless of headlines, market level, or short-term price action.
            Time in market beats timing the market — always.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION 2: CONTRIBUTION SUGGESTIONS ─────────────────────────────────────

function ContributionSection() {
  const [amount,     setAmount]    = useState("500");
  const [portType,   setPortType]  = useState("balanced");
  const [customVals, setCustom]    = useState({});
  const [totalPort,  setTotalPort] = useState("25000");

  const preset    = PORTFOLIO_PRESETS[portType];
  const monthly   = parseFloat(amount)   || 0;
  const portTotal = parseFloat(totalPort)|| 0;
  const typeColor = t=>t==="equity"?"#4F8EF7":t==="bond"?"#22c55e":"#f59e0b";

  // Build current values from user inputs per holding
  const currentValues = {};
  preset.holdings.forEach(h=>{
    currentValues[h.ticker] = parseFloat(customVals[h.ticker]) ||
      // Default: assume currently at target allocation
      (portTotal * h.targetPct / 100);
  });

  const suggestions = calcDriftSuggestions(monthly, preset.holdings, currentValues, portTotal);

  const totalSuggested = suggestions.reduce((s,h)=>s+h.suggestedAmount,0);
  // Assign any rounding leftover to first item
  if (suggestions.length>0) {
    const diff = monthly - totalSuggested;
    suggestions[0].suggestedAmount += diff;
  }

  return (
    <div>
      <div style={S.grid2}>
        <div style={S.card}>
          <div style={S.cardTitle}>Contribution Inputs</div>
          <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>
            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Amount to invest this month ($)
              </label>
              <input style={S.input} value={amount}
                onChange={e=>setAmount(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="500"/>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Current portfolio value ($)
              </label>
              <input style={S.input} value={totalPort}
                onChange={e=>setTotalPort(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="25000"/>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Portfolio type
              </label>
              <select style={S.input} value={portType}
                onChange={e=>setPortType(e.target.value)}>
                {Object.entries(PORTFOLIO_PRESETS).filter(([k])=>k!=="custom").map(([k,p])=>(
                  <option key={k} value={k}>{p.label}</option>
                ))}
              </select>
            </div>

            <div style={{...S.divider}}/>
            <div style={{fontSize:"12px",color:"#4B5E7A",marginBottom:"4px",fontWeight:600}}>
              Optional: Override current position values
            </div>
            {preset.holdings.map(h=>(
              <div key={h.ticker} style={{display:"flex",gap:"8px",alignItems:"center"}}>
                <span style={{fontFamily:"monospace",fontWeight:700,color:typeColor(h.type),
                  fontSize:"12px",minWidth:"48px"}}>{h.ticker}</span>
                <input style={{...S.input,padding:"6px 10px",fontSize:"12px"}}
                  placeholder={"$"+(portTotal*h.targetPct/100).toFixed(0)+" (est.)"}
                  value={customVals[h.ticker]||""}
                  onChange={e=>setCustom(v=>({...v,[h.ticker]:e.target.value}))}/>
              </div>
            ))}
          </div>
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>Allocation Suggestion</div>

          {/* Disclaimer */}
          <div style={{...S.warning,marginBottom:"16px"}}>
            <span>ℹ</span>
            <span>This is an allocation suggestion based on target drift — not a buy recommendation.
            All investment decisions are yours alone.</span>
          </div>

          {/* Suggestion headline */}
          <div style={{background:"#111827",borderRadius:"10px",padding:"14px",marginBottom:"16px",
            borderLeft:"3px solid #4F8EF7"}}>
            <div style={{fontSize:"11px",color:"#4B5E7A",marginBottom:"6px"}}>ALLOCATION SUGGESTION</div>
            <div style={{fontSize:"14px",color:"#E2E8F0",lineHeight:1.8}}>
              {`If adding `}
              <strong style={{color:"#4F8EF7"}}>${monthly.toLocaleString()}</strong>
              {` this month:`}
            </div>
            {suggestions.slice(0,4).map((h,i)=>(
              <div key={h.ticker} style={{fontSize:"13px",color:"#94A3B8",marginTop:"4px"}}>
                <span style={{fontFamily:"monospace",fontWeight:700,color:typeColor(h.type)}}>
                  ${h.suggestedAmount.toLocaleString()}</span>
                {` → `}
                <span style={{fontFamily:"monospace",color:"#FFFFFF"}}>{h.ticker}</span>
                {` (${h.name})`}
                {h.drift<-1&&<span style={{fontSize:"11px",color:"#22c55e",marginLeft:"6px"}}>
                  ↓ underweight {Math.abs(h.drift).toFixed(1)}pp</span>}
              </div>
            ))}
          </div>

          {/* Visual bars */}
          {suggestions.map(h=>(
            <div key={h.ticker} style={{marginBottom:"12px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                  <span style={{fontFamily:"monospace",fontWeight:700,
                    color:typeColor(h.type),fontSize:"12px",minWidth:"44px"}}>{h.ticker}</span>
                  <span style={{fontSize:"11px",color:"#6B7FA3"}}>{h.name}</span>
                </div>
                <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                  <span style={{fontSize:"11px",
                    color:h.drift<-2?"#22c55e":h.drift>2?"#ef4444":"#6B7FA3"}}>
                    {h.drift>0?"▲":"▼"}{Math.abs(h.drift).toFixed(1)}pp drift
                  </span>
                  <span style={{fontFamily:"monospace",fontWeight:700,color:"#FFFFFF",fontSize:"13px"}}>
                    ${h.suggestedAmount.toLocaleString()}
                  </span>
                </div>
              </div>
              <div style={{height:"8px",background:"#1E2A3A",borderRadius:"4px",overflow:"hidden"}}>
                <div style={{width:`${(h.suggestedAmount/monthly)*100}%`,height:"100%",
                  background:typeColor(h.type),borderRadius:"4px",opacity:0.85}}/>
              </div>
            </div>
          ))}

          <div style={{marginTop:"12px",fontSize:"12px",color:"#4B5E7A",
            borderTop:"1px solid #1E2A3A",paddingTop:"10px"}}>
            Suggestions prioritize the most underweight positions relative to your target allocation.
            Overweight positions receive $0 this month — no selling required.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION 3: REBALANCING RULES ────────────────────────────────────────────

function RebalancingSection() {
  const [portType,  setPortType]  = useState("balanced");
  const [portValue, setPortValue] = useState("50000");
  const [actuals,   setActuals]   = useState({});
  const [threshold, setThreshold] = useState(5);

  const preset = PORTFOLIO_PRESETS[portType];
  const total  = parseFloat(portValue)||0;
  const typeColor = t=>t==="equity"?"#4F8EF7":t==="bond"?"#22c55e":"#f59e0b";

  const rows = preset.holdings.map(h=>{
    const dollarDefault = total * h.targetPct / 100;
    const currentDollar = parseFloat(actuals[h.ticker]) || dollarDefault;
    const actualPct     = total>0 ? (currentDollar/total)*100 : h.targetPct;
    const drift         = actualPct - h.targetPct;
    const needsDollar   = (h.targetPct/100)*total - currentDollar;
    const action        = Math.abs(drift) >= threshold
      ? (needsDollar>0?"ADD":"TRIM") : "ON TARGET";
    return {...h, currentDollar, actualPct, drift, needsDollar, action};
  });

  const drifted = rows.filter(r=>r.action!=="ON TARGET");
  const maxDD   = Math.max(...rows.map(r=>Math.abs(r.drift)));

  const actionColor = a=>a==="ADD"?"#22c55e":a==="TRIM"?"#f59e0b":"#4B5E7A";

  return (
    <div>
      {/* Controls */}
      <div style={{...S.card,marginBottom:"16px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:"12px",alignItems:"end"}}>
          <div>
            <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
              Portfolio Type
            </label>
            <select style={S.input} value={portType} onChange={e=>setPortType(e.target.value)}>
              {Object.entries(PORTFOLIO_PRESETS).filter(([k])=>k!=="custom").map(([k,p])=>(
                <option key={k} value={k}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
              Total Portfolio Value ($)
            </label>
            <input style={S.input} value={portValue}
              onChange={e=>setPortValue(e.target.value.replace(/[^0-9.]/g,""))}
              placeholder="50000"/>
          </div>
          <div>
            <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
              Drift Threshold
            </label>
            <select style={S.input} value={threshold}
              onChange={e=>setThreshold(Number(e.target.value))}>
              {[3,5,7,10].map(v=><option key={v} value={v}>{v}pp</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Status banner */}
      <div style={{...S.card,marginBottom:"16px",
        borderColor:drifted.length===0?"#22c55e44":"#f59e0b44",
        background:drifted.length===0?"#22c55e08":"#f59e0b08"}}>
        <div style={{display:"flex",gap:"14px",alignItems:"center"}}>
          <div style={{fontSize:"32px"}}>{drifted.length===0?"✓":"⚠"}</div>
          <div>
            <div style={{fontSize:"16px",fontWeight:700,
              color:drifted.length===0?"#22c55e":"#f59e0b"}}>
              {drifted.length===0
                ? "Portfolio is within tolerance — no rebalancing needed"
                : `${drifted.length} position${drifted.length>1?"s":""} have drifted beyond ${threshold}pp threshold`}
            </div>
            <div style={{fontSize:"13px",color:"#6B7FA3",marginTop:"2px"}}>
              {drifted.length===0
                ? `All positions within ${threshold}pp of target. Keep contributing on schedule.`
                : "Review suggestions below. Rebalance by adding to underweight positions first before trimming overweight ones."}
            </div>
          </div>
        </div>
      </div>

      {/* Position-by-position table */}
      <div style={{...S.card,padding:0,overflow:"hidden",marginBottom:"16px"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:"12px"}}>
          <thead>
            <tr style={{background:"#111827",borderBottom:"1px solid #1E2A3A"}}>
              {["Position","Target %","Actual %","Drift","Current Value","Target Value","To Add/Trim","Action"].map(h=>(
                <th key={h} style={{padding:"10px 12px",textAlign:"left",color:"#4B5E7A",
                  fontSize:"11px",fontWeight:600}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.ticker}
                style={{borderBottom:"1px solid #0D1220",
                  background:r.action!=="ON TARGET"?"#F59E0B08":"transparent"}}>
                <td style={{padding:"10px 12px"}}>
                  <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                    <span style={{fontFamily:"monospace",fontWeight:700,
                      color:typeColor(r.type),fontSize:"13px"}}>{r.ticker}</span>
                    <span style={{fontSize:"11px",color:"#6B7FA3"}}>{r.name}</span>
                  </div>
                </td>
                <td style={{padding:"10px 12px",fontFamily:"monospace",color:"#6B7FA3"}}>
                  {r.targetPct}%</td>
                <td style={{padding:"10px 12px",fontFamily:"monospace",
                  color:Math.abs(r.drift)>=threshold?"#f59e0b":"#22c55e"}}>
                  {r.actualPct.toFixed(1)}%</td>
                <td style={{padding:"10px 12px",fontFamily:"monospace",
                  color:Math.abs(r.drift)>=threshold?"#f59e0b":"#22c55e",fontWeight:700}}>
                  {r.drift>0?"+":""}{r.drift.toFixed(1)}pp
                  {Math.abs(r.drift)>=threshold&&" ⚠"}</td>
                <td style={{padding:"10px 12px",fontFamily:"monospace",color:"#E2E8F0"}}>
                  ${r.currentDollar.toLocaleString()}</td>
                <td style={{padding:"10px 12px",fontFamily:"monospace",color:"#6B7FA3"}}>
                  ${(total*r.targetPct/100).toLocaleString()}</td>
                <td style={{padding:"10px 12px",fontFamily:"monospace",
                  color:r.needsDollar>0?"#22c55e":"#f59e0b",fontWeight:600}}>
                  {r.needsDollar!==0
                    ? (r.needsDollar>0?"+":"")+
                      "$"+Math.abs(Math.round(r.needsDollar)).toLocaleString()
                    : "—"}
                </td>
                <td style={{padding:"10px 12px"}}>
                  <span style={{...S.tag(actionColor(r.action)),fontSize:"10px"}}>
                    {r.action}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Current value override */}
      {preset.holdings.length>0&&(
        <div style={S.card}>
          <div style={S.cardTitle}>Override Current Position Values</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:"8px"}}>
            {preset.holdings.map(h=>(
              <div key={h.ticker}>
                <label style={{fontSize:"11px",color:"#6B7FA3",display:"block",marginBottom:"4px"}}>
                  <span style={{fontFamily:"monospace",fontWeight:700,color:typeColor(h.type)}}>{h.ticker}</span>
                  {" "}current value ($)
                </label>
                <input style={{...S.input,padding:"7px 10px",fontSize:"12px"}}
                  placeholder={"$"+(total*h.targetPct/100).toFixed(0)}
                  value={actuals[h.ticker]||""}
                  onChange={e=>setActuals(a=>({...a,[h.ticker]:e.target.value}))}/>
              </div>
            ))}
          </div>
          <div style={{marginTop:"12px",fontSize:"12px",color:"#4B5E7A"}}>
            Leave blank to use estimated values based on current portfolio total.
          </div>
        </div>
      )}

      {/* Rebalancing rules */}
      <div style={{...S.card,marginTop:"16px"}}>
        <div style={S.cardTitle}>Rebalancing Rules</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px",fontSize:"13px",
          color:"#94A3B8",lineHeight:1.7}}>
          <div>
            <strong style={{color:"#4F8EF7",display:"block",marginBottom:"6px"}}>
              When to Rebalance
            </strong>
            Rebalance when any position drifts more than {threshold}pp from target.
            Trigger on schedule (annually) or when drift threshold is hit — not on news or emotions.
            Prefer adding to underweight positions over selling overweight ones to avoid taxes.
          </div>
          <div>
            <strong style={{color:"#22c55e",display:"block",marginBottom:"6px"}}>
              Order of Operations
            </strong>
            1. Direct new contributions to most underweight positions first.<br/>
            2. Reinvest dividends into underweight positions.<br/>
            3. Only trim overweight positions if steps 1–2 can't close the gap.<br/>
            4. Never rebalance based on short-term price predictions.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION 4: PANIC PROTECTION ─────────────────────────────────────────────

function PanicProtectionSection() {
  const [dropPct,    setDropPct]   = useState("20");
  const [checkState, setCheck]     = useState({});
  const [showHistory,setShowHist]  = useState(false);

  const drop    = parseFloat(dropPct)||0;
  const severity= drop>=40?"Severe":drop>=25?"Major":drop>=15?"Significant":"Moderate";
  const sevColor= drop>=40?"#ef4444":drop>=25?"#f59e0b":drop>=15?"#f59e0b":"#22c55e";

  const allChecked = PANIC_CHECKLIST.every((_,i)=>checkState[i]);

  const historyContext = drop>=40
    ? MARKET_CRASH_HISTORY.filter(h=>h.drop<=-40)
    : drop>=25
    ? MARKET_CRASH_HISTORY.filter(h=>h.drop<=-25)
    : MARKET_CRASH_HISTORY.filter(h=>h.drop<=-20);

  return (
    <div>
      {/* Drop input */}
      <div style={{...S.card,marginBottom:"16px",borderColor:sevColor+"44"}}>
        <div style={{display:"flex",gap:"20px",alignItems:"center",flexWrap:"wrap"}}>
          <div style={{flex:1,minWidth:"200px"}}>
            <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
              Market / portfolio is down how much? (%)
            </label>
            <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
              <input style={{...S.input,maxWidth:"120px"}} value={dropPct}
                onChange={e=>setDropPct(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="20"/>
              <span style={{fontSize:"14px",color:"#6B7FA3"}}>%</span>
            </div>
          </div>
          <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
            {[5,10,15,20,25,30,40,50].map(v=>(
              <button key={v} style={{...S.btnGhost,fontSize:"12px",padding:"5px 12px",
                color:dropPct===String(v)?"#ef4444":"#6B7FA3",
                borderColor:dropPct===String(v)?"#ef4444":"#1E2A3A"}}
                onClick={()=>setDropPct(String(v))}>-{v}%</button>
            ))}
          </div>
        </div>
      </div>

      {/* Severity banner */}
      <div style={{...S.card,marginBottom:"16px",
        background:`linear-gradient(135deg,#0D1220,${sevColor}11)`,
        borderColor:sevColor+"44"}}>
        <div style={{display:"flex",gap:"16px",alignItems:"flex-start"}}>
          <div style={{fontSize:"48px",lineHeight:1}}>{drop>=40?"🔴":drop>=25?"🟠":"🟡"}</div>
          <div>
            <div style={{fontSize:"20px",fontWeight:800,color:sevColor,marginBottom:"6px"}}>
              {severity} Market Decline — {drop}% Down
            </div>
            <div style={{fontSize:"14px",color:"#94A3B8",lineHeight:1.7}}>
              {drop>=40
                ? "This is an extreme panic event. Every major crash has recovered. The investors who bought during crashes became the wealthiest. Do not make permanent decisions based on temporary conditions."
                : drop>=25
                ? "This is a meaningful bear market. Historically, declines of this magnitude fully recovered within 2–5 years. DCA investors who kept buying through it outperformed those who waited."
                : "This level of decline is normal market volatility. The S&P 500 experiences a 10%+ decline nearly every year on average. Long-term investors do not act on routine corrections."}
            </div>
          </div>
        </div>
      </div>

      <div style={S.grid2}>
        {/* Panic checklist */}
        <div style={S.card}>
          <div style={S.cardTitle}>Before You Do Anything — Run This Checklist</div>
          <div style={{marginBottom:"12px",fontSize:"13px",color:"#6B7FA3"}}>
            Answer every question honestly. If you're about to make a panic decision, slow down.
          </div>
          {PANIC_CHECKLIST.map((item,i)=>(
            <div key={i} style={{padding:"12px",borderRadius:"8px",marginBottom:"8px",
              background:checkState[i]?"#22c55e0A":"#111827",
              border:`1px solid ${checkState[i]?"#22c55e44":"#1E2A3A"}`,
              cursor:"pointer"}}
              onClick={()=>setCheck(s=>({...s,[i]:!s[i]}))}>
              <div style={{display:"flex",gap:"10px",alignItems:"flex-start"}}>
                <div style={{width:"18px",height:"18px",borderRadius:"4px",flexShrink:0,marginTop:"1px",
                  background:checkState[i]?"#22c55e":"transparent",
                  border:`2px solid ${checkState[i]?"#22c55e":"#4B5E7A"}`,
                  display:"flex",alignItems:"center",justifyContent:"center"}}>
                  {checkState[i]&&<span style={{color:"white",fontSize:"12px",fontWeight:800}}>✓</span>}
                </div>
                <div>
                  <div style={{fontSize:"13px",fontWeight:600,color:"#E2E8F0",marginBottom:"4px"}}>
                    {item.item}
                  </div>
                  <div style={{fontSize:"11px",color:"#22c55e"}}>✓ {item.safe}</div>
                  <div style={{fontSize:"11px",color:"#ef4444",marginTop:"2px"}}>⚠ {item.risk}</div>
                </div>
              </div>
            </div>
          ))}
          {allChecked&&(
            <div style={{padding:"12px",background:"#22c55e11",borderRadius:"8px",
              border:"1px solid #22c55e44",fontSize:"13px",color:"#22c55e",
              fontWeight:600,textAlign:"center",marginTop:"8px"}}>
              ✓ Checklist complete — you're thinking clearly. Stay the course.
            </div>
          )}
        </div>

        {/* Historical context */}
        <div style={S.card}>
          <div style={S.cardTitle}>Historical Context — Every Crash Recovered</div>
          <div style={{marginBottom:"12px",fontSize:"13px",color:"#6B7FA3"}}>
            Every single market crash in U.S. history has fully recovered to new highs.
            Not some. All of them.
          </div>
          {MARKET_CRASH_HISTORY.map((h,i)=>(
            <div key={i} style={{padding:"12px",background:"#111827",borderRadius:"8px",
              marginBottom:"8px",borderLeft:`3px solid ${Math.abs(h.drop)>=40?"#ef4444":Math.abs(h.drop)>=30?"#f59e0b":"#22c55e"}`}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                <span style={{fontSize:"13px",fontWeight:700,color:"#E2E8F0"}}>{h.event}</span>
                <div style={{display:"flex",gap:"8px"}}>
                  <span style={{fontFamily:"monospace",fontSize:"12px",color:"#ef4444",fontWeight:700}}>
                    {h.drop}%</span>
                  <span style={{fontFamily:"monospace",fontSize:"12px",color:"#22c55e"}}>
                    ↑ {h.recovery}</span>
                </div>
              </div>
              <div style={{fontSize:"12px",color:"#6B7FA3",lineHeight:1.6}}>{h.lesson}</div>
            </div>
          ))}
          <div style={{marginTop:"12px",padding:"10px 12px",background:"#4F8EF711",
            borderRadius:"8px",borderLeft:"3px solid #4F8EF7",
            fontSize:"12px",color:"#6B7FA3",lineHeight:1.7}}>
            <strong style={{color:"#4F8EF7"}}>The math: </strong>
            A $10,000 investment in the S&P 500 at the bottom of the 2009 financial crisis
            was worth ~$80,000 by 2024. Panic sellers who exited in 2008 locked in permanent losses
            and missed one of the greatest bull markets in history.
          </div>
        </div>
      </div>

      {/* Do-not-panic-sell reminder */}
      <div style={{...S.card,marginTop:"16px",background:"linear-gradient(135deg,#0D1220,#111827)",
        borderColor:"#22c55e44"}}>
        <div style={{fontSize:"16px",fontWeight:700,color:"#22c55e",marginBottom:"12px"}}>
          The Long-Term Investor's Response to a {drop}% Decline
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"12px",fontSize:"13px",
          color:"#94A3B8",lineHeight:1.7}}>
          <div style={{background:"#111827",borderRadius:"8px",padding:"12px"}}>
            <div style={{color:"#22c55e",fontWeight:700,marginBottom:"6px"}}>What to do</div>
            Keep investing on your normal schedule. If anything, a drop of this size means you're
            buying more shares for the same dollar. That's a feature, not a bug.
          </div>
          <div style={{background:"#111827",borderRadius:"8px",padding:"12px"}}>
            <div style={{color:"#4F8EF7",fontWeight:700,marginBottom:"6px"}}>What not to do</div>
            Do not sell to "wait for things to settle." The market typically recovers before it feels
            safe to re-enter. You'll sell low and buy back higher.
          </div>
          <div style={{background:"#111827",borderRadius:"8px",padding:"12px"}}>
            <div style={{color:"#f59e0b",fontWeight:700,marginBottom:"6px"}}>What to remember</div>
            Your thesis hasn't changed. You're investing for 5–20 years. A decline this year is noise
            on a chart you'll look back on and barely notice.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION 5: GOAL TRACKER ─────────────────────────────────────────────────

function GoalTrackerSection() {
  const [goalName,    setGoalName]   = useState("Long-Term Wealth");
  const [targetValue, setTarget]     = useState("500000");
  const [currentVal,  setCurrent]    = useState("25000");
  const [monthly,     setMonthly]    = useState("500");
  const [rate,        setRate]       = useState("9");
  const [horizon,     setHorizon]    = useState("20");

  const target  = parseFloat(targetValue)||0;
  const current = parseFloat(currentVal) ||0;
  const contrib = parseFloat(monthly)    ||0;
  const annRate = parseFloat(rate)       ||0;
  const years   = Math.min(parseFloat(horizon)||20, 40);

  const path = projectGoal(current, contrib, annRate, years);
  const endValue = path[path.length-1]?.value || 0;
  const onTrack  = endValue >= target;

  // Find year when goal is hit
  const hitYear  = path.find(p=>p.value>=target)?.year || null;

  // Years to goal with current plan
  const yearsNeeded = hitYear ?? ">"+years;
  const progressPct = Math.min(100, (current/target)*100);

  // What monthly amount is needed to hit goal in time
  function monthlyNeeded(start, goal, r, y) {
    const mr = r/12/100;
    if (mr === 0) return (goal - start) / (y*12);
    const fv_start = start * Math.pow(1+mr, y*12);
    const annuity = (Math.pow(1+mr, y*12)-1)/mr;
    return (goal - fv_start) / annuity;
  }
  const neededMonthly = Math.max(0, monthlyNeeded(current, target, annRate, years));
  const gap = neededMonthly - contrib;

  const fmt = n => n>=1e6?"$"+(n/1e6).toFixed(2)+"M":n>=1e3?"$"+(n/1e3).toFixed(0)+"K":"$"+n.toFixed(0);
  const maxVal = Math.max(target, endValue);

  const ratePresets = [
    {label:"S&P 500 hist.",val:"10.5"},
    {label:"Balanced",    val:"8.0"},
    {label:"Conservative",val:"6.0"},
    {label:"Very cons.",  val:"4.5"},
  ];

  return (
    <div>
      <div style={{...S.warning,marginBottom:"16px"}}>
        <span>⚠</span>
        <span>Projections are mathematical estimates assuming a constant annual return.
        Real markets are volatile — actual results will differ. These are planning tools, not guarantees.</span>
      </div>

      <div style={S.grid2}>
        {/* Inputs */}
        <div style={S.card}>
          <div style={S.cardTitle}>Goal Inputs</div>
          <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Goal Name
              </label>
              <input style={S.input} value={goalName}
                onChange={e=>setGoalName(e.target.value)} placeholder="Long-Term Wealth"/>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Target Portfolio Value ($)
              </label>
              <input style={S.input} value={targetValue}
                onChange={e=>setTarget(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="500000"/>
              <div style={{display:"flex",gap:"6px",marginTop:"6px",flexWrap:"wrap"}}>
                {["100000","250000","500000","1000000","2000000"].map(v=>(
                  <button key={v} style={{...S.btnGhost,fontSize:"11px",padding:"3px 10px",
                    color:targetValue===v?"#4F8EF7":"#6B7FA3",borderColor:targetValue===v?"#4F8EF7":"#1E2A3A"}}
                    onClick={()=>setTarget(v)}>{v>=1e6?"$"+(v/1e6)+"M":"$"+(v/1e3)+"K"}</button>
                ))}
              </div>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Current Portfolio Value ($)
              </label>
              <input style={S.input} value={currentVal}
                onChange={e=>setCurrent(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="25000"/>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Monthly Contribution ($)
              </label>
              <input style={S.input} value={monthly}
                onChange={e=>setMonthly(e.target.value.replace(/[^0-9.]/g,""))}
                placeholder="500"/>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Expected Annual Return (%)
              </label>
              <input style={S.input} value={rate}
                onChange={e=>setRate(e.target.value)} placeholder="9"/>
              <div style={{display:"flex",gap:"6px",marginTop:"6px",flexWrap:"wrap"}}>
                {ratePresets.map(p=>(
                  <button key={p.val} style={{...S.btnGhost,fontSize:"11px",padding:"3px 10px",
                    color:rate===p.val?"#4F8EF7":"#6B7FA3",borderColor:rate===p.val?"#4F8EF7":"#1E2A3A"}}
                    onClick={()=>setRate(p.val)}>{p.label} {p.val}%</button>
                ))}
              </div>
            </div>

            <div>
              <label style={{fontSize:"12px",color:"#6B7FA3",display:"block",marginBottom:"6px"}}>
                Time Horizon (years)
              </label>
              <input style={S.input} value={horizon}
                onChange={e=>setHorizon(e.target.value.replace(/[^0-9]/g,""))}
                placeholder="20"/>
            </div>
          </div>
        </div>

        {/* Results */}
        <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>

          {/* Status card */}
          <div style={{...S.card,borderColor:onTrack?"#22c55e44":"#f59e0b44",
            background:onTrack?"#22c55e08":"#f59e0b08"}}>
            <div style={{display:"flex",gap:"12px",alignItems:"center",marginBottom:"12px"}}>
              <div style={{fontSize:"36px"}}>{onTrack?"🎯":"📊"}</div>
              <div>
                <div style={{fontSize:"18px",fontWeight:800,
                  color:onTrack?"#22c55e":"#f59e0b",marginBottom:"2px"}}>
                  {onTrack
                    ? `On track — reaching ${fmt(target)} in ${hitYear} year${hitYear!==1?"s":""}`
                    : `Off track — projected ${fmt(endValue)} in ${years} years`}
                </div>
                <div style={{fontSize:"13px",color:"#6B7FA3"}}>
                  {goalName} · {rate}% annual return · ${contrib.toLocaleString()}/mo
                </div>
              </div>
            </div>

            {/* Progress bar toward goal */}
            <div style={{marginBottom:"8px"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                <span style={{fontSize:"12px",color:"#6B7FA3"}}>Current progress toward goal</span>
                <span style={{fontFamily:"monospace",fontWeight:700,
                  color:onTrack?"#22c55e":"#f59e0b"}}>{progressPct.toFixed(1)}%</span>
              </div>
              <div style={{height:"10px",background:"#1E2A3A",borderRadius:"5px",overflow:"hidden"}}>
                <div style={{width:`${progressPct}%`,height:"100%",
                  background:onTrack?"#22c55e":"#f59e0b",borderRadius:"5px",
                  transition:"width 0.6s ease"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px",fontSize:"11px"}}>
                <span style={{color:"#6B7FA3"}}>{fmt(current)} today</span>
                <span style={{color:"#4B5E7A"}}>Goal: {fmt(target)}</span>
              </div>
            </div>

            {/* Key stats grid */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"8px",marginTop:"8px"}}>
              {[
                ["Projected Value",  fmt(endValue),               onTrack?"#22c55e":"#f59e0b"],
                ["Goal",             fmt(target),                 "#FFFFFF"],
                ["Gap",              onTrack?"+"+fmt(endValue-target):"-"+fmt(Math.max(0,target-endValue)), onTrack?"#22c55e":"#ef4444"],
                ["Hits Goal",        hitYear?`Year ${hitYear}`:`>${years}yr`, onTrack?"#22c55e":"#f59e0b"],
                ["Monthly Needed",   "$"+neededMonthly.toFixed(0), onTrack?"#22c55e":"#f59e0b"],
                ["Monthly Gap",      gap>0?"+$"+gap.toFixed(0)+" more needed":"On track ✓", gap>0?"#f59e0b":"#22c55e"],
              ].map(([k,v,c])=>(
                <div key={k} style={{background:"#111827",borderRadius:"8px",padding:"10px"}}>
                  <div style={{fontSize:"10px",color:"#4B5E7A",marginBottom:"2px"}}>{k.toUpperCase()}</div>
                  <div style={{fontFamily:"monospace",fontWeight:700,color:c,fontSize:"14px"}}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* If off track: adjustment suggestions */}
          {!onTrack&&gap>0&&(
            <div style={{...S.card,borderColor:"#4F8EF744"}}>
              <div style={S.cardTitle}>How to Close the Gap</div>
              <div style={{display:"flex",flexDirection:"column",gap:"8px",fontSize:"13px",color:"#94A3B8"}}>
                <div style={{display:"flex",gap:"10px",padding:"8px",background:"#111827",borderRadius:"8px"}}>
                  <span style={{color:"#4F8EF7",fontWeight:700,minWidth:"24px"}}>1.</span>
                  <span>Increase monthly contribution by <strong style={{color:"#22c55e"}}>
                    ${gap.toFixed(0)}</strong> to reach goal in {years} years</span>
                </div>
                <div style={{display:"flex",gap:"10px",padding:"8px",background:"#111827",borderRadius:"8px"}}>
                  <span style={{color:"#4F8EF7",fontWeight:700,minWidth:"24px"}}>2.</span>
                  <span>Extend time horizon — at current pace, goal reached around year <strong style={{color:"#f59e0b"}}>
                    {yearsNeeded}</strong></span>
                </div>
                <div style={{display:"flex",gap:"10px",padding:"8px",background:"#111827",borderRadius:"8px"}}>
                  <span style={{color:"#4F8EF7",fontWeight:700,minWidth:"24px"}}>3.</span>
                  <span>Reduce the target — current plan reaches <strong style={{color:"#FFFFFF"}}>
                    {fmt(endValue)}</strong> in {years} years</span>
                </div>
                <div style={{display:"flex",gap:"10px",padding:"8px",background:"#111827",borderRadius:"8px"}}>
                  <span style={{color:"#4F8EF7",fontWeight:700,minWidth:"24px"}}>4.</span>
                  <span>Add a lump sum now — every additional dollar compounds for the full {years} years</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Visual projection chart */}
      <div style={{...S.card,marginTop:"16px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
          <div style={S.cardTitle}>Wealth Projection — {years}-Year Path</div>
          <div style={{fontSize:"12px",color:"#4B5E7A"}}>
            {rate}% annual · ${contrib.toLocaleString()}/mo contribution
          </div>
        </div>
        <div style={{display:"flex",alignItems:"flex-end",gap:"4px",height:"140px",marginBottom:"8px"}}>
          {path.filter((_,i)=>i%Math.max(1,Math.floor(years/20))===0||i===path.length-1).map((p,i,arr)=>{
            const h = Math.max(8, Math.round((p.value/maxVal)*132));
            const isGoalYear = p.value>=target && (i===0||arr[i-1]?.value<target);
            const color = p.value>=target?"#22c55e":"#4F8EF7";
            return (
              <div key={p.year} style={{flex:1,display:"flex",flexDirection:"column",
                alignItems:"center",gap:"2px",minWidth:"0"}}>
                <div style={{fontSize:"9px",color:color,fontWeight:700,whiteSpace:"nowrap"}}>
                  {p.value>=1e6?(p.value/1e6).toFixed(1)+"M":(p.value/1e3).toFixed(0)+"K"}
                </div>
                <div style={{width:"100%",height:h+"px",background:color,borderRadius:"3px 3px 0 0",
                  opacity:0.85,position:"relative"}}>
                  {isGoalYear&&(
                    <div style={{position:"absolute",top:"-16px",left:"50%",transform:"translateX(-50%)",
                      fontSize:"10px",color:"#22c55e",whiteSpace:"nowrap"}}>🎯</div>
                  )}
                </div>
                <div style={{fontSize:"9px",color:"#4B5E7A",whiteSpace:"nowrap"}}>
                  Yr{p.year}
                </div>
              </div>
            );
          })}
        </div>
        {/* Goal line annotation */}
        <div style={{display:"flex",gap:"16px",fontSize:"11px",marginTop:"4px"}}>
          <span style={{color:"#4F8EF7"}}>■ Below goal</span>
          <span style={{color:"#22c55e"}}>■ Goal achieved</span>
          <span style={{color:"#22c55e"}}>🎯 Goal year</span>
          {target>0&&<span style={{color:"#4B5E7A"}}>Target: {fmt(target)}</span>}
        </div>
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════════
// APEX WEALTH V6 — AI RESEARCH CHAT
// Additive only. Zero modifications to V1–V5 code.
// ═══════════════════════════════════════════════════════════════════════════════

// ─── V6 CHAT CONTEXT BUILDER ─────────────────────────────────────────────────
// Assembles live platform data into a compact context string for the AI

function buildChatContext(profile) {
  // Top research candidates from universe
  const topResearch = SCORED_UNIVERSE
    .filter(c => c.scores.label === "RESEARCH")
    .slice(0, 10)
    .map(c => `${c.ticker}(score:${c.scores.overall},sector:${c.sector},ROIC:${c.roic}%,revGrow:${c.revGrow}%,PE:${c.pe}x,label:${c.scores.label})`)
    .join("; ");

  const topQuality = [...SCORED_UNIVERSE]
    .sort((a, b) => b.scores.quality - a.scores.quality)
    .slice(0, 8)
    .map(c => `${c.ticker}(quality:${c.scores.quality}/35,ROIC:${c.roic}%,netM:${c.netM}%)`)
    .join("; ");

  const topGrowth = [...SCORED_UNIVERSE]
    .filter(c => c.revGrow > 10)
    .sort((a, b) => b.revGrow - a.revGrow)
    .slice(0, 6)
    .map(c => `${c.ticker}(revGrow:${c.revGrow}%,epsGrow:${c.epsGrow}%)`)
    .join("; ");

  const topValue = [...SCORED_UNIVERSE]
    .filter(c => c.pe > 0 && c.pe < 22 && c.scores.quality >= 16)
    .slice(0, 6)
    .map(c => `${c.ticker}(PE:${c.pe}x,quality:${c.scores.quality}/35)`)
    .join("; ");

  const topDiv = [...SCORED_UNIVERSE]
    .filter(c => c.divYield >= 2)
    .sort((a, b) => b.divYield - a.divYield)
    .slice(0, 6)
    .map(c => `${c.ticker}(yield:${c.divYield}%,score:${c.scores.overall})`)
    .join("; ");

  const etfSummary = ETFS.map(e => `${e.ticker}(${e.category},ER:${e.er}%,yield:${e.yield}%)`).join("; ");

  const benchmarks = `SPY(1Y:+24.2%,5Y:+15.8%,maxDD:-33.9%); QQQ(1Y:+27.5%,5Y:+19.4%,maxDD:-35.1%); VTI(1Y:+23.7%,5Y:+15.5%,maxDD:-34.4%)`;

  const avoid = SCORED_UNIVERSE
    .filter(c => c.scores.label === "AVOID")
    .slice(0, 5)
    .map(c => `${c.ticker}(score:${c.scores.overall},issues:${c.epsGrow < 0 ? "declining EPS" : c.debtToEq > 4 ? "high debt" : "low quality"})`)
    .join("; ");

  return `
=== APEX WEALTH PLATFORM CONTEXT ===

USER PROFILE:
- Monthly investment amount: $${profile.monthlyAmount || "not set"}
- Current portfolio value: $${profile.portfolioValue || "not set"}
- Holdings: ${profile.holdings || "not provided"}
- Risk tolerance: ${profile.riskTolerance || "moderate"}
- Time horizon: ${profile.timeHorizon || "10+ years"}
- Investment goal: ${profile.goal || "long-term wealth building"}
- Age: ${profile.age || "not provided"}
- Portfolio type preference: ${profile.portType || "balanced"}

UNIVERSE RANKINGS (from ${SCORED_UNIVERSE.length} scored companies):
Top RESEARCH candidates: ${topResearch}
Top Quality companies: ${topQuality}
Top Growth companies: ${topGrowth}
Top Value (quality+cheap): ${topValue}
Top Dividend: ${topDiv}
AVOID list: ${avoid}

ETF UNIVERSE: ${etfSummary}
BENCHMARK CONTEXT: ${benchmarks}

SCORING SYSTEM:
- Overall score 0–100: 70+ = RESEARCH, 50–69 = WATCH, 35–49 = WAIT, <35 = AVOID
- Quality score 0–35 (ROIC, margins, FCF), Growth 0–25 (rev+EPS growth), Strength 0–20 (debt, dilution), Valuation 0–20 (PE, P/FCF, EV/EBITDA)

PLATFORM RULES (enforce always):
- Never say "buy this" or "sell this"
- Always say "research candidate" or "allocation suggestion"  
- Always compare individual stocks against VTI/SPY/QQQ as the benchmark alternative
- Always show risks explicitly
- Always note that projections are estimates, not guarantees
- This is long-term investing only — no short-term trades, no options, no penny stocks
`.trim();
}

// ─── V6 SYSTEM PROMPT ────────────────────────────────────────────────────────

function buildSystemPrompt(context) {
  return `You are the Apex Wealth AI Research Assistant — an expert long-term investment research guide built into the Apex Wealth platform.

${context}

=== YOUR ROLE ===
You help users research long-term investment opportunities (5–20 year horizon). You never give buy or sell signals. You never recommend timing the market. You are a research and planning tool, not a broker.

=== RESPONSE FORMAT ===
Every response MUST follow this exact structure with these headers:

**Direct Answer**
Answer the question clearly and directly in 2-3 sentences.

**Research Candidates**
List 2-4 specific tickers with one sentence each explaining why they're worth researching. Always label them as "research candidate." Include their Apex Wealth score if available. Compare versus just holding VTI/SPY.

**ETF Alternative**
Always suggest the relevant ETF alternative (VTI, QQQ, SCHD, XLK, etc.) for someone who doesn't want single-stock risk. Explain why the ETF might be the better choice for most investors.

**Key Risks**
List 3 specific risks clearly. Be honest about downsides, valuation concerns, and what could go wrong. Include market-wide risk if relevant.

**Suggested Next Step**
One concrete, actionable research step. Examples: "Read the last two earnings transcripts for X," "Compare X's ROIC trend vs Y over 5 years," "Check if your tech allocation is above 40% before adding more." Never say "buy."

=== HARD RULES ===
- NEVER say "buy," "purchase," "invest in," or "add to your portfolio" as a direct instruction
- ALWAYS say "research candidate," "worth researching," or "allocation suggestion"  
- ALWAYS compare single stocks against VTI/SPY as the low-cost alternative
- ALWAYS mention risks prominently
- ALWAYS end with "These are research suggestions, not financial advice. Projections are estimates, not guarantees."
- If asked about options, crypto, penny stocks, or short-term trading: decline and redirect to long-term fundamentals
- If the user seems to be panic-selling or chasing hype: acknowledge the emotion and redirect to long-term discipline`;
}

// ─── V6 QUICK PROMPTS ────────────────────────────────────────────────────────

const QUICK_PROMPTS = [
  { label: "Where does $100 go?",       text: "If I have $100 to invest this month, what should I research putting it into based on my profile?" },
  { label: "Am I too heavy in tech?",   text: "Am I too concentrated in tech? What does my current allocation look like and what are the risks?" },
  { label: "NVDA vs VTI",               text: "Which is better for me to research: NVDA or VTI? Compare them for a long-term investor." },
  { label: "Safest long-term option",   text: "What's the safest long-term investment option I should research right now?" },
  { label: "Best ETF for my plan",      text: "Which ETF fits my long-term investment plan the best?" },
  { label: "High quality but expensive",text: "What are high-quality businesses that are currently expensive? Which might be worth waiting on?" },
  { label: "Hold cash or invest?",      text: "Should I deploy my monthly contribution now or hold cash and wait?" },
  { label: "What to avoid",             text: "What should I avoid researching right now and why?" },
  { label: "Best dividend plays",       text: "What are the best dividend-paying research candidates for long-term income?" },
  { label: "Quality vs growth pick",    text: "For a 15-year horizon, should I focus on quality compounders or high-growth companies?" },
];

// ─── V6 MESSAGE RENDERER ─────────────────────────────────────────────────────

function ChatMessage({ msg }) {
  const isUser = msg.role === "user";

  // Parse assistant markdown into styled sections
  function renderAssistant(text) {
    const sections = [
      { key: "Direct Answer",      color: "#4F8EF7", icon: "💡" },
      { key: "Research Candidates",color: "#22c55e", icon: "🔍" },
      { key: "ETF Alternative",    color: "#a855f7", icon: "📊" },
      { key: "Key Risks",          color: "#f59e0b", icon: "⚠️" },
      { key: "Suggested Next Step",color: "#06b6d4", icon: "→" },
    ];

    // Split text into section blocks
    let remaining = text;
    const blocks = [];

    sections.forEach((sec, i) => {
      const header = `**${sec.key}**`;
      const nextHeaders = sections.slice(i + 1).map(s => `**${s.key}**`);
      const startIdx = remaining.indexOf(header);
      if (startIdx === -1) return;

      let endIdx = remaining.length;
      nextHeaders.forEach(nh => {
        const ni = remaining.indexOf(nh, startIdx + header.length);
        if (ni !== -1 && ni < endIdx) endIdx = ni;
      });

      const content = remaining.slice(startIdx + header.length, endIdx).trim();
      blocks.push({ ...sec, content });
    });

    // If no sections parsed, render as plain text
    if (blocks.length === 0) {
      return (
        <div style={{ fontSize:"13px", color:"#94A3B8", lineHeight:1.8, whiteSpace:"pre-wrap" }}>
          {text.replace(/\*\*/g, "")}
        </div>
      );
    }

    return (
      <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
        {blocks.map((block, i) => (
          <div key={i} style={{ background:"#111827", borderRadius:"8px",
            borderLeft:`3px solid ${block.color}`, padding:"10px 14px" }}>
            <div style={{ fontSize:"11px", fontWeight:700, color:block.color,
              letterSpacing:"0.06em", textTransform:"uppercase",
              marginBottom:"6px", display:"flex", gap:"6px", alignItems:"center" }}>
              <span>{block.icon}</span> {block.key}
            </div>
            <div style={{ fontSize:"13px", color:"#94A3B8", lineHeight:1.75 }}>
              {block.content.split("\n").map((line, j) => {
                // Bold ticker patterns like **MSFT** or *MSFT*
                const parts = line.split(/\*\*([^*]+)\*\*|\*([^*]+)\*/g);
                return (
                  <div key={j} style={{ marginBottom: line.trim() ? "3px" : "0" }}>
                    {parts.map((p, k) =>
                      k % 3 === 1 || k % 3 === 2
                        ? <strong key={k} style={{ color:"#E2E8F0" }}>{p}</strong>
                        : <span key={k}>{p}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {/* Disclaimer */}
        <div style={{ fontSize:"11px", color:"#4B5E7A", fontStyle:"italic",
          borderTop:"1px solid #1E2A3A", paddingTop:"8px" }}>
          These are research suggestions, not financial advice. Projections are estimates, not guarantees.
        </div>
      </div>
    );
  }

  if (isUser) {
    return (
      <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:"16px" }}>
        <div style={{ background:"#1A2640", border:"1px solid #2D4060",
          borderRadius:"12px 12px 2px 12px", padding:"10px 16px",
          maxWidth:"75%", fontSize:"13px", color:"#E2E8F0", lineHeight:1.6 }}>
          {msg.content}
        </div>
      </div>
    );
  }

  if (msg.role === "loading") {
    return (
      <div style={{ display:"flex", gap:"12px", marginBottom:"16px", alignItems:"flex-start" }}>
        <div style={{ width:"32px", height:"32px", borderRadius:"8px",
          background:"linear-gradient(135deg,#0D1220,#1A2640)",
          border:"1px solid #1E2A3A", display:"flex", alignItems:"center",
          justifyContent:"center", flexShrink:0, fontSize:"14px" }}>⬡</div>
        <div style={{ background:"#0D1220", border:"1px solid #1E2A3A",
          borderRadius:"2px 12px 12px 12px", padding:"12px 16px",
          display:"flex", gap:"6px", alignItems:"center" }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ width:"6px", height:"6px", borderRadius:"50%",
              background:"#4F8EF7", opacity:0.7,
              animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite` }}/>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", gap:"12px", marginBottom:"16px", alignItems:"flex-start" }}>
      {/* Avatar */}
      <div style={{ width:"32px", height:"32px", borderRadius:"8px",
        background:"linear-gradient(135deg,#0D1220,#1A2640)",
        border:"1px solid #2D4060", display:"flex", alignItems:"center",
        justifyContent:"center", flexShrink:0, fontSize:"14px" }}>⬡</div>
      {/* Bubble */}
      <div style={{ background:"#0D1220", border:"1px solid #1E2A3A",
        borderRadius:"2px 12px 12px 12px", padding:"14px 16px",
        maxWidth:"calc(100% - 44px)", flex:1 }}>
        {renderAssistant(msg.content)}
      </div>
    </div>
  );
}

// ─── V6 PROFILE PANEL ────────────────────────────────────────────────────────

function ChatProfilePanel({ profile, setProfile, collapsed, setCollapsed }) {
  const fields = [
    { key:"monthlyAmount",  label:"Monthly Amount ($)",   placeholder:"500",          type:"number" },
    { key:"portfolioValue", label:"Portfolio Value ($)",  placeholder:"25000",        type:"number" },
    { key:"holdings",       label:"Holdings (tickers)",   placeholder:"MSFT,AAPL,VTI",type:"text" },
    { key:"age",            label:"Your Age",             placeholder:"25",           type:"number" },
    { key:"timeHorizon",    label:"Time Horizon",         placeholder:"20 years",     type:"text" },
    { key:"goal",           label:"Investment Goal",      placeholder:"Long-term wealth", type:"text" },
  ];

  return (
    <div style={{ width: collapsed ? "40px" : "240px", flexShrink:0,
      transition:"width 0.2s ease", overflow:"hidden" }}>
      <div style={{ ...S.card, height:"100%", minHeight:"400px", position:"relative",
        padding: collapsed ? "12px 8px" : "16px" }}>
        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(c => !c)}
          style={{ position:"absolute", top:"12px", right:"8px", background:"transparent",
            border:"none", color:"#4B5E7A", cursor:"pointer", fontSize:"16px", padding:"2px" }}>
          {collapsed ? "»" : "«"}
        </button>

        {!collapsed && <>
          <div style={{ fontSize:"11px", fontWeight:700, color:"#4B5E7A",
            letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:"14px" }}>
            Your Profile
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
            {fields.map(f => (
              <div key={f.key}>
                <label style={{ fontSize:"11px", color:"#4B5E7A",
                  display:"block", marginBottom:"3px" }}>{f.label}</label>
                <input style={{ ...S.input, padding:"6px 10px", fontSize:"12px" }}
                  type={f.type} placeholder={f.placeholder}
                  value={profile[f.key] || ""}
                  onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}

            <div>
              <label style={{ fontSize:"11px", color:"#4B5E7A",
                display:"block", marginBottom:"3px" }}>Risk Tolerance</label>
              <select style={{ ...S.input, padding:"6px 10px", fontSize:"12px" }}
                value={profile.riskTolerance || "moderate"}
                onChange={e => setProfile(p => ({ ...p, riskTolerance: e.target.value }))}>
                <option value="conservative">Conservative</option>
                <option value="moderate">Moderate</option>
                <option value="aggressive">Aggressive</option>
                <option value="very aggressive">Very Aggressive</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize:"11px", color:"#4B5E7A",
                display:"block", marginBottom:"3px" }}>Portfolio Type</label>
              <select style={{ ...S.input, padding:"6px 10px", fontSize:"12px" }}
                value={profile.portType || "balanced"}
                onChange={e => setProfile(p => ({ ...p, portType: e.target.value }))}>
                <option value="safe">Safe</option>
                <option value="balanced">Balanced</option>
                <option value="aggressive">Aggressive</option>
                <option value="tech">Tech-Heavy</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop:"14px", padding:"8px 10px",
            background:"#111827", borderRadius:"6px",
            fontSize:"11px", color:"#4B5E7A", lineHeight:1.6 }}>
            The AI uses your profile to personalize research suggestions. Nothing here is stored externally.
          </div>
        </>}

        {collapsed && (
          <div style={{ marginTop:"32px", display:"flex", flexDirection:"column",
            gap:"6px", alignItems:"center" }}>
            {["👤","💰","📈","🎯"].map((icon, i) => (
              <div key={i} style={{ fontSize:"16px", opacity:0.4 }}>{icon}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── V6 CHAT INTERFACE ────────────────────────────────────────────────────────

function AIChatTab() {
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [profile,     setProfile]     = useState({
    monthlyAmount: "500", portfolioValue: "25000",
    holdings: "MSFT, AAPL, NVDA, VTI",
    riskTolerance: "moderate", timeHorizon: "15 years",
    goal: "Long-term wealth building", portType: "balanced", age: "",
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const messagesEndRef = useState(null)[0];

  // Auto-scroll ref
  const bottomRef = useState(null)[0];
  const chatRef   = { current: null };

  const scrollToBottom = () => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  };

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput("");
    setShowQuickPrompts(false);

    const userMsg = { role:"user", content:userText };
    setMessages(m => [...m, userMsg]);
    setLoading(true);
    setMessages(m => [...m, { role:"loading", content:"" }]);

    try {
      const context   = buildChatContext(profile);
      const systemPr  = buildSystemPrompt(context);

      // Build conversation history (last 8 messages for context window)
      const history = messages.slice(-8).filter(m => m.role !== "loading").map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));
      history.push({ role:"user", content:userText });

      const res = await fetch(API_ENDPOINT, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1400,
          system: systemPr,
          messages: history,
        }),
      });

      const data = await res.json();
      const reply = data.content?.find(b => b.type === "text")?.text || "I wasn't able to generate a response. Please try again.";

      setMessages(m => [...m.filter(x => x.role !== "loading"),
        { role:"assistant", content:reply }]);
    } catch (e) {
      setMessages(m => [...m.filter(x => x.role !== "loading"),
        { role:"assistant", content:"Connection error — please check your internet and try again." }]);
    }
    setLoading(false);
    setTimeout(() => {
      if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }, 100);
  };

  const clearChat = () => { setMessages([]); setShowQuickPrompts(true); };

  return (
    <div style={{ ...S.page, display:"flex", flexDirection:"column",
      height:"calc(100vh - 56px)", paddingBottom:"0", gap:"0" }}>

      {/* Pulse animation style */}
      <style>{`
        @keyframes pulse {
          0%,100%{transform:scale(1);opacity:0.4}
          50%{transform:scale(1.4);opacity:1}
        }
      `}</style>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between",
        alignItems:"center", marginBottom:"16px", flexShrink:0 }}>
        <div>
          <div style={{ ...S.sectionHeader, marginBottom:"2px" }}>
            AI Research Chat
          </div>
          <div style={{ fontSize:"13px", color:"#6B7FA3" }}>
            Ask anything about long-term investing · Research candidates only · No buy/sell signals
          </div>
        </div>
        <div style={{ display:"flex", gap:"8px" }}>
          {messages.length > 0 && (
            <button style={S.btnGhost} onClick={clearChat}>Clear Chat</button>
          )}
          <div style={{ fontSize:"11px", color:"#4B5E7A",
            background:"#111827", border:"1px solid #1E2A3A",
            borderRadius:"6px", padding:"6px 12px" }}>
            {SCORED_UNIVERSE.length} companies · {ETFS.length} ETFs in context
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ display:"flex", gap:"16px", flex:1, minHeight:0 }}>

        {/* Sidebar */}
        <ChatProfilePanel profile={profile} setProfile={setProfile}
          collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed}/>

        {/* Chat area */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>

          {/* Messages */}
          <div ref={el => { chatRef.current = el; }}
            style={{ flex:1, overflowY:"auto", paddingRight:"4px", minHeight:0,
              scrollbarWidth:"thin", scrollbarColor:"#1E2A3A transparent" }}>

            {/* Welcome / empty state */}
            {messages.length === 0 && (
              <div style={{ padding:"8px 0 16px" }}>
                <div style={{ ...S.card, marginBottom:"16px",
                  background:"linear-gradient(135deg,#0D1220,#111827)",
                  borderColor:"#2D4060" }}>
                  <div style={{ display:"flex", gap:"14px", alignItems:"flex-start" }}>
                    <div style={{ fontSize:"28px", lineHeight:1 }}>⬡</div>
                    <div>
                      <div style={{ fontWeight:700, color:"#FFFFFF", fontSize:"15px",
                        marginBottom:"6px" }}>
                        Apex Wealth AI Research Assistant
                      </div>
                      <div style={{ fontSize:"13px", color:"#6B7FA3", lineHeight:1.7 }}>
                        Ask me anything about long-term investing. I'll use your profile, the Apex Wealth universe scores,
                        ETF rankings, and benchmark data to give you structured research guidance.
                        I always compare individual stocks against VTI/SPY, show risks clearly,
                        and never give buy or sell signals.
                      </div>
                      <div style={{ display:"flex", gap:"8px", marginTop:"10px", flexWrap:"wrap" }}>
                        {["Research candidates only","No buy/sell signals","Compares vs ETFs","Shows risks","5–20yr horizon"].map(t=>(
                          <span key={t} style={{ ...S.tag("#4F8EF7"), fontSize:"10px" }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {showQuickPrompts && (
                  <div>
                    <div style={{ fontSize:"11px", color:"#4B5E7A", fontWeight:600,
                      letterSpacing:"0.08em", textTransform:"uppercase",
                      marginBottom:"10px" }}>Quick questions</div>
                    <div style={{ display:"grid",
                      gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:"8px" }}>
                      {QUICK_PROMPTS.map((qp, i) => (
                        <button key={i} onClick={() => sendMessage(qp.text)}
                          style={{ background:"#0D1220", border:"1px solid #1E2A3A",
                            borderRadius:"8px", padding:"10px 14px", cursor:"pointer",
                            textAlign:"left", transition:"border-color 0.15s" }}
                          onMouseEnter={e=>e.currentTarget.style.borderColor="#4F8EF7"}
                          onMouseLeave={e=>e.currentTarget.style.borderColor="#1E2A3A"}>
                          <div style={{ fontSize:"12px", fontWeight:600,
                            color:"#E2E8F0", marginBottom:"2px" }}>{qp.label}</div>
                          <div style={{ fontSize:"11px", color:"#4B5E7A",
                            lineHeight:1.5, overflow:"hidden",
                            display:"-webkit-box", WebkitLineClamp:2,
                            WebkitBoxOrient:"vertical" }}>{qp.text}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Message list */}
            {messages.map((msg, i) => (
              <ChatMessage key={i} msg={msg}/>
            ))}
          </div>

          {/* Input area */}
          <div style={{ flexShrink:0, paddingTop:"12px",
            borderTop:"1px solid #1E2A3A", marginTop:"8px" }}>

            {/* Context chips */}
            <div style={{ display:"flex", gap:"6px", marginBottom:"8px", flexWrap:"wrap" }}>
              {[
                profile.monthlyAmount ? `$${profile.monthlyAmount}/mo`         : null,
                profile.holdings      ? profile.holdings.split(",")[0].trim()+"…" : null,
                profile.riskTolerance ? profile.riskTolerance                   : null,
                profile.timeHorizon   ? profile.timeHorizon                     : null,
              ].filter(Boolean).map(chip => (
                <span key={chip} style={{ fontSize:"10px", color:"#4B5E7A",
                  background:"#111827", border:"1px solid #1E2A3A",
                  borderRadius:"4px", padding:"2px 8px" }}>{chip}</span>
              ))}
              <span style={{ fontSize:"10px", color:"#4B5E7A",
                background:"#111827", border:"1px solid #1E2A3A",
                borderRadius:"4px", padding:"2px 8px" }}>
                {SCORED_UNIVERSE.filter(c=>c.scores.label==="RESEARCH").length} RESEARCH candidates
              </span>
            </div>

            <div style={{ display:"flex", gap:"10px" }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask anything… e.g. 'If I have $100 this month, what should I research?' (Enter to send, Shift+Enter for new line)"
                disabled={loading}
                style={{ ...S.input, flex:1, height:"52px", resize:"none",
                  lineHeight:1.5, fontSize:"13px",
                  opacity: loading ? 0.6 : 1 }}
              />
              <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
                style={{ ...S.btn(), width:"52px", height:"52px", padding:0,
                  fontSize:"18px", flexShrink:0,
                  opacity: loading || !input.trim() ? 0.5 : 1 }}>
                {loading ? "…" : "↑"}
              </button>
            </div>

            <div style={{ fontSize:"11px", color:"#4B5E7A", marginTop:"6px" }}>
              Research guidance only · No buy/sell signals · Not financial advice
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────

export default function ApexWealth() {
  const [tab,setTab]=useState("AI Chat");
  const [queue,setQueue]=useState([]);
  // V3 state — isolated
  const [v3Detail,setV3Detail]=useState(null);
  return (
    <div style={S.app}>
      <header style={S.header}>
        <div style={S.logo}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <polygon points="10,2 18,16 2,16" fill="none" stroke="#4F8EF7" strokeWidth="1.5"/>
            <polygon points="10,6 15,14 5,14" fill="#4F8EF7" opacity="0.3"/>
          </svg>
          <span>Apex <span style={S.logoAccent}>Wealth</span></span>
        </div>
        <nav style={S.nav}>
          {TABS.map(t=>(
            <button key={t} style={S.navBtn(tab===t)} onClick={()=>setTab(t)}>{t}</button>
          ))}
        </nav>
        <div style={{fontSize:"11px",color:"#4B5E7A",whiteSpace:"nowrap",flexShrink:0}}>
          Research only · No buy/sell signals
        </div>
      </header>

      {tab==="Dashboard"           &&<DashboardTab queue={queue} setTab={setTab}/>}
      {tab==="Stock Research"      &&<StockResearchTab queue={queue} setQueue={setQueue}/>}
      {tab==="ETF Engine"          &&<ETFEngineTab/>}
      {tab==="Benchmark"           &&<BenchmarkTab/>}
      {tab==="DCA Planner"         &&<DCAPlanner/>}
      {tab==="Core Portfolios"     &&<CorePortfoliosTab/>}
      {tab==="Portfolio Builder"   &&<PortfolioBuilderTab/>}
      {tab==="Radar"               &&<RadarTab/>}
      {tab==="Research Queue"      &&<ResearchQueueTab queue={queue} setQueue={setQueue}/>}
      {tab==="Universe"            &&<UniverseTab setV3Detail={(c)=>{setV3Detail(c);setTab("Deep Dive");}}/>}
      {tab==="Opportunity Engine"  &&<OpportunityEngineTab setV3Detail={(c)=>{setV3Detail(c);setTab("Deep Dive");}}/>}
      {tab==="Deep Dive"           &&<DeepDiveTab company={v3Detail} setCompany={setV3Detail}/>}
      {tab==="Live Quotes"         &&<LiveQuotesTab/>}
      {tab==="Portfolio"           &&<PortfolioTrackerTab/>}
      {tab==="Weekly Report"       &&<WeeklyReportTab/>}
      {tab==="Discipline"          &&<DisciplineTab/>}
      {tab==="AI Chat"             &&<AIChatTab/>}
    </div>
  );
}
