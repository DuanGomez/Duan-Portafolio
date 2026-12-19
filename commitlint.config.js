export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['room', 'os', 'content', 'shared', 'app', 'ci', 'deps', 'docs']],
  },
};
