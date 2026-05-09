import type { DatasetKey } from "../../types";
import { DATASETS } from "../../utils/constants";
import "./Header.css";

interface Props {
  active: DatasetKey;
  onSwitch: (ds: DatasetKey) => void;
}

export function Header({ active, onSwitch }: Props) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="header-logo">PALVI</span>
        <span className="header-sub">Sales Intelligence</span>
      </div>
      <div className="header-switcher">
        <span className="header-switcher-label">Dataset</span>
        {DATASETS.map((ds) => (
          <button
            key={ds}
            className={`header-ds-btn ${active === ds ? "active" : ""}`}
            onClick={() => onSwitch(ds)}
          >
            {ds}
          </button>
        ))}
      </div>
    </header>
  );
}
