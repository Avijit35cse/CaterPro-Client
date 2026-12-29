import assert from "node:assert/strict";
import test from "node:test";
import {
  EMPTY_PROFILE_STATE,
  PROFILE_SESSION_MISMATCH_MESSAGE,
  applySessionIdentityChange,
  getProfileErrorForSession,
  getProfileForSession,
  isProfileLoadingForSession,
  loadAuthProfile,
  readJwtSubject,
  shouldLoadProfileForSession,
} from "../src/lib/auth-profile-state.ts";

const AUTH_USER_ID = "auth-user-123";
const APP_PROFILE_ID = "app-user-456";

function makeToken(subject) {
  const header = Buffer.from(
    JSON.stringify({ alg: "EdDSA", typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify(subject === undefined ? {} : { sub: subject }),
  ).toString("base64url");
  return `${header}.${payload}.signature`;
}

function makeProfile(id, role) {
  return {
    id,
    name: `${role} Test User`,
    email: `${id}@example.test`,
    role,
  };
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/**
 * Lightweight harness mirroring AuthProvider's request/session state so the
 * async profile-loading flow can be tested without a DOM or React renderer.
 */
function createHarness({ activeAuthUserId = null, getToken, getProfile }) {
  let active = activeAuthUserId;
  let requestRef = 0;
  let state = EMPTY_PROFILE_STATE;

  const deps = {
    getToken,
    getProfile,
    getActiveAuthUserId: () => active,
    nextRequestId: () => {
      requestRef += 1;
      return requestRef;
    },
    isRequestCurrent: (requestId) => requestId === requestRef,
    onState: (next) => {
      state = next;
    },
  };

  return {
    get state() {
      return state;
    },
    get active() {
      return active;
    },
    load: () => loadAuthProfile(deps),
    /** Mirrors AuthProvider's session-identity-change effect. */
    changeSession(nextAuthUserId) {
      const previous = active;
      const transition = applySessionIdentityChange(
        state,
        previous,
        nextAuthUserId,
      );
      if (transition.invalidatePending) requestRef += 1;
      state = transition.state;
      active = nextAuthUserId;
      return transition;
    },
    /** Test-only: changes the active id without invalidating in-flight work. */
    forceActiveForMismatchTest(nextAuthUserId) {
      active = nextAuthUserId;
    },
    signOut() {
      requestRef += 1;
      active = null;
      state = EMPTY_PROFILE_STATE;
    },
  };
}

test("readJwtSubject reads a base64url subject and rejects malformed or missing subjects", () => {
  assert.equal(readJwtSubject(makeToken(AUTH_USER_ID)), AUTH_USER_ID);
  assert.equal(readJwtSubject(makeToken(undefined)), null);
  assert.equal(readJwtSubject(makeToken("   ")), null);
  assert.equal(readJwtSubject("not-a-jwt"), null);
  assert.equal(readJwtSubject(""), null);
  assert.equal(readJwtSubject(null), null);
});

test("accepts a valid profile when Better Auth user id and application profile id differ", async () => {
  const profile = makeProfile(APP_PROFILE_ID, "Customer");
  const h = createHarness({
    activeAuthUserId: AUTH_USER_ID,
    getToken: async () => makeToken(AUTH_USER_ID),
    getProfile: async () => profile,
  });

  const result = await h.load();

  assert.equal(result, profile);
  assert.notEqual(profile.id, AUTH_USER_ID);
  assert.deepEqual(h.state, {
    authUserId: AUTH_USER_ID,
    profile,
    loading: false,
    error: null,
  });
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID), profile);
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID)?.role, "Customer");
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID)?.id, APP_PROFILE_ID);
  assert.equal(getProfileErrorForSession(h.state, AUTH_USER_ID), null);
  assert.equal(isProfileLoadingForSession(h.state, AUTH_USER_ID), false);
  assert.equal(shouldLoadProfileForSession(h.state, AUTH_USER_ID), false);
});

for (const role of ["Customer", "Catering Manager", "Admin"]) {
  test(`accepts an ${role} profile when the auth and application ids are different`, async () => {
    const profile = makeProfile(`app-${role}-456`, role);
    const h = createHarness({
      activeAuthUserId: AUTH_USER_ID,
      getToken: async () => makeToken(AUTH_USER_ID),
      getProfile: async () => profile,
    });

    const result = await h.load();
    const exposed = getProfileForSession(h.state, AUTH_USER_ID);

    assert.equal(result, profile);
    assert.equal(exposed, profile);
    assert.equal(exposed?.role, role);
    assert.equal(exposed?.id, profile.id);
    assert.notEqual(exposed?.id, AUTH_USER_ID);
    assert.equal(shouldLoadProfileForSession(h.state, AUTH_USER_ID), false);
  });
}

test("adopts a profile loaded while the session identity was still null", async () => {
  const profile = makeProfile(APP_PROFILE_ID, "Customer");
  const h = createHarness({
    activeAuthUserId: null,
    getToken: async () => makeToken(AUTH_USER_ID),
    getProfile: async () => profile,
  });

  const result = await h.load();

  assert.equal(result, profile);
  assert.equal(h.state.authUserId, AUTH_USER_ID);
  assert.equal(getProfileForSession(h.state, null), null);

  const transition = h.changeSession(AUTH_USER_ID);

  assert.equal(transition.invalidatePending, false);
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID), profile);
  assert.equal(shouldLoadProfileForSession(h.state, AUTH_USER_ID), false);
  assert.equal(isProfileLoadingForSession(h.state, AUTH_USER_ID), false);
});

test("accepts a profile that resolves after session identity becomes available", async () => {
  const profile = makeProfile(APP_PROFILE_ID, "Admin");
  const profileStarted = deferred();
  const profileResult = deferred();
  let profileCalls = 0;

  const h = createHarness({
    activeAuthUserId: null,
    getToken: async () => makeToken(AUTH_USER_ID),
    getProfile: () => {
      profileCalls += 1;
      profileStarted.resolve();
      return profileResult.promise;
    },
  });

  const loadPromise = h.load();
  await profileStarted.promise;
  assert.deepEqual(h.state, {
    authUserId: null,
    profile: null,
    loading: true,
    error: null,
  });

  const transition = h.changeSession(AUTH_USER_ID);
  assert.equal(transition.invalidatePending, false);
  assert.equal(transition.state.loading, true);

  profileResult.resolve(profile);
  const result = await loadPromise;

  assert.equal(result, profile);
  assert.equal(profileCalls, 1);
  assert.equal(h.state.authUserId, AUTH_USER_ID);
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID), profile);
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID)?.role, "Admin");
  assert.equal(shouldLoadProfileForSession(h.state, AUTH_USER_ID), false);
});

test("invalidates and clears a stale profile request after account switching", async () => {
  const profileAStarted = deferred();
  const profileAResult = deferred();
  const profileB = makeProfile("app-user-999-role", "Admin");
  let profileCalls = 0;
  let tokenCalls = 0;

  const h = createHarness({
    activeAuthUserId: AUTH_USER_ID,
    getToken: async () => {
      tokenCalls += 1;
      return makeToken(tokenCalls === 1 ? AUTH_USER_ID : "auth-user-999");
    },
    getProfile: () => {
      profileCalls += 1;
      if (profileCalls === 1) {
        profileAStarted.resolve();
        return profileAResult.promise;
      }
      return Promise.resolve(profileB);
    },
  });

  const firstLoad = h.load();
  await profileAStarted.promise;

  const transition = h.changeSession("auth-user-999");
  assert.equal(transition.invalidatePending, true);
  assert.deepEqual(h.state, EMPTY_PROFILE_STATE);

  const secondLoad = h.load();
  const secondResult = await secondLoad;
  assert.equal(secondResult, profileB);
  assert.equal(getProfileForSession(h.state, "auth-user-999"), profileB);

  profileAResult.resolve(makeProfile(APP_PROFILE_ID, "Customer"));
  const firstResult = await firstLoad;

  assert.equal(firstResult, null);
  assert.equal(getProfileForSession(h.state, "auth-user-999"), profileB);
  assert.equal(getProfileForSession(h.state, "auth-user-999")?.role, "Admin");
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID), null);
  assert.equal(getProfileErrorForSession(h.state, "auth-user-999"), null);
});

test("rejects an in-flight profile response if the active session changes without invalidation", async () => {
  const profileStarted = deferred();
  const profileResult = deferred();

  const h = createHarness({
    activeAuthUserId: AUTH_USER_ID,
    getToken: async () => makeToken(AUTH_USER_ID),
    getProfile: () => {
      profileStarted.resolve();
      return profileResult.promise;
    },
  });

  const loadPromise = h.load();
  await profileStarted.promise;

  h.forceActiveForMismatchTest("auth-user-999");
  profileResult.resolve(makeProfile(APP_PROFILE_ID, "Customer"));
  const result = await loadPromise;

  assert.equal(result, null);
  assert.equal(getProfileForSession(h.state, "auth-user-999"), null);
  assert.equal(
    getProfileErrorForSession(h.state, "auth-user-999"),
    PROFILE_SESSION_MISMATCH_MESSAGE,
  );
  assert.equal(shouldLoadProfileForSession(h.state, "auth-user-999"), false);
});

test("clears profile and ignores the response when signing out while loading", async () => {
  const profileStarted = deferred();
  const profileResult = deferred();

  const h = createHarness({
    activeAuthUserId: AUTH_USER_ID,
    getToken: async () => makeToken(AUTH_USER_ID),
    getProfile: () => {
      profileStarted.resolve();
      return profileResult.promise;
    },
  });

  const loadPromise = h.load();
  await profileStarted.promise;
  assert.equal(h.state.loading, true);

  h.signOut();
  assert.deepEqual(h.state, EMPTY_PROFILE_STATE);

  profileResult.resolve(makeProfile(APP_PROFILE_ID, "Customer"));
  const result = await loadPromise;

  assert.equal(result, null);
  assert.deepEqual(h.state, EMPTY_PROFILE_STATE);
  assert.equal(getProfileForSession(h.state, null), null);
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID), null);
  assert.equal(isProfileLoadingForSession(h.state, null), false);
});

test("never exposes a profile bound to one auth id when another session appears", async () => {
  const profile = makeProfile(APP_PROFILE_ID, "Customer");
  const h = createHarness({
    activeAuthUserId: null,
    getToken: async () => makeToken(AUTH_USER_ID),
    getProfile: async () => profile,
  });

  await h.load();
  const transition = h.changeSession("auth-user-999");

  assert.equal(transition.invalidatePending, true);
  assert.deepEqual(h.state, EMPTY_PROFILE_STATE);
  assert.equal(getProfileForSession(h.state, "auth-user-999"), null);
  assert.equal(getProfileForSession(h.state, AUTH_USER_ID), null);
  assert.equal(shouldLoadProfileForSession(h.state, "auth-user-999"), true);
});

test("handles API errors, inactive Manager 403 and network failures without looping", async () => {
  const failures = [
    "Authentication token is invalid or expired.",
    "This Catering Manager account is inactive. Contact an Admin to reactivate it.",
    "An unexpected server error occurred.",
    "Could not reach the CaterPro service. Please try again.",
  ];

  for (const message of failures) {
    const h = createHarness({
      activeAuthUserId: AUTH_USER_ID,
      getToken: async () => makeToken(AUTH_USER_ID),
      getProfile: async () => {
        throw new Error(message);
      },
    });

    const result = await h.load();

    assert.equal(result, null);
    assert.deepEqual(h.state, {
      authUserId: AUTH_USER_ID,
      profile: null,
      loading: false,
      error: message,
    });
    assert.equal(getProfileForSession(h.state, AUTH_USER_ID), null);
    assert.equal(getProfileErrorForSession(h.state, AUTH_USER_ID), message);
    assert.equal(isProfileLoadingForSession(h.state, AUTH_USER_ID), false);
    assert.equal(shouldLoadProfileForSession(h.state, AUTH_USER_ID), false);
  }
});

test("handles missing token and malformed token subject safely", async () => {
  const noToken = createHarness({
    activeAuthUserId: AUTH_USER_ID,
    getToken: async () => null,
    getProfile: async () => {
      throw new Error("getProfile should not be called without a token");
    },
  });

  assert.equal(await noToken.load(), null);
  assert.equal(getProfileForSession(noToken.state, AUTH_USER_ID), null);
  assert.equal(
    getProfileErrorForSession(noToken.state, AUTH_USER_ID),
    "Could not obtain an authentication token.",
  );
  assert.equal(shouldLoadProfileForSession(noToken.state, AUTH_USER_ID), false);

  let profileCalled = false;
  const badToken = createHarness({
    activeAuthUserId: AUTH_USER_ID,
    getToken: async () => makeToken(undefined),
    getProfile: async () => {
      profileCalled = true;
      return makeProfile(APP_PROFILE_ID, "Customer");
    },
  });

  assert.equal(await badToken.load(), null);
  assert.equal(profileCalled, false);
  assert.equal(
    getProfileErrorForSession(badToken.state, AUTH_USER_ID),
    "Your session identity could not be confirmed.",
  );
  assert.equal(shouldLoadProfileForSession(badToken.state, AUTH_USER_ID), false);
});

test("session identity transitions preserve only correctly bound state and invalidate switches", () => {
  const profile = makeProfile(APP_PROFILE_ID, "Catering Manager");
  const loadedForA = {
    authUserId: AUTH_USER_ID,
    profile,
    loading: false,
    error: null,
  };
  const loadingUnbound = { authUserId: null, profile: null, loading: true, error: null };

  // First appearance of session user after an unbound login load keeps it.
  const firstAppearance = applySessionIdentityChange(
    loadingUnbound,
    null,
    AUTH_USER_ID,
  );
  assert.equal(firstAppearance.invalidatePending, false);
  assert.equal(firstAppearance.state, loadingUnbound);

  // Same-owner profile is preserved when the session user first appears.
  const ownerAppearance = applySessionIdentityChange(
    loadedForA,
    null,
    AUTH_USER_ID,
  );
  assert.equal(ownerAppearance.invalidatePending, false);
  assert.equal(ownerAppearance.state, loadedForA);

  // A profile loaded for another auth identity is cleared, not adopted.
  const otherAppearance = applySessionIdentityChange(
    loadedForA,
    null,
    "auth-user-999",
  );
  assert.equal(otherAppearance.invalidatePending, true);
  assert.deepEqual(otherAppearance.state, EMPTY_PROFILE_STATE);

  // Switching authenticated accounts clears the old profile and pending work.
  const accountSwitch = applySessionIdentityChange(
    loadedForA,
    AUTH_USER_ID,
    "auth-user-999",
  );
  assert.equal(accountSwitch.invalidatePending, true);
  assert.deepEqual(accountSwitch.state, EMPTY_PROFILE_STATE);

  // Logout clears state and invalidates pending work.
  const logout = applySessionIdentityChange(loadedForA, AUTH_USER_ID, null);
  assert.equal(logout.invalidatePending, true);
  assert.deepEqual(logout.state, EMPTY_PROFILE_STATE);
  assert.equal(shouldLoadProfileForSession(EMPTY_PROFILE_STATE, AUTH_USER_ID), true);
});
