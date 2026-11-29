---
version: 1
slug: "src-web"
primary_target: "src/web"
related_targets: []
---

Mode: Operate. Seed abe416e4, assigned index 6, chosen by user: "Parte meteorológico".

THESIS: Lanzador reads like a national weather service bulletin for ad money: each business group is a station with its conditions, recommendations are graded alerts, and the owner knows in one glance where to act.

OWN-WORLD: SMN-style public bulletin. Near-white paper, 1px hairline rules, one grotesque (Archivo Variable, already self-hosted) for everything, small uppercase tabular labels as station metadata. Alert grade scale is the only strong color: verde (escalar), amarillo (vigilar), naranja (pausar pronto), rojo (pausar ya). Gain/loss tokens for deltas. No gradients, no glass, no grey-shadow card kits.

STORY: Hoy is the bulletin (estado general, then alertas por nivel, then estaciones = grupos/cuentas, then actividad reciente). Métricas is the climate record (presets, gasto por día bars with exact proportional length, tabla por producto). Contabilidad is the balance (ingresos Meta, costos manuales, comisiones, fijos, ganancia). Anuncios is the cell-by-cell thumbnail grid. Navigation, forms and tables stay standard.

FIRST VIEWPORT (Hoy): one line with date + one-sentence summary; KPI strip gasto/compras/ROAS/CPA with deltas; alert list graded by level with direct Pausar/Escalar buttons (always behind confirm, audited).

FORM (seed abe416e4): signature move = alert grade chip (left 3px bar + level label in mono-ish small caps) used for recommendations and account status; secondary = hairline-ruled station rows instead of shadowed cards; bars drawn in plain CSS/SVG, length exactly proportional. Type scale fixed rem ratio 1.2. Motion 150–250 ms, ease-out cubic-bezier(0.23,1,0.32,1), press scale(0.97), reduced-motion respected.

FINISH: a category-fluent media buyer trusts it instantly; the only memorable thing is that urgency is legible at a glance via the grade scale. Dark mode kept via existing tokens.
