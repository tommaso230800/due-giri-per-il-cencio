"""Legge mezzosangue.json e ricava i valori di confronto con il gioco."""
import json, os
D = json.load(open(os.path.join(os.path.dirname(__file__), 'mezzosangue.json')))

def withers_range_game():
    m = D['game']['model_withers_local_m']['value']; s = D['game']['scale_y_range']
    return m * s['min'], m * s['max']

def expected_gallop(v):
    """Lunghezza e frequenza attese a velocità v, interpolando i dati reali (purosangue) e scalando la lunghezza con l'altezza."""
    g = sorted(D['real']['gallop'], key=lambda r: r['speed_ms'])
    f = {r['speed_ms']: r.get('stride_frequency_hz', 1 / r['stride_s'] if 'stride_s' in r else r['speed_ms'] / r['stride_length_m']) for r in g}
    sp = sorted(f)
    # sotto i 16 m/s la frequenza cala poco: estrapolazione lineare prudente
    k = (f[sp[-1]] - f[sp[0]]) / (sp[-1] - sp[0])
    fr = f[sp[0]] + k * (v - sp[0])
    return v / fr, fr
