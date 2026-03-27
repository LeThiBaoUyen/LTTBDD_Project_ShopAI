type GoogleUserInfo = {
  user: {
    id: string;
    email: string;
    name: string;
    photo?: string | null;
  };
};

type GoogleSigninType = {
  configure: (options: { webClientId: string; offlineAccess?: boolean }) => void;
  hasPlayServices: () => Promise<boolean>;
  signIn: () => Promise<GoogleUserInfo>;
};

let cachedGoogleSignin: GoogleSigninType | null | undefined;

const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';

export function getGoogleSignin(): GoogleSigninType | null {
  if (cachedGoogleSignin !== undefined) {
    return cachedGoogleSignin;
  }

  try {
    const module = require('@react-native-google-signin/google-signin') as {
      GoogleSignin?: GoogleSigninType;
    };

    if (!module?.GoogleSignin) {
      cachedGoogleSignin = null;
      return cachedGoogleSignin;
    }

    cachedGoogleSignin = module.GoogleSignin;

    if (WEB_CLIENT_ID && !WEB_CLIENT_ID.startsWith('YOUR_')) {
      cachedGoogleSignin.configure({
        webClientId: WEB_CLIENT_ID,
        offlineAccess: true,
      });
    }

    return cachedGoogleSignin;
  } catch (_error) {
    cachedGoogleSignin = null;
    return cachedGoogleSignin;
  }
}
