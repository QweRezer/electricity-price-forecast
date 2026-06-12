import client from './client'

export const getForecast  = (horizon = 24, model = 'xgboost') =>
  client.get('/api/forecast', { params: { horizon, model } })

export const getMetrics   = () =>
  client.get('/api/models/metrics')

export const getShap      = () =>
  client.get('/api/explainability/shap')
