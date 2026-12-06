import { LABELS } from './.github/labels/labels.config.mjs';

const COMMIT_TYPES = LABELS.filter(({ isCommitType }) => isCommitType).map(({ value }) => value);

export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', COMMIT_TYPES],
    'scope-empty': [2, 'never'],
    'scope-case': [0],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
