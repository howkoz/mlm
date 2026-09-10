"""
Shared model for the MLM comp plan series.

One invented organization (31 people, one month of orders) and five plan calculations
run against it. The workbook builder and the explainer pages both import this, so every
number in every deliverable comes from the same place.

Plan rules are deliberately simple teaching versions, each set to the SAME per-order
ceiling where the shape allows it (25 percent of Commissionable Volume), so that the
comparison is about the shape of the plan, not the size of the budget.
"""
from collections import OrderedDict

# ---------------------------------------------------------------- the organization
# (id, name, enroller_id, own_units, customer_units), in enrollment order
ORG = [
    ("M01", "Ana",  None,  1, 2), ("M02", "Ben",  "M01", 1, 1), ("M03", "Cara", "M01", 1, 3),
    ("M04", "Dev",  "M01", 1, 0), ("M05", "Eli",  "M02", 1, 1), ("M06", "Fay",  "M02", 1, 0),
    ("M07", "Gus",  "M03", 1, 2), ("M08", "Hana", "M03", 0, 0), ("M09", "Ivan", "M03", 1, 1),
    ("M10", "Jo",   "M04", 1, 1), ("M11", "Kai",  "M05", 1, 2), ("M12", "Lena", "M05", 1, 0),
    ("M13", "Max",  "M06", 1, 1), ("M14", "Nia",  "M07", 1, 1), ("M15", "Omar", "M07", 1, 0),
    ("M16", "Pia",  "M08", 1, 1), ("M17", "Quin", "M09", 1, 0), ("M18", "Rosa", "M10", 1, 2),
    ("M19", "Sam",  "M10", 0, 0), ("M20", "Tess", "M11", 1, 1), ("M21", "Uri",  "M11", 1, 0),
    ("M22", "Vera", "M13", 1, 1), ("M23", "Will", "M14", 1, 1), ("M24", "Xia",  "M16", 1, 0),
    ("M25", "Yuki", "M18", 1, 2), ("M26", "Zed",  "M20", 1, 1), ("M27", "Abe",  "M20", 1, 0),
    ("M28", "Bea",  "M23", 1, 1), ("M29", "Cy",   "M25", 1, 0), ("M30", "Dana", "M26", 1, 1),
    ("M31", "Ed",   "M28", 1, 0),
]
IDS = [m[0] for m in ORG]
NAME = {m[0]: m[1] for m in ORG}
ENROLLER = {m[0]: m[2] for m in ORG}
OWN = {m[0]: m[3] for m in ORG}
CUST = {m[0]: m[4] for m in ORG}
UNITS = {m[0]: m[3] + m[4] for m in ORG}

PRICES = dict(retail=75, dist=60, pv_unit=60, cv_unit=48, retail_profit_unit=15, qual_pv=60)
PV = {i: UNITS[i] * PRICES["pv_unit"] for i in IDS}
CV = {i: UNITS[i] * PRICES["cv_unit"] for i in IDS}
QUAL = {i: PV[i] >= PRICES["qual_pv"] for i in IDS}
RETAIL = {i: CUST[i] * PRICES["retail_profit_unit"] for i in IDS}
TOTAL_CV = sum(CV.values())
MONEY_IN = sum(UNITS.values()) * PRICES["dist"]

# enroller-tree helpers
CHILDREN = {i: [] for i in IDS}
for i in IDS:
    if ENROLLER[i]: CHILDREN[ENROLLER[i]].append(i)

def enroller_chain(i):
    """uplines in the enroller tree, nearest first"""
    out = []; u = ENROLLER[i]
    while u: out.append(u); u = ENROLLER[u]
    return out

def enroller_level(i): return len(enroller_chain(i))

def descendants(i, kids=CHILDREN):
    out = []; stack = list(kids[i])
    while stack:
        x = stack.pop(); out.append(x); stack.extend(kids[x])
    return out

def group_cv(i, kids=CHILDREN): return CV[i] + sum(CV[d] for d in descendants(i, kids))

# ================================================================ 1. UNILEVEL
UNI_RATES = [0.10, 0.06, 0.04, 0.03, 0.02]      # 25 percent of CV per order, five levels

def unilevel():
    pay = {i: 0.0 for i in IDS}; lvl_cv = {i: [0] * 7 for i in IDS}   # index 1..6
    for i in IDS:
        for k, u in enumerate(enroller_chain(i), 1):
            if k <= 6: lvl_cv[u][k] += CV[i]
            if k <= 5 and QUAL[u]: pay[u] += CV[i] * UNI_RATES[k - 1]
    return dict(pay=pay, lvl_cv=lvl_cv)

# ================================================================ 2. BINARY
BIN_RATE = 0.10     # of the weaker leg's CV, unlimited depth

def binary_placement():
    """Each person has a left and right position. New people go into their enroller's
    weaker leg (fewer people), at the first open position found top-down in that leg."""
    left = {i: None for i in IDS}; right = {i: None for i in IDS}; parent = {}; side = {}
    def leg_members(root_child):
        if root_child is None: return []
        out = [root_child]; stack = [root_child]
        while stack:
            x = stack.pop()
            for c in (left[x], right[x]):
                if c: out.append(c); stack.append(c)
        return out
    def first_open(start, prefer):
        # breadth-first search for the first person with an open slot, in the leg
        from collections import deque
        q = deque([start])
        while q:
            x = q.popleft()
            if left[x] is None: return x, "L"
            if right[x] is None: return x, "R"
            q.append(left[x]); q.append(right[x])
    for i in IDS:
        e = ENROLLER[i]
        if not e: continue
        nl, nr = len(leg_members(left[e])), len(leg_members(right[e]))
        if nl <= nr:
            if left[e] is None: p, s = e, "L"
            else: p, s = first_open(left[e], "L")
        else:
            if right[e] is None: p, s = e, "R"
            else: p, s = first_open(right[e], "R")
        parent[i] = p; side[i] = s
        if s == "L": left[p] = i
        else: right[p] = i
    return left, right, parent, side

def binary():
    left, right, parent, side = binary_placement()
    def leg_cv(x, first):
        tot = 0; stack = [first] if first else []
        while stack:
            y = stack.pop(); tot += CV[y]
            for c in (left[y], right[y]):
                if c: stack.append(c)
        return tot
    L = {i: leg_cv(i, left[i]) for i in IDS}; R = {i: leg_cv(i, right[i]) for i in IDS}
    pay = {i: (min(L[i], R[i]) * BIN_RATE if QUAL[i] else 0.0) for i in IDS}
    carry = {i: abs(L[i] - R[i]) for i in IDS}
    # ancestor chain in the placement tree with the side under each ancestor
    chain = {}
    for i in IDS:
        out = []; x = i
        while x in parent:
            out.append((parent[x], side[x])); x = parent[x]
        chain[i] = out
    return dict(pay=pay, left=L, right=R, carry=carry, parent=parent, side=side, chain=chain, lchild=left, rchild=right)

# ================================================================ 3. MATRIX (3 wide, 5 deep paid)
MAT_WIDTH = 2
MAT_RATES = [0.07, 0.06, 0.05, 0.04, 0.03]      # 25 percent of CV per order, five levels

def matrix_placement():
    kids = {i: [] for i in IDS}; parent = {}
    from collections import deque
    for i in IDS:
        e = ENROLLER[i]
        if not e: continue
        q = deque([e])
        while q:
            x = q.popleft()
            if len(kids[x]) < MAT_WIDTH:
                kids[x].append(i); parent[i] = x; break
            q.extend(kids[x])
    return kids, parent

def matrix():
    kids, parent = matrix_placement()
    pay = {i: 0.0 for i in IDS}; lvl_cv = {i: [0] * 7 for i in IDS}; chain = {}
    for i in IDS:
        out = []; x = i
        while x in parent: out.append(parent[x]); x = parent[x]
        chain[i] = out
        for k, u in enumerate(out, 1):
            if k <= 6: lvl_cv[u][k] += CV[i]
            if k <= 5 and QUAL[u]: pay[u] += CV[i] * MAT_RATES[k - 1]
    spill = {i: (parent[i] != ENROLLER[i]) for i in IDS if i in parent}
    return dict(pay=pay, lvl_cv=lvl_cv, kids=kids, parent=parent, chain=chain, spill=spill)

# ================================================================ 4. STAIRSTEP BREAKAWAY
# Rank is earned on personal group CV this month (you plus everyone under you in the
# enroller tree who has not broken away). Each rank carries a percentage. You earn your
# percentage on your group's CV minus what the people below you already earned on
# theirs (the "differential"). A Director's group breaks away from the groups above;
# Directors above then earn a generation override on it instead.
RANKS = [("Associate", 0, 0.00), ("Supervisor", 150, 0.05), ("Manager", 400, 0.10), ("Director", 800, 0.15)]
BREAKAWAY_RANK = "Director"
GEN_OVERRIDE = [0.04, 0.03]      # generation 1 and 2 of Director groups

def breakaway():
    # 1. provisional group CV on the whole enroller tree, assign ranks (top-down does not
    #    matter for the group figure because breakaway only removes volume from ABOVE)
    # Ranks are assigned using the group as seen including breakaway groups' first month
    # volume? Teaching version: rank on full group CV, then breakaway removes the volume
    # from the uplines' paid groups.
    gcv_full = {i: group_cv(i) for i in IDS}
    def rank_of(g):
        r = RANKS[0]
        for name, th, rate in RANKS:
            if g >= th: r = (name, th, rate)
        return r
    rank = {i: rank_of(gcv_full[i]) for i in IDS}
    rate = {i: rank[i][2] for i in IDS}
    pay = {i: 0.0 for i in IDS}; personal = {i: 0.0 for i in IDS}; diff = {i: 0.0 for i in IDS}; gen = {i: 0.0 for i in IDS}
    paid_group = {i: 0 for i in IDS}
    for b in IDS:                      # walk each order up the tree
        cv = CV[b]
        if QUAL[b]:
            personal[b] += cv * rate[b]; pay[b] += cv * rate[b]
        paid_group[b] += cv
        current = rate[b]
        broke = rank[b][0] == BREAKAWAY_RANK
        gens_seen = 1 if broke else 0
        for u in enroller_chain(b):
            if not broke:
                paid_group[u] += cv
                if rate[u] > current and QUAL[u]:
                    diff[u] += cv * (rate[u] - current); pay[u] += cv * (rate[u] - current)
                if rate[u] > current: current = rate[u]
                if rank[u][0] == BREAKAWAY_RANK:
                    broke = True; gens_seen = 0
            else:
                if rank[u][0] == BREAKAWAY_RANK:
                    if gens_seen < len(GEN_OVERRIDE) and QUAL[u]:
                        gen[u] += cv * GEN_OVERRIDE[gens_seen]; pay[u] += cv * GEN_OVERRIDE[gens_seen]
                    gens_seen += 1
                # non-Directors above a breakaway earn nothing on it
    return dict(pay=pay, rank={i: rank[i][0] for i in IDS}, rate=rate, gcv=gcv_full, paid_group=paid_group,
                personal=personal, diff=diff, gen=gen)

# ================================================================ 5. HYBRID
# Unilevel base (lower rates), plus a matching bonus on the commissions of the people you
# personally enrolled, plus a small leadership pool, all under a hard company ceiling.
HYB_RATES = [0.08, 0.05, 0.03, 0.02, 0.02]      # 20 percent of CV per order
HYB_MATCH = 0.20                                # 20 percent of each Level-1 enrollee's unilevel commission
HYB_POOL = 0.02                                 # 2 percent of company CV shared by Leaders
HYB_LEADER_GCV = 400; HYB_LEADER_LEGS = 2       # Leader = group CV >= 400 and 2 personally enrolled qualified people
HYB_CEILING = 0.25                              # of company CV, hard cap on total payout

def hybrid():
    base = {i: 0.0 for i in IDS}
    for i in IDS:
        for k, u in enumerate(enroller_chain(i), 1):
            if k <= 5 and QUAL[u]: base[u] += CV[i] * HYB_RATES[k - 1]
    match = {i: 0.0 for i in IDS}
    for i in IDS:
        e = ENROLLER[i]
        if e and QUAL[e]: match[e] += base[i] * HYB_MATCH
    leaders = [i for i in IDS if QUAL[i] and group_cv(i) >= HYB_LEADER_GCV
               and sum(1 for c in CHILDREN[i] if QUAL[c]) >= HYB_LEADER_LEGS]
    pool_total = TOTAL_CV * HYB_POOL
    pool = {i: (pool_total / len(leaders) if i in leaders else 0.0) for i in IDS}
    gross = {i: base[i] + match[i] + pool[i] for i in IDS}
    total = sum(gross.values()); cap = TOTAL_CV * HYB_CEILING
    scale = min(1.0, cap / total) if total else 1.0
    pay = {i: gross[i] * scale for i in IDS}
    return dict(pay=pay, base=base, match=match, pool=pool, leaders=leaders, gross_total=total, cap=cap, scale=scale)

# ================================================================ all together
def run_all():
    return OrderedDict([
        ("Unilevel", unilevel()), ("Binary", binary()), ("Matrix", matrix()),
        ("Stairstep breakaway", breakaway()), ("Hybrid", hybrid()),
    ])

def summary(res):
    out = OrderedDict()
    for name, r in res.items():
        pay = r["pay"]; tot = sum(pay.values())
        ranked = sorted(IDS, key=lambda i: -pay[i])
        top3 = sum(pay[i] for i in ranked[:3])
        out[name] = dict(total=tot, share_cv=tot / TOTAL_CV, share_in=tot / MONEY_IN,
                         top=NAME[ranked[0]], top_pay=pay[ranked[0]],
                         paid=sum(1 for i in IDS if pay[i] > 0.005),
                         top3_share=(top3 / tot if tot else 0),
                         ana=pay["M01"], ben=pay["M02"], cara=pay["M03"], dev=pay["M04"],
                         median=sorted(pay.values())[len(IDS) // 2])
    return out

if __name__ == "__main__":
    res = run_all(); s = summary(res)
    print(f"Total CV {TOTAL_CV}, money in {MONEY_IN}")
    for n, v in s.items():
        print(f"{n:22s} total {v['total']:8.2f}  {v['share_cv']*100:5.1f}% of CV  top {v['top']:5s} {v['top_pay']:7.2f}  paid {v['paid']:2d}  top3 {v['top3_share']*100:4.1f}%  Ana {v['ana']:.2f} Ben {v['ben']:.2f} Cara {v['cara']:.2f} Dev {v['dev']:.2f}")
    b = res["Binary"]; print("binary Ana L/R", b["left"]["M01"], b["right"]["M01"])
    br = res["Stairstep breakaway"]; print("ranks", {NAME[i]: br["rank"][i] for i in IDS if br["rank"][i] != "Associate"})
    h = res["Hybrid"]; print("hybrid leaders", [NAME[i] for i in h["leaders"]], "gross", round(h["gross_total"], 2), "cap", h["cap"], "scale", round(h["scale"], 4))
    m = res["Matrix"]; print("matrix spillovers", [NAME[i] for i, v in m["spill"].items() if v])
