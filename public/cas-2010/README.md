# CAS form, UGC Regulations 2010

A form for University teachers that shows their points as they type and prints the application as Word or PDF.
Live at https://chan424.github.io/rgukt-ap-cas-form/cas-2010/

Scores are a self-assessment. The University's committee gives the final score.

## Login setup

Login runs on the Firebase project `rgukt-cas-form`, already named in `config.js`. To run your own copy, follow these steps with your own project. With an empty `apiKey` the page works without login and saves only in the visitor's browser.

1. Open https://console.firebase.google.com, choose **Create a project**. Google Analytics is not needed.
2. **Authentication > Get started > Sign-in method**: turn on **Email/Password** and **Google**.
3. **Authentication > Settings > Authorized domains**: add `chan424.github.io`.
4. **Firestore Database > Create database**: choose a location in India (`asia-south1`) and **production mode**.
5. **Firestore Database > Rules**: replace everything with the contents of `firestore.rules`, then **Publish**. Do not skip this: these rules are what keep each person's record private.
6. **Project settings > Your apps > Web (`</>`)**: register an app and copy `apiKey`, `authDomain`, `projectId` and `appId` into `config.js`.

The `apiKey` of a Firebase web app is not a secret. Never put a service account key in this repository.

## What is stored

Each person's record is at `users/<their id>` in Firestore. Other users cannot open it. The owner of the Firebase project can see it in the console, and the sign-in page says so. Certificates are not uploaded: only their file names are kept.

## Evaluation tab

`evaluate.js` reads the Word file this site makes (or its saved `.json` copy), works the scores out again from the printed lines, and gives comments and a verdict. The file is read in the browser and is not uploaded. It depends on the headings and table columns written by `application.js`, so change both together. The blank committee form is in `files/`.

## Test

`node --test scripts/cas-2010/*.test.cjs`
