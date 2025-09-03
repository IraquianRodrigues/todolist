// Config PostCSS simples para Tailwind CSS 4.
// Em testes (NODE_ENV=test) retornamos objeto vazio para acelerar e evitar processamento.
const isTest = process.env.NODE_ENV === 'test';

/**
 * Next.js espera plugins como strings (módulos) ou objetos com a shape correta.
 * Usar apenas a string evita o erro "A PostCSS Plugin was passed as a function".
 */
export default {
  plugins: isTest ? {} : { '@tailwindcss/postcss': {} }
};
