# Strategy comparison for the intro deck: every red strategy vs every blue strategy, revised 4.3.2 (BR on the ramp),
# with random faults, N seeds per pair. Prints one CSV row per pair. Read-only use of mustika_sim.
import os, sys, time, statistics as st
from multiprocessing import Pool
sys.path.insert(0, os.path.expanduser('~/robocon2027/mustika_sim'))
from mustika_sim import sim, strategies as S
N = int(os.environ.get('N', '30'))
NAMES = ['Mandate', 'L1-First', 'L2-Rush', 'Balanced', 'Hybrid', 'Sniper', 'No-Mustika']
def one(job):
    red, blue, seed = job
    P = sim.Params(gripper_v3=True, ta_reach=True, shared_yield=True, br_ramp=True)
    m, r = sim.play(S.BY_NAME[red], S.BY_NAME[blue], seed=seed, params=P)
    return red, blue, seed, r['red_total'], r['blue_total'], r['winner'] == 'red', bool(r['red_mustika_t']), r['red_mandate_t']
if __name__ == '__main__':
    t0 = time.time()
    jobs = [(a, b, s) for a in NAMES for b in NAMES for s in range(N)]
    with Pool(22) as p: res = p.map(one, jobs, chunksize=4)
    print('red,blue,n,red_mean,blue_mean,win,mustika,mandate')
    for a in NAMES:
        for b in NAMES:
            rr = [x for x in res if x[0] == a and x[1] == b]
            print(f"{a},{b},{len(rr)},{st.mean(x[3] for x in rr):.1f},{st.mean(x[4] for x in rr):.1f},{sum(x[5] for x in rr)},{sum(x[6] for x in rr)},{sum(1 for x in rr if x[7])}")
    print('elapsed', round(time.time() - t0), file=sys.stderr)
