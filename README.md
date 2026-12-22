# LUCI-MG — Land-Use Conflict Modeling in Minas Gerais (1985–2024)

[![Live App](https://img.shields.io/badge/Live%20App-luci--mg--app.onrender.com-1a9850?style=flat)](https://luci-mg-app.onrender.com/)

*Bilingual README — [English](#english) | [Português](#portugu%C3%AAs)*

---

## English

Google Earth Engine (GEE) application for multitemporal **land-use conflict modeling** (`LUCI = max(0, S - W)`) across all **853 municipalities of Minas Gerais, Brazil (1985–2024)** at 30 m spatial resolution, integrating **MapBiomas Collection 10** and **Embrapa Agricultural Land Capability (1:500,000)**.

- **Live Web App:** [https://luci-mg-app.onrender.com/](https://luci-mg-app.onrender.com/)

### Visual Outputs (2024)

| Statewide Land-Use Conflict Map (MG) | Statewide Class Distribution |
| :---: | :---: |
| ![LUCI-MG 2024 Map](assets/luci_mg_2024_mapa.png) | ![LUCI-MG 2024 Distribution](assets/luci_mg_2024_resumo.png) |

### Repository Structure

1. **`01_preprocessamento_LUCI_MG.js`** — One-time preprocessing pipeline:
   - Maps Embrapa Agricultural Land Capability into suitability classes `S` (1–4) and MapBiomas Collection 10 into land-use intensity `W` (1–4), masking urban areas, water bodies, and mining.
   - Builds the annual `LUCI` stack (`1985–2024`) at `30 m` and precomputes municipal area statistics (`ha_YYYY_c0` to `ha_YYYY_c3`) for all 853 municipalities.
   - Exports assets to GEE and summary tables to Google Drive.

2. **`02_app_LUCI_MG.js`** — Interactive GEE App:
   - Annual visualization (`1985–2024`), Historical Mode (`1985–2024`), and Land Capability (`S`).
   - Instant municipal queries via precomputed tables or on-demand polygon/rectangle calculations.
   - Time-series charts (`ha` or `%`) and direct export of **CSV** and **GeoTIFF** (`30 m`, with automatic `100 m` fallback for large municipalities).

### Credits

- **Research Group:** [POLUS (CNPq)](https://www.grupopolus.com/)
- **Development:** Juliana Dias Pedroso & Prof. Dr. Renato Farias do Valle Jr.
- **Supervision:** Prof. Dr. Teresa Cristina Tarlé Pissarra & Prof. Dr. Renato Farias do Valle Jr.

### Methodological References & Data Sources

- **Valle Junior, R. F. (2008).** *Diagnóstico de áreas de risco de erosão e conflito de uso dos solos na bacia do rio Uberaba*. PhD Thesis – UNESP/FCAV.
- **Valle Junior, R. F. et al. (2013).** Diagnóstico do Conflito de Uso e Ocupação do Solo na Bacia do Rio Uberaba. *Global Science and Technology*, 6(1):40–52. [ResearchGate](https://www.researchgate.net/publication/263367591_Diagnostico_do_Conflito_de_Uso_e_Ocupacao_do_Solo_na_Bacia_do_Rio_Uberaba)
- **Valle Junior, R. F. et al. (2014).** Environmental land use conflicts: a threat to soil conservation. *Land Use Policy*, 41:172–185. [DOI: 10.1016/j.landusepol.2014.06.006](https://doi.org/10.1016/j.landusepol.2014.06.006)
- **Valle Junior, R. F. et al. (2015).** Impacts of land use conflicts on riverine ecosystems. *Land Use Policy*, 43:48–62. [DOI: 10.1016/j.landusepol.2014.10.015](https://doi.org/10.1016/j.landusepol.2014.10.015)
- **Valera, C. A. et al. (2016).** The role of environmental land use conflicts in soil fertility: A study on the Uberaba River basin, Brazil. *Science of the Total Environment*, 562:463–473. [DOI: 10.1016/j.scitotenv.2016.04.046](https://doi.org/10.1016/j.scitotenv.2016.04.046)
- **Costa, R. C. A. et al. (2020).** Conflito de uso e indicadores morfométricos para a gestão de política de uso do solo. *Engenharia Sanitária e Ambiental*, 25(3):467–476. [DOI: 10.1590/S1413-41522020154825](https://doi.org/10.1590/S1413-41522020154825)
- **Ramalho Filho, A. & Beek, K. J. (1995).** *Sistema de avaliação da aptidão agrícola das terras*. EMBRAPA-CNPS.
- **Datasets:** [MapBiomas Collection 10](https://brasil.mapbiomas.org/) (1985–2024) · Embrapa Solos (Agricultural Land Capability 1:500,000) · IBGE (Minas Gerais Municipal Boundaries, 2025).

---

## Português

Aplicação desenvolvida em **Google Earth Engine (GEE)** para diagnóstico multitemporal de conflito de uso do solo (`LUCI = max(0, S - W)`) nos **853 municípios de Minas Gerais (1985–2024)**, utilizando **MapBiomas Coleção 10 (30 m)** e **Aptidão Agrícola das Terras (Embrapa 1:500.000)**.

- **Aplicação Web:** [https://luci-mg-app.onrender.com/](https://luci-mg-app.onrender.com/)

### Estrutura

1. **`01_preprocessamento_LUCI_MG.js`** — Script de pré-processamento (execução única):
   - Converte a Aptidão Agrícola Embrapa em classes `S` (1 a 4) e o MapBiomas Coleção 10 em intensidade de uso `W` (1 a 4), mascarando áreas urbanas, corpos d'água e mineração.
   - Gera o stack anual `LUCI` (`1985–2024`) em `30 m` e pré-calcula as estatísticas em hectares (`ha_YYYY_c0` a `ha_YYYY_c3`) para os 853 municípios de MG.
   - Exporta os assets para `projects/ee-jupedrosocsa/assets/LUCI_MG/` e CSV para o Google Drive.

2. **`02_app_LUCI_MG.js`** — GEE App interativo:
   - Visualização por ano (`1985–2024`), Moda Histórica (`1985–2024`) e Aptidão Agrícola (`S`).
   - Consulta instantânea dos 853 municípios via tabela pré-calculada ou cálculo sob demanda por polígono/retângulo desenhado.
   - Gráficos de série histórica (`ha` ou `%`) e exportação direta de **CSV** e **GeoTIFF** (`30 m`, com fallback automático para `100 m` em municípios extensos).

### Créditos

- **Grupo de Pesquisa:** [POLUS (CNPq)](https://www.grupopolus.com/)
- **Desenvolvimento:** Juliana Dias Pedroso & Prof. Dr. Renato Farias do Valle Jr.
- **Orientação:** Profª Dra. Teresa Cristina Tarlé Pissarra & Prof. Dr. Renato Farias do Valle Jr.

### Referências Metodológicas e Fontes

- **Valle Junior, R. F. (2008).** *Diagnóstico de áreas de risco de erosão e conflito de uso dos solos na bacia do rio Uberaba*. Tese (Doutorado) – UNESP/FCAV.
- **Valle Junior, R. F. et al. (2013).** Diagnóstico do Conflito de Uso e Ocupação do Solo na Bacia do Rio Uberaba. *Global Science and Technology*, 6(1):40–52. [ResearchGate](https://www.researchgate.net/publication/263367591_Diagnostico_do_Conflito_de_Uso_e_Ocupacao_do_Solo_na_Bacia_do_Rio_Uberaba)
- **Valle Junior, R. F. et al. (2014).** Environmental land use conflicts: a threat to soil conservation. *Land Use Policy*, 41:172–185. [DOI: 10.1016/j.landusepol.2014.06.006](https://doi.org/10.1016/j.landusepol.2014.06.006)
- **Valle Junior, R. F. et al. (2015).** Impacts of land use conflicts on riverine ecosystems. *Land Use Policy*, 43:48–62. [DOI: 10.1016/j.landusepol.2014.10.015](https://doi.org/10.1016/j.landusepol.2014.10.015)
- **Valera, C. A. et al. (2016).** The role of environmental land use conflicts in soil fertility: A study on the Uberaba River basin, Brazil. *Science of the Total Environment*, 562:463–473. [DOI: 10.1016/j.scitotenv.2016.04.046](https://doi.org/10.1016/j.scitotenv.2016.04.046)
- **Costa, R. C. A. et al. (2020).** Conflito de uso e indicadores morfométricos para a gestão de política de uso do solo. *Engenharia Sanitária e Ambiental*, 25(3):467–476. [DOI: 10.1590/S1413-41522020154825](https://doi.org/10.1590/S1413-41522020154825)
- **Ramalho Filho, A. & Beek, K. J. (1995).** *Sistema de avaliação da aptidão agrícola das terras*. EMBRAPA-CNPS.
- **Bases de dados:** [MapBiomas Coleção 10](https://brasil.mapbiomas.org/) (1985–2024) · Embrapa Solos (Aptidão Agrícola 1:500.000) · IBGE (Malha Municipal MG, 2025).
