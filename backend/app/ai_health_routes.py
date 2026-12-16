from functools import lru_cache
from fastapi import APIRouter
from pydantic import BaseModel, Field
from .bms_routes import sample
import time

router = APIRouter(prefix="/ai-health", tags=["AI Battery Health Lab"])

class Inputs(BaseModel):
    cycles: int = Field(ge=0, le=3000)
    temperature_c: float = Field(ge=20, le=45)
    imbalance_mv: float = Field(ge=0, le=100)

@lru_cache(maxsize=1)
def train():
    import numpy as np
    from sklearn.linear_model import LinearRegression
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
    rng = np.random.default_rng(42)
    x = np.column_stack([rng.uniform(0,3000,1200),rng.uniform(20,45,1200),rng.uniform(0,100,1200)])
    y = 100 - .012*x[:,0] - .15*(x[:,1]-20) - .025*x[:,2] + rng.normal(0,.7,1200)
    a,b,c,d = train_test_split(x,y,test_size=.25,random_state=42)
    model = LinearRegression().fit(a,c)
    p = model.predict(b)
    return model, {"mae":float(mean_absolute_error(d,p)), "rmse":float(mean_squared_error(d,p)**.5), "r2":float(r2_score(d,p)), "test_samples":len(d)}

@router.post("/predict")
def predict(data: Inputs):
    model, metrics = train()
    def soh(cycles):
        return round(float(max(0,min(100,model.predict([[cycles,data.temperature_c,data.imbalance_mv]])[0]))),2)
    current = soh(data.cycles)
    end = next((c for c in range(data.cycles,3001) if soh(c)<=80),None)
    return {"source":"synthetic_training_only","soh_percent":current,"rul_cycles":None if end is None else end-data.cycles,
            "risk":"review" if current<=80 else "nominal_demo","metrics":metrics,
            "curve":[{"cycles":c,"soh":soh(c)} for c in range(0,3001,100)]}

@router.get("/bms-input")
def bms_input():
    s=sample(int(time.time()))
    return {"source":"simulation","temperature_c":max(c.temperature_c for c in s.cells),"imbalance_mv":s.imbalance_mv}
