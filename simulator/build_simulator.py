"""
MLM Comp Plan Payout Simulator, workbook builder.

One invented organization (31 people, one month of orders) run through five plan shapes.
Unilevel, Binary and Matrix payouts are live Excel formulas (change a unit count or a
rate and they recompute). Stairstep breakaway and Hybrid involve ranks, breakaway
boundaries and a pool, which do not sit well in cell formulas, so those two tabs carry
values computed by model.py, with every step shown in its own column. Rerun this script
after editing model.py to refresh them.

Run:  py build_simulator.py
"""
import os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.formatting.rule import CellIsRule
import model as M

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "MLM-Comp-Plan-Payout-Simulator.xlsx")
RES = M.run_all(); SUM = M.summary(RES)
N = len(M.IDS); FIRST = 4; LAST = FIRST + N - 1; TR = LAST + 1
ROW = {i: FIRST + k for k, i in enumerate(M.IDS)}

# ---------------------------------------------------------------- styles
H = Font(bold=True, color="FFFFFF"); HF = PatternFill("solid", fgColor="14212B")
T = Font(bold=True, size=14); SUB = Font(italic=True, color="5C6670"); B = Font(bold=True)
INP = PatternFill("solid", fgColor="FFF4CC"); CALC = PatternFill("solid", fgColor="EAF3EE")
VAL = PatternFill("solid", fgColor="EEF1F5"); TOTF = PatternFill("solid", fgColor="D9E7DE")
thin = Side(style="thin", color="D8D3CA"); BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '"$"#,##0.00'; PCT = '0.0%'

def header(ws, row, cols):
    for i, c in enumerate(cols, 1):
        cell = ws.cell(row=row, column=i, value=c); cell.font = H; cell.fill = HF
        cell.alignment = Alignment(wrap_text=True, vertical="center"); cell.border = BOX
    ws.row_dimensions[row].height = 34
def widths(ws, ws_widths):
    for i, w in enumerate(ws_widths, 1): ws.column_dimensions[L(i)].width = w
def put(ws, r, c, v, fill=None, fmt=None, font=None):
    cell = ws.cell(row=r, column=c, value=v)
    if fill: cell.fill = fill
    if fmt: cell.number_format = fmt
    if font: cell.font = font
    return cell
def totals(ws, cols, money_cols=()):
    put(ws, TR, 2, "Totals", font=B)
    for c in cols:
        put(ws, TR, c, f"=SUM({L(c)}{FIRST}:{L(c)}{LAST})", TOTF, MONEY if c in money_cols else None, B)
def title(ws, t, sub):
    ws["A1"] = t; ws["A1"].font = T; ws["A2"] = sub; ws["A2"].font = SUB

wb = Workbook()

# ================================================================ Read Me
ws = wb.active; ws.title = "Read Me"
lines = [
    ("MLM Comp Plan Payout Simulator", T),
    ("One organization, one month of orders, five plan shapes run against it.", SUB), ("", None),
    ("How to read this workbook", B),
    ("Organization: 31 people, who enrolled whom, what each ordered. Yellow = you may change.", None),
    ("Plan Inputs: prices, volume per unit, qualification, and the rates for each plan. Yellow = you may change.", None),
    ("Unilevel Payout, Binary Payout, Matrix Payout: live formulas. Change units or rates and they recompute.", None),
    ("Binary Placement and Matrix Placement: where each person sits in that plan's tree (placement is fixed by the builder; the volumes flowing through it are live).", None),
    ("Breakaway Payout and Hybrid Payout: values from the builder (model.py), with every step in its own column. Rerun the builder after changing inputs to refresh these two.", None),
    ("One Order: follow one order up the unilevel tree and see who is paid on it.", None),
    ("Compare Plans: the same people and the same volume, paid five different ways. Company totals and a person-by-person table.", None), ("", None),
    ("Colour key: yellow = input; green = formula; grey-blue = value from the builder; grey band = totals.", None), ("", None),
    ("Words used", B),
    ("Personal Volume (PV): the points a product carries for qualification. One patch supply = 60 PV.", None),
    ("Commissionable Volume (CV): the points commissions are paid on. One patch supply = 48 CV (80 percent of PV).", None),
    ("Enroller (sponsor): who brought the person in. Placement: where the plan's tree actually puts them (binary and matrix can differ from the enroller).", None),
    ("Qualified: ordered at least 60 PV this month. Unqualified people earn nothing that month.", None),
    ("Retail profit: the $15 between the $75 customer price and the $60 distributor price, kept by whoever made the sale. Same under every plan.", None), ("", None),
    ("READ THIS FIRST", B),
    ("The plan rules in this workbook are deliberately simple teaching versions, not a plan anyone should launch.", None),
    ("Four of the five shapes are set to the same 25 percent of CV ceiling on purpose, so the comparison is about the shape of the plan, not the size of the budget.", None),
    ("Real plans in the market have more ranks, more bonuses, more qualification rules, and usually no ceiling at all.", None),
    ("The 31 people, their orders and every dollar figure are invented. They exist so the same organization can be paid five different ways and the differences can be seen.", SUB),
]
for i, (txt, f) in enumerate(lines, 1):
    c = ws.cell(row=i, column=1, value=txt)
    if f: c.font = f
ws.column_dimensions["A"].width = 130

# ================================================================ Plan Inputs
pi = wb.create_sheet("Plan Inputs"); title(pi, "Plan Inputs", "Yellow cells may be changed; Unilevel, Binary and Matrix recompute. Breakaway and Hybrid need the builder rerun.")
header(pi, 4, ["Setting", "Value"])
NAMES = {}; r = 5
for label, key, fmt in [("Retail price (customer pays)", "retail", MONEY), ("Distributor price (the field pays)", "dist", MONEY),
                        ("Personal Volume (PV) per unit", "pv_unit", "0"), ("Commissionable Volume (CV) per unit", "cv_unit", "0"),
                        ("Retail profit per unit sold to a customer", "retail_profit_unit", MONEY), ("Qualification: minimum PV in the month", "qual_pv", "0")]:
    put(pi, r, 1, label); put(pi, r, 2, M.PRICES[key], INP, fmt).border = BOX; NAMES[key] = f"'Plan Inputs'!$B${r}"; r += 1
r += 1; put(pi, r, 1, "Unilevel: percent of CV paid at each level below you", font=B); header(pi, r + 1, ["Level", "Rate"]); r += 2
UNI = {}
for k, rate in enumerate(M.UNI_RATES, 1):
    put(pi, r, 1, f"Level {k}"); put(pi, r, 2, rate, INP, PCT).border = BOX; UNI[k] = f"'Plan Inputs'!$B${r}"; r += 1
put(pi, r, 1, "Unilevel ceiling per order", font=B); put(pi, r, 2, f"=SUM(B{r-5}:B{r-1})", CALC, PCT, B); UNI_TOT = f"'Plan Inputs'!$B${r}"; r += 2
put(pi, r, 1, "Binary: percent of the weaker leg's CV", font=B); r += 1
put(pi, r, 1, "Rate"); put(pi, r, 2, M.BIN_RATE, INP, PCT).border = BOX; BIN = f"'Plan Inputs'!$B${r}"; r += 2
put(pi, r, 1, f"Matrix ({M.MAT_WIDTH} wide, 5 deep): percent of CV at each level of the matrix", font=B); header(pi, r + 1, ["Level", "Rate"]); r += 2
MAT = {}
for k, rate in enumerate(M.MAT_RATES, 1):
    put(pi, r, 1, f"Level {k}"); put(pi, r, 2, rate, INP, PCT).border = BOX; MAT[k] = f"'Plan Inputs'!$B${r}"; r += 1
put(pi, r, 1, "Matrix ceiling per order", font=B); put(pi, r, 2, f"=SUM(B{r-5}:B{r-1})", CALC, PCT, B); r += 2
put(pi, r, 1, "Stairstep breakaway: ranks (values, used by the builder)", font=B); header(pi, r + 1, ["Rank", "Group CV needed", "Rate on group CV"]); r += 2
for name, th, rate in M.RANKS:
    put(pi, r, 1, name); put(pi, r, 2, th, VAL); put(pi, r, 3, rate, VAL, PCT); r += 1
put(pi, r, 1, "Generation override on a broken-away Director group (gen 1, gen 2)"); put(pi, r, 2, M.GEN_OVERRIDE[0], VAL, PCT); put(pi, r, 3, M.GEN_OVERRIDE[1], VAL, PCT); r += 2
put(pi, r, 1, "Hybrid (values, used by the builder)", font=B); r += 1
for label, v, fmt in [("Base unilevel rates L1 to L5", ", ".join(f"{x*100:.0f}%" for x in M.HYB_RATES), None),
                      ("Matching bonus on each personally enrolled person's base commission", M.HYB_MATCH, PCT),
                      ("Leadership pool, share of company CV, split among Leaders", M.HYB_POOL, PCT),
                      ("Leader = group CV at least", M.HYB_LEADER_GCV, "0"), ("and personally enrolled qualified people at least", M.HYB_LEADER_LEGS, "0"),
                      ("Company ceiling: total payout capped at this share of CV", M.HYB_CEILING, PCT)]:
    put(pi, r, 1, label); put(pi, r, 2, v, VAL, fmt); r += 1
widths(pi, [66, 16, 16])

# ================================================================ Organization
org = wb.create_sheet("Organization"); title(org, "Organization: the same 31 people and orders for every plan", "Enroller = who brought the person in. Change yellow units and the live tabs recompute.")
header(org, 3, ["ID", "Name", "Enroller ID", "Level from top", "Own units", "Customer units", "Total units", "PV", "CV", "Qualified?", "Retail profit"] + [f"Upline {k}" for k in range(1, 7)])
ID_RNG = f"Organization!$A${FIRST}:$A${LAST}"; SP_RNG = f"Organization!$C${FIRST}:$C${LAST}"; LV_RNG = f"Organization!$D${FIRST}:$D${LAST}"
CV_RNG = f"Organization!$I${FIRST}:$I${LAST}"; NM_RNG = f"Organization!$B${FIRST}:$B${LAST}"; Q_RNG = f"Organization!$J${FIRST}:$J${LAST}"
for i in M.IDS:
    r = ROW[i]
    put(org, r, 1, i); put(org, r, 2, M.NAME[i]); put(org, r, 3, M.ENROLLER[i] or "")
    put(org, r, 4, f'=IF(C{r}="",0,INDEX({LV_RNG},MATCH(C{r},{ID_RNG},0))+1)', CALC)
    put(org, r, 5, M.OWN[i], INP).border = BOX; put(org, r, 6, M.CUST[i], INP).border = BOX
    put(org, r, 7, f"=E{r}+F{r}", CALC); put(org, r, 8, f"=G{r}*{NAMES['pv_unit']}", CALC); put(org, r, 9, f"=G{r}*{NAMES['cv_unit']}", CALC)
    put(org, r, 10, f'=IF(H{r}>={NAMES["qual_pv"]},"Yes","No")', CALC); put(org, r, 11, f"=F{r}*{NAMES['retail_profit_unit']}", CALC, MONEY)
    put(org, r, 12, f"=C{r}", CALC)
    for k in range(2, 7):
        put(org, r, 11 + k, f'=IF({L(10+k)}{r}="","",IFERROR(INDEX({SP_RNG},MATCH({L(10+k)}{r},{ID_RNG},0)),""))', CALC)
totals(org, [5, 6, 7, 8, 9, 11], money_cols=(11,))
put(org, TR, 10, f'=COUNTIF(J{FIRST}:J{LAST},"Yes")&" qualified"', font=B)
put(org, TR + 2, 1, "Money in this month (all units at the distributor price)", font=B); put(org, TR + 2, 9, f"=G{TR}*{NAMES['dist']}", TOTF, MONEY, B)
MONEY_IN = f"Organization!$I${TR+2}"; TOTAL_CV = f"Organization!$I${TR}"; RETAIL_TOT = f"Organization!$K${TR}"
widths(org, [7, 9, 10, 8, 7, 9, 7, 6, 6, 9, 10] + [8] * 6); org.freeze_panes = "C4"
def up_rng(k): return f"Organization!${L(11+k)}${FIRST}:${L(11+k)}${LAST}"

def base_cols(ws, i, r):
    put(ws, r, 1, f"=Organization!A{r}"); put(ws, r, 2, f"=Organization!B{r}"); put(ws, r, 3, f"=Organization!D{r}"); put(ws, r, 4, f"=Organization!J{r}")

def summary_block(ws, start, paycol, extra=()):
    s = start; put(ws, s, 2, "Summary", font=B); P = L(paycol)
    rows = [("Total commission paid", f"={P}{TR}", MONEY), ("Share of CV", f"={P}{TR}/{TOTAL_CV}", PCT), ("Share of money in", f"={P}{TR}/{MONEY_IN}", PCT),
            ("Highest earner", f"=INDEX(B{FIRST}:B{LAST},MATCH(MAX({P}{FIRST}:{P}{LAST}),{P}{FIRST}:{P}{LAST},0))", None),
            ("People who earned a commission", f'=COUNTIF({P}{FIRST}:{P}{LAST},">0.005")', "0")] + list(extra)
    for k, (label, f, fmt) in enumerate(rows, s + 1):
        put(ws, k, 2, label); put(ws, k, 5, f, CALC, fmt, B)

# ================================================================ Unilevel Payout
u = wb.create_sheet("Unilevel Payout"); title(u, "Unilevel: a percentage of CV on five levels of your enroller tree", "Live. Unqualified people earn nothing; level 6 and below pay nobody.")
header(u, 3, ["ID", "Name", "Level", "Qualified?", "L1 CV", "L2 CV", "L3 CV", "L4 CV", "L5 CV", "CV beyond L5 (unpaid)", "L1 pay", "L2 pay", "L3 pay", "L4 pay", "L5 pay", "Commission", "Retail profit", "Total income"])
for i in M.IDS:
    r = ROW[i]; base_cols(u, i, r)
    for k in range(1, 6): put(u, r, 4 + k, f"=SUMIF({up_rng(k)},$A{r},{CV_RNG})", CALC)
    put(u, r, 10, f"=SUMIF({up_rng(6)},$A{r},{CV_RNG})", CALC)
    for k in range(1, 6): put(u, r, 10 + k, f'=IF($D{r}="Yes",{L(4+k)}{r}*{UNI[k]},0)', CALC, MONEY)
    put(u, r, 16, f"=SUM(K{r}:O{r})", CALC, MONEY, B); put(u, r, 17, f"=Organization!K{r}", CALC, MONEY); put(u, r, 18, f"=P{r}+Q{r}", CALC, MONEY, B)
totals(u, list(range(5, 19)), money_cols=range(11, 19)); summary_block(u, TR + 2, 16, [("CV beyond depth that paid nobody", f"=J{TR}", "0")])
widths(u, [7, 9, 6, 9, 7, 7, 7, 7, 7, 11, 9, 9, 9, 9, 9, 11, 10, 11]); u.freeze_panes = "C4"
u.conditional_formatting.add(f"P{FIRST}:P{LAST}", CellIsRule(operator="greaterThan", formula=["0"], fill=PatternFill("solid", fgColor="C6EFCE")))
PAY = {"Unilevel": ("'Unilevel Payout'", "P")}

# ================================================================ Binary Placement + Payout
bn = RES["Binary"]; DEPTH_B = max(len(v) for v in bn["chain"].values())
bp = wb.create_sheet("Binary Placement"); title(bp, "Binary placement: everyone has a left and a right position", "Placed in the enroller's weaker leg, first open position top-down. Placement is fixed by the builder; volumes are live.")
header(bp, 3, ["ID", "Name", "Enroller", "Placed under", "Side", "Placed under enroller?"] + [x for k in range(1, DEPTH_B + 1) for x in (f"Anc {k}", f"Leg {k}")])
for i in M.IDS:
    r = ROW[i]; put(bp, r, 1, i); put(bp, r, 2, M.NAME[i]); put(bp, r, 3, M.ENROLLER[i] or "")
    put(bp, r, 4, bn["parent"].get(i, ""), VAL); put(bp, r, 5, bn["side"].get(i, ""), VAL)
    put(bp, r, 6, ("" if not M.ENROLLER[i] else ("Yes" if bn["parent"][i] == M.ENROLLER[i] else "No, spilled")), VAL)
    for k, (anc, sd) in enumerate(bn["chain"][i], 1):
        put(bp, r, 5 + 2 * k, anc, VAL); put(bp, r, 6 + 2 * k, sd, VAL)
widths(bp, [7, 9, 9, 11, 6, 12] + [7, 5] * DEPTH_B); bp.freeze_panes = "C4"
def anc_rng(k): return f"'Binary Placement'!${L(5+2*k)}${FIRST}:${L(5+2*k)}${LAST}"
def leg_rng(k): return f"'Binary Placement'!${L(6+2*k)}${FIRST}:${L(6+2*k)}${LAST}"
b = wb.create_sheet("Binary Payout"); title(b, "Binary: paid on the weaker of your two legs, any depth", "Live. The stronger leg's excess is not paid this month (real plans carry it forward).")
header(b, 3, ["ID", "Name", "Level", "Qualified?", "Left leg CV", "Right leg CV", "Weaker leg CV", "Stronger leg excess (carried)", "Commission", "Retail profit", "Total income"])
for i in M.IDS:
    r = ROW[i]; base_cols(b, i, r)
    put(b, r, 5, "=" + "+".join(f'SUMIFS({CV_RNG},{anc_rng(k)},$A{r},{leg_rng(k)},"L")' for k in range(1, DEPTH_B + 1)), CALC)
    put(b, r, 6, "=" + "+".join(f'SUMIFS({CV_RNG},{anc_rng(k)},$A{r},{leg_rng(k)},"R")' for k in range(1, DEPTH_B + 1)), CALC)
    put(b, r, 7, f"=MIN(E{r},F{r})", CALC); put(b, r, 8, f"=ABS(E{r}-F{r})", CALC)
    put(b, r, 9, f'=IF($D{r}="Yes",G{r}*{BIN},0)', CALC, MONEY, B); put(b, r, 10, f"=Organization!K{r}", CALC, MONEY); put(b, r, 11, f"=I{r}+J{r}", CALC, MONEY, B)
totals(b, list(range(5, 12)), money_cols=range(9, 12)); summary_block(b, TR + 2, 9, [("CV sitting in stronger legs, unpaid this month", f"=H{TR}", "0")])
widths(b, [7, 9, 6, 9, 10, 10, 10, 12, 11, 10, 11]); b.freeze_panes = "C4"; PAY["Binary"] = ("'Binary Payout'", "I")

# ================================================================ Matrix Placement + Payout
mt = RES["Matrix"]; DEPTH_M = max(len(v) for v in mt["chain"].values())
mp = wb.create_sheet("Matrix Placement"); title(mp, f"Matrix placement: {M.MAT_WIDTH} wide, first open position under the enroller", "A full row spills the newcomer to the next open position below. Placement fixed by the builder; volumes live.")
header(mp, 3, ["ID", "Name", "Enroller", "Placed under", "Spilled over?"] + [f"Matrix upline {k}" for k in range(1, DEPTH_M + 1)])
for i in M.IDS:
    r = ROW[i]; put(mp, r, 1, i); put(mp, r, 2, M.NAME[i]); put(mp, r, 3, M.ENROLLER[i] or ""); put(mp, r, 4, mt["parent"].get(i, ""), VAL)
    put(mp, r, 5, ("" if not M.ENROLLER[i] else ("Yes" if mt["spill"][i] else "No")), VAL)
    for k, anc in enumerate(mt["chain"][i], 1): put(mp, r, 5 + k, anc, VAL)
widths(mp, [7, 9, 9, 11, 11] + [9] * DEPTH_M); mp.freeze_panes = "C4"
def mup_rng(k): return f"'Matrix Placement'!${L(5+k)}${FIRST}:${L(5+k)}${LAST}"
m = wb.create_sheet("Matrix Payout"); title(m, f"Matrix: a percentage of CV on five levels of the {M.MAT_WIDTH}-wide grid", "Live. Same idea as the unilevel, but the tree is the placement grid, not who enrolled whom.")
header(m, 3, ["ID", "Name", "Level", "Qualified?", "L1 CV", "L2 CV", "L3 CV", "L4 CV", "L5 CV", "CV beyond L5 (unpaid)", "L1 pay", "L2 pay", "L3 pay", "L4 pay", "L5 pay", "Commission", "Retail profit", "Total income"])
for i in M.IDS:
    r = ROW[i]; base_cols(m, i, r)
    for k in range(1, 6): put(m, r, 4 + k, f"=SUMIF({mup_rng(k)},$A{r},{CV_RNG})" if k <= DEPTH_M else 0, CALC)
    put(m, r, 10, "=" + ("+".join(f"SUMIF({mup_rng(k)},$A{r},{CV_RNG})" for k in range(6, DEPTH_M + 1)) or "0"), CALC)
    for k in range(1, 6): put(m, r, 10 + k, f'=IF($D{r}="Yes",{L(4+k)}{r}*{MAT[k]},0)', CALC, MONEY)
    put(m, r, 16, f"=SUM(K{r}:O{r})", CALC, MONEY, B); put(m, r, 17, f"=Organization!K{r}", CALC, MONEY); put(m, r, 18, f"=P{r}+Q{r}", CALC, MONEY, B)
totals(m, list(range(5, 19)), money_cols=range(11, 19)); summary_block(m, TR + 2, 16, [("CV beyond depth that paid nobody", f"=J{TR}", "0")])
widths(m, [7, 9, 6, 9, 7, 7, 7, 7, 7, 11, 9, 9, 9, 9, 9, 11, 10, 11]); m.freeze_panes = "C4"; PAY["Matrix"] = ("'Matrix Payout'", "P")

# ================================================================ Breakaway Payout (values)
br = RES["Stairstep breakaway"]
s = wb.create_sheet("Breakaway Payout"); title(s, "Stairstep breakaway: rank on group CV, paid the difference over the ranks below you", "Values from the builder. Director groups break away; Directors above earn a generation override instead.")
header(s, 3, ["ID", "Name", "Level", "Qualified?", "Group CV (whole enroller tree)", "Rank", "Rank rate", "Group CV that pays you (after breakaways)", "Rebate on own CV", "Differential on group", "Generation override", "Commission", "Retail profit", "Total income"])
for i in M.IDS:
    r = ROW[i]; put(s, r, 1, i); put(s, r, 2, M.NAME[i]); put(s, r, 3, M.enroller_level(i)); put(s, r, 4, "Yes" if M.QUAL[i] else "No")
    put(s, r, 5, br["gcv"][i], VAL); put(s, r, 6, br["rank"][i], VAL); put(s, r, 7, br["rate"][i], VAL, PCT); put(s, r, 8, br["paid_group"][i], VAL)
    put(s, r, 9, br["personal"][i], VAL, MONEY); put(s, r, 10, br["diff"][i], VAL, MONEY); put(s, r, 11, br["gen"][i], VAL, MONEY)
    put(s, r, 12, f"=I{r}+J{r}+K{r}", CALC, MONEY, B); put(s, r, 13, f"=Organization!K{r}", CALC, MONEY); put(s, r, 14, f"=L{r}+M{r}", CALC, MONEY, B)
totals(s, list(range(9, 15)), money_cols=range(9, 15)); summary_block(s, TR + 2, 12, [("Directors this month (their groups broke away)", f'=COUNTIF(F{FIRST}:F{LAST},"Director")', "0")])
widths(s, [7, 9, 6, 9, 12, 11, 8, 14, 11, 11, 11, 11, 10, 11]); s.freeze_panes = "C4"; PAY["Stairstep breakaway"] = ("'Breakaway Payout'", "L")

# ================================================================ Hybrid Payout (values)
hy = RES["Hybrid"]
h = wb.create_sheet("Hybrid Payout"); title(h, "Hybrid: a lighter unilevel, plus a matching bonus, plus a leadership pool, under a company ceiling", "Values from the builder. Three layers on one budget; the ceiling scales everything down if the layers overshoot.")
header(h, 3, ["ID", "Name", "Level", "Qualified?", "Leader?", "Base unilevel (L1 to L5)", "Matching bonus (20% of enrollees' base)", "Leadership pool share", "Gross", "Ceiling scale", "Commission", "Retail profit", "Total income"])
for i in M.IDS:
    r = ROW[i]; put(h, r, 1, i); put(h, r, 2, M.NAME[i]); put(h, r, 3, M.enroller_level(i)); put(h, r, 4, "Yes" if M.QUAL[i] else "No"); put(h, r, 5, "Yes" if i in hy["leaders"] else "", VAL)
    put(h, r, 6, hy["base"][i], VAL, MONEY); put(h, r, 7, hy["match"][i], VAL, MONEY); put(h, r, 8, hy["pool"][i], VAL, MONEY)
    put(h, r, 9, f"=F{r}+G{r}+H{r}", CALC, MONEY); put(h, r, 10, round(hy["scale"], 4), VAL, "0.0000"); put(h, r, 11, f"=I{r}*J{r}", CALC, MONEY, B)
    put(h, r, 12, f"=Organization!K{r}", CALC, MONEY); put(h, r, 13, f"=K{r}+L{r}", CALC, MONEY, B)
totals(h, [6, 7, 8, 9, 11, 12, 13], money_cols=(6, 7, 8, 9, 11, 12, 13))
summary_block(h, TR + 2, 11, [("Gross before the ceiling", f"=I{TR}", MONEY), ("Company ceiling (25% of CV)", f"={TOTAL_CV}*{M.HYB_CEILING}", MONEY), ("Leaders sharing the pool", f'=COUNTIF(E{FIRST}:E{LAST},"Yes")', "0")])
widths(h, [7, 9, 6, 9, 8, 12, 14, 12, 10, 9, 11, 10, 11]); h.freeze_panes = "C4"; PAY["Hybrid"] = ("'Hybrid Payout'", "K")

# ================================================================ One Order (unilevel)
oo = wb.create_sheet("One Order"); title(oo, "One order, followed up the unilevel tree", "Type any ID. The order's CV is paid in slices to the five people above; the sixth gets nothing.")
oo["A4"] = "Whose order?"; oo["A4"].font = B; put(oo, 4, 2, "M31", INP).border = BOX; oo["C4"] = "(any ID from the Organization tab)"; oo["C4"].font = SUB
oo["A5"] = "Name"; oo["B5"] = f"=INDEX({NM_RNG},MATCH($B$4,{ID_RNG},0))"
oo["A6"] = "Units this month"; oo["B6"] = f"=INDEX(Organization!$G${FIRST}:$G${LAST},MATCH($B$4,{ID_RNG},0))"
oo["A7"] = "CV on the order"; oo["B7"] = f"=B6*{NAMES['cv_unit']}"; oo["A8"] = "Money in on the order"; oo["B8"] = f"=B6*{NAMES['dist']}"; oo["B8"].number_format = MONEY
header(oo, 10, ["Level above the buyer", "Who", "Name", "Qualified?", "Rate", "Paid on this order"])
for k in range(1, 7):
    r = 10 + k; put(oo, r, 1, f"Level {k}" + ("" if k <= 5 else " (beyond depth, not paid)"))
    put(oo, r, 2, f"=INDEX({up_rng(k)},MATCH($B$4,{ID_RNG},0))"); put(oo, r, 3, f'=IF(B{r}="","",INDEX({NM_RNG},MATCH(B{r},{ID_RNG},0)))')
    put(oo, r, 4, f'=IF(B{r}="","",INDEX({Q_RNG},MATCH(B{r},{ID_RNG},0)))'); put(oo, r, 5, f"={UNI[k]}" if k <= 5 else 0, None, PCT)
    put(oo, r, 6, f'=IF(OR(B{r}="",D{r}<>"Yes"),0,$B$7*E{r})', CALC, MONEY)
oo["A18"] = "Total paid out on this order"; oo["A18"].font = B; put(oo, 18, 6, "=SUM(F11:F16)", TOTF, MONEY, B)
oo["A19"] = "As a share of CV"; oo["F19"] = "=IF(B7=0,0,F18/B7)"; oo["F19"].number_format = PCT
oo["A20"] = "As a share of money in"; oo["F20"] = "=IF(B8=0,0,F18/B8)"; oo["F20"].number_format = PCT
oo["A21"] = "The most this order could pay (every upline qualified)"; oo["F21"] = f"=B7*{UNI_TOT}"; oo["F21"].number_format = MONEY
widths(oo, [46, 10, 12, 11, 9, 16])

# ================================================================ Compare Plans
cp = wb.create_sheet("Compare Plans"); title(cp, "Same people, same orders, five plans", "Company totals, then every person's commission under each plan. Retail profit is the same under all five and is not included here.")
header(cp, 4, ["Plan", "Commission paid", "Share of CV", "Share of money in", "Top earner", "People paid", "Top 3 earners' share"])
PLANS = list(RES.keys())
for k, name in enumerate(PLANS, 5):
    sh, col = PAY[name]; put(cp, k, 1, name, font=B)
    put(cp, k, 2, f"={sh}!{col}{TR}", CALC, MONEY); put(cp, k, 3, f"=B{k}/{TOTAL_CV}", CALC, PCT); put(cp, k, 4, f"=B{k}/{MONEY_IN}", CALC, PCT)
    put(cp, k, 5, f"=INDEX({sh}!$B${FIRST}:$B${LAST},MATCH(MAX({sh}!{col}{FIRST}:{col}{LAST}),{sh}!{col}{FIRST}:{col}{LAST},0))", CALC)
    put(cp, k, 6, f'=COUNTIF({sh}!{col}{FIRST}:{col}{LAST},">0.005")', CALC)
    put(cp, k, 7, f"=IF(B{k}=0,0,(LARGE({sh}!{col}{FIRST}:{col}{LAST},1)+LARGE({sh}!{col}{FIRST}:{col}{LAST},2)+LARGE({sh}!{col}{FIRST}:{col}{LAST},3))/B{k})", CALC, PCT)
put(cp, 11, 1, "Total CV this month", font=B); put(cp, 11, 2, f"={TOTAL_CV}"); put(cp, 12, 1, "Money in this month", font=B); put(cp, 12, 2, f"={MONEY_IN}", None, MONEY)
put(cp, 13, 1, "Retail profit kept by the field, same under every plan", font=B); put(cp, 13, 2, f"={RETAIL_TOT}", None, MONEY)
header(cp, 15, ["ID", "Name", "Level", "Qualified?"] + PLANS + ["Best plan for this person"])
for i in M.IDS:
    r = 16 + M.IDS.index(i); put(cp, r, 1, i); put(cp, r, 2, M.NAME[i]); put(cp, r, 3, M.enroller_level(i)); put(cp, r, 4, "Yes" if M.QUAL[i] else "No")
    for j, name in enumerate(PLANS):
        sh, col = PAY[name]; put(cp, r, 5 + j, f"={sh}!{col}{ROW[i]}", CALC, MONEY)
    put(cp, r, 5 + len(PLANS), f'=IF(MAX(E{r}:I{r})=0,"",INDEX($E$15:$I$15,MATCH(MAX(E{r}:I{r}),E{r}:I{r},0)))', CALC)
tr2 = 16 + N; put(cp, tr2, 2, "Totals", font=B)
for j in range(len(PLANS)): put(cp, tr2, 5 + j, f"=SUM({L(5+j)}16:{L(5+j)}{tr2-1})", TOTF, MONEY, B)
widths(cp, [22, 16, 12, 16, 12, 12, 14, 14, 14, 22]); cp.freeze_panes = "C16"

wb.save(OUT); print("saved", OUT)
for n, v in SUM.items(): print(f"EXPECT {n:22s} {v['total']:8.2f}  paid {v['paid']}  top {v['top']}")

# ================================================================ one workbook per plan, in the plan's folder
# Same sheets, same formulas; the other plans' tabs removed. Formulas only reach Organization,
# Plan Inputs and the plan's own placement sheet, so nothing breaks.
from openpyxl import load_workbook
EXPL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "02-COMP-PLAN-EXPLAINERS")
PER_PLAN = {
    "Unilevel": ("01-Unilevel", ["Read Me", "Plan Inputs", "Organization", "Unilevel Payout", "One Order"]),
    "Binary": ("02-Binary", ["Read Me", "Plan Inputs", "Organization", "Binary Placement", "Binary Payout"]),
    "Matrix": ("03-Matrix", ["Read Me", "Plan Inputs", "Organization", "Matrix Placement", "Matrix Payout"]),
    "Stairstep breakaway": ("04-Stairstep-Breakaway", ["Read Me", "Plan Inputs", "Organization", "Breakaway Payout"]),
    "Hybrid": ("05-Hybrid", ["Read Me", "Plan Inputs", "Organization", "Hybrid Payout"]),
}
for plan, (folder, keep) in PER_PLAN.items():
    w2 = load_workbook(OUT)
    for name in list(w2.sheetnames):
        if name not in keep: del w2[name]
    rm = w2["Read Me"]; rm["A1"] = f"{plan}: payout on the shared organization"
    rm["A2"] = f"This is the {plan} slice of the master workbook (03-PAYOUT-SIMULATOR). Same people, same orders, same formulas."
    dest = os.path.join(EXPL, folder, f"{folder.split('-', 1)[1]}-Payout.xlsx")
    w2.save(dest); print("saved", dest)
