from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import math

app = FastAPI(title="Eigenvalue Calculator - Power Method")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#  Data හරිද කියලා check කරන ෆෝම් එකක්
class PowerMethodRequest(BaseModel):
    matrix: List[List[float]]
    initial_vector: List[float]
    max_iterations: Optional[int] = 100
    tolerance: Optional[float] = 1e-6

# Data හරිද කියලා check කරන ෆෝම් එකක්
class IterationStep(BaseModel):
    iteration: int
    vector: List[float]
    eigenvalue: float
    error: float

#  Power Method එකේ ප්‍රතිඵලය (result එක) මොන වගේද
#  කියලා හදුනාගන්න ෆෝම් එකක්.
class PowerMethodResponse(BaseModel):
    eigenvalue: float
    eigenvector: List[float]
    iterations: List[IterationStep]
    converged: bool #හරිද වැරදිද කියන status එක
    total_iterations: int

# Vector එකක් normalize කරන ශ්රිතයක්.
def normalize(v: np.ndarray) -> np.ndarray:
    """Normalize a vector by its infinity norm (max absolute value)."""
    norm = np.max(np.abs(v))
    if norm == 0:
        raise ValueError("Zero vector encountered during normalization.")
    return v / norm #vector එකේ හැම අගයක්ම norm එකෙන් බෙදනවා.

# Matrix එකක් සහ vector එකක් දුන්නාම, ඒ vector 
# එකට වඩාත්ම ගැලපෙන eigenvalue එක මේකෙන් හොයාගන්න පුළුවන්.
def rayleigh_quotient(A: np.ndarray, x: np.ndarray) -> float:
    """Compute eigenvalue using Rayleigh quotient: λ = (xᵀAx) / (xᵀx)"""
    numerator = float(x @ A @ x)
    denominator = float(x @ x)
    if denominator == 0:
        raise ValueError("Denominator in Rayleigh quotient is zero.")
    return numerator / denominator


def _all_finite(values: np.ndarray) -> bool:
    return bool(np.all(np.isfinite(values)))


@app.post("/power-method", response_model=PowerMethodResponse)
async def power_method(request: PowerMethodRequest):
    try:
        # Validate matrix
        A = np.array(request.matrix, dtype=float)
        n = A.shape[0]

        if A.ndim != 2 or A.shape[0] != A.shape[1] or n == 0:
            raise HTTPException(status_code=400, detail="Matrix must be a non-empty square matrix.")
        if not _all_finite(A):
            raise HTTPException(status_code=400, detail="Matrix values must be finite numbers.")
        if len(request.initial_vector) != n:
            raise HTTPException(
                status_code=400,
                detail=f"Initial vector length ({len(request.initial_vector)}) must match matrix size ({n})."
            )
#User එකෙන් එන data එක හරිද වැරදිද කියලා check කරලා, 
# වැරදි උනොත් පැහැදිලි error message එකක් return කරනවා.
        x = np.array(request.initial_vector, dtype=float)
        if not _all_finite(x):
            raise HTTPException(status_code=400, detail="Initial vector values must be finite numbers.")
        if np.all(x == 0):
            raise HTTPException(status_code=400, detail="Initial vector cannot be the zero vector.")

        max_iter = request.max_iterations or 100
        tol = request.tolerance or 1e-6
        if max_iter < 1:
            raise HTTPException(status_code=400, detail="max_iterations must be >= 1.")
        if tol <= 0:
            raise HTTPException(status_code=400, detail="tolerance must be > 0.")

        # Normalize initial vector
        x = normalize(x)

        iteration_log: List[IterationStep] = []
        prev_eigenvalue = None
        converged = False
        eigenvalue = 0.0

        for i in range(1, max_iter + 1):
            # Multiply A * x
            Ax = A @ x

            # Compute eigenvalue via Rayleigh quotient
            eigenvalue = rayleigh_quotient(A, x)

            # Normalize to get new eigenvector estimate
            x_new = normalize(Ax)

            if not np.isfinite(eigenvalue) or not _all_finite(x_new):
                raise ValueError("Numerical instability encountered (non-finite values).")

            # Compute error
            error = abs(eigenvalue - prev_eigenvalue) if prev_eigenvalue is not None else float("inf")

            iteration_log.append(IterationStep(
                iteration=i,
                vector=[round(float(v), 8) for v in x_new],
                eigenvalue=round(eigenvalue, 10),
                error=round(error, 10) if error != float("inf") else 999999.0
            ))

            # Check convergence
            if prev_eigenvalue is not None and error < tol:
                converged = True
                x = x_new
                break

            prev_eigenvalue = eigenvalue
            x = x_new

        # Final normalized eigenvector
        l2_norm = np.linalg.norm(x)
        if l2_norm == 0 or not math.isfinite(l2_norm):
            raise ValueError("Failed to compute a valid eigenvector norm.")
        eigenvector = x / l2_norm

        return PowerMethodResponse(
            eigenvalue=round(float(eigenvalue), 8),
            eigenvector=[round(float(v), 8) for v in eigenvector.tolist()],
            iterations=iteration_log,
            converged=converged,
            total_iterations=len(iteration_log)
        )
    except HTTPException:
        raise
    except (ValueError, FloatingPointError, OverflowError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 