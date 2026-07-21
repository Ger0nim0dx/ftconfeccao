# IPSS Refeições — projeto base para Cursor

Aplicação React para gestão de fichas técnicas, ingredientes, capitações por valência, produção e relatórios.

## Abrir no Cursor

1. Descompactar a pasta.
2. No Cursor, escolher **File > Open Folder** e abrir `ipss-refeicoes-cursor`.
3. Abrir o terminal integrado.
4. Executar:

```bash
npm install
npm run dev
```

5. Abrir o endereço mostrado no terminal, normalmente `http://localhost:5173`.

## Requisitos

Utilizar uma versão atual do Node.js compatível com Vite.

## O que já funciona

- Dashboard.
- Base de ingredientes.
- Ficha técnica com custos automáticos.
- Valências: Creche, Jardim de Infância, CATL, Centro de Dia, Lar/ERPI e SAD.
- Capitações diferentes por valência.
- Produção diária e sobras.
- Relatório imprimível.
- Gravação local automática no navegador através de `localStorage`.

## Próxima fase sugerida

- várias fichas técnicas com pesquisa e duplicação;
- autenticação e base de dados Supabase;
- stocks e lista de compras;
- alergénios, dietas e níveis IDDSI;
- exportação PDF;
- perfis de utilizador e múltiplas instituições.
