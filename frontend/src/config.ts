export const config = {
  backendUrl: import.meta.env.VITE_BACKEND_URL,
  get loginUrl() {
    return `${import.meta.env.VITE_BACKEND_URL}/oauth2/authorization/${import.meta.env.VITE_OAUTH_PROVIDER}?redirect_uri=${window.location.origin}`;
  },
  logoutUrl: `${import.meta.env.VITE_BACKEND_URL}/logout`,
};
