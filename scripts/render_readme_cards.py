#!/usr/bin/env python3
"""
Render Shubham's profile README cards as animated SVGs into cards/.

Concept inspired by seamless SVG card tiling (Avi-style structure), original art
and copy. Palette + type matched to shubham-sonwane.vercel.app:
  #0E1016 surface, #e4ded7 cream ink, #95979D muted, Inter / system mono.

Live contribution numbers come from data/contributions.json
(fetch_contributions.py). Repo language/stars come from the public GitHub API.

Run by .github/workflows/update-profile-art.yml after fetch_contributions.py.
Set STATIC=1 to freeze animations at their end state (for screenshots).
"""
from __future__ import annotations

import datetime
import json
import os
import re
from html import escape

import requests

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
DATA = os.path.join(ROOT, "data", "contributions.json")
OUT = os.path.join(ROOT, "cards")

# ---- portfolio tokens -------------------------------------------------------
SURFACE = "#0E1016"
SURFACE_2 = "#212531"
INK = "#e4ded7"
INK_SOFT = "#c8c4bc"
MUTED = "#95979D"
RULE = "#2a2e3a"
ACCENT = "#e4ded7"
ACCENT_DIM = "#a89a8c"
TILE_A = "#1a1f2b"
TILE_B = "#243044"
TILE_C = "#2a3344"
W = 880

SANS = "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"

GAP = 12
BOTTOM = 12
COL = W / 3
TILE_W, TILE_H = W / 3 - 8, 200
REPO_W, REPO_H = W / 3 - 8, 176

# Heatmap levels in cream-on-dark (brand color)
HEAT = [SURFACE_2, "#3a3530", "#5c534a", "#8a7d70", "#c4b6a6", ACCENT]

BASE_CSS = """
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes pop{0%{opacity:0;transform:scale(.4)}70%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:none}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes nudge{0%,100%{transform:none}50%{transform:translate(3px,-3px)}}
@keyframes sheen{0%{transform:translateX(-240px) skewX(-18deg)}25%,100%{transform:translateX(420px) skewX(-18deg)}}
@keyframes tilein{0%{opacity:0;transform:translateY(40px)}100%{opacity:1;transform:none}}
.r{opacity:0;animation:rise .75s cubic-bezier(.2,.7,.2,1) both;transform-box:fill-box}
.f{opacity:0;animation:fade .85s ease-out both}
.g{transform-box:fill-box;transform-origin:bottom;transform:scaleY(0);animation:grow .75s cubic-bezier(.2,.7,.2,1) both}
.p{opacity:0;transform-box:fill-box;transform-origin:center;animation:pop .35s ease-out both}
.live{animation:pulse 1.7s ease-in-out infinite}
.nu{transform-box:fill-box;animation:nudge 1.8s ease-in-out infinite}
.sh{animation:sheen 5.5s ease-in-out infinite}
.ti{opacity:0;transform-box:fill-box;animation:tilein .7s cubic-bezier(.2,.7,.2,1) both}
@media (prefers-reduced-motion: reduce){
  .r,.f,.g,.p,.live,.nu,.ti{animation:none!important;opacity:1!important;transform:none!important}
  .sh{display:none}
}
"""


def svg(w, h, body, label, extra_css="", left=0, right=0, bottom=BOTTOM):
    if left:
        body = f'<g transform="translate({left:.3f} 0)">{body}</g>'
    w, h = w + left + right, h + bottom
    css = BASE_CSS + extra_css
    if os.environ.get("STATIC"):
        css += (
            ".r,.f,.g,.p,.live,.nu,.ti{animation:none!important;opacity:1!important;"
            "transform:none!important}.sh{display:none}"
        )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:.3f}" height="{h}" '
        f'viewBox="0 0 {w:.3f} {h}" role="img" aria-label="{escape(label)}">'
        f"<title>{escape(label)}</title><style>{css}</style>{body}</svg>"
    )


def write(name, content):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    with open(path, "w") as f:
        f.write(content)
    print(f"wrote cards/{name} ({len(content) // 1024} KB)")


def d(s):
    return f'style="animation-delay:{s:.2f}s"'


def wrap(text, n):
    lines, line = [], ""
    for word in text.split():
        if line and len(line) + 1 + len(word) > n:
            lines.append(line)
            line = word
        else:
            line = f"{line} {word}".strip()
    return lines + [line] if line else lines


def text_lines(x, y, lines, lh, attrs):
    return "".join(
        f'<text x="{x}" y="{y + i * lh}" {attrs}>{escape(l)}</text>' for i, l in enumerate(lines)
    )


# ---- 1 · hero ----------------------------------------------------------------
def hero():
    h = 320
    body = f"""
<defs>
  <linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="700" y2="0">
    <stop offset="0" stop-color="{INK}"/>
    <stop offset=".45" stop-color="{INK}"/>
    <stop offset=".5" stop-color="#ffffff"/>
    <stop offset=".55" stop-color="{INK}"/>
    <stop offset="1" stop-color="{INK}"/>
    <animateTransform attributeName="gradientTransform" type="translate"
      values="-700 0;700 0;700 0" keyTimes="0;.5;1" dur="8s" begin="1.2s" repeatCount="indefinite"/>
  </linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="{ACCENT}" stop-opacity="0"/>
    <stop offset=".5" stop-color="{ACCENT}" stop-opacity=".55"/>
    <stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/>
  </linearGradient>
</defs>
<rect width="{W}" height="{h}" rx="14" fill="{SURFACE}"/>
<rect x="2" y="2" width="{W - 4}" height="2" rx="1" fill="url(#edge)"/>
<g class="f" {d(0)}>
  <rect class="live" x="48" y="48" width="8" height="8" rx="2" fill="{ACCENT}"/>
  <text x="66" y="56" font-family="{MONO}" font-size="12" letter-spacing="1.4" fill="{MUTED}">FULL STACK ENGINEER</text>
</g>
<text class="r" {d(0.12)} x="44" y="130" font-family="{SANS}" font-weight="700" font-size="54" letter-spacing="-1.4" fill="url(#shine)">Shubham Sonwane</text>
<g class="r" {d(0.35)}>
  {text_lines(48, 188, [
      "I build AI agents, production web apps",
      "and real-time 3D."
    ], 28, f'font-family="{SANS}" font-size="20" fill="{INK_SOFT}"')}
</g>
<g class="f" {d(0.65)}>
  <text x="48" y="280" font-family="{MONO}" font-size="13" fill="{INK}">shubham-sonwane.vercel.app</text>
  <text class="nu" x="268" y="280" font-family="{MONO}" font-size="13" fill="{ACCENT}">&#8599;</text>
</g>
"""
    write(
        "hero.svg",
        svg(
            W,
            h,
            body,
            "Shubham Sonwane. Full stack engineer. I build AI agents, production web apps and real-time 3D.",
        ),
    )


# ---- 2 · heatmap -------------------------------------------------------------
def level_for(c):
    return 0 if c == 0 else 1 if c <= 2 else 2 if c <= 5 else 3 if c <= 10 else 4 if c <= 20 else 5


def heatmap(data):
    days = data["days"]
    first = datetime.date.fromisoformat(days[0]["date"])
    lead = (first.weekday() + 1) % 7  # Sunday = 0
    cell, step, gx, gy = 11, 14, 44, 92
    cells, months, seen = [], [], set()
    for i, day in enumerate(days):
        k = i + lead
        col, row = divmod(k, 7) if False else (k // 7, k % 7)
        date = datetime.date.fromisoformat(day["date"])
        if date.day <= 7 and (date.year, date.month) not in seen and row == 0:
            seen.add((date.year, date.month))
            months.append((col, date.strftime("%b")))
        c = day["count"]
        delay = 0.6 + col * 0.025 + row * 0.015
        cells.append(
            f'<rect class="p" style="animation-delay:{delay:.2f}s" x="{gx + col * step}" '
            f'y="{gy + row * step}" width="{cell}" height="{cell}" rx="2.5" '
            f'fill="{HEAT[level_for(c)]}">'
            f'<title>{day["date"]}: {c} contribution{"s" if c != 1 else ""}</title></rect>'
        )
    ncols = (len(days) + lead + 6) // 7
    right = gx + ncols * step - 3
    # Scale if graph would overflow card width
    scale = 1.0
    if right > W - 40:
        scale = (W - 80) / (right - gx)
    labels = "".join(
        f'<text x="{gx + col * step}" y="{gy + 7 * step + 16}" font-family="{MONO}" '
        f'font-size="11" fill="{MUTED}">{m}</text>'
        for col, m in months
        if col < ncols - 8
    )
    legend_x = min(right, W - 40) - len(HEAT) * 14
    legend = "".join(
        f'<rect x="{legend_x + i * 14}" y="{gy + 7 * step + 6}" width="11" height="11" '
        f'rx="2.5" fill="{c}"/>'
        for i, c in enumerate(HEAT)
    )
    h = gy + 7 * step + 44
    body = f"""
<rect width="{W}" height="{h}" rx="14" fill="{SURFACE}"/>
<text class="r" {d(0.4)} x="42" y="58" font-family="{SANS}" font-weight="600" font-size="28" fill="{INK}">Every day, <tspan font-style="italic" fill="{ACCENT_DIM}">in cream</tspan></text>
<text class="f" {d(0.45)} x="{W - 44}" y="56" text-anchor="end" font-family="{MONO}" font-size="11" letter-spacing="1.2" fill="{MUTED}">REFRESHED DAILY</text>
<g transform="translate(0 0)">{''.join(cells)}</g>
<g class="f" {d(1.8)}>{labels}
<text x="{legend_x - 8}" y="{gy + 7 * step + 16}" text-anchor="end" font-family="{MONO}" font-size="11" fill="{MUTED}">less</text>
{legend}
<text x="{legend_x + len(HEAT) * 14 + 2}" y="{gy + 7 * step + 16}" font-family="{MONO}" font-size="11" fill="{MUTED}">more</text></g>
"""
    write(
        "heatmap.svg",
        svg(
            W,
            h,
            body,
            f'Contribution graph: {data["total_contributions"]:,} contributions in the last year',
        ),
    )


# ---- 3 · activity ------------------------------------------------------------
def activity(data):
    h = 330
    monthly = data["monthly"][-12:]
    if not monthly:
        monthly = [{"month": datetime.date.today().strftime("%Y-%m"), "total": 0}]
    best = max(monthly[:-1] or monthly, key=lambda m: m["total"])
    top = max(best["total"], 1)
    x0, x1, base, maxh, gap = 40, 600, 285, 130, 10
    bw = (x1 - x0 - gap * max(len(monthly) - 1, 0)) / max(len(monthly), 1)
    bars = []
    for i, m in enumerate(monthly):
        partial = i == len(monthly) - 1
        is_best = m is best and m["total"] > 0
        bh = max(4, round(m["total"] / top * maxh)) if m["total"] else 4
        x = x0 + i * (bw + gap)
        fill = ACCENT if is_best else (RULE if partial else INK_SOFT)
        label = datetime.date.fromisoformat(m["month"] + "-01").strftime("%b")
        bars.append(
            f'<rect class="g" style="animation-delay:{0.8 + i * 0.06:.2f}s" x="{x:.1f}" '
            f'y="{base - bh}" width="{bw:.1f}" height="{bh}" rx="4" fill="{fill}">'
            f'<title>{label}: {m["total"]:,}</title></rect>'
            f'<text class="f" style="animation-delay:{0.8 + i * 0.06:.2f}s" '
            f'x="{x + bw / 2:.1f}" y="{base + 20}" text-anchor="middle" '
            f'font-family="{MONO}" font-size="11" fill="{MUTED}">{label}</text>'
        )
        if is_best:
            bars.append(
                f'<text class="p" style="animation-delay:1.9s" x="{x + bw / 2:.1f}" '
                f'y="{base - bh - 10}" text-anchor="middle" font-family="{MONO}" '
                f'font-size="11" fill="{ACCENT}">{m["total"]:,}</text>'
            )
    cs = data["current_streak"]["length"]
    ls = data["longest_streak"]["length"]
    streak_note = "current streak" if cs >= ls else f"current · longest {ls}"
    total_days = len(data["days"])
    stats = [
        (f'{cs} <tspan font-style="italic">days</tspan>', streak_note),
        (f'{data["active_days"]}<tspan fill="{MUTED}"> / {total_days}</tspan>', "days with a commit"),
        (f'{data["best_day"]["count"]}', "on the busiest day"),
    ]
    side = []
    for i, (big, small) in enumerate(stats):
        y = 100 + i * 88
        side.append(
            f'<g class="r" {d(1.1 + i * 0.12)}>'
            f'<text x="640" y="{y}" font-family="{SANS}" font-weight="700" font-size="34" fill="{INK}">{big}</text>'
            f'<text x="640" y="{y + 22}" font-family="{SANS}" font-size="13" fill="{MUTED}">{small}</text></g>'
        )
        if i < 2:
            side.append(
                f'<rect class="f" {d(1.1)} x="640" y="{y + 40}" width="190" height="1" fill="{RULE}"/>'
            )
    body = f"""
<rect width="{W}" height="{h}" rx="14" fill="{SURFACE}"/>
<text class="f" {d(0.5)} x="40" y="48" font-family="{MONO}" font-size="11" letter-spacing="1.3" fill="{MUTED}">THE LAST 12 MONTHS ON GITHUB</text>
<text class="r" {d(0.55)} x="38" y="100" font-family="{SANS}" font-weight="700" font-size="40" fill="{INK}">{data["total_contributions"]:,} <tspan font-style="italic" font-weight="500">contributions</tspan></text>
{''.join(bars)}
{''.join(side)}
"""
    write(
        "activity.svg",
        svg(
            W,
            h,
            body,
            f'{data["total_contributions"]:,} contributions in the last year, {cs}-day streak',
        ),
    )


# ---- 4 · stat tiles ----------------------------------------------------------
def tile(name, label, bg, on, num, word, blurb, delay, pos):
    lines = wrap(blurb, 32)
    blurb_svg = "".join(
        f'<text class="r" {d(delay + 0.55 + i * 0.08)} x="22" y="{140 + i * 20}" '
        f'font-family="{SANS}" font-size="14" fill="{on}" opacity=".9">{escape(l)}</text>'
        for i, l in enumerate(lines)
    )
    body = f"""
<defs>
  <clipPath id="card"><rect width="{TILE_W}" height="{TILE_H}" rx="14"/></clipPath>
  <linearGradient id="gl" x1="0" x2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".5" stop-color="#fff" stop-opacity=".18"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
</defs>
<g class="ti" {d(delay)}>
  <g clip-path="url(#card)">
    <rect width="{TILE_W}" height="{TILE_H}" fill="{bg}"/>
    <rect class="sh" style="animation-delay:{delay + 1.2:.2f}s" x="0" y="-20" width="80" height="{TILE_H + 40}" fill="url(#gl)"/>
  </g>
  <text class="f" {d(delay + 0.2)} x="22" y="36" font-family="{MONO}" font-size="12" letter-spacing="1.4" fill="{on}">{label}</text>
  <text class="r" {d(delay + 0.3)} x="22" y="100" font-family="{SANS}" font-weight="700" font-size="40" fill="{on}">{escape(num)} <tspan font-style="italic" font-weight="500" font-size="28">{escape(word)}</tspan></text>
  {blurb_svg}
</g>
"""
    write(
        f"{name}.svg",
        svg(
            TILE_W,
            TILE_H,
            body,
            f"{label}: {num} {word}. {blurb}",
            left=4 * pos,
            right=8 - 4 * pos,
        ),
    )


# ---- 5 · section title -------------------------------------------------------
def section_title(theme):
    fg = INK if theme == "dark" else "#0E1016"
    # Transparent canvas so it sits on GitHub's own background
    body = (
        f'<text class="r" {d(0.2)} x="2" y="44" font-family="{SANS}" font-weight="600" '
        f'font-size="28" fill="{fg}">What I\'m <tspan font-style="italic">building</tspan></text>'
    )
    write(
        f"title-building-{theme}.svg",
        svg(W, 56, body, "What I'm building", bottom=0),
    )


# ---- 6 · repo cards ----------------------------------------------------------
REPOS = [
    (
        "edgemuse-local-first-universal-llm-chat",
        "edgemuse",
        "Local-first universal LLM chat — run agents close to your data.",
        "#e4ded7",
    ),
    (
        "url-chat-ai",
        "url-chat-ai",
        "Chat with any URL — retrieve, reason, and answer from the page.",
        "#a89a8c",
    ),
    (
        "work-scraper",
        "work-scraper",
        "TypeScript scraper for work listings and structured job data.",
        "#95979D",
    ),
]


def fetch_repo_meta():
    meta = {}
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    headers = {"User-Agent": "profile-readme-bot/1.0", "Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    for full, *_ in REPOS:
        try:
            r = requests.get(
                f"https://api.github.com/repos/shubham0919/{full}",
                headers=headers,
                timeout=15,
            )
            if r.ok:
                j = r.json()
                meta[full] = {
                    "description": j.get("description") or None,
                    "language": j.get("language") or "TypeScript",
                    "stars": j.get("stargazers_count") or 0,
                }
        except Exception as e:
            print(f"repo meta unavailable for {full}: {e}")
    return meta


def repo_card(i, full, short, fallback_desc, color, meta):
    delay = 0.15 + i * 0.1
    api_desc = ((meta.get(full) or {}).get("description") or "").strip()
    # Ignore placeholder API descriptions like "main"
    desc = api_desc if api_desc and api_desc.lower() not in {"main", "test", "wip"} else fallback_desc
    lang = (meta.get(full) or {}).get("language") or "TypeScript"
    stars = (meta.get(full) or {}).get("stars") or 0
    star_txt = f"★ {stars}" if stars else "public"
    meta_line = f"{lang}  ·  {star_txt}"
    body = f"""
<rect width="{REPO_W}" height="{REPO_H}" rx="14" fill="{SURFACE}"/>
<g class="r" {d(delay)}>
  <rect x="22" y="28" width="8" height="8" rx="2" fill="{color}"/>
  <text x="38" y="37" font-family="{SANS}" font-weight="600" font-size="16" fill="{INK}">{escape(short)}</text>
  {text_lines(22, 70, wrap(desc, 32), 20, f'font-family="{SANS}" font-size="13" fill="{INK_SOFT}"')}
  <text x="22" y="{REPO_H - 22}" font-family="{MONO}" font-size="12" fill="{MUTED}">{escape(meta_line)}</text>
</g>
"""
    write(
        f"repo-{short}.svg",
        svg(
            REPO_W,
            REPO_H,
            body,
            f"{short}: {desc}",
            left=4 * i,
            right=8 - 4 * i,
        ),
    )


if __name__ == "__main__":
    data = json.load(open(DATA))
    hero()
    heatmap(data)
    activity(data)
    tile(
        "build",
        "BUILD",
        TILE_A,
        INK,
        "AI",
        "agents",
        "Tool calling, RAG and streaming agents for founders.",
        0.2,
        0,
    )
    tile(
        "ship",
        "SHIP",
        TILE_B,
        INK,
        "15+",
        "projects",
        "End-to-end client work across e-commerce, SaaS and tools.",
        0.35,
        1,
    )
    tile(
        "scale",
        "SCALE",
        TILE_C,
        INK,
        "500+",
        "users",
        "Production platforms — plus ~60% faster Tauri renders.",
        0.5,
        2,
    )
    section_title("dark")
    section_title("light")
    meta = fetch_repo_meta()
    for i, (full, short, desc, color) in enumerate(REPOS):
        repo_card(i, full, short, desc, color, meta)
