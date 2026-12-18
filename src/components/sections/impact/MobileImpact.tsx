import { ArrowDownRight, ArrowRight, Gauge, Package, Zap } from "lucide-react";
import { Button, LiquidGlassCard, SectionHeading } from "@/components/shared";
import { beforeAfterMetrics, industryBreakdown } from "@/data";

// Keep mobile outcomes tied to the same evidence as the desktop comparisons.
export function MobileImpact() {
  const loadTime = beforeAfterMetrics.find(metric => metric.id === "load-time")!;
  const lighthouse = beforeAfterMetrics.find(metric => metric.id === "lighthouse")!;
  const bundle = beforeAfterMetrics.find(metric => metric.id === "bundle-size")!;

  return (
    <div className="md:hidden">
      <SectionHeading label="Impact" title="Less waiting. More doing." description="Faster pages, lighter code, and measurable results from enterprise projects." />
      <div className="space-y-4">
        <LiquidGlassCard padding="sm" disableHoverGlow>
          <div className="flex items-center gap-2 text-cyan-300 mobile-type-label"><Zap className="size-4" aria-hidden="true" />Built for speed</div>
          <div className="flex items-end justify-between gap-3 mt-4">
            <div><p className="mobile-type-display font-bold text-white">{loadTime.after}</p><h3 className="mobile-type-title font-semibold mt-1">Page load time</h3></div>
            <span className="mobile-type-label text-emerald-300 inline-flex items-center gap-1 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-2"><ArrowDownRight className="size-4" aria-hidden="true" />75% less time</span>
          </div>
          <p className="mobile-type-body text-[rgb(var(--color-fg-secondary))] mt-3">Down from {loadTime.before}, so users can reach the content sooner.</p>
        </LiquidGlassCard>
        <div className="grid grid-cols-2 gap-3">
          <LiquidGlassCard padding="sm" disableHoverGlow>
            <Gauge className="size-5 text-cyan-300 mb-3" aria-hidden="true" />
            <p className="mobile-type-heading font-bold text-cyan-300">{lighthouse.after}</p>
            <h3 className="mobile-type-label font-semibold mt-1">Lighthouse score</h3>
            <p className="mobile-type-label text-[rgb(var(--color-fg-secondary))] mt-2">Up from {lighthouse.before}</p>
          </LiquidGlassCard>
          <LiquidGlassCard padding="sm" disableHoverGlow>
            <Package className="size-5 text-purple-300 mb-3" aria-hidden="true" />
            <p className="mobile-type-heading font-bold text-purple-300">{bundle.after}</p>
            <h3 className="mobile-type-label font-semibold mt-1">Bundle size</h3>
            <p className="mobile-type-label text-[rgb(var(--color-fg-secondary))] mt-2">Down from {bundle.before}</p>
          </LiquidGlassCard>
        </div>
        <div className="pt-3">
          <h3 className="mobile-type-title font-semibold">Experience across industries</h3>
          <p className="mobile-type-body text-[rgb(var(--color-fg-secondary))] mt-2">From learning platforms to enterprise energy applications.</p>
          <ul aria-label="Industries served" className="flex flex-wrap gap-2 mt-4">
            {industryBreakdown.map(industry => <li key={industry.name} className="mobile-type-label rounded-full border border-white/10 bg-white/5 px-3 py-2">{industry.name}</li>)}
          </ul>
        </div>
        <div className="pt-3"><Button href="/projects" className="w-full gap-2">Explore the projects<ArrowRight className="size-4" aria-hidden="true" /></Button></div>
      </div>
    </div>
  );
}
