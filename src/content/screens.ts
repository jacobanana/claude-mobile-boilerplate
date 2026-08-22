// The one place that knows which phone screens the page draws, and which app
// each of them is.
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
import grillStart from '../illustrations/grill-start.svg?raw';
import grilling from '../illustrations/grilling.svg?raw';
import screenshotsBack from '../illustrations/screenshots-back.svg?raw';
import issue from '../illustrations/issue.svg?raw';
import pullRequest from '../illustrations/pull-request.svg?raw';
import merge from '../illustrations/merge.svg?raw';
import fromIssue from '../illustrations/from-issue.svg?raw';
import feedback from '../illustrations/feedback.svg?raw';
import deployed from '../illustrations/deployed.svg?raw';

import markClaude from '../illustrations/mark-claude.svg?raw';
import markGithub from '../illustrations/mark-github.svg?raw';
import markBrowser from '../illustrations/mark-browser.svg?raw';

/** Screen name -> SVG source. The name is what `data-screen` asks for. */
export const SCREENS: Record<string, string> = {
  'open-app': openApp,
  'sessions': sessions,
  'new-session': newSession,
  'describe-task': describeTask,
  'grill-start': grillStart,
  'grilling': grilling,
  'screenshots-back': screenshotsBack,
  'issue': issue,
  'pull-request': pullRequest,
  'merge': merge,
  'from-issue': fromIssue,
  'feedback': feedback,
  'deployed': deployed,
};

/**
 * Screen name -> the app it was drawn from.
 *
 * The loop crosses three of them in nine screens, and one phone drawing looks
 * much like another at 250px wide. Naming the app above each one is the
 * difference between a reader following the workflow and a reader wondering
 * why Claude has a merge button.
 */
export const SCREEN_APPS: Record<string, string> = {
  'open-app': 'Claude',
  'sessions': 'Claude',
  'new-session': 'Claude',
  'describe-task': 'Claude',
  'grill-start': 'Claude',
  'grilling': 'Claude',
  'from-issue': 'Claude',
  'screenshots-back': 'Claude',
  'feedback': 'Claude',
  'issue': 'GitHub',
  'pull-request': 'GitHub',
  'merge': 'GitHub',
  'deployed': 'Browser',
};

/** App name -> its mark, drawn at 24x24 in `currentColor`. */
export const APP_MARKS: Record<string, string> = {
  'Claude': markClaude,
  'GitHub': markGithub,
  'Browser': markBrowser,
};
