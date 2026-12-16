from app.bms_routes import sample

def test_sample():
    s = sample(1700000000)
    assert s.source == "simulation"
    assert len(s.cells) == 12
    assert 0 <= s.soc_percent <= 100
    assert abs(s.pack_voltage_v - sum(c.voltage_v for c in s.cells)) < .001
    assert abs(s.power_kw - s.pack_voltage_v*s.current_a/1000) < .001
    assert all(3.5 < c.voltage_v < 3.8 for c in s.cells)
    assert s == sample(1700000000)
