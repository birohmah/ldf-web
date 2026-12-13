// Org-chart connectors shared by every theme. Root -> a bus above each row of nodes; the trunk
// drops through the gap nearest the centre of each row, so a line never crosses a box.
// Markup: [data-tree] > svg, [data-root], [data-node]...  Style the <path> and .dot per theme.
export function mountTree(tree: HTMLElement) {
    const svg = tree.querySelector('svg')!;
    const draw = () => {
      const box = tree.getBoundingClientRect();
      const rect = (el: Element) => { const r = el.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top, cx: (r.left + r.right) / 2 - box.left }; };
      const root = rect(tree.querySelector('[data-root]')!);
      const rows: ReturnType<typeof rect>[][] = [];
      tree.querySelectorAll('[data-node]').forEach((n) => {
        const q = rect(n);
        const row = rows.find((rw) => Math.abs(rw[0].t - q.t) < 4);
        row ? row.push(q) : rows.push([q]);
      });
      let d = '', dots = '', trunkX = root.cx, fromY = root.b;
      rows.forEach((row, k) => {
        row.sort((a, b) => a.l - b.l);
        const busY = row[0].t - 18;
        d += `M${trunkX} ${fromY}V${busY}`;
        const xs = row.map((q) => q.cx).concat(trunkX);
        d += `M${Math.min(...xs)} ${busY}H${Math.max(...xs)}`;
        row.forEach((q) => { d += `M${q.cx} ${busY}V${q.t}`; dots += `<circle class="dot" cx="${q.cx}" cy="${q.t}" r="2.5"/>`; });
        if (k < rows.length - 1) {
          // next trunk: the gap in this row closest to the centre
          const mid = box.width / 2;
          const gaps = row.slice(1).map((q, i) => (row[i].r + q.l) / 2);
          trunkX = gaps.length ? gaps.reduce((a, g) => (Math.abs(g - mid) < Math.abs(a - mid) ? g : a)) : row[0].r + 20;
          fromY = busY;
        }
      });
      svg.innerHTML = `<path d="${d}"/>${dots}<circle class="dot" cx="${root.cx}" cy="${root.b}" r="3"/>`;
    };
    draw();
    addEventListener('load', draw);
    new ResizeObserver(draw).observe(tree);
  }
