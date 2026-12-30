import assert from "node:assert/strict";
import test from "node:test";
import {
  DASHBOARD_BASE_PATHS,
  DASHBOARD_OVERVIEW_PATHS,
  UNAUTHORIZED_PATH,
} from "../src/lib/dashboard-routes.ts";

test("dashboard base routes redirect to the role overview routes", () => {
  assert.deepEqual(DASHBOARD_BASE_PATHS, {
    customer: "/dashboard/customer",
    manager: "/dashboard/manager",
    admin: "/dashboard/admin",
  });
  assert.deepEqual(DASHBOARD_OVERVIEW_PATHS, {
    customer: "/dashboard/customer/dashboard",
    manager: "/dashboard/manager/dashboard",
    admin: "/dashboard/admin/dashboard",
  });

  for (const role of Object.keys(DASHBOARD_BASE_PATHS)) {
    assert.equal(
      DASHBOARD_OVERVIEW_PATHS[role],
      `${DASHBOARD_BASE_PATHS[role]}/dashboard`,
    );
  }
});

test("wrong-role redirects leave the protected dashboard hierarchy", () => {
  assert.equal(UNAUTHORIZED_PATH, "/unauthorized");
  assert.equal(UNAUTHORIZED_PATH.startsWith("/dashboard/"), false);
});
