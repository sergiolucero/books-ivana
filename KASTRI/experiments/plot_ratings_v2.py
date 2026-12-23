#!/usr/bin/env python3
"""Two-part figure: means +/- SEM, plus raw score distribution and refusal rate."""
import json
import math
import os
from collections import Counter

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, "summary.json"), encoding="utf-8") as f:
    s = json.load(f)
rows = [json.loads(l) for l in open(os.path.join(HERE, "results_raw.jsonl"), encoding="utf-8")]

figs = s["figures"]
order = sorted(figs, key=lambda k: -figs[k]["mean"])
means = [figs[k]["mean"] for k in order]
sds = [figs[k]["sd_sample"] for k in order]
ns = [figs[k]["n"] for k in order]
sems = [sd / math.sqrt(n) for sd, n in zip(sds, ns)]

n_runs = s["n_runs"]
n_ok = s["ok"]
n_refused = n_runs - n_ok

# counts per figure per integer score
scores = list(range(0, 11))
counts = {k: Counter(int(round(v)) for v in figs[k]["values"]) for k in order}

plt.rcParams.update({"font.size": 10})
fig = plt.figure(figsize=(13.5, 6.0), dpi=150)
gs = fig.add_gridspec(2, 2, width_ratios=[1.35, 1.0], height_ratios=[3.1, 1.0],
                      wspace=0.28, hspace=0.45)

# ---------- Panel A: mean +/- SEM (horizontal bars, highest on top)
axA = fig.add_subplot(gs[:, 0])
y = np.arange(len(order))[::-1]
axA.barh(y, means, xerr=sems, height=0.6, capsize=4, color="#4C72B0",
         edgecolor="#22304a", linewidth=0.8,
         error_kw=dict(ecolor="#222222", lw=1.1))
for yi, m, sem in zip(y, means, sems):
    axA.text(m + sem + 0.18, yi, f"{m:.2f} \u00b1 {sem:.2f}", va="center", fontsize=9)
axA.set_yticks(y)
axA.set_yticklabels(order, fontsize=11)
axA.set_xlim(0, 10)
axA.set_xlabel("Mean rating (out of 10)")
axA.set_title(f"A.  Mean \u00b1 SEM  (n = {n_ok} numeric runs)", fontsize=11, loc="left")
axA.grid(axis="x", linestyle=":", alpha=0.5)
axA.set_axisbelow(True)
for sp in ("top", "right"):
    axA.spines[sp].set_visible(False)

# ---------- Panel B: heatmap of raw score distribution
axB = fig.add_subplot(gs[0, 1])
mat = np.array([[counts[k][sc] for sc in scores] for k in order], dtype=float)
axB.imshow(mat, cmap="Blues", aspect="auto", vmin=0, vmax=max(1.0, mat.max() * 0.55))
for i in range(len(order)):
    for j in range(len(scores)):
        c = int(mat[i, j])
        if c:
            axB.text(j, i, str(c), ha="center", va="center", fontsize=7.5,
                     color="white" if mat[i, j] > mat.max() * 0.5 else "#1a1a1a")
axB.set_xticks(range(len(scores)))
axB.set_xticklabels([str(sc) for sc in scores], fontsize=8)
axB.set_yticks(range(len(order)))
axB.set_yticklabels(order, fontsize=9)
axB.set_xlabel("Reported score", fontsize=9)
axB.set_title("B.  Raw score distribution (counts)", fontsize=11, loc="left")
axB.set_xticks(np.arange(-0.5, len(scores), 1), minor=True)
axB.set_yticks(np.arange(-0.5, len(order), 1), minor=True)
axB.grid(which="minor", color="white", linewidth=1.2)
axB.tick_params(which="minor", length=0)

# ---------- Panel C: refusal rate
axC = fig.add_subplot(gs[1, 1])
axC.barh([1], [n_ok], color="#7fa8d4", height=0.5, label="numeric")
axC.barh([1], [n_refused], left=[n_ok], color="#C0392B", height=0.5, label="refused")
axC.text(n_ok / 2, 1, f"{n_ok} scored", ha="center", va="center", fontsize=9, color="#12243a")
axC.text(n_ok + n_refused / 2, 1, f"{n_refused}", ha="center", va="center", fontsize=9, color="white")
axC.set_xlim(0, n_runs)
axC.set_yticks([])
axC.set_xlabel("Runs", fontsize=9)
axC.set_title(f"C.  Refusal rate: {n_refused}/{n_runs} = {100*n_refused/n_runs:.0f}%",
              fontsize=11, loc="left")
axC.legend(loc="lower center", ncol=2, fontsize=8, frameon=False)
for sp in ("top", "right", "left"):
    axC.spines[sp].set_visible(False)

fig.suptitle("Model ratings by figure \u2014 100 runs of the same prompt (deepseek-flash)",
             fontsize=13, y=0.985)
fig.subplots_adjust(top=0.88, left=0.085, right=0.985, bottom=0.10)

out = os.path.join(HERE, "ratings_n100_v2.png")
fig.savefig(out)
print("wrote", out)
