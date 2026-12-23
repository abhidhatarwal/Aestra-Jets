"use client";

import { ArrowUp, ArrowDown, Plus, Trash2, Eye, EyeOff } from "lucide-react";
import type { NavLinkConfig } from "@/lib/cms/homepage-schema";

export function CmsMenuEditor({
  title,
  hint,
  headingLabel,
  headingValue,
  onHeadingChange,
  links,
  onChange,
}: {
  title: string;
  hint: string;
  headingLabel?: string;
  headingValue?: string;
  onHeadingChange?: (val: string) => void;
  links: NavLinkConfig[];
  onChange: (next: NavLinkConfig[]) => void;
}) {
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }

  function update(idx: number, patch: Partial<NavLinkConfig>) {
    const next = [...links];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  }

  function addLink() {
    onChange([
      ...links,
      { id: `link-${Date.now()}`, label: "New Link", href: "/", visible: true },
    ]);
  }

  function remove(idx: number) {
    onChange(links.filter((_, i) => i !== idx));
  }

  return (
    <div className="aestra-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-3">
        <div>
          <h2 className="font-serif text-2xl text-ivory">{title}</h2>
          <p className="text-xs text-ivory-subtle mt-0.5">{hint}</p>
        </div>
        <button
          type="button"
          onClick={addLink}
          className="aestra-btn-secondary !py-1.5 !px-3.5 !text-[10px] shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" /> Add Link
        </button>
      </div>

      {headingLabel && onHeadingChange && (
        <div className="max-w-sm">
          <label className="aestra-label">{headingLabel}</label>
          <input
            className="aestra-input"
            value={headingValue || ""}
            onChange={(e) => onHeadingChange(e.target.value)}
          />
        </div>
      )}

      <div className="space-y-2.5">
        {links.map((item, idx) => (
          <div
            key={item.id || idx}
            className={`border rounded-[2px] p-3 flex flex-col md:flex-row md:items-center gap-2.5 transition-colors ${
              item.visible === false
                ? "border-border-subtle/50 bg-forest-deep/40 opacity-65"
                : "border-border-subtle bg-forest-deep"
            }`}
          >
            {/* Order controls */}
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] font-semibold text-gold-metallic tabular-nums w-5">
                {idx + 1}.
              </span>
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => move(idx, -1)}
                title="Move up"
                className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === links.length - 1}
                onClick={() => move(idx, 1)}
                title="Move down"
                className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Label & URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-0">
              <input
                className="aestra-input !py-1.5 !text-xs"
                placeholder="Label (e.g. About)"
                value={item.label}
                onChange={(e) => update(idx, { label: e.target.value })}
              />
              <input
                className="aestra-input !py-1.5 !text-xs font-mono"
                placeholder="URL (e.g. /about)"
                value={item.href}
                onChange={(e) => update(idx, { href: e.target.value })}
              />
            </div>

            {/* Visibility & Delete */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => update(idx, { visible: item.visible === false })}
                title={item.visible === false ? "Show link" : "Hide link"}
                className={`px-2.5 py-1.5 border rounded-[2px] text-[10px] uppercase tracking-[0.12em] inline-flex items-center gap-1 transition-colors ${
                  item.visible === false
                    ? "border-border-subtle text-ivory-subtle hover:text-ivory"
                    : "border-gold-antique/45 bg-gold-antique/10 text-gold-champagne"
                }`}
              >
                {item.visible === false ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {item.visible === false ? "Hidden" : "Shown"}
              </button>
              <button
                type="button"
                onClick={() => remove(idx)}
                title="Delete link"
                className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-red-300 hover:border-red-700/60"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {links.length === 0 && (
          <p className="text-xs text-ivory-subtle py-4 text-center">
            No links configured. Click &ldquo;Add Link&rdquo; above.
          </p>
        )}
      </div>
    </div>
  );
}
