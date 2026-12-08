import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../css/responsive.css', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');

assert.ok(html.includes('css/responsive.css'), 'A folha responsiva deve ser carregada depois das demais folhas de estilo.');
assert.match(css, /@media\s*\(max-width:\s*820px\)[\s\S]*?\.main-column\s*\{[^}]*width:\s*100%\s*!important;[^}]*margin-left:\s*0\s*!important;/, 'Em tablet e celular, a coluna principal deve ocupar toda a largura sem reservar espaço para a sidebar.');
assert.match(css, /\.sidebar-backdrop\s*\{\s*display:\s*none;/, 'O backdrop deve ficar oculto por padrão em desktop.');
assert.match(css, /\.sidebar\.sidebar--open\s*\+\s*\.sidebar-backdrop[\s\S]*?display:\s*block;/, 'O backdrop deve aparecer quando o menu móvel estiver aberto.');
assert.match(css, /@media\s*\(max-width:\s*620px\)/, 'Deve existir um breakpoint específico para celulares.');
assert.match(css, /@media\s*\(max-width:\s*380px\)/, 'Deve existir um ajuste para celulares estreitos.');
assert.match(css, /@media\s*\(max-width:\s*340px\)/, 'Deve existir um fallback para telas muito estreitas.');
assert.match(css, /\.product-grid,\s*\.product-grid--home\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/, 'Os produtos devem usar duas colunas em celulares comuns.');
assert.match(css, /@media\s*\(max-width:\s*340px\)[\s\S]*?\.product-grid,\s*\.product-grid--home\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/, 'Em telas muito estreitas, os produtos devem mudar para uma coluna.');
assert.ok(app.includes('data-app-action="mobile-menu-close"'), 'A View deve incluir o controle acessível para fechar o menu móvel pelo backdrop.');
assert.ok(app.includes("action === 'mobile-menu-close'"), 'O controlador da aplicação deve fechar o menu ao clicar no backdrop.');

console.log('✓ Testes de responsividade: coluna principal sem recuo no mobile, breakpoints, grade de produtos e drawer lateral verificados.');
