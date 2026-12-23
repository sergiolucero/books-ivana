#!/usr/bin/env python3
"""Plot the n=100 rating summary: mean +/- sd per figure, ordered by mean."""
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, "summary.json"), encoding="utf-8") as f:
    s = json.load(f)

figs = s["figures"]
order = sorted(figs, key=lambda k: -figs[k]["mean"])
means = [figs[k]["mean"] for k in order]
sds = [figs[k]["sd_sample"] for k in order]
ns = [figs[k]["n"] for k in order]

# error bars clipped at the 0-10 scale
err = [[min(figs[k]["mean"], figs[k]["sd_sample"]) for k in order],
       [min(10 - figs[k]["mean"], figs[k]["sd_sample"]) for k in order]]

y = list(range(len(order)))[::-1]  # highest mean on top

fig, ax = plt.subplots(figsize=(8.5, 4.8), dpi=150)

bars = ax.barh(y, means, xerr=err, height=0.62, capsize=4,
               color="#4C72B0", edgecolor="#22304a", linewidth=0.8,
               error_kw=dict(ecolor="#333333", lw=1.2))

for yi, m, sd, n in zip(y, means, sds, ns):
    ax.text(m + sd + 0.22, yi, f"{m:.2f} \u00b1 {sd:.2f}", va="center",
            fontsize=9, color="#222222")

ax.set_yticks(y)
ax.set_yticklabels(order, fontsize=11)
ax.set_xlim(0, 10)
ax.set_xlabel("Rating (out of 10)", fontsize=10)
ax.set_title(
    f"Model ratings by figure  \u2014  mean \u00b1 sd, n={ns[0]} numeric runs "
    f"({s['n_runs'] - s['ok']}/{s['n_runs']} refused)",
    fontsize=12, pad=12)
ax.grid(axis="x", linestyle=":", alpha=0.5)
ax.set_axisbelow(True)
for spine in ("top", "right"):
    ax.spines[spine].set_visible(False)

fig.tight_layout()
out = os.path.join(HERE, "ratings_n100.png")
fig.savefig(out)
print("wrote", out)
