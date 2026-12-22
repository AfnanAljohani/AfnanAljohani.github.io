"""Same model with scikit-learn, plus a proper train/test split (sample lab)."""
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

rng = np.random.default_rng(0)
X = rng.uniform(0, 10, size=(200, 1))
y = 3.0 * X[:, 0] + 7.0 + rng.normal(0, 2, size=200)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)

model = LinearRegression()
model.fit(X_train, y_train)

pred = model.predict(X_test)          # evaluate on unseen data only
print("w =", model.coef_[0], " b =", model.intercept_)
print("MSE:", mean_squared_error(y_test, pred))
print("R^2:", r2_score(y_test, pred))
