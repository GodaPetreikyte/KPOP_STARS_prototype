"""The coin economy against the closet: how long an average player takes to afford it.

    python tools/coin_sim.py

Mirrors the game's numbers (keep in step by hand): IS_ECON (idol-stage/consts.js), IS_LEVEL_RUNS,
IS_LEVEL_ENDLESS and IS_LEVEL_COINS (ranks.js), the cities' listeners (comebacks.js), the closet's total
(IsCloset: sum of every price). Targets are design/ideas/coin-economy.md's: about 13% of the closet after
the first ~2 hours, the whole closet in about 500-600 minutes (4-6 weeks of 15-20 minute days), and no
mode paying far more a minute than another.

The player: hits ~85% (a good run's points times 0.85, about 2.5 stars a first show), half a theme
match (fans = listeners x 1.25 x 0.85). She plays in blocks of one show then two Training runs (one
role in turn); a show is the next city-and-role she hasn't got 3 stars in (each city in her main role
first, then the other roles, Mix last), then replays. Minutes: a show 2.5 (prep, the song, results), a
Training run 1.0.
"""
ECON = {'fee': 12, 'per100': 1, 'star': 12, 'run': 14}   # IS_ECON: showFee, per100, newStar, run
TITLES = [0, 30, 60, 90, 150]      # IS_LEVEL_COINS.title (by rank)
ENDLESS = (10, 50)                  # every 10th level past the last title
LEVEL_RUNS = [0, 1, 2, 3, 4.2, 5.4, 6.6, 8, 9.4, 10.8, 12.4, 14, 15.6]
ENDLESS_RUNS = 1.6
TITLE_LEVELS = [1, 4, 7, 10, 13]
LISTENERS = [600, 900, 1200, 1500, 1900, 2400, 3000]
ROLES = ['vocal', 'dance', 'rap']
CLOSET = 10445
START = 100
SHOW_MIN, RUN_MIN, HIT = 2.5, 1.0, 0.85


def runs_for(level):
    if level <= len(LEVEL_RUNS):
        return LEVEL_RUNS[level - 1]
    return LEVEL_RUNS[-1] + (level - len(LEVEL_RUNS)) * ENDLESS_RUNS


def main():
    import json
    import sys
    if len(sys.argv) > 1:   # tuning: python tools/coin_sim.py '{"fee": 15, "titles": [0, 40, 80, 120, 200]}'
        o = json.loads(sys.argv[1])
        global TITLES, ENDLESS
        TITLES = o.pop('titles', TITLES)
        ENDLESS = tuple(o.pop('endless', ENDLESS))
        ECON.update(o)
    coins, t, earned = START, 0.0, {'show': 0, 'stars': 0, 'run': 0, 'titles': 0}
    stars = {(c, r): 0 for c in range(len(LISTENERS)) for r in ROLES + ['mix']}
    runs = {r: 0.0 for r in ROLES}
    level = {r: 1 for r in ROLES}
    marks, k = {}, 0
    order = [(c, ROLES[0]) for c in range(7)] + [(c, r) for r in ROLES[1:] + ['mix'] for c in range(7)]
    while coins < CLOSET and t < 3000:
        # a show
        todo = [x for x in order if stars[x] < 3]
        c, r = todo[0] if todo else (len(LISTENERS) - 1, ROLES[k % 3])
        got = min(3, stars[(c, r)] + (3 if stars[(c, r)] else 2.5))
        new = max(0, got - stars[(c, r)])
        stars[(c, r)] = got
        fans = LISTENERS[c] * 1.25 * HIT
        pay = ECON['fee'] + int(fans // 100) * ECON['per100']
        earned['show'] += pay
        earned['stars'] += round(new * ECON['star'])
        coins += pay + round(new * ECON['star'])
        t += SHOW_MIN
        # two Training runs
        for _ in range(2):
            role = ROLES[k % 3]
            k += 1
            runs[role] += HIT
            pay = round(ECON['run'] * HIT)
            while runs_for(level[role] + 1) <= runs[role]:
                level[role] += 1
                L = level[role]
                if L in TITLE_LEVELS:
                    earned['titles'] += TITLES[TITLE_LEVELS.index(L)]
                    pay += TITLES[TITLE_LEVELS.index(L)]
                elif L > TITLE_LEVELS[-1] and L % ENDLESS[0] == 0:
                    earned['titles'] += ENDLESS[1]
                    pay += ENDLESS[1]
            earned['run'] += round(ECON['run'] * HIT)
            coins += pay
            t += RUN_MIN
        for m in (60, 120, 300):
            if t >= m and m not in marks:
                marks[m] = coins
    print(f'whole closet ({CLOSET}) after {t:.0f} min, {coins / t:.1f} coins a minute')
    for m, c in sorted(marks.items()):
        print(f'  after {m:>3} min: {c:>5} coins, {100 * c / CLOSET:4.1f}% of the closet')
    print('  from:', {k: v for k, v in earned.items()}, '+ start', START)
    show = (ECON['fee'] + int(LISTENERS[0] * 1.25 * HIT // 100) * ECON['per100'], ECON['fee'] + int(LISTENERS[-1] * 1.25 * HIT // 100) * ECON['per100'])
    print(f'  a replayed show: {show[0]}-{show[1]} coins ({show[0] / SHOW_MIN:.0f}-{show[1] / SHOW_MIN:.0f} a minute); '
          f'a Training run: {round(ECON["run"] * HIT)} ({round(ECON["run"] * HIT) / RUN_MIN:.0f} a minute)')


main()
