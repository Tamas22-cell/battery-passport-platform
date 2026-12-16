from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Annotated
from itertools import product
from math import pi

router=APIRouter(prefix="/quantum-battery",tags=["Quantum Battery Optimization"])
Cost=Annotated[float,Field(ge=0,le=1)]
class Scenario(BaseModel):
    prices: list[Cost]=Field(min_length=4,max_length=4)
    loads: list[Cost]=Field(min_length=4,max_length=4)

@router.post("/optimize")
def optimize(data: Scenario):
    from qiskit import QuantumCircuit
    from qiskit.quantum_info import Statevector
    import numpy as np
    costs=[p+.5*l for p,l in zip(data.prices,data.loads)]
    states=list(product([0,1],repeat=4))
    def energy(x):
        return sum(c*b for c,b in zip(costs,x))+4*(sum(x)-2)**2
    energies=np.array([energy([(i>>j)&1 for j in range(4)]) for i in range(16)])
    best=None
    for gamma in np.linspace(0,2*pi,17):
        for beta in np.linspace(0,pi,13):
            qc=QuantumCircuit(4)
            qc.h(range(4))
            for j,c in enumerate(costs):
                qc.rz(float(gamma*(4*3-c)),j)
            for j in range(4):
                for k in range(j+1,4):
                    qc.rzz(float(4*gamma),j,k)
            for j in range(4):
                qc.rx(float(2*beta),j)
            probs=Statevector.from_instruction(qc).probabilities()
            expected=float(probs@energies)
            if best is None or expected<best[0]:
                best=(expected,probs,float(gamma),float(beta))
    feasible=[i for i in range(16) if i.bit_count()==2]
    selected=max(feasible,key=lambda i:best[1][i])
    x=[(selected>>j)&1 for j in range(4)]
    classical=min((s for s in states if sum(s)==2),key=energy)
    return {"source":"statevector_simulation","qubits":4,"depth_p":1,"quantum_schedule":x,
            "classical_schedule":list(classical),"quantum_cost":energy(x),"classical_cost":energy(classical),
            "gap":round(energy(x)-energy(classical),8),"feasible_probability":float(sum(best[1][i] for i in feasible)),
            "expected_penalized_cost":best[0],"gamma":best[2],"beta":best[3],
            "probabilities":[{"bits":"".join(str((i>>j)&1) for j in range(4)),"probability":float(best[1][i])} for i in range(16)]}
