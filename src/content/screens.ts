// The one place that knows which phone screens the page draws.
//
// Each is an SVG traced from a real screenshot of the loop — the Claude app
// on Android, GitHub for mobile — and inlined rather than referenced with
// `<img>`, because an inline SVG inherits the page's custom properties. That
// is what lets one drawing be a light phone on the light site and a dark
// phone on the dark one, with no second copy and no colour of its own: every
// fill in these files is a class, and every class is a token in styles.css.

import openApp from '../illustrations/open-app.svg?raw';
import sessions from '../illustrations/sessions.svg?raw';
import newSession from '../illustrations/new-session.svg?raw';
import describeTask from '../illustrations/describe-task.svg?raw';
import screenshotsBack from '../illustrations/screenshots-back.svg?raw';
import pullRequest from '../illustrations/pull-request.svg?raw';
import merge from '../illustrations/merge.svg?raw';
import fromIssue from '../illustrations/from-issue.svg?raw';
import attachShot from '../illustrations/attach-shot.svg?raw';
import feedback from '../illustrations/feedback.svg?raw';
import deployed from '../illustrations/deployed.svg?raw';

/** Screen name -> SVG source. The name is what `data-screen` asks for. */
export const SCREENS: Record<string, string> = {
  'open-app': openApp,
  'sessions': sessions,
  'new-session': newSession,
  'describe-task': describeTask,
  'screenshots-back': screenshotsBack,
  'pull-request': pullRequest,
  'merge': merge,
  'from-issue': fromIssue,
  'attach-shot': attachShot,
  'feedback': feedback,
  'deployed': deployed,
};
