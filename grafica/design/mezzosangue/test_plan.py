"""Confronta il cavallo del gioco con i dati reali. Uso: python3 -m mezzosangue.test_plan misure.json
misure.json: {"withers_m":[...], "gallop":[{"v":..,"freq":..,"duty":[..]}]} prodotto da tools/horsemeasure.py"""
import json, sys
from mezzosangue.plan import D, withers_range_game, expected_gallop

def check(meas):
    out = []
    lo, hi = withers_range_game(); r = D['real']['withers_height_m']
    out.append(('altezza al garrese nel gioco %.2f-%.2f m, reale %.2f-%.2f m' % (lo, hi, r['min'], r['max']), lo >= r['min'] - .02 and hi <= r['max'] + .02))
    tol = D['tolerance']
    for g in meas.get('gallop', []):
        sl, fr = expected_gallop(g['v'])
        ok_f = abs(g['freq'] - fr) / fr <= tol['frequency_rel']
        ok_l = abs(g['v'] / g['freq'] - sl) / sl <= tol['stride_length_rel']
        ok_d = all(tol['duty_factor'][0] <= d <= tol['duty_factor'][1] for d in g['duty'])
        out.append(('galoppo a %.1f m/s: frequenza %.2f (attesa %.2f), lunghezza %.2f m (attesa %.2f), appoggio %s' % (g['v'], g['freq'], fr, g['v'] / g['freq'], sl, g['duty']), ok_f and ok_l and ok_d))
    return out

if __name__ == '__main__':
    res = check(json.load(open(sys.argv[1])))
    for t, ok in res: print('OK  ' if ok else 'NO  ', t)
    sys.exit(0 if all(ok for _, ok in res) else 1)
