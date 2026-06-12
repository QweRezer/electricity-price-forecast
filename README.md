# ⚡ Electricity Price Forecast

Система прогнозування цін на електроенергію з використанням машинного навчання та веб-інтерфейсом.

**Стек:** Python · XGBoost · LSTM · TFT · SHAP · FastAPI · React · Recharts

---

## Зміст

1. [Опис проекту](#опис-проекту)
2. [Результати](#результати)
3. [Структура проекту](#структура-проекту)
4. [Встановлення](#встановлення)
5. [Запуск](#запуск)
6. [Дані](#дані)
7. [Моделі](#моделі)
8. [SHAP аналіз](#shap-аналіз)
9. [API](#api)
10. [Висновки](#висновки)

---

## Опис проекту

Проект вирішує задачу прогнозування погодинних цін на електроенергію на іспанському оптовому ринку. Система порівнює кілька підходів — від наївного бейзлайну до сучасного Temporal Fusion Transformer — і пояснює прийняті рішення через SHAP аналіз.

**Практична цінність:** при обсязі споживання 1000 MWh/день точний прогноз дозволяє заощадити до ~1478 EUR/день за рахунок переносу навантаження на години з низькою ціною.

**Кібернетична складова:** система реалізує замкнений контур управління — прогноз ціни → рекомендація по навантаженню → нові дані → переобучення моделі.

---

## Результати

| Модель | MAE (EUR/MWh) | RMSE (EUR/MWh) | MAPE (%) | Покращення vs Naive |
|--------|:---:|:---:|:---:|:---:|
| Naive (lag-24h) | 3.974 | 5.447 | 5.97 | — |
| LSTM | 2.610 | 3.309 | 3.75 | +34.3% |
| Random Forest | 1.694 | 2.233 | 2.49 | +57.4% |
| XGBoost | 1.568 | 2.076 | 2.30 | +60.5% |
| **TFT** ✅ | **1.478** | **1.852** | **2.19** | **+62.8%** |

**TFT — найкраща модель** по всіх трьох метриках. При середній ціні ~50 EUR/MWh середня похибка складає лише ~1.09 EUR/MWh (2.19%).

---

## Структура проекту

```
electricity-price-forecast/
│
├── data/
│   ├── raw/                        # оригінальні дані з Kaggle (не змінювати)
│   │   ├── energy_dataset.csv
│   │   └── weather_features.csv
│   └── processed/                  # оброблені дані та результати моделей
│       ├── features.csv
│       ├── train.csv
│       ├── val.csv
│       ├── test.csv
│       ├── baseline_results.csv
│       ├── lstm_results.csv
│       ├── tft_results.csv
│       ├── model_comparison.png
│       ├── radar_chart.png
│       └── shap/
│           ├── shap_bar.png
│           ├── shap_beeswarm.png
│           ├── shap_dependence.png
│           ├── shap_waterfall_peak.png
│           └── shap_waterfall_low.png
│
├── notebooks/
│   ├── 01_eda.ipynb                # розвідковий аналіз даних
│   ├── 02_feature_engineering.ipynb
│   ├── 03_baseline_models.ipynb    # Naive, XGBoost, Random Forest
│   ├── 04_lstm.ipynb
│   ├── 05_tft.ipynb
│   ├── 06_model_comparison.ipynb   # фінальне порівняння
│   └── 07_shap_analysis.ipynb      # explainability
│
├── src/
│   ├── __init__.py
│   └── api/
│       ├── __init__.py
│       ├── main.py                 # FastAPI додаток
│       ├── routes.py               # ендпоінти
│       └── schemas.py              # Pydantic схеми
│
├── frontend/
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                 # головний компонент
│       ├── api/
│       │   ├── client.js           # axios інстанс
│       │   └── forecast.js         # запити до API
│       └── components/
│           ├── charts/
│           │   ├── ForecastChart.jsx
│           │   ├── ModelCompareChart.jsx
│           │   └── ShapBarChart.jsx
│           └── ui/
│               └── MetricCard.jsx
│
├── requirements.txt
└── README.md
```

---

## Встановлення

### Вимоги

- Python 3.10+
- Node.js 18+
- pip

### 1. Клонувати репозиторій

```bash
git clone https://github.com/your-username/electricity-price-forecast.git
cd electricity-price-forecast
```

### 2. Створити віртуальне середовище

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Mac / Linux
source venv/bin/activate
```

### 3. Встановити Python залежності

```bash
# спочатку PyTorch (CPU версія)
pip install torch --index-url https://download.pytorch.org/whl/cpu

# потім всі інші
pip install -r requirements.txt
```

### 4. Встановити Node.js залежності

```bash
cd frontend
npm install
cd ..
```

### 5. Завантажити датасет

**Варіант A — вручну:**
Завантажити з [Kaggle](https://www.kaggle.com/datasets/nicholasjhana/energy-consumption-generation-prices-and-weather) і розпакувати в `data/raw/`.

**Варіант B — через Kaggle API:**
```bash
# покласти kaggle.json в ~/.kaggle/
kaggle datasets download -d nicholasjhana/energy-consumption-generation-prices-and-weather -p data/raw --unzip
```

---

## Запуск

### Підготовка даних та навчання моделей

Запускати ноутбуки по порядку в Jupyter:

```bash
jupyter notebook
```

| Ноутбук | Що робить | Час виконання |
|---------|-----------|:---:|
| `01_eda.ipynb` | Розвідковий аналіз | ~1 хв |
| `02_feature_engineering.ipynb` | Створення 52 ознак | ~1 хв |
| `03_baseline_models.ipynb` | Naive, XGBoost, Random Forest | ~3 хв |
| `04_lstm.ipynb` | LSTM нейромережа | ~20-30 хв |
| `05_tft.ipynb` | Temporal Fusion Transformer | ~30-40 хв |
| `06_model_comparison.ipynb` | Фінальне порівняння | ~10 сек |
| `07_shap_analysis.ipynb` | SHAP explainability | ~5 хв |

### Запуск бекенду (FastAPI)

```bash
# з кореня проекту з активним venv
uvicorn src.api.main:app --reload
```

API доступне на `http://localhost:8000`  
Документація: `http://localhost:8000/docs`

### Запуск фронтенду (React)

```bash
cd frontend
npm run dev
```

Дашборд доступний на `http://localhost:5173`

### Запуск обох одночасно

Відкрити два термінали:

```bash
# Термінал 1 — бекенд
cd electricity-price-forecast
venv\Scripts\activate
uvicorn src.api.main:app --reload

# Термінал 2 — фронтенд
cd electricity-price-forecast\frontend
npm run dev
```

---

## Дані

**Джерело:** [Spanish Electricity Market — Kaggle](https://www.kaggle.com/datasets/nicholasjhana/energy-consumption-generation-prices-and-weather)

**Файли:**
- `energy_dataset.csv` — погодинні дані: ціна (EUR/MWh), споживання, генерація по типах
- `weather_features.csv` — погода по 5 містах Іспанії (Мадрид, Барселона, Валенсія, Севілья, Більбао)

**Характеристики:**
- Період: 2015-01-01 — 2018-12-31
- Частота: 1 година
- Рядків: ~35,000
- Цільова змінна: `price actual` (EUR/MWh)

**Feature Engineering (52 ознаки):**
- Часові: година, день тижня, місяць, квартал, вихідний, циклічне кодування sin/cos
- Лагові: ціна 1, 2, 3, 6, 12, 24, 48, 168 годин тому
- Rolling: ковзне середнє, std, min, max за 6/12/24/48/168 годин
- Генерація: відновлювана, викопна, частка відновлюваної
- Погода: температура, вологість, швидкість вітру (Мадрид)

---

## Моделі

### Naive Baseline
Прогноз = ціна 24 години тому. Найпростіший підхід, точка відліку.

### XGBoost
Градієнтний бустинг на деревах. Найкращий серед класичних методів.
- 500 дерев, learning rate 0.05, max depth 6
- Навчання: ~2 хвилини

### Random Forest
200 дерев, max depth 12. Поступається XGBoost через відсутність бустингу.

### LSTM
Двошарова рекурентна мережа, 256 прихованих нейронів.
- Контекст: 168 годин (тиждень)
- Early stopping з patience=7
- Навчання: ~25 хвилин на CPU

### Temporal Fusion Transformer (TFT)
Спеціалізована архітектура для економічних часових рядів.
- Контекст: 168 годин, прогноз: 24 години вперед
- Розділяє ознаки на відомі заздалегідь (час, день) та невідомі (споживання)
- Вбудований механізм уваги (attention) та Variable Selection Networks
- Навчання: ~35 хвилин на CPU

---

## SHAP аналіз

SHAP (SHapley Additive exPlanations) пояснює які ознаки і наскільки вплинули на кожен прогноз.

**Топ-5 найважливіших ознак:**

| Ознака | SHAP важливість | Інтерпретація |
|--------|:---:|---|
| `price_lag_1h` | 10.37 EUR/MWh | Ціна годину тому — найсильніший предиктор |
| `hour_cos` | 1.15 EUR/MWh | Циклічна добова сезонність |
| `price_lag_24h` | 0.68 EUR/MWh | Ціна вчора в той самий час |
| `price_lag_168h` | 0.67 EUR/MWh | Ціна тиждень тому |
| `price_lag_2h` | 0.62 EUR/MWh | Ціна дві години тому |

**Висновок:** ціна має сильну короткострокову інерцію — `price_lag_1h` в 15 разів важливіший за будь-яку іншу ознаку. Модель самостійно виявила економічну логіку ринку.

---

## API

Базовий URL: `http://localhost:8000`  
Документація: `http://localhost:8000/docs`

### Ендпоінти

#### `GET /api/forecast`
Прогноз цін на N годин вперед.

**Параметри:**
| Параметр | Тип | За замовчуванням | Опис |
|----------|-----|:---:|-----|
| `horizon` | int | 24 | Кількість годин прогнозу |
| `model` | string | xgboost | Модель прогнозування |

**Приклад відповіді:**
```json
{
  "model": "xgboost",
  "horizon": 24,
  "mae": 1.568,
  "rmse": 2.076,
  "mape": 2.303,
  "data": [
    { "time": "2018-12-31 00:00:00+00:00", "actual": 60.32, "forecast": 63.79 }
  ]
}
```

#### `GET /api/models/metrics`
Метрики всіх навчених моделей.

```json
{
  "models": [
    { "model": "TFT", "MAE": 1.478, "RMSE": 1.852, "MAPE": 2.19 }
  ]
}
```

#### `GET /api/explainability/shap`
SHAP важливість ознак для XGBoost.

```json
{
  "features": [
    { "feature": "price_lag_1h", "importance": 10.3688 }
  ],
  "base_value": 58.42
}
```

---

## Висновки

1. **TFT — найкраща модель** завдяки архітектурному розділенню відомих і невідомих ознак та механізму уваги. MAE 1.478 EUR/MWh при середній ціні ~50 EUR/MWh — похибка 2.19%.

2. **XGBoost — сильний конкурент** на табличних даних. Побити його нейромережами без GPU складно — це типова ситуація в ML на структурованих даних.

3. **LSTM поступається** через складність навчання без GPU і труднощі з виявленням тижневої сезонності на довгих послідовностях.

4. **Лагові ознаки — найважливіші** (підтверджено SHAP). Ринок електроенергії має сильну інерцію: ціна зараз сильно залежить від ціни годину, добу і тиждень тому.

5. **Системний ефект:** якщо всі учасники ринку використовують схожі ML-моделі — вони одночасно реагують на ті самі сигнали, що може створити нові пікові навантаження і дестабілізувати ринок. Це відоме як *self-defeating prophecy* і є активною областю досліджень.

---

## Технічний стек

| Категорія | Технологія |
|-----------|-----------|
| Мова | Python 3.13 |
| Дані | pandas, numpy |
| Візуалізація | matplotlib, seaborn, plotly |
| ML | scikit-learn, xgboost |
| Deep Learning | PyTorch, Lightning, pytorch-forecasting |
| Explainability | SHAP |
| API | FastAPI, uvicorn, pydantic |
| Frontend | React, Vite, Recharts, axios |
