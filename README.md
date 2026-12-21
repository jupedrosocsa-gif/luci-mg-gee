# LUCI-MG — Conflito de Uso do Solo em Minas Gerais (1985–2024)

Aplicação desenvolvida em **Google Earth Engine (GEE)** para diagnóstico multitemporal de conflito de uso do solo (`LUCI = max(0, S - W)`) nos **853 municípios de Minas Gerais**, utilizando **MapBiomas Coleção 10 (30 m)** e **Aptidão Agrícola das Terras (Embrapa 1:500.000)**.

## Estrutura

1. **`01_preprocessamento_LUCI_MG.js`** — Script de pré-processamento (execução única):
   - Converte a Aptidão Agrícola Embrapa em classes `S` (1 a 4) e o MapBiomas Coleção 10 em intensidade de uso `W` (1 a 4), mascarando áreas urbanas, corpos d'água e mineração.
   - Gera o stack anual `LUCI` (`1985–2024`) em `30 m` e pré-calcula as estatísticas em hectares (`ha_YYYY_c0` a `ha_YYYY_c3`) para os 853 municípios de MG.
   - Exporta os assets para `projects/ee-jupedrosocsa/assets/LUCI_MG/` e CSV para o Google Drive.

2. **`02_app_LUCI_MG.js`** — GEE App interativo:
   - Visualização por ano (`1985–2024`), Moda Histórica (`1985–2024`) e Aptidão Agrícola (`S`).
   - Consulta instantânea dos 853 municípios via tabela pré-calculada ou cálculo sob demanda por polígono/retângulo desenhado.
   - Gráficos de série histórica (`ha` ou `%`) e exportação direta de **CSV** e **GeoTIFF** (`30 m`, com fallback automático para `100 m` em municípios extensos).

## Créditos

- **Grupo de Pesquisa POLUS (CNPq)**
- **Desenvolvimento:** Juliana Dias Pedroso
- **Orientação:** Profª Teresa Cristina Tarlé Pissarra & Prof. Renato Farias do Valle Jr.
