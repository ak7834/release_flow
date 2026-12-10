import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'backend/**/*', 'qa-automation/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
