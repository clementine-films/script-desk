/* Clementine Films account: sign-in and each person's own storage.
   Shared by Script Desk and Shot Plot (one Firebase project, "clementine-films").
   Each tool keeps its data under users/{uid}/{tool}; the security rules let a person reach only their own folder. */
(function(){
  'use strict';
  const CONFIG={apiKey:'AIzaSyDtNT9Q4UJkQZ-zFT4a7c4qH8-5_hdH-PI',authDomain:'clementine-films.firebaseapp.com',projectId:'clementine-films',
    storageBucket:'clementine-films.firebasestorage.app',messagingSenderId:'432116261995',appId:'1:432116261995:web:66838f33117e83ddc73d2e'};
  const TEST=window.CF_ACCOUNT_TEST||null; // testing only: {auth:'http://127.0.0.1:9099', db:fakeDb}
  const here=(document.currentScript&&document.currentScript.src)||location.href;
  const url=f=>new URL('vendor/'+f,here).href;
  const load=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load'));document.head.appendChild(s);});
  let ready=null,auth=null,db=null;
  const SAFARI=/^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(navigator.userAgent);
  function init(){
    if(ready)return ready;
    ready=(async()=>{
      if(!window.firebase)await load(url('firebase-app-compat.js'));
      if(!firebase.auth)await load(url('firebase-auth-compat.js'));
      if(!(TEST&&TEST.db)&&!firebase.firestore)await load(url('firebase-firestore-compat.js'));
      if(!firebase.apps.length)firebase.initializeApp(CONFIG);
      auth=firebase.auth();if(TEST&&TEST.auth)auth.useEmulator(TEST.auth,{disableWarnings:true});
      try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);}catch(e){}
      if(TEST&&TEST.db)db=TEST.db;
      else{db=firebase.firestore();
        // Safari often stalls on Firestore's default streaming connection; plain long polling is reliable there
        try{if(SAFARI)db.settings({experimentalForceLongPolling:true,merge:true});}catch(e){}
        try{await db.enablePersistence({synchronizeTabs:true});}catch(e){/* private window or another tab owns it: works online only */}}
      return true;})().catch(e=>{ready=null;throw e;});
    return ready;}
  const MSG={
    'auth/invalid-email':'That email address doesn’t look right.',
    'auth/missing-password':'Enter your password.',
    'auth/invalid-credential':'That email and password don’t match an account.',
    'auth/wrong-password':'That email and password don’t match an account.',
    'auth/user-not-found':'That email and password don’t match an account.',
    'auth/invalid-login-credentials':'That email and password don’t match an account.',
    'auth/email-already-in-use':'There’s already an account with that email. Sign in instead, or reset the password.',
    'auth/weak-password':'Choose a password of at least 8 characters.',
    'auth/too-many-requests':'Too many tries. Wait a few minutes, or reset your password.',
    'auth/network-request-failed':'You’re offline, so signing in isn’t possible right now. Your work still saves on this device.',
    'auth/popup-blocked':'The browser blocked the Google window. Allow pop-ups for this site and try again.',
    'auth/popup-closed-by-user':'',
    'auth/cancelled-popup-request':'',
    'auth/unauthorized-domain':'This web address isn’t allowed to sign in yet. Add it under Authentication → Settings → Authorized domains in Firebase.',
    'auth/operation-not-allowed':'That way of signing in is turned off in Firebase.',
    'auth/account-exists-with-different-credential':'That email already has an account that signs in a different way. Use email and password, or the method you used before.',
    'permission-denied':'Your account storage refused the save. The Firestore security rules may not be published yet.',
    'load':'The sign-in tools didn’t load. Check your connection and try again.'};
  const friendly=e=>{const c=(e&&(e.code||e.message))||'';return c in MSG?MSG[c]:'Something went wrong signing in'+(c?' ('+c+')':'')+'.';};
  window.CFAccount={
    init,friendly,
    async onChange(cb){await init();return auth.onAuthStateChanged(cb);},
    user:()=>auth?auth.currentUser:null,
    async google(){await init();const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return auth.signInWithPopup(p);},
    async signIn(email,pw){await init();return auth.signInWithEmailAndPassword(String(email).trim(),pw);},
    async create(email,pw,name){await init();if(String(pw||'').length<8)throw {code:'auth/weak-password'};const r=await auth.createUserWithEmailAndPassword(String(email).trim(),pw);name=String(name||'').trim();if(name)try{await r.user.updateProfile({displayName:name.slice(0,60)});}catch(e){}try{await r.user.sendEmailVerification();}catch(e){}return r;},
    // the name shown on the account (instead of the email)
    async setName(name){await init();const u=auth.currentUser;if(!u)return;await u.updateProfile({displayName:String(name||'').trim().slice(0,60)||null});},
    async resend(){await init();if(auth.currentUser)await auth.currentUser.sendEmailVerification();},
    async reset(email){await init();return auth.sendPasswordResetEmail(String(email).trim());},
    async signOut(){await init();return auth.signOut();},
    // the signed-in person's own storage for one tool, e.g. collection('scriptdesk')
    collection(tool){const u=auth&&auth.currentUser;if(!u)return null;return db.collection('users/'+u.uid+'/'+tool);},
    // true once every change has reached the account (false if still waiting after ms)
    async synced(ms){if(!db||!db.waitForPendingWrites)return true;return Promise.race([db.waitForPendingWrites().then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),ms||8000))]);},
    // forget the copy of account data kept on this device (after signing out)
    async clearDevice(){if(!db||!db.terminate)return;try{await db.terminate();await db.clearPersistence();}catch(e){}}
  };
})();
