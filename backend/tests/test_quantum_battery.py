from app.quantum_battery_routes import Scenario, optimize

def test_qaoa():
    r=optimize(Scenario(prices=[.2,.8,.4,.6],loads=[.3,.7,.2,.5]))
    assert sum(r["quantum_schedule"])==2
    assert r["classical_schedule"]==[1,0,1,0]
    assert r["gap"]>=0
    assert abs(sum(p["probability"] for p in r["probabilities"])-1)<1e-8
