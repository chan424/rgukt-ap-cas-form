/* Login and saving, on Firebase. Each person's record lives under users/<their id>, which firestore.rules opens to them alone. */
window.CLOUD = (() => {
  const cfg = window.CAS_CONFIG || {}, base = 'https://www.gstatic.com/firebasejs/12.7.0/';
  let A, F, auth, store;
  async function start(onUser) {
    const [app, a, f] = await Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${base}firebase-${m}.js`)));
    A = a; F = f;
    const it = app.initializeApp(cfg.firebase);
    auth = A.getAuth(it); store = F.initializeFirestore(it, { ignoreUndefinedProperties: true });
    A.onAuthStateChanged(auth, onUser);
  }
  const ERR = {
    'auth/invalid-credential': 'That e-mail and password do not match. If you are new here, choose Create my account.',
    'auth/email-already-in-use': 'This e-mail already has an account. Choose Sign in, or reset your password.',
    'auth/weak-password': 'Please use a password of at least 8 characters.',
    'auth/password-does-not-meet-requirements': 'Please choose a stronger password.',
    'auth/invalid-email': 'Please check the e-mail address.',
    'auth/too-many-requests': 'Too many tries. Wait a few minutes, or reset your password.',
    'auth/network-request-failed': 'No connection. Check your internet and try again.',
    'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this page and try again.',
    'auth/operation-not-allowed': 'This way of signing in is not switched on for this site.',
    'auth/unauthorized-domain': 'This web address is not yet allowed to sign people in. The site owner must add it in Firebase.',
  };
  ERR['auth/wrong-password'] = ERR['auth/user-not-found'] = ERR['auth/invalid-credential'];
  const say = (e) => (/popup-closed|cancelled-popup/.test(e?.code) ? '' : ERR[e?.code] || 'Sign in did not work. Please try again.');
  /* The record of one person, in the shape app.js uses: doc(path) and collection(name). */
  function record(uid) {
    const at = (p) => ['users', uid, ...p.split('/')], live = { includeMetadataChanges: true };
    const watch = (ref, cb, bad) => F.onSnapshot(ref, live, (s) => { if (!s.metadata.hasPendingWrites) cb(s); }, bad);
    return {
      doc: (p) => { const ref = F.doc(store, ...at(p)); return { set: (v) => F.setDoc(ref, v), delete: () => F.deleteDoc(ref), onSnapshot: (cb, bad) => watch(ref, cb, bad) }; },
      collection: (c) => ({ onSnapshot: (cb, bad) => watch(F.collection(store, ...at(c)), cb, bad) }),
    };
  }
  return {
    on: !!cfg.firebase?.apiKey, google: !!cfg.google, start, say, record,
    signIn: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    signUp: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
    withGoogle: () => { const g = new A.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return A.signInWithPopup(auth, g); },   // always ask which account
    reset: (e) => A.sendPasswordResetEmail(auth, e),
    signOut: () => A.signOut(auth),
  };
})();
