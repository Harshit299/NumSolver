from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import math
import re
import uvicorn
from scipy.integrate import quad
import sympy as sp
import numpy as np
from sympy import symbols, lambdify, sympify, SympifyError
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application

app = FastAPI()

# Allow CORS from all origins (for development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change this to the actual domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Bisection Method Models
class BisectionInput(BaseModel):
    functionStr: str
    a: float
    b: float
    tol: float
    maxIter: int

class RootRequest(BaseModel):
    functionStr: str
    rootBounds: List[float]  # [a, b] for specific root
    tol: float
    maxIter: int

# Gauss Elimination Models - Updated to match frontend expectations
class GaussEliminationInput(BaseModel):
    matrixA: List[List[float]]  # Coefficient matrix A (matches frontend)
    vectorB: List[float]        # RHS vector b (matches frontend)
    tolerance: float            # Tolerance for near-zero pivots

# Gauss Jordan Models - Updated to match frontend expectations
class GaussJordanInput(BaseModel):
    matrixA: List[List[float]]  # Coefficient matrix A (matches frontend)
    vectorB: List[float]        # RHS vector b (matches frontend)
    tolerance: float            # Tolerance for near-zero pivots

# Gauss-Seidel Models
class GaussSeidelInput(BaseModel):
    matrixA: List[List[float]]  # Coefficient matrix A
    vectorB: List[float]        # RHS vector b
    initialGuess: List[float]   # Initial guess values
    tolerance: float            # Convergence tolerance
    maxIterations: int          # Maximum number of iterations

# LU Decomposition Model
class LUDecompositionInput(BaseModel):
    matrixA: List[List[float]]
    vectorB: List[float]
    tolerance: float

class MatrixRequest(BaseModel):
    matrixA: List[List[float]]
    matrixB: List[List[float]]

class MatrixResponse(BaseModel):
    result: List[List[float]]
    message: str

class DeterminantRequest(BaseModel):
    matrix: List[List[float]]

class DeterminantResponse(BaseModel):
    determinant: float
    steps: List[str]
    message: str

class FunctionInput(BaseModel):
    function: str
    point: float
    step_size: Optional[float] = 0.0001
    method: Optional[str] = "central"  # central, forward, backward

class DerivativeResponse(BaseModel):
    derivative: float
    function_value: float
    point: float
    step_size: float
    method: str
    analytical_derivative: Optional[float] = None
    success: bool
    message: str

class NewtonRequest(BaseModel):
    function: str
    interval_start: float
    interval_end: float
    tolerance: float = 1e-6
    max_iterations: int = 100

class NewtonResponse(BaseModel):
    roots: List[float]
    count: int
    message: str



def preprocess_function(func_str):
    func_str = func_str.lower().replace('^', '**')
    func_str = re.sub(r'log\(([^)]+)\)', r'log(\1, 10)', func_str)
    func_str = re.sub(r'sec\(([^)]+)\)', r'1/cos(\1)', func_str)
    func_str = re.sub(r'cot\(([^)]+)\)', r'1/tan(\1)', func_str)
    func_str = re.sub(r'csc\(([^)]+)\)', r'1/sin(\1)', func_str)
    return func_str

def parse_function(func_str):
    x = sp.symbols('x')
    expr = sp.sympify(func_str)
    derivative = sp.diff(expr, x)
    return expr, derivative

def evaluate_expression(expr, x_val):
    x = sp.symbols('x')
    return float(expr.evalf(subs={x: x_val}))

def find_sign_change_intervals(expr, a, b, steps=2000):
    intervals = []
    step_size = (b - a) / steps
    x = a
    for _ in range(steps):
        x1 = x
        x2 = x + step_size
        if x2 > b:
            break
        f1 = evaluate_expression(expr, x1)
        f2 = evaluate_expression(expr, x2)
        if f1 * f2 < 0:
            intervals.append((x1, x2))
        x += step_size
    return intervals

def newton_raphson(expr, derivative, x0, tol, max_iter):
    for _ in range(max_iter):
        fx = evaluate_expression(expr, x0)
        dfx = evaluate_expression(derivative, x0)
        if abs(dfx) < 1e-10:
            raise ZeroDivisionError("Derivative too small")
        x1 = x0 - fx / dfx
        if abs(x1 - x0) < tol:
            return x1
        x0 = x1
    raise ValueError("Did not converge")




@app.post("/newton-raphson", response_model=NewtonResponse)
async def find_roots(request: NewtonRequest):
    try:
        func_str = preprocess_function(request.function)
        expr, derivative = parse_function(func_str)

        intervals = find_sign_change_intervals(expr, request.interval_start, request.interval_end)
        if not intervals:
            return NewtonResponse(roots=[], count=0, message="No sign change found. No real roots detected.")

        roots = []
        for (x1, x2) in intervals:
            x0 = (x1 + x2) / 2
            try:
                root = newton_raphson(expr, derivative, x0, request.tolerance, request.max_iterations)
                if not any(abs(root - r) < request.tolerance for r in roots):
                    roots.append(root)
            except Exception:
                continue

        return NewtonResponse(roots=roots, count=len(roots), message=f"Found {len(roots)} roots.")

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/")
async def root():
    return {"message": "Newton-Raphson API is running."}



# ====================================================================
# *********************** Bisection Method Functions *****************
# ====================================================================

def find_sign_changes(func, a, b, num_points=3000):
    """Find intervals where function changes sign"""
    x_vals = np.linspace(a, b, num_points)
    sign_changes = []
    
    try:
        y_vals = [func(x) for x in x_vals]
        
        for i in range(len(y_vals) - 1):
            if y_vals[i] * y_vals[i + 1] < 0:  # Sign change detected
                # Refine the interval
                left = x_vals[i]
                right = x_vals[i + 1]
                sign_changes.append([left, right])
        
        # Merge overlapping intervals and remove duplicates
        merged = []
        for interval in sign_changes:
            if not merged or interval[0] > merged[-1][1]:
                merged.append(interval)
            else:
                merged[-1][1] = max(merged[-1][1], interval[1])
        
        return merged
    except:
        return []


# ====================================================================
# *********************** actual logic of bisection method ***********
# ====================================================================

def bisection_method(func, a, b, tol, max_iter):
    """Perform bisection method and return iterations"""
    if func(a) * func(b) > 0:
        return None

    iterations = []
    prev_c = None

    for i in range(1, max_iter + 1):
        c = (a + b) / 2.0
        fc = func(c)
        fa = func(a)

        abs_error = abs(fc)
        approx_error = abs(c - prev_c) if prev_c is not None else None

        # Compute additional errors
        abs_rel_error = (abs(c - prev_c) / abs(c)) if prev_c is not None and c != 0 else None
        percent_rel_error = (abs_rel_error * 100) if abs_rel_error is not None else None

        iterations.append({
            "iteration": i,
            "a": a,
            "b": b,
            "c": c,
            "f(c)": fc,
            "abs_error": abs_error,
            "approx_error": approx_error,
            "abs_relative_error": abs_rel_error,
            "percent_relative_error": percent_rel_error
        })

        if abs(fc) < tol or abs(b - a) / 2 < tol:
            break

        if fa * fc < 0:
            b = c
        else:
            a = c

        prev_c = c

    return {"iterations": iterations, "root": c}


# ====================================================================
# ***************** logic for gauss elimination **********************
# ====================================================================

def gauss_elimination_with_steps(A, b, tol):
    """Perform Gauss elimination with detailed step tracking"""
    n = len(b)
    steps = []
    
    # Create augmented matrix
    augmented = []
    for i in range(n):
        augmented.append(A[i][:] + [b[i]])  # Deep copy with RHS
    
    # Add initial matrix step
    steps.append({
        "title": "Initial Augmented Matrix [A|b]",
        "description": "Starting with the augmented matrix containing coefficients and constants",
        "matrix": [row[:] for row in augmented]
    })

    try:
        # Forward Elimination
        for i in range(n):
            # Pivoting: Find the row with maximum absolute value in column i
            max_row = i
            for k in range(i + 1, n):
                if abs(augmented[k][i]) > abs(augmented[max_row][i]):
                    max_row = k
            
            # Swap rows if needed
            if max_row != i:
                augmented[i], augmented[max_row] = augmented[max_row], augmented[i]
                steps.append({
                    "title": f"Row Swapping - Step {len(steps)}",
                    "description": f"Swapping row {i+1} with row {max_row+1} for better numerical stability (partial pivoting)",
                    "matrix": [row[:] for row in augmented]
                })

            # Check for zero or near-zero pivot
            pivot = augmented[i][i]
            if abs(pivot) < tol:
                return {
                    "error": f"Zero or near-zero pivot encountered at position ({i+1},{i+1})! The system may be singular or ill-conditioned. Pivot value: {pivot:.2e}",
                    "steps": steps
                }

            # Eliminate column
            for j in range(i + 1, n):
                if abs(augmented[j][i]) > tol:  # Skip if already zero
                    ratio = augmented[j][i] / pivot
                    
                    # Perform row operation
                    for k in range(i, n + 1):
                        augmented[j][k] -= ratio * augmented[i][k]
                    
                    steps.append({
                        "title": f"Forward Elimination - Step {len(steps)}",
                        "description": f"R{j+1} = R{j+1} - ({ratio:.4f}) × R{i+1}",
                        "matrix": [row[:] for row in augmented]
                    })

        # Add upper triangular matrix step
        steps.append({
            "title": "Upper Triangular Matrix",
            "description": "Forward elimination completed. Matrix is now in upper triangular form.",
            "matrix": [row[:] for row in augmented]
        })

        # Backward Substitution
        x = [0.0] * n
        
        # Start back substitution
        steps.append({
            "title": "Back Substitution Begins",
            "description": "Starting back substitution to find the solution vector",
            "matrix": [row[:] for row in augmented]
        })
        
        for i in range(n - 1, -1, -1):
            x[i] = augmented[i][n]
            substitution_terms = []
            
            for j in range(i + 1, n):
                x[i] -= augmented[i][j] * x[j]
                substitution_terms.append(f"{augmented[i][j]:.4f} × {x[j]:.4f}")
            
            if abs(augmented[i][i]) < tol:
                return {
                    "error": f"Zero or near-zero diagonal element during back-substitution at position ({i+1},{i+1})!",
                    "steps": steps
                }
            
            x[i] /= augmented[i][i]
            
            # Create description for back substitution step
            if substitution_terms:
                substitution_str = " - " + " - ".join(substitution_terms)
            else:
                substitution_str = ""
            
            description = f"x{i+1} = ({augmented[i][n]:.4f}{substitution_str}) / {augmented[i][i]:.4f} = {x[i]:.6f}"
            
            steps.append({
                "title": f"Back Substitution - x{i+1}",
                "description": description,
                "matrix": [row[:] for row in augmented]
            })

        # Final solution step
        solution_display = []
        for i in range(n):
            solution_display.append([f"x{i+1} = {x[i]:.6f}"])
        
        steps.append({
            "title": "Final Solution",
            "description": "Back substitution completed.",
            "matrix": solution_display
        })

        return {
            "solution": x,
            "steps": steps
        }

    except Exception as e:
        return {
            "error": f"Error during Gauss elimination: {str(e)}",
            "steps": steps
        }

# =======================================================================
# ******************** logic for gauss jordan method ********************
# =======================================================================

def gauss_jordan_with_steps(A, b, tol):
    """Perform Gauss-Jordan elimination with detailed step tracking"""
    n = len(b)
    steps = []
    
    # Create augmented matrix
    augmented = []
    for i in range(n):
        augmented.append(A[i][:] + [b[i]])  # Deep copy with RHS
    
    # Add initial matrix step
    steps.append({
        "title": "Initial Augmented Matrix [A|b]",
        "description": "Starting with the augmented matrix containing coefficients and constants",
        "matrix": [row[:] for row in augmented]
    })

    try:
        # Gauss-Jordan elimination: Make diagonal elements 1 and all other elements in each column 0
        for i in range(n):
            # Pivoting: Find the row with maximum absolute value in column i
            max_row = i
            for k in range(i + 1, n):
                if abs(augmented[k][i]) > abs(augmented[max_row][i]):
                    max_row = k
            
            # Swap rows if needed
            if max_row != i:
                augmented[i], augmented[max_row] = augmented[max_row], augmented[i]
                steps.append({
                    "title": f"Row Swapping - Step {len(steps)}",
                    "description": f"Swapping row {i+1} with row {max_row+1} for better numerical stability (partial pivoting)",
                    "matrix": [row[:] for row in augmented]
                })

            # Check for zero or near-zero pivot
            pivot = augmented[i][i]
            if abs(pivot) < tol:
                # Check for consistency
                consistency_result = check_consistency(augmented, n, tol)
                if consistency_result == 2:
                    return {
                        "error": "The system has infinite solutions.",
                        "steps": steps
                    }
                elif consistency_result == 3:
                    return {
                        "error": "The system has no solution (inconsistent).",
                        "steps": steps
                    }
                else:
                    return {
                        "error": f"Zero or near-zero pivot encountered at position ({i+1},{i+1})! The system may be singular or ill-conditioned. Pivot value: {pivot:.2e}",
                        "steps": steps
                    }

            # Make diagonal element 1 (normalize the pivot row)
            if abs(pivot - 1.0) > tol:  # Only normalize if not already 1
                for k in range(n + 1):
                    augmented[i][k] /= pivot
                
                steps.append({
                    "title": f"Normalize Pivot Row - Step {len(steps)}",
                    "description": f"R{i+1} = R{i+1} / {pivot:.4f} (making diagonal element = 1)",
                    "matrix": [row[:] for row in augmented]
                })

            # Eliminate all other elements in column i (both above and below the pivot)
            for j in range(n):
                if i != j and abs(augmented[j][i]) > tol:  # Skip if same row or already zero
                    ratio = augmented[j][i]
                    
                    # Perform row operation
                    for k in range(n + 1):
                        augmented[j][k] -= ratio * augmented[i][k]
                    
                    steps.append({
                        "title": f"Eliminate Column {i+1} - Step {len(steps)}",
                        "description": f"R{j+1} = R{j+1} - ({ratio:.4f}) × R{i+1}",
                        "matrix": [row[:] for row in augmented]
                    })

        # Add reduced row echelon form step
        steps.append({
            "title": "Reduced Row Echelon Form (RREF)",
            "description": "Gauss-Jordan elimination completed. Matrix is now in reduced row echelon form.",
            "matrix": [row[:] for row in augmented]
        })

        # Extract solution directly from the augmented matrix
        x = [0.0] * n
        
        # Check if we have a valid solution
        for i in range(n):
            # Check if diagonal element is 1 (or close to 1)
            if abs(augmented[i][i] - 1.0) > tol:
                return {
                    "error": f"Invalid solution state at position ({i+1},{i+1}). Expected 1, got {augmented[i][i]:.6f}",
                    "steps": steps
                }
            
            # Solution is directly available from the last column
            x[i] = augmented[i][n]

        # Add solution extraction step
        solution_steps = []
        for i in range(n):
            solution_steps.append([f"x{i+1} = {x[i]:.6f}"])
        
        steps.append({
            "title": "Extract Solution",
            "description": "Solution can be directly read from the reduced row echelon form",
            "matrix": solution_steps
        })

        # Final solution step
        steps.append({
            "title": "Final Solution",
            "description": "Gauss-Jordan elimination completed successfully. Solution found.",
            "matrix": [[f"x{i+1} = {x[i]:.6f}"] for i in range(n)]
        })

        return {
            "solution": x,
            "steps": steps
        }

    except Exception as e:
        return {
            "error": f"Error during Gauss-Jordan elimination: {str(e)}",
            "steps": steps
        }

# ===================================================================
# *************** checking consistency of equations *****************
# ===================================================================

def check_consistency(augmented, n, tol):
    """Check for consistency of the system"""
    for i in range(n):
        # Check if all coefficients in a row are zero but constant is non-zero
        row_sum = sum(abs(augmented[i][j]) for j in range(n))
        if row_sum < tol and abs(augmented[i][n]) >= tol:
            return 3  # No solution (inconsistent)
        elif row_sum < tol and abs(augmented[i][n]) < tol:
            return 2  # Infinite solutions
    return 0  # Unique solution (consistent)


# ============================================================================
# ************** checking diagonal dominance of matrix for gauss seidel ****
# ============================================================================

def is_diagonally_dominant(A):
    """Check if matrix is diagonally dominant"""
    n = len(A)
    for i in range(n):
        diag = abs(A[i][i])
        off_diag_sum = sum(abs(A[i][j]) for j in range(n) if j != i)
        if diag <= off_diag_sum:  # Use <= for strict diagonal dominance
            return False
    return True


# ====================================================================
# ******************** logic for gauss seidel method *****************
# ====================================================================

def gauss_seidel_with_steps(A, b, x0, tol, max_iter):
    """Perform Gauss-Seidel method with detailed step tracking"""
    n = len(A)
    x = x0[:]
    steps = []
    iterations = []
    
    # Check diagonal dominance
    is_dominant = is_diagonally_dominant(A)

    if not is_dominant:
        return {
            "error": "Matrix is NOT diagonally dominant - Please enter a diagonally dominant matrix.",
            "steps": steps
        }

    # Add initial setup step
    steps.append({
        "title": "Initial Setup",
        "description": f"Starting Gauss-Seidel method with initial guess: {[f'x{i+1} = {val:.6f}' for i, val in enumerate(x0)]}",
        "matrix": [[f"x{i+1}_initial = {val:.6f}"] for i, val in enumerate(x0)],
        "isDiagonallyDominant": is_dominant,
        "convergenceNote": "Matrix is diagonally dominant - convergence is guaranteed" if is_dominant else "WARNING: Matrix is NOT diagonally dominant - Please enter a diagonally dominant matrix."
    })
    
    # Show the system of equations
    equation_display = []
    for i in range(n):
        equation_parts = []
        for j in range(n):
            coeff = A[i][j]
            if j == 0:
                equation_parts.append(f"{coeff:.4f}x{j+1}")
            else:
                sign = "+" if coeff >= 0 else "-"
                equation_parts.append(f" {sign} {abs(coeff):.4f}x{j+1}")
        equation_str = "".join(equation_parts) + f" = {b[i]:.4f}"
        equation_display.append([equation_str])
    
    steps.append({
        "title": "System of Equations",
        "description": "The system of linear equations to be solved",
        "matrix": equation_display
    })
    
    try:
        # Check for zero diagonal elements
        for i in range(n):
            if abs(A[i][i]) < 1e-12:
                return {
                    "error": f"Zero diagonal element at position ({i+1},{i+1}). Gauss-Seidel method cannot proceed.",
                    "steps": steps
                }
        
        # Gauss-Seidel iterations
        for iteration in range(1, max_iter + 1):
            x_old = x[:]
            iteration_details = []
            
            # Perform one iteration
            for i in range(n):
                # Calculate sum of known terms (already updated values)
                sum1 = sum(A[i][j] * x[j] for j in range(i))
                # Calculate sum of old values (not yet updated in this iteration)
                sum2 = sum(A[i][j] * x_old[j] for j in range(i + 1, n))
                
                # Update x[i]
                old_xi = x[i]
                x[i] = (b[i] - sum1 - sum2) / A[i][i]
                
                # Create detailed calculation string
                sum1_str = " - ".join([f"{A[i][j]:.4f}×{x[j]:.6f}" for j in range(i)]) if i > 0 else "0"
                sum2_str = " - ".join([f"{A[i][j]:.4f}×{x_old[j]:.6f}" for j in range(i + 1, n)]) if i + 1 < n else "0"
                
                if sum1_str == "0" and sum2_str == "0":
                    calc_str = f"x{i+1} = {b[i]:.4f} / {A[i][i]:.4f} = {x[i]:.6f}"
                elif sum1_str == "0":
                    calc_str = f"x{i+1} = ({b[i]:.4f} - ({sum2_str})) / {A[i][i]:.4f} = {x[i]:.6f}"
                elif sum2_str == "0":
                    calc_str = f"x{i+1} = ({b[i]:.4f} - ({sum1_str})) / {A[i][i]:.4f} = {x[i]:.6f}"
                else:
                    calc_str = f"x{i+1} = ({b[i]:.4f} - ({sum1_str}) - ({sum2_str})) / {A[i][i]:.4f} = {x[i]:.6f}"
                
                iteration_details.append(calc_str)
            
            # Calculate errors
            absolute_errors = [abs(x[i] - x_old[i]) for i in range(n)]
            relative_errors = [abs(x[i] - x_old[i]) / abs(x[i]) if abs(x[i]) > 1e-12 else 0 for i in range(n)]
            max_absolute_error = max(absolute_errors)
            max_relative_error = max(relative_errors)
            
            # Store iteration data
            iteration_data = {
                "iteration": iteration,
                "values": x[:],
                "old_values": x_old[:],
                "absolute_errors": absolute_errors,
                "relative_errors": relative_errors,
                "max_absolute_error": max_absolute_error,
                "max_relative_error": max_relative_error,
                "converged": max_absolute_error < tol
            }
            iterations.append(iteration_data)
            
            # Add step
            step_matrix = []
            for i, detail in enumerate(iteration_details):
                step_matrix.append([detail])
            
            # Add current values
            step_matrix.append([f"Current values: {[f'x{i+1} = {val:.6f}' for i, val in enumerate(x)]}"])
            step_matrix.append([f"Max absolute error: {max_absolute_error:.2e}"])
            step_matrix.append([f"Converged: {'Yes' if max_absolute_error < tol else 'No'}"])
            
            steps.append({
                "title": f"Iteration {iteration}",
                "description": f"Gauss-Seidel iteration {iteration} - updating each variable using the most recent values",
                "matrix": step_matrix
            })
            
            # Check convergence
            if max_absolute_error < tol:
                steps.append({
                    "title": "Convergence Achieved",
                    "description": f"Solution converged after {iteration} iterations with tolerance {tol:.2e}",
                    "matrix": [[f"x{i+1} = {val:.6f}"] for i, val in enumerate(x)]
                })
                
                return {
                    "solution": x,
                    "steps": steps,
                    "iterations": iterations,
                    "converged": True,
                    "totalIterations": iteration,
                    "finalError": max_absolute_error,
                    "isDiagonallyDominant": is_dominant
                }
        
        # Max iterations reached
        steps.append({
            "title": "Maximum Iterations Reached",
            "description": f"Reached maximum iterations ({max_iter}) without full convergence. Final error: {max_absolute_error:.2e}",
            "matrix": [[f"x{i+1} = {val:.6f}"] for i, val in enumerate(x)]
        })
        
        return {
            "solution": x,
            "steps": steps,
            "iterations": iterations,
            "converged": False,
            "totalIterations": max_iter,
            "finalError": max_absolute_error,
            "isDiagonallyDominant": is_dominant,
            "warning": "Solution may not be accurate due to non-convergence"
        }
        
    except Exception as e:
        return {
            "error": f"Error during Gauss-Seidel method: {str(e)}",
            "steps": steps
        }
    
# ===================================================================
# ******************** logic for lu decomposition method ************
# ===================================================================

def lu_decomposition_with_steps(A, b, tol):
    """Perform LU decomposition with detailed step tracking using Doolittle's method"""
    n = len(b)
    steps = []
    
    # Initialize L and U matrices
    L = [[0.0]*n for _ in range(n)]
    U = [[0.0]*n for _ in range(n)]
    
    # Add initial matrix step
    steps.append({
        "title": "Initial Matrix A",
        "description": "Starting matrix A to be decomposed into L and U matrices using Doolittle's method",
        "matrix": [row[:] for row in A]
    })

    try:
        # LU Decomposition using Doolittle's method
        for i in range(n):
            # Upper Triangular Matrix U
            for k in range(i, n):
                sum_lu = sum(L[i][j] * U[j][k] for j in range(i))
                U[i][k] = A[i][k] - sum_lu
                
            # Check for zero or near-zero pivot
            if abs(U[i][i]) < tol:
                return {
                    "error": f"Zero or near-zero pivot encountered at U[{i+1}][{i+1}]! The matrix may be singular. Pivot value: {U[i][i]:.2e}",
                    "steps": steps
                }
            
            # Lower Triangular Matrix L
            for k in range(i, n):
                if i == k:
                    L[i][i] = 1.0  # Diagonal elements of L are 1 in Doolittle's method
                else:
                    sum_lu = sum(L[k][j] * U[j][i] for j in range(i))
                    L[k][i] = (A[k][i] - sum_lu) / U[i][i]
            
            # Add step showing current state of L and U
            steps.append({
                "title": f"LU Decomposition - Step {i+1}",
                "description": f"Computed row {i+1} of U and column {i+1} of L",
                "matrix": {
                    "L": [row[:] for row in L],
                    "U": [row[:] for row in U]
                }
            })

        # Display final L and U matrices
        steps.append({
            "title": "LU Decomposition Complete",
            "description": "Matrix A successfully decomposed into lower triangular matrix L and upper triangular matrix U",
            "matrix": {
                "L": [row[:] for row in L],
                "U": [row[:] for row in U]
            }
        })

        # Forward Substitution: Solve L*y = b
        y = [0.0] * n
        steps.append({
            "title": "Forward Substitution Begins",
            "description": "Solving L·y = b using forward substitution",
            "matrix": [row[:] for row in L]
        })
        
        for i in range(n):
            sum_ly = sum(L[i][j] * y[j] for j in range(i))
            y[i] = b[i] - sum_ly
            
            # Create description for forward substitution step
            if i == 0:
                description = f"y{i+1} = b{i+1} = {y[i]:.6f}"
            else:
                terms = []
                for j in range(i):
                    if abs(L[i][j]) > tol:
                        terms.append(f"{L[i][j]:.4f} × {y[j]:.4f}")
                terms_str = " - ".join(terms) if terms else "0"
                description = f"y{i+1} = b{i+1} - ({terms_str}) = {b[i]:.4f} - {sum_ly:.4f} = {y[i]:.6f}"
            
            steps.append({
                "title": f"Forward Substitution - y{i+1}",
                "description": description,
                "matrix": [[f"y{j+1} = {y[j]:.6f}"] for j in range(i+1)]
            })

        # Backward Substitution: Solve U*x = y
        x = [0.0] * n
        steps.append({
            "title": "Backward Substitution Begins",
            "description": "Solving U·x = y using backward substitution",
            "matrix": [row[:] for row in U]
        })
        
        for i in range(n - 1, -1, -1):
            sum_ux = sum(U[i][j] * x[j] for j in range(i + 1, n))
            
            if abs(U[i][i]) < tol:
                return {
                    "error": f"Zero or near-zero diagonal element during back-substitution at U[{i+1}][{i+1}]!",
                    "steps": steps
                }
            
            x[i] = (y[i] - sum_ux) / U[i][i]
            
            # Create description for backward substitution step
            if i == n - 1:
                description = f"x{i+1} = y{i+1} / U{i+1}{i+1} = {y[i]:.4f} / {U[i][i]:.4f} = {x[i]:.6f}"
            else:
                terms = []
                for j in range(i + 1, n):
                    if abs(U[i][j]) > tol:
                        terms.append(f"{U[i][j]:.4f} × {x[j]:.4f}")
                terms_str = " - ".join(terms) if terms else "0"
                description = f"x{i+1} = (y{i+1} - ({terms_str})) / U{i+1}{i+1} = ({y[i]:.4f} - {sum_ux:.4f}) / {U[i][i]:.4f} = {x[i]:.6f}"
            
            steps.append({
                "title": f"Backward Substitution - x{i+1}",
                "description": description,
                "matrix": [[f"x{j+1} = {x[j]:.6f}"] for j in range(i, n)]
            })

        # Final solution step
        solution_display = []
        for i in range(n):
            solution_display.append([f"x{i+1} = {x[i]:.6f}"])
        
        steps.append({
            "title": "Final Solution",
            "description": "LU decomposition method completed successfully. Solution found.",
            "matrix": solution_display
        })

        return {
            "solution": x,
            "steps": steps,
            "L_matrix": L,
            "U_matrix": U
        }

    except Exception as e:
        return {
            "error": f"Error during LU decomposition: {str(e)}",
            "steps": steps
        }
    

def safe_eval_function(func_str: str, x_val: float) -> float:
    """Safely evaluate a mathematical function string at a given point"""
    try:
        # Define the symbol
        x = symbols('x')
        
        # Parse the function string
        # Replace common notation
        func_str = func_str.replace('^', '**')
        func_str = func_str.replace('ln', 'log')
        
        # Convert to sympy expression
        expr = sympify(func_str)
        
        # Convert to numpy function for evaluation
        func = lambdify(x, expr, modules=['numpy'])
        
        # Evaluate at the point
        result = float(func(x_val))
        
        if not np.isfinite(result):
            raise ValueError("Function evaluation resulted in infinity or NaN")
            
        return result
        
    except (SympifyError, ValueError, TypeError, ZeroDivisionError) as e:
        raise ValueError(f"Error evaluating function: {str(e)}")

def central_difference(func_str: str, x: float, h: float) -> float:
    """Calculate derivative using central difference method"""
    try:
        f_plus = safe_eval_function(func_str, x + h)
        f_minus = safe_eval_function(func_str, x - h)
        return (f_plus - f_minus) / (2 * h)
    except Exception as e:
        raise ValueError(f"Error in central difference calculation: {str(e)}")

def forward_difference(func_str: str, x: float, h: float) -> float:
    """Calculate derivative using forward difference method"""
    try:
        f_plus = safe_eval_function(func_str, x + h)
        f_x = safe_eval_function(func_str, x)
        return (f_plus - f_x) / h
    except Exception as e:
        raise ValueError(f"Error in forward difference calculation: {str(e)}")

def backward_difference(func_str: str, x: float, h: float) -> float:
    """Calculate derivative using backward difference method"""
    try:
        f_x = safe_eval_function(func_str, x)
        f_minus = safe_eval_function(func_str, x - h)
        return (f_x - f_minus) / h
    except Exception as e:
        raise ValueError(f"Error in backward difference calculation: {str(e)}")

def analytical_derivative(func_str: str, x_val: float) -> Optional[float]:
    """Calculate analytical derivative if possible"""
    try:
        x = symbols('x')
        func_str = func_str.replace('^', '**')
        func_str = func_str.replace('ln', 'log')
        
        expr = sympify(func_str)
        derivative_expr = sp.diff(expr, x)
        
        # Convert to numerical function
        derivative_func = lambdify(x, derivative_expr, modules=['numpy'])
        result = float(derivative_func(x_val))
        
        if np.isfinite(result):
            return result
        else:
            return None
            
    except Exception:
        return None

# ==============================================================
# **************** Bisection Method Endpoints ******************
# ==============================================================

@app.post("/bisection")
async def bisection_find_roots(input_data: BisectionInput):
    x = sp.symbols('x')
    try:
        # Replace log with log(x, 10) for base-10 and ^ with **
        modified_func = input_data.functionStr.replace('^', '**')
        # Replace log(x) with log(x, 10) for base-10 logarithm
        import re
        modified_func = re.sub(r'log\(([^)]+)\)', r'log(\1, 10)', modified_func)
        func_expr = sp.sympify(modified_func)
        f = sp.lambdify(x, func_expr, modules=['math'])
    except Exception as e:
        return {"error": f"Invalid function: {str(e)}"}

    a = input_data.a
    b = input_data.b
    tol = input_data.tol
    max_iter = input_data.maxIter

    # Find all intervals with sign changes
    sign_change_intervals = find_sign_changes(f, a, b)
    
    # Validate bounds before proceeding
    if a >= b:
        return {"error": "Invalid bounds: 'a' must be less than 'b'."}

    # Find all intervals with sign changes
    sign_change_intervals = find_sign_changes(f, a, b)
    
    if not sign_change_intervals:
        return {"error": "No sign changes found in the given interval. No roots can be found using bisection method."}
    
    # Find approximate roots for each interval
    roots_info = []
    for i, (left, right) in enumerate(sign_change_intervals):
        try:
            # Perform a quick bisection to find approximate root
            temp_a, temp_b = left, right
            for _ in range(20):  # Quick approximation
                c = (temp_a + temp_b) / 2
                if f(temp_a) * f(c) < 0:
                    temp_b = c
                else:
                    temp_a = c
            
            approx_root = (temp_a + temp_b) / 2
            roots_info.append({
                "rootId": i + 1,
                "bounds": [left, right],
                "approximateRoot": approx_root,
                "functionValue": f(approx_root)
            })
        except:
            continue
    
    return {
        "roots": roots_info,
        "totalRoots": len(roots_info)
    }


@app.post("/bisection-detailed")
async def bisection_detailed(input_data: RootRequest):
    x = sp.symbols('x')
    try:
        # Replace log with log(x, 10) for base-10 and ^ with **
        modified_func = input_data.functionStr.replace('^', '**')
        # Replace log(x) with log(x, 10) for base-10 logarithm
        import re
        modified_func = re.sub(r'log\(([^)]+)\)', r'log(\1, 10)', modified_func)
        func_expr = sp.sympify(modified_func)
        f = sp.lambdify(x, func_expr, modules=['math'])
    except Exception as e:
        return {"error": f"Invalid function: {str(e)}"}

    a, b = input_data.rootBounds
    tol = input_data.tol
    max_iter = input_data.maxIter

    result = bisection_method(f, a, b, tol, max_iter)
    
    if result is None:
        return {"error": "Function has the same sign at both endpoints. Bisection cannot proceed."}
    
    return result

# ==============================================================
# **************** gauss elimination endpoint ******************
# ==============================================================

@app.post("/gauss-elimination")
async def gauss_elimination_solve(input_data: GaussEliminationInput):
    """
    Solve a system of linear equations using Gauss elimination method
    Endpoint matches the frontend's expected request/response format
    """
    try:
        # Validate input dimensions
        n = len(input_data.vectorB)
        if len(input_data.matrixA) != n:
            return {
                "error": "Matrix dimensions mismatch: number of rows must equal number of constants"
            }
        
        for i, row in enumerate(input_data.matrixA):
            if len(row) != n:
                return {
                    "error": f"Matrix row {i+1} has {len(row)} elements, expected {n}"
                }
        
        # Check for empty matrix or vector
        if n == 0:
            return {
                "error": "Empty matrix or vector provided"
            }
        
        # Perform Gauss elimination
        result = gauss_elimination_with_steps(
            input_data.matrixA,
            input_data.vectorB,
            input_data.tolerance
        )
        
        return result
        
    except Exception as e:
        return {
            "error": f"Unexpected error: {str(e)}"
        }


# ==============================================================
# **************** gauss jordan endpoint ***********************
# ==============================================================

@app.post("/gauss-jordan")
async def gauss_jordan_solve(input_data: GaussJordanInput):
    """
    Solve a system of linear equations using Gauss-Jordan elimination method
    Endpoint matches the frontend's expected request/response format
    """
    try:
        # Validate input dimensions
        n = len(input_data.vectorB)
        if len(input_data.matrixA) != n:
            return {
                "error": "Matrix dimensions mismatch: number of rows must equal number of constants"
            }
        
        for i, row in enumerate(input_data.matrixA):
            if len(row) != n:
                return {
                    "error": f"Matrix row {i+1} has {len(row)} elements, expected {n}"
                }
        
        # Check for empty matrix or vector
        if n == 0:
            return {
                "error": "Empty matrix or vector provided"
            }
        
        # Perform Gauss-Jordan elimination
        result = gauss_jordan_with_steps(
            input_data.matrixA,
            input_data.vectorB,
            input_data.tolerance
        )
        
        return result
        
    except Exception as e:
        return {
            "error": f"Unexpected error: {str(e)}"
        }

# ==============================================================
# **************** gauss seidel endpoint ***********************
# ==============================================================

@app.post("/gauss-seidel")
async def gauss_seidel_solve(input_data: GaussSeidelInput):
    """
    Solve a system of linear equations using Gauss-Seidel iterative method
    Endpoint matches the frontend's expected request/response format
    """
    try:
        # Validate input dimensions
        n = len(input_data.vectorB)
        if len(input_data.matrixA) != n:
            return {
                "error": "Matrix dimensions mismatch: number of rows must equal number of constants"
            }
        
        for i, row in enumerate(input_data.matrixA):
            if len(row) != n:
                return {
                    "error": f"Matrix row {i+1} has {len(row)} elements, expected {n}"
                }
        
        if len(input_data.initialGuess) != n:
            return {
                "error": f"Initial guess vector has {len(input_data.initialGuess)} elements, expected {n}"
            }
        
        # Check for empty matrix or vector
        if n == 0:
            return {
                "error": "Empty matrix or vector provided"
            }
        
        # Validate tolerance and max iterations
        if input_data.tolerance <= 0:
            return {
                "error": "Tolerance must be a positive number"
            }
        
        if input_data.maxIterations <= 0:
            return {
                "error": "Maximum iterations must be a positive integer"
            }
        
        # Check for zero diagonal elements
        for i in range(n):
            if abs(input_data.matrixA[i][i]) < 1e-12:
                return {
                    "error": f"Zero or near-zero diagonal element at position ({i+1},{i+1}). Gauss-Seidel method cannot proceed."
                }
        
        # Perform Gauss-Seidel method
        result = gauss_seidel_with_steps(
            input_data.matrixA,
            input_data.vectorB,
            input_data.initialGuess,
            input_data.tolerance,
            input_data.maxIterations
        )
        
        return result
        
    except Exception as e:
        return {
            "error": f"Unexpected error: {str(e)}"
        }
    
# ==============================================================
# **************** lu decomposition endpoint ***********************
# ==============================================================

@app.post("/LU-decomposition")
async def lu_decomposition_solve(input_data: LUDecompositionInput):
    """
    Solve a system of linear equations using LU decomposition method (Doolittle's method)
    """
    try:
        # Validate input dimensions
        n = len(input_data.vectorB)
        if len(input_data.matrixA) != n:
            return {
                "error": "Matrix dimensions mismatch: number of rows must equal number of constants"
            }
        
        for i, row in enumerate(input_data.matrixA):
            if len(row) != n:
                return {
                    "error": f"Matrix row {i+1} has {len(row)} elements, expected {n}"
                }
        
        # Check for empty matrix or vector
        if n == 0:
            return {
                "error": "Empty matrix or vector provided"
            }
        
        # Check if matrix is square
        if len(input_data.matrixA) != len(input_data.matrixA[0]):
            return {
                "error": "LU decomposition requires a square matrix"
            }
        
        # Perform LU decomposition
        result = lu_decomposition_with_steps(
            input_data.matrixA,
            input_data.vectorB,
            input_data.tolerance
        )
        
        return result
        
    except Exception as e:
        return {
            "error": f"Unexpected error: {str(e)}"
        }


# @app.get("/health", response_model=HealthResponse)
# async def health():
#     """Detailed health check"""
#     return HealthResponse(
#         status="healthy",
#         message="API is operational and ready to calculate integrals"
    # )


def multiply_matrices(X: List[List[float]], Y: List[List[float]], rows_X: int, cols_X: int, cols_Y: int) -> List[List[float]]:
    """
    Multiply two matrices X and Y
    X: First matrix (rows_X × cols_X)
    Y: Second matrix (cols_X × cols_Y)
    Returns: Result matrix (rows_X × cols_Y)
    """
    result = []
    for i in range(rows_X):
        row = []
        for j in range(cols_Y):
            total = 0
            for k in range(cols_X):
                total += X[i][k] * Y[k][j]
            row.append(total)
        result.append(row)
    return result

def validate_matrix(matrix: List[List[float]], name: str) -> tuple:
    """
    Validate matrix and return dimensions
    Returns: (rows, cols) if valid, raises HTTPException if invalid
    """
    if not matrix or not matrix[0]:
        raise HTTPException(status_code=400, detail=f"Matrix {name} is empty")
    
    rows = len(matrix)
    cols = len(matrix[0])
    
    # Check if all rows have the same number of columns
    for i, row in enumerate(matrix):
        if len(row) != cols:
            raise HTTPException(
                status_code=400, 
                detail=f"Matrix {name} row {i+1} has {len(row)} elements, expected {cols}"
            )
    
    # Check for valid numeric values
    for i, row in enumerate(matrix):
        for j, val in enumerate(row):
            if not isinstance(val, (int, float)):
                raise HTTPException(
                    status_code=400,
                    detail=f"Matrix {name} contains non-numeric value at position ({i+1}, {j+1})"
                )
    
    return rows, cols


def validate_square_matrix(matrix: List[List[float]]) -> int:
    """
    Validate square matrix and return dimension
    Returns: n (dimension) if valid, raises HTTPException if invalid
    """
    if not matrix or not matrix[0]:
        raise HTTPException(status_code=400, detail="Matrix is empty")
    
    n = len(matrix)
    
    # Check if matrix is square
    for i, row in enumerate(matrix):
        if len(row) != n:
            raise HTTPException(
                status_code=400, 
                detail=f"Matrix must be square. Row {i+1} has {len(row)} elements, expected {n}"
            )
    
    # Check for valid numeric values
    for i, row in enumerate(matrix):
        for j, val in enumerate(row):
            if not isinstance(val, (int, float)):
                raise HTTPException(
                    status_code=400,
                    detail=f"Matrix contains non-numeric value at position ({i+1}, {j+1})"
                )
    
    return n


@app.post("/matrix-multiply", response_model=MatrixResponse)
async def matrix_multiply(request: MatrixRequest):
    """
    Multiply two matrices A and B
    
    Request body should contain:
    - matrixA: 2D array representing first matrix
    - matrixB: 2D array representing second matrix
    
    Returns the result of matrix multiplication
    """
    try:
        # Validate input matrices
        rows_A, cols_A = validate_matrix(request.matrixA, "A")
        rows_B, cols_B = validate_matrix(request.matrixB, "B")
        
        # Check if matrices can be multiplied (cols of A must equal rows of B)
        if cols_A != rows_B:
            raise HTTPException(
                status_code=400,
                detail=f"Matrix dimensions incompatible for multiplication. "
                       f"Matrix A has {cols_A} columns but Matrix B has {rows_B} rows. "
                       f"For A × B, columns of A must equal rows of B."
            )
        
        # Perform matrix multiplication
        result = multiply_matrices(
            request.matrixA, 
            request.matrixB, 
            rows_A, 
            cols_A, 
            cols_B
        )
        
        return MatrixResponse(
            result=result,
            message=f"Successfully multiplied {rows_A}×{cols_A} matrix with {rows_B}×{cols_B} matrix. Result: {rows_A}×{cols_B}"
        )
        
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        # Handle any other unexpected errors
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")




def get_minor(matrix: List[List[float]], i: int, j: int) -> List[List[float]]:
    """
    Return minor matrix after removing row i and column j
    """
    return [row[:j] + row[j+1:] for k, row in enumerate(matrix) if k != i]

def format_matrix_string(matrix: List[List[float]], indent: str = "") -> str:
    """
    Format matrix as a string for step display
    """
    lines = []
    for row in matrix:
        lines.append(indent + " ".join(f"{val:.2f}" for val in row))
    return "\n".join(lines)

def calculate_determinant(matrix: List[List[float]], depth: int = 0, steps: List[str] = None) -> tuple:
    """
    Calculate determinant with step-by-step explanation
    Returns: (determinant_value, steps_list)
    """
    if steps is None:
        steps = []
    
    n = len(matrix)
    indent = "    " * depth

    # Base case: 1x1 matrix
    if n == 1:
        step = f"{indent}Base case: det([{matrix[0][0]:.2f}]) = {matrix[0][0]:.2f}"
        steps.append(step)
        return matrix[0][0], steps

    # Base case: 2x2 matrix
    if n == 2:
        det_2x2 = matrix[0][0]*matrix[1][1] - matrix[0][1]*matrix[1][0]
        steps.append(f"{indent}Base case 2x2:")
        steps.append(format_matrix_string(matrix, indent + "  "))
        steps.append(f"{indent}det = {matrix[0][0]:.2f}×{matrix[1][1]:.2f} - {matrix[0][1]:.2f}×{matrix[1][0]:.2f} = {det_2x2:.2f}")
        return det_2x2, steps

    det = 0
    steps.append(f"{indent}Expanding along first row:")
    steps.append(format_matrix_string(matrix, indent + "  "))
    
    for j in range(n):
        sign = (-1) ** j
        cofactor = matrix[0][j]
        minor = get_minor(matrix, 0, j)
        steps.append(f"{indent}→ Element A[0][{j}] = {cofactor:.2f}, sign = {sign}, Minor:")
        steps.append(format_matrix_string(minor, indent + "    "))

        minor_det, steps = calculate_determinant(minor, depth + 1, steps)
        term = sign * cofactor * minor_det
        steps.append(f"{indent}Term = {sign} × {cofactor:.2f} × {minor_det:.2f} = {term:.2f}")
        det += term

    steps.append(f"{indent}Subtotal det = {det:.2f}")
    return det, steps


@app.post("/determinant", response_model=DeterminantResponse)
async def matrix_determinant(request: DeterminantRequest):
    """
    Calculate the determinant of a square matrix with step-by-step explanation
    
    Request body should contain:
    - matrix: 2D array representing a square matrix
    
    Returns the determinant value and calculation steps
    """
    try:
        # Validate input matrix
        n = validate_square_matrix(request.matrix)
        
        # Calculate determinant with steps
        det_value, calculation_steps = calculate_determinant(request.matrix)
        
        return DeterminantResponse(
            determinant=det_value,
            steps=calculation_steps,
            message=f"Successfully calculated determinant of {n}×{n} matrix. Result: {det_value:.2f}"
        )
        
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        # Handle any other unexpected errors
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


# @app.get("/health", response_model=HealthResponse)
# async def health():
#     """Detailed health check"""
#     return HealthResponse(
#         status="healthy",
#         message="API is operational and ready to calculate derivatives"
#     )

@app.post("/calculate-derivative", response_model=DerivativeResponse)
async def calculate_derivative(input_data: FunctionInput):
    """Calculate numerical derivative of a function"""
    try:
        # Validate inputs
        if not input_data.function.strip():
            raise HTTPException(status_code=400, detail="Function cannot be empty")
        
        if input_data.step_size <= 0:
            raise HTTPException(status_code=400, detail="Step size must be positive")
        
        if input_data.method not in ["central", "forward", "backward"]:
            raise HTTPException(status_code=400, detail="Method must be 'central', 'forward', or 'backward'")
        
        # Calculate function value at the point
        function_value = safe_eval_function(input_data.function, input_data.point)
        
        # Calculate numerical derivative based on method
        if input_data.method == "central":
            derivative = central_difference(input_data.function, input_data.point, input_data.step_size)
        elif input_data.method == "forward":
            derivative = forward_difference(input_data.function, input_data.point, input_data.step_size)
        else:  # backward
            derivative = backward_difference(input_data.function, input_data.point, input_data.step_size)
        
        # Calculate analytical derivative for comparison
        analytical_deriv = analytical_derivative(input_data.function, input_data.point)
        
        return DerivativeResponse(
            derivative=derivative,
            function_value=function_value,
            point=input_data.point,
            step_size=input_data.step_size,
            method=input_data.method,
            analytical_derivative=analytical_deriv,
            success=True,
            message="Derivative calculated successfully"
        )
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/supported-functions")
async def supported_functions():
    """Get list of supported mathematical functions"""
    return {
        "basic_operations": ["x + 1", "x - 1", "x * 2", "x / 2", "x**2", "x^2"],
        "trigonometric": ["sin(x)", "cos(x)", "tan(x)", "asin(x)", "acos(x)", "atan(x)"],
        "exponential_logarithmic": ["exp(x)", "log(x)", "ln(x)", "sqrt(x)"],
        "hyperbolic": ["sinh(x)", "cosh(x)", "tanh(x)"],
        "constants": ["pi", "e"],
        "examples": [
            "x^2 + 3*x + 2",
            "sin(x) + cos(x)",
            "exp(x) * log(x)",
            "x^3 - 2*x^2 + x - 1",
            "sqrt(x) + 1/x"
        ]
    }


# Health check endpoint
@app.get("/")
async def root():
    return {
        "message": "Numerical Methods API",
        "available_methods": [
            "Bisection Method",
            "Gauss Elimination",
            "Gauss-Jordan Elimination",
            "Gauss-Seidel Method",
            "LU Decomposition"
        ],
        "endpoints": {
            "bisection": "/bisection",
            "bisection_detailed": "/bisection-detailed",
            "gauss_elimination": "/gauss-elimination",
            "gauss_jordan": "/gauss-jordan",
            "gauss_seidel": "/gauss-seidel",
            "lu_decomposition": "/LU-decomposition",
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(app, host="192.168.121.195", port=5000)