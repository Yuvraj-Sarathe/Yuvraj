import { useState, useMemo, useRef, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Heart, TrendingUp, Mail, MessageSquare, BarChart3 } from "lucide-react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "motion/react";

const ranges = ['7d', '30d', 'all'];
const rangeLabels: Record<string, string> = { '7d': 'Last 7d', '30d': 'Last 30d', 'all': 'All Time' };

// Chart color constants — kept in sync with CSS vars in index.css
const CHART = {
  accent: '#6C63FF',
  muted: '#6B7280',
  bar: '#A78BFA',
  grid: '#2D2B5E',
  surface: '#1A1F2E',
  bgSurface: '#151820',
  border: '#1E2330',
  textPrimary: '#F0F2F8',
};

const kpiVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, type: "spring" as const, stiffness: 100, damping: 20 }
  })
};

const timelineVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.12, type: "spring" as const, stiffness: 100, damping: 20 }
  })
};

function generateActivityData() {
  return Array.from({ length: 5 }, (_, i) => {
    const date = new Date(2025, 0, 1 + i * 7);
    return {
      date: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      count: Math.floor(Math.random() * 8) + 2,
    };
  });
}

function generateTagsData() {
  const bases = [
    { name: 'React', base: 34 },
    { name: 'TypeScript', base: 28 },
    { name: 'Next.js', base: 19 },
    { name: 'Python', base: 14 },
    { name: 'Docs', base: 11 },
  ];
  return bases.map(b => ({
    ...b,
    count: Math.max(1, b.base + Math.floor(Math.random() * 10) - 4),
  }));
}

export function Analytics() {
  const prefersReduced = useReducedMotion();
  const [range, setRange] = useState('30d');

  const activityData = useMemo(() => generateActivityData(), []);
  const tagsData = useMemo(() => generateTagsData(), []);
  const hasActivityData = activityData.length > 0;
  const hasTagsData = tagsData.length > 0;

  // Count-up animation state
  const kpiRef = useRef<HTMLDivElement>(null);
  const kpiInView = useInView(kpiRef, { once: true });
  const [counts, setCounts] = useState({ matches: 0, rate: 0, email: 0, response: 0 });

  useEffect(() => {
    if (!kpiInView || prefersReduced) {
      setCounts({ matches: 24, rate: 18, email: 74, response: 41 });
      return;
    }
    const duration = 1500;
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setCounts({
        matches: Math.round(24 * progress),
        rate: Math.round(18 * progress),
        email: Math.round(74 * progress),
        response: Math.round(41 * progress),
      });
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [kpiInView, prefersReduced]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 md:py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-2xl font-bold text-white" style={{ textWrap: 'balance' }}>Your Match Analytics</h1>
        <div className="bg-bg-surface border border-border rounded-xl p-1 flex items-center w-full sm:w-auto text-sm font-medium overflow-x-auto">
          {ranges.map(s => (
            <button
              key={s}
              onClick={() => setRange(s)}
              className={`relative px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${range === s ? 'text-white' : 'text-text-muted hover:text-text-primary'}`}
            >
              {range === s && (
                <motion.div layoutId={prefersReduced ? undefined : "range-pill"} className="absolute inset-0 bg-bg-elevated rounded-lg" />
              )}
              <span className="relative z-10">{rangeLabels[s]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Top Row KPIs */}
      <motion.div
        ref={kpiRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4"
        initial="hidden"
        animate="visible"
      >
        {[
          { title: "Total Matches", value: counts.matches, trend: "↑ 6 this week", icon: <Heart className="w-5 h-5 text-accent-primary" />, trendType: "up" as const },
          { title: "Swipe-to-Match Rate", value: `${counts.rate}%`, trend: "↑ 3% vs last month", icon: <TrendingUp className="w-5 h-5 text-accent-primary" />, trendType: "up" as const },
          { title: "Email Open Rate", value: `${counts.email}%`, trend: "— stable", icon: <Mail className="w-5 h-5 text-accent-primary" />, trendType: "flat" as const },
          { title: "Response Rate", value: `${counts.response}%`, trend: "↑ 8%", icon: <MessageSquare className="w-5 h-5 text-accent-primary" />, trendType: "up" as const },
        ].map((kpi, i) => (
          <motion.div key={kpi.title} custom={i} variants={kpiVariants}>
            <KPICard title={kpi.title} value={kpi.value} trend={kpi.trend} icon={kpi.icon} trendType={kpi.trendType} />
          </motion.div>
        ))}
      </motion.div>

      {/* Second Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-bg-surface border border-border rounded-[16px] p-6 h-[320px] flex flex-col">
          <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-6" style={{ textWrap: 'balance' }}>Match Activity Over Time</h3>
          <div className="flex-1 w-full relative">
            {hasActivityData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART.accent} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={CHART.accent} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: CHART.muted }} dy={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: CHART.surface, borderColor: CHART.grid, borderRadius: '8px', color: '#fff' }} 
                  itemStyle={{ color: CHART.accent }}
                />
                <Area type="monotone" dataKey="count" stroke={CHART.accent} strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" animationDuration={prefersReduced ? 0 : 1500} />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-text-muted text-sm gap-2">
                <BarChart3 className="w-5 h-5 shrink-0" /> No activity data yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-bg-surface border border-border rounded-[16px] p-6 h-[320px] flex flex-col">
          <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-6" style={{ textWrap: 'balance' }}>Top Matching Tags</h3>
          <div className="flex-1 w-full">
            {hasTagsData ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tagsData} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: CHART.textPrimary }} dx={-10} />
                <Tooltip cursor={{ fill: CHART.surface }} contentStyle={{ backgroundColor: CHART.bgSurface, borderColor: CHART.border, borderRadius: '8px' }} />
                <Bar dataKey="count" fill={CHART.bar} radius={[0, 4, 4, 0]} barSize={24} animationDuration={prefersReduced ? 0 : 1000} />
              </BarChart>
            </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-text-muted text-sm gap-2">
                <BarChart3 className="w-5 h-5 shrink-0" /> No tags data yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Third Row Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Simple mock donut using CSS gradients for presentation */}
        <div className="bg-bg-surface border border-border rounded-[16px] p-6 flex flex-col sm:flex-row items-center gap-8">
          <div className="flex-1">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-6" style={{ textWrap: 'balance' }}>Saved Matches Breakdown</h3>
            <div className="space-y-4">
              <LegendRow label="Messaged" percent="40%" color="bg-accent-primary" />
              <LegendRow label="Pending" percent="35%" color="bg-accent-mint" />
              <LegendRow label="Archived" percent="25%" color="bg-text-muted" />
            </div>
          </div>
          <div className="w-32 h-32 rounded-full border-[16px] border-bg-elevated relative shrink-0" 
               style={{ borderTopColor: CHART.accent, borderRightColor: '#00D9A3', transform: 'rotate(45deg)' }}>
            <div className="absolute inset-0 rounded-full border-4 border-transparent" />
          </div>
        </div>

        <div className="bg-bg-surface border border-border rounded-[16px] p-6">
          <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-6" style={{ textWrap: 'balance' }}>Recent Match Timeline</h3>
          <motion.div className="space-y-4" initial="hidden" animate="visible">
            <motion.div custom={0} variants={timelineVariants}>
              <TimelineItem name="Radiant UI" time="matched 2 days ago" avatar="https://api.dicebear.com/7.x/identicon/svg?seed=RadiantUI" />
            </motion.div>
            <motion.div custom={1} variants={timelineVariants}>
              <TimelineItem name="rust-cli-tools" time="matched 5 days ago" avatar="https://api.dicebear.com/7.x/identicon/svg?seed=RustCLI" />
            </motion.div>
            <motion.div custom={2} variants={timelineVariants}>
              <TimelineItem name="OpenMemo" time="matched 1 week ago" avatar="https://api.dicebear.com/7.x/identicon/svg?seed=OpenMemo" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, trend, icon, trendType }: { title: string, value: string | number, trend: string, icon: React.ReactNode, trendType: 'up' | 'down' | 'flat' }) {
  const trendColors = {
    up: 'text-accent-mint bg-accent-mint/10',
    down: 'text-accent-danger bg-accent-danger/10',
    flat: 'text-text-muted bg-bg-elevated'
  };

  return (
    <div className="bg-bg-surface border border-border rounded-[16px] p-6 flex flex-col justify-between h-[140px]">
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-medium text-text-muted">{title}</h3>
        {icon}
      </div>
      <div>
        <h2 className="text-4xl font-bold text-white mb-2" style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</h2>
        <div className={`px-2 py-0.5 rounded-full inline-flex text-xs font-semibold ${trendColors[trendType]}`}>
          {trend}
        </div>
      </div>
    </div>
  );
}

function LegendRow({ label, percent, color }: { label: string, percent: string, color: string }) {
  const prefersReduced = useReducedMotion();
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2">
        <motion.div {...(prefersReduced ? {} : { whileHover: { scale: 1.5 } })} className={`w-3 h-3 rounded-full ${color}`} />
        <span className="text-text-primary">{label}</span>
      </div>
      <span className="font-mono text-text-secondary">{percent}</span>
    </div>
  );
}

function TimelineItem({ name, time, avatar }: { name: string, time: string, avatar: string }) {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      {...(prefersReduced ? {} : { whileHover: { x: 4 } })}
      className="flex items-center justify-between py-2 border-b border-border last:border-0 last:pb-0"
    >
      <div className="flex items-center gap-3">
        <img src={avatar} alt={name} width={32} height={32} loading="lazy" className="w-8 h-8 rounded-full bg-bg-elevated" />
        <div>
          <p className="text-sm font-bold text-text-primary">{name}</p>
          <p className="text-xs text-text-secondary">{time}</p>
        </div>
      </div>
      <button className="text-xs font-semibold bg-bg-elevated hover:bg-border text-text-primary px-3 py-1.5 rounded-xl transition-colors">
        View
      </button>
    </motion.div>
  );
}
