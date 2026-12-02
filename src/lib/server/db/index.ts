export { getDb, resetTestDbForTesting } from './connection';
export {
  type UserRecord,
  type VoucherRecord,
  type VoucherView,
  type QuizAttemptRecord,
} from './schema';
export {
  hashPassword,
  verifyPassword,
  getUserByEmail,
  getUserById,
  createUser,
  changeUserPassword,
  updateUserSubscription,
} from './users';
export { getSetting, setSetting } from './settings';
export { revokeSessionJti, isSessionJtiRevoked } from './sessionRevocations';
export { resolveSubscriptionEntitlements } from './entitlements';
export {
  getVoucher,
  listVouchers,
  createVoucherBatch,
  setVoucherActive,
  updateVoucherMaxUses,
  redeemVoucherTransaction,
} from './vouchers';
export {
  checkRateLimit,
  consumeRateLimits,
  recordFailedAttempt,
  clearRateLimit,
} from './rateLimit';
export { listStudents, updateStudentAdminControls } from './students';
export {
  getUserProgress,
  updateUserPreferencesProgress,
  countQuizAttempts,
  getQuizAttemptsForUser,
  recordQuizAttemptAndProgress,
  setUserProgressForTesting,
} from './progress';
