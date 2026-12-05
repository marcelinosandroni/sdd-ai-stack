# Rulesets de branches — referência

Estes JSONs são o modelo de proteção deste repositório (e um exemplo para
quem consome o kit). Depois de criar um repo, aplique-os e ajuste os
`reviewers`.

| Arquivo | Branch | O que garante |
|---------|--------|---------------|
| `main.json` | `main` | nada entra sem PR + os 6 checks verdes |
| `develop.json` | `develop` | o mesmo, no canal de integração |

## Como aplicar

Em `github.com/<owner>/<repo>/settings/rulesets` → **New ruleset** → importe
o JSON (ou preencha os campos à mão). A API REST de rulesets
(`POST/PUT /repos/{owner}/{repo}/rulesets`) está instável — cria pela UI.

## Regra que este repositório já aprendeu pagando

**`checks` precisa ser o nome dos checks que existem de verdade.** Um workflow
chamado `CI` não cria um check chamado `CI` — o GitHub Actions reporta um
check por JOB. Antes de exigir um check, liste os que existem:

```bash
gh api repos/OWNER/REPO/commits/SHA/check-runs --jq '.check_runs[].name'
```

Exigir um contexto que nenhum check reporta trava todo PR para sempre — o
portão que parece ativo e que nada passa.

## Aprovação do próprio PR

Com agents operando com as credenciais do dono, autor e revisor são a mesma
pessoa: **aprovar o próprio PR funciona e conta** (padrão do GitHub). Para
código gerado por agent, recomenda-se uma leitura humana antes do merge — a
configuração não bloqueia, a disciplina sim.

## A lei que rege

Depois da primeira versão, nada sobe direto: feature → PR → CI verde →
`develop` (publica `next`) → validado pelo usuário → `main` (publica
`latest` com `confirm=yes`). Contrato completo:
`docs/DEVELOPMENT-FLOW.md`.