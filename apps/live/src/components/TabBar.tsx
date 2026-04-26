"use client";

export type TabId = "scores" | "timeline" | "matrix" | "teams" | "history";

const TABS: { id: TabId; label: string }[] = [
  { id: "scores", label: "Scores" },
  { id: "timeline", label: "Timeline" },
  { id: "matrix", label: "Solves" },
  { id: "teams", label: "Teams" },
  { id: "history", label: "History" },
];

interface TabBarProps {
  activeTab: TabId;
  autoMode: boolean;
  onTabChange: (tab: TabId) => void;
  onAutoToggle: (val: boolean) => void;
}

export function TabBar({
  activeTab,
  autoMode,
  onTabChange,
  onAutoToggle,
}: TabBarProps) {
  return (
    <div className="tabbar">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}

      <div className="auto-toggle">
        <span>Auto Mode</span>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={autoMode}
            onChange={(e) => onAutoToggle(e.target.checked)}
          />
          <span className="toggle-track" />
        </label>
      </div>
    </div>
  );
}
