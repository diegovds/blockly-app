import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettierPlugin from 'eslint-plugin-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { prettier: prettierPlugin },
    rules: {
      'prettier/prettier': [
        'error',
        {
          printWidth: 80,
          tabWidth: 2,
          singleQuote: true,
          trailingComma: 'all',
          arrowParens: 'always',
          semi: false,
          endOfLine: 'auto',
        },
      ],
      // // labels são padrão visual intencional da plataforma
      'react/jsx-no-comment-textnodes': 'off',
      // setState em effect é válido nos casos presentes (reset de página, carregamento de imagens)
      'react-hooks/set-state-in-effect': 'off',
      // Avisos do React Compiler sobre memoização manual — não aplicável aqui
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/incompatible-library': 'off',
      // Blockly não tem tipos perfeitos — any é necessário na integração
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'design_handoff_navalha/**',
    'blockly-2/**',
    'public/**',
  ]),
])

export default eslintConfig
