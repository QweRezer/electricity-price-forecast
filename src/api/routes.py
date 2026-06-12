from fastapi import APIRouter, HTTPException
from .schemas import ForecastResponse, MetricsResponse, ShapResponse
import pandas as pd
import numpy as np
from pathlib import Path

router = APIRouter()

# ── шляхи до файлів ──────────────────────────────────────
DATA_DIR = Path(__file__).parents[2] / "data" / "processed"

# ── кеш моделей (завантажуємо один раз) ──────────────────
_cache = {}

def get_xgb_model():
    if "xgb" not in _cache:
        from xgboost import XGBRegressor
        import pickle, glob

        # шукаємо збережену модель або навчаємо заново
        model_path = DATA_DIR / "xgb_model.pkl"
        if model_path.exists():
            with open(model_path, "rb") as f:
                _cache["xgb"] = pickle.load(f)
        else:
            # навчаємо на льоту
            train = pd.read_csv(DATA_DIR / "train.csv", index_col=0, parse_dates=True)
            val   = pd.read_csv(DATA_DIR / "val.csv",   index_col=0, parse_dates=True)
            TARGET   = "price actual"
            FEATURES = [c for c in train.columns if c != TARGET]

            model = XGBRegressor(
                n_estimators=500, learning_rate=0.05,
                max_depth=6, subsample=0.8,
                colsample_bytree=0.8, random_state=42,
                n_jobs=-1, verbosity=0,
            )
            model.fit(
                train[FEATURES], train[TARGET],
                eval_set=[(val[FEATURES], val[TARGET])],
                verbose=False,
            )
            with open(model_path, "wb") as f:
                pickle.dump(model, f)
            _cache["xgb"] = model
            _cache["features"] = FEATURES

    return _cache["xgb"]


# ── ендпоінти ─────────────────────────────────────────────

@router.get("/forecast", response_model=ForecastResponse)
def get_forecast(horizon: int = 24, model: str = "xgboost"):
    """Прогноз цін на електроенергію на N годин вперед"""
    try:
        test = pd.read_csv(DATA_DIR / "test.csv", index_col=0, parse_dates=True)
        TARGET   = "price actual"
        FEATURES = [c for c in test.columns if c != TARGET]

        xgb = get_xgb_model()
        preds = xgb.predict(test[FEATURES])
        actuals = test[TARGET].values

        # беремо останні N годин тесту
        n = min(horizon, len(test))
        idx = test.index[-n:]

        from sklearn.metrics import mean_absolute_error, mean_squared_error
        mae  = float(mean_absolute_error(actuals, preds))
        rmse = float(np.sqrt(mean_squared_error(actuals, preds)))
        mask = actuals != 0
        mape = float(np.mean(np.abs((actuals[mask] - preds[mask]) / actuals[mask])) * 100)

        data = [
            {
                "time": str(idx[i]),
                "actual":   round(float(actuals[-n + i]), 2),
                "forecast": round(float(preds[-n + i]), 2),
            }
            for i in range(n)
        ]

        return {
            "model":   model,
            "horizon": n,
            "mae":     round(mae, 3),
            "rmse":    round(rmse, 3),
            "mape":    round(mape, 3),
            "data":    data,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/models/metrics", response_model=MetricsResponse)
def get_metrics():
    """Метрики всіх навчених моделей"""
    models = [
        {"model": "Naive (lag-24h)", "MAE": 3.974, "RMSE": 5.447, "MAPE": 5.970},
        {"model": "Random Forest",   "MAE": 1.694, "RMSE": 2.233, "MAPE": 2.486},
        {"model": "LSTM",            "MAE": 2.610, "RMSE": 3.309, "MAPE": 3.750},
        {"model": "XGBoost",         "MAE": 1.568, "RMSE": 2.076, "MAPE": 2.303},
        {"model": "TFT",             "MAE": 1.478, "RMSE": 1.852, "MAPE": 2.190},
    ]
    return {"models": models}


@router.get("/explainability/shap", response_model=ShapResponse)
def get_shap():
    """SHAP важливість ознак для XGBoost"""
    try:
        import shap

        test = pd.read_csv(DATA_DIR / "test.csv", index_col=0, parse_dates=True)
        TARGET   = "price actual"
        FEATURES = [c for c in test.columns if c != TARGET]
        X_sample = test[FEATURES].sample(200, random_state=42)

        xgb = get_xgb_model()
        explainer   = shap.TreeExplainer(xgb)
        shap_values = explainer.shap_values(X_sample)

        importance = pd.DataFrame({
            "feature":    FEATURES,
            "importance": np.abs(shap_values).mean(axis=0),
        }).sort_values("importance", ascending=False).head(20)

        return {
            "features":   importance.to_dict("records"),
            "base_value": round(float(explainer.expected_value), 2),
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/health")
def health():
    return {"status": "ok"}
