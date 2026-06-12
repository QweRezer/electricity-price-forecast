from pydantic import BaseModel
from typing import List, Optional

class ForecastPoint(BaseModel):
    time: str
    actual: Optional[float] = None
    forecast: float

class ForecastResponse(BaseModel):
    model: str
    horizon: int
    mae: float
    rmse: float
    mape: float
    data: List[ForecastPoint]

class MetricRow(BaseModel):
    model: str
    MAE: float
    RMSE: float
    MAPE: float

class MetricsResponse(BaseModel):
    models: List[MetricRow]

class ShapFeature(BaseModel):
    feature: str
    importance: float

class ShapResponse(BaseModel):
    features: List[ShapFeature]
    base_value: float
