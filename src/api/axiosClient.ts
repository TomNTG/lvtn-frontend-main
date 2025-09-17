import axios from 'axios'
import queryString from 'query-string'
import store from '../store'
import { setUnAuthorized } from '../redux/unAuthorized'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers:
    import.meta.env.VITE_APP_NODE_ENV === 'development'
      ? {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
      : {
        'content-type': 'application/json',
      },
  paramsSerializer: (params) => queryString.stringify(params),
  withCredentials: true,
})

axiosClient.interceptors.request.use(async (config) => {
  // TODO get from storage ??
  const token = localStorage.getItem('token')
  config.headers['Authentication'] = token
  return config
})

axiosClient.interceptors.response.use(
  (response) => {
    if (response && response.data) {
      return response.data
    }
    return response
  },
  (error) => {
    // Handle errors
    if (error.response.status === 401) {
      store.dispatch(setUnAuthorized(true))
      throw error
    }
    throw error
  }
)

export default axiosClient
