import {
  lsSignup, lsLogin, lsLoginGoogle, lsLogout,
  lsUpdateProfile, lsResetPassword, lsGetCurrentUser,
} from './localStorage.service';

const notify = () => window.dispatchEvent(new Event('synapse:auth'));

export const signupWithEmail = async (email, password, displayName) => {
  const user = await lsSignup(email, password, displayName);
  notify();
  return user;
};

export const loginWithEmail = async (email, password) => {
  const user = await lsLogin(email, password);
  notify();
  return user;
};

export const loginWithGoogle = async () => {
  const user = await lsLoginGoogle();
  notify();
  return user;
};

export const logout = () => {
  lsLogout();
  notify();
  return Promise.resolve();
};

export const resetPassword = (email) =>
  lsResetPassword(email);

export const updateUserProfile = (displayName, photoURL) => {
  const user = lsGetCurrentUser();
  if (!user) return Promise.reject(new Error('Not logged in'));
  lsUpdateProfile(user.uid, displayName, photoURL);
  notify();
  return Promise.resolve();
};
