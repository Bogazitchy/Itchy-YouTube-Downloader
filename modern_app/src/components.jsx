import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, FolderOpen, Play } from "lucide-react";

export function Thumbnail({ video }) {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [video]);
  const youtube = /youtube|youtu\.be/i.test(`${video?.platform} ${video?.webpageUrl}`);
  const candidates = [video?.thumbnail, ...(youtube && video?.id ? [`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`] : [])].filter(Boolean);
  return <div className="thumbnail">{candidates[index] ? <img src={candidates[index]} alt="Video önizlemesi" onError={() => setIndex(value => value + 1)}/> : <Play size={40}/>}</div>;
}
export function SoftSelect({
  value,
  options,
  onChange,
  label = "Seçim",
  disabled = false,
}) {
  const [open, setOpen] = useState(false),
    [box, setBox] = useState({});
  const trigger = useRef(null),
    menu = useRef(null);
  const selected = options.findIndex((o) => o.value === value);
  useEffect(() => {
    if (!open) return;
    const position = () => {
      const r = trigger.current.getBoundingClientRect(),
        height = Math.min(238, options.length * 38 + 12);
      setBox({
        left: r.left,
        width: r.width,
        top:
          r.bottom + height + 8 > innerHeight
            ? Math.max(8, r.top - height - 8)
            : r.bottom + 8,
      });
    };
    const outside = (e) => {
      if (
        !menu.current?.contains(e.target) &&
        !trigger.current.contains(e.target)
      )
        setOpen(false);
    };
    position();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    const frame = requestAnimationFrame(() =>
      menu.current?.querySelectorAll("button")[Math.max(0, selected)]?.focus(),
    );
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div className="soft-select">
      <button
        ref={trigger}
        disabled={disabled || !options.length}
        className="soft-select-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span>{options[selected]?.label || "Seçiniz"}</span>
        <ChevronDown size={16} />
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            className="soft-select-menu"
            role="listbox"
            aria-label={label}
            style={box}
            onKeyDown={(e) => {
              const buttons = [...menu.current.querySelectorAll("button")],
                i = buttons.indexOf(document.activeElement);
              if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
              if (e.key === "Tab") setOpen(false);
              if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                buttons[
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? buttons.length - 1
                      : (i +
                          (e.key === "ArrowDown" ? 1 : -1) +
                          buttons.length) %
                        buttons.length
                ]?.focus();
              }
            }}
          >
            {options.map((o) => (
              <button
                role="option"
                aria-selected={o.value === value}
                key={o.value}
                className={`soft-select-option ${o.value === value ? "selected" : ""}`}
                onClick={() => {
                  onChange(o.value);
                  close();
                }}
              >
                {o.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
export function PathField({ label, value, onChange, kind = "folder" }) {
  return (
    <div>
      <label>{label}</label>
      <div className="folder-row">
        <input
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={kind === "folder" ? "Downloads" : "cookies.txt"}
        />
        <button
          title="Gözat"
          aria-label={`${label}: Gözat`}
          className="icon-button"
          onClick={async () => {
            const path = await window.itchy.pick(kind);
            if (path) onChange(path);
          }}
        >
          <FolderOpen size={18} />
        </button>
      </div>
    </div>
  );
}
export function Toggle({ label, checked, onChange }) {
  return (
    <label className="check-row">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}
export function LogPanel({ log }) {
  return (
    <details className="advanced">
      <summary>Ayrıntılar</summary>
      <div className="log-card">
        {log.length ? (
          log.map((line, i) => <p key={i}>{line}</p>)
        ) : (
          <p>İşlem kaydı yok.</p>
        )}
      </div>
    </details>
  );
}
