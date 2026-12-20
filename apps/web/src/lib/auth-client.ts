import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';

// No baseURL needed: the web app and /api are on the same address thanks to the Vite proxy
export const authClient = createAuthClient({
  plugins: [emailOTPClient()],
});