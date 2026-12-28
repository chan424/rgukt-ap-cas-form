/* Login settings. Paste the values from your Firebase project here (see README.md).
   These values are not secret: they only name the project. Access is protected by firestore.rules.
   While apiKey is empty, the page works without login and saves in the visitor's own browser. */
window.CAS_CONFIG = {
  google: true,          // show the "Continue with Google" button
  firebase: {
    apiKey: 'AIzaSyAQ1_kBM6X025r-_RMKWxEsWgyvR1b6164',
    authDomain: 'rgukt-cas-form.firebaseapp.com',
    projectId: 'rgukt-cas-form',
    appId: '1:428883983198:web:e17b3647f5069bdd09edcf',
  },
};
