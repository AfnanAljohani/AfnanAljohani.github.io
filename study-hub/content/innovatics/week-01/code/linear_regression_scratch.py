"""Linear regression from scratch with gradient descent (sample lab)."""
import numpy as np

rng = np.random.default_rng(42)
X = rng.uniform(0, 10, size=100)
y = 3.0 * X + 7.0 + rng.normal(0, 2, size=100)   # true w=3, b=7 plus noise

w, b = 0.0, 0.0
alpha = 0.01          # learning rate
epochs = 1000

for epoch in range(epochs):
    y_hat = w * X + b
    error = y_hat - y
    loss = np.mean(error ** 2)            # MSE
    dw = 2 * np.mean(error * X)           # dL/dw
    db = 2 * np.mean(error)               # dL/db
    w -= alpha * dw                       # gradient descent step
    b -= alpha * db
    if epoch % 200 == 0:
        print(f"epoch {epoch:4d}  loss={loss:.3f}  w={w:.3f}  b={b:.3f}")

print(f"learned: w={w:.2f}, b={b:.2f}")
