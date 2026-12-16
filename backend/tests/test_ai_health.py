from app.ai_health_routes import Inputs, predict

def test_prediction():
    r=predict(Inputs(cycles=800,temperature_c=30,imbalance_mv=40))
    assert r["source"]=="synthetic_training_only"
    assert 0<=r["soh_percent"]<=100
    assert r["metrics"]["test_samples"]==300
    assert r["metrics"]["rmse"]<2
    assert r["curve"][0]["soh"]>r["curve"][-1]["soh"]
