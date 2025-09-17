import axios from "axios";

export const URL_REFRESH_TOKEN = 'https://oauth2.googleapis.com/token';
export const URL_ACCESS_TOKEN = 'https://www.googleapis.com/oauth2/v4/token';

export const getRefreshToken = async (code: string) => {
  const params = new URLSearchParams();
  params.append('code', code); // Authorization code obtained from Google
  params.append('client_id', import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID);
  params.append('client_secret', import.meta.env.VITE_GOOGLE_CLIENT_SECRET);
  params.append('redirect_uri', import.meta.env.VITE_GOOGLE_REDIRECT_URI);
  params.append('grant_type', 'authorization_code');

  try {
    const response = await axios.post(
      URL_REFRESH_TOKEN,
      params,
    );

    const { refresh_token } = response.data;

    return refresh_token;
  } catch (error) {
    console.error('Error getting refresh token:', error);
  }
}

export const getAccessToken = async (refresh_token: string) => {
  const params = new URLSearchParams();
  params.append('refresh_token', refresh_token);
  params.append('client_id', import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID);
  params.append('client_secret', import.meta.env.VITE_GOOGLE_CLIENT_SECRET);
  params.append('grant_type', 'refresh_token');

  try {
    const response = await axios.post(
      URL_ACCESS_TOKEN,
      params,
    );

    const { access_token } = response.data;

    return access_token;
  } catch (error) {
    console.error('Error getting access token:', error);
  }
}