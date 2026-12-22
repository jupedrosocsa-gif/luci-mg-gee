/*******************************************************************************
 * LUCI-MG | Script 2 de 2: APP ESTADUAL DE CONFLITO DE USO DO SOLO (MG)
 * -----------------------------------------------------------------------------
 * Requer os assets gerados pelo Script 1 (01_preprocessamento_LUCI_MG.js)
 * com permissão "Anyone can read" para publicação como GEE App público:
 *   - projects/ee-jupedrosocsa/assets/LUCI_MG/MG_Municipios_2025
 *   - projects/ee-jupedrosocsa/assets/LUCI_MG/aptidao_S_mg_30m
 *   - projects/ee-jupedrosocsa/assets/LUCI_MG/luci_mg_c10_1985_2024
 *   - projects/ee-jupedrosocsa/assets/LUCI_MG/luci_mg_municipios_c10
 *
 * Grupo de Pesquisa POLUS (CNPq)
 * Desenvolvimento: Juliana Dias Pedroso & Prof. Dr. Renato Farias do Valle Jr.
 * Orientação: Profª Dra. Teresa Cristina Tarlé Pissarra & Prof. Dr. Renato Farias do Valle Jr.
 ******************************************************************************/

// =============================================================================
// 1. ASSETS E CONSTANTES
// =============================================================================
var PASTA = 'projects/ee-jupedrosocsa/assets/LUCI_MG/';
var ANO_INI = 1985;
var ANO_FIM = 2024;

var municipios = ee.FeatureCollection(PASTA + 'MG_Municipios_2025');
var aptidaoS   = ee.Image(PASTA + 'aptidao_S_mg_30m');
var luciStack  = ee.Image(PASTA + 'luci_mg_c10_1985_2024');
var statsMun   = ee.FeatureCollection(PASTA + 'luci_mg_municipios_c10');

var ANOS = [];
for (var y = ANO_INI; y <= ANO_FIM; y++) { ANOS.push(y); }

var PALETA_LUCI = ['#1a9850', '#fee08b', '#fc8d59', '#d73027'];
var NOMES_LUCI  = ['0 – Sem conflito', '1 – Baixo', '2 – Moderado', '3 – Alto / Severo'];

var PALETA_S = ['#a6611a', '#dfc27d', '#80cdc1', '#018571'];
var NOMES_S  = [
  'S1 – Lavouras (boa/regular)',
  'S2 – Lavoura restrita / Pastagem plantada',
  'S3 – Pastagem restrita / natural / Silvicultura',
  'S4 – Preservação (Grupo 6, UCs, TIs)'
];

var VIS_LUCI = {min: 0, max: 3, palette: PALETA_LUCI};
var VIS_S    = {min: 1, max: 4, palette: PALETA_S};

// Contorno dos municípios de MG (camada leve para visualização)
var contornoMG = ee.Image().byte().paint(municipios, 1, 0.7);

// Moda histórica (classe LUCI mais frequente entre 1985 e 2024)
var luciModa = ee.ImageCollection(
  ANOS.map(function (a) { return luciStack.select('luci_' + a).rename('LUCI'); })
).mode();

// Estado atual do App
var state = {
  ano: ANO_FIM,
  camada: 'LUCI (ano selecionado)',
  unidade: 'Hectares (ha)',
  modo: 'Selecionar município (MG)',
  geom: null,
  rotulo: null,
  cdMun: null,
  ultimaTabela: null
};

// =============================================================================
// 2. CONFIGURAÇÃO DO MAPA E LEGENDA
// =============================================================================
ui.root.clear();
var map = ui.Map();
map.setOptions('HYBRID');
map.centerObject(municipios, 6);

// Painel lateral esquerdo
var painel = ui.Panel({
  style: {
    width: '340px',
    padding: '12px',
    backgroundColor: '#fafafa'
  }
});

// Painel principal: painel lateral + mapa
ui.root.add(ui.SplitPanel({
  firstPanel: painel,
  secondPanel: map,
  orientation: 'horizontal'
}));

// Legenda cartográfica no canto inferior direito do mapa
var legendaPanel = ui.Panel({
  style: {
    position: 'bottom-right',
    padding: '8px 12px',
    backgroundColor: 'rgba(255,255,255,0.92)',
    border: '1px solid #ccc'
  }
});
map.add(legendaPanel);

function atualizarLegenda() {
  legendaPanel.clear();
  var isApt = state.camada === 'Aptidão Agrícola (S: 1–4)';
  var titulo = isApt ? 'Aptidão Agrícola (S)' : 'Índice LUCI (' +
    (state.camada === 'LUCI Moda Histórica (1985–2024)' ? 'Moda 1985–2024' : state.ano) + ')';
  var cores = isApt ? PALETA_S : PALETA_LUCI;
  var nomes = isApt ? NOMES_S : NOMES_LUCI;

  legendaPanel.add(ui.Label(titulo, {fontWeight: 'bold', fontSize: '12px', margin: '0 0 6px 0'}));
  for (var i = 0; i < cores.length; i++) {
    var corBox = ui.Label('', {
      backgroundColor: cores[i],
      padding: '7px',
      margin: '0 6px 3px 0',
      border: '1px solid #666'
    });
    var desc = ui.Label(nomes[i], {fontSize: '11px', margin: '1px 0 3px 0'});
    legendaPanel.add(ui.Panel([corBox, desc], ui.Panel.Layout.Flow('horizontal')));
  }
}

// Painel de gráficos (canto inferior esquerdo do mapa)
var chartPanel = ui.Panel({
  style: {
    position: 'bottom-left',
    width: '500px',
    maxHeight: '340px',
    shown: false,
    padding: '8px',
    backgroundColor: 'rgba(255,255,255,0.95)',
    border: '1px solid #bbb'
  }
});
map.add(chartPanel);

// =============================================================================
// 3. CONTEÚDO DO PAINEL LATERAL
// =============================================================================
painel.add(ui.Label('LUCI-MG | Conflito de Uso do Solo', {
  fontWeight: 'bold', fontSize: '17px', color: '#1b5e20', margin: '0 0 4px 0'
}));
painel.add(ui.Label(
  'Diagnóstico multitemporal (1985–2024) para os 853 municípios de Minas Gerais ' +
  'com base no MapBiomas Coleção 10 e Aptidão Agrícola (Embrapa 1:500.000).',
  {fontSize: '11.5px', color: '#444', margin: '0 0 10px 0'}
));

// --- Seção 1: Camada e Ano ---
painel.add(ui.Label('1. Visualização no Mapa', {fontWeight: 'bold', fontSize: '13px', margin: '6px 0 4px 0'}));

var camadaSelect = ui.Select({
  items: ['LUCI (ano selecionado)', 'LUCI Moda Histórica (1985–2024)', 'Aptidão Agrícola (S: 1–4)'],
  value: state.camada,
  style: {stretch: 'horizontal'},
  onChange: function (val) {
    state.camada = val;
    anoSlider.setDisabled(val !== 'LUCI (ano selecionado)');
    atualizarCamadasMapa();
    if (state.geom && state.ultimaTabela) {
      renderizarGraficos(state.ultimaTabela, state.rotulo);
    }
  }
});
painel.add(camadaSelect);

var anoLabel = ui.Label('Ano exibido: ' + state.ano, {fontSize: '12px', margin: '6px 0 0 0'});
painel.add(anoLabel);

var anoSlider = ui.Slider({
  min: ANO_INI,
  max: ANO_FIM,
  value: ANO_FIM,
  step: 1,
  style: {stretch: 'horizontal'},
  onChange: function (val) {
    state.ano = val;
    anoLabel.setValue('Ano exibido: ' + val);
    atualizarCamadasMapa();
    if (state.geom && state.ultimaTabela) {
      renderizarGraficos(state.ultimaTabela, state.rotulo);
    }
  }
});
painel.add(anoSlider);

// --- Seção 2: Seleção de Área ---
painel.add(ui.Label('2. Seleção da Área de Estudo', {fontWeight: 'bold', fontSize: '13px', margin: '12px 0 4px 0'}));

var modoSelect = ui.Select({
  items: [
    'Selecionar município (MG)',
    'Clicar no município no mapa',
    'Desenhar polígono',
    'Desenhar retângulo'
  ],
  value: state.modo,
  style: {stretch: 'horizontal'},
  onChange: function (val) {
    state.modo = val;
    municipioSelect.style().set('shown', val === 'Selecionar município (MG)');
    limparDesenho();
    if (val === 'Desenhar polígono') {
      drawingTools.setShape('polygon');
      drawingTools.draw();
      mostrarStatus('Desenhe um polígono no mapa para calcular o LUCI.', '#1565c0');
    } else if (val === 'Desenhar retângulo') {
      drawingTools.setShape('rectangle');
      drawingTools.draw();
      mostrarStatus('Desenhe um retângulo no mapa para calcular o LUCI.', '#1565c0');
    } else if (val === 'Clicar no município no mapa') {
      drawingTools.stop();
      mostrarStatus('Clique em qualquer município de MG no mapa.', '#1565c0');
    } else {
      drawingTools.stop();
      mostrarStatus('Escolha um município na lista abaixo.', '#555');
    }
  }
});
painel.add(modoSelect);

var municipioSelect = ui.Select({
  items: ['Carregando 853 municípios...'],
  placeholder: 'Escolha um município de MG',
  disabled: true,
  style: {stretch: 'horizontal'},
  onChange: function (nomeMun) {
    if (nomeMun) { selecionarMunicipioPorNome(nomeMun); }
  }
});
painel.add(municipioSelect);

// Carrega lista alfabética dos 853 municípios sem bloquear a interface
municipios.aggregate_array('NM_MUN').sort().evaluate(function (lista) {
  if (!lista || lista.length === 0) {
    municipioSelect.setPlaceholder('Erro ao carregar municípios');
    return;
  }
  municipioSelect.items().reset(lista);
  municipioSelect.setDisabled(false);
  municipioSelect.setPlaceholder('Escolha um município (' + lista.length + ')');
});

var unidadeSelect = ui.Select({
  items: ['Hectares (ha)', 'Percentual (%)'],
  value: state.unidade,
  style: {stretch: 'horizontal', margin: '4px 0 0 0'},
  onChange: function (val) {
    state.unidade = val;
    if (state.ultimaTabela) {
      renderizarGraficos(state.ultimaTabela, state.rotulo);
    }
  }
});
painel.add(ui.Label('Unidade dos gráficos:', {fontSize: '11.5px', margin: '6px 0 0 0'}));
painel.add(unidadeSelect);

var btnLimpar = ui.Button({
  label: 'Limpar seleção / voltar para MG',
  style: {stretch: 'horizontal', margin: '6px 0 0 0'},
  onClick: function () {
    limparDesenho();
    state.geom = null;
    state.rotulo = null;
    state.cdMun = null;
    state.ultimaTabela = null;
    chartPanel.style().set('shown', false);
    downloadPanel.clear();
    map.centerObject(municipios, 6);
    atualizarCamadasMapa();
    mostrarStatus('Visualizando todo o estado de Minas Gerais.', '#555');
  }
});
painel.add(btnLimpar);

var statusLabel = ui.Label('Escolha um município ou clique no mapa para iniciar.', {
  fontSize: '11.5px', color: '#555', margin: '6px 0 6px 0'
});
painel.add(statusLabel);

function mostrarStatus(texto, cor) {
  statusLabel.setValue(texto);
  statusLabel.style().set('color', cor || '#333');
}

// --- Seção 3: Downloads (compatível com GEE App público) ---
painel.add(ui.Label('3. Download dos Resultados', {fontWeight: 'bold', fontSize: '13px', margin: '10px 0 4px 0'}));

var btnDownload = ui.Button({
  label: 'Gerar links de download (CSV e GeoTIFF)',
  style: {stretch: 'horizontal', backgroundColor: '#1976d2', color: 'white'},
  onClick: gerarLinksDownload
});
painel.add(btnDownload);

var downloadPanel = ui.Panel({style: {margin: '4px 0 8px 0'}});
painel.add(downloadPanel);

// --- Seção 4: Metodologia, Créditos e Referências ---
var sobreAberto = false;
var sobrePanel = ui.Panel({style: {shown: false, padding: '6px', backgroundColor: '#f0f4f0', border: '1px solid #d0dcd0'}});

var btnSobre = ui.Button({
  label: '▸ Metodologia, Créditos e Referências',
  style: {stretch: 'horizontal', margin: '8px 0 4px 0'},
  onClick: function () {
    sobreAberto = !sobreAberto;
    sobrePanel.style().set('shown', sobreAberto);
    btnSobre.setLabel((sobreAberto ? '▾ ' : '▸ ') + 'Metodologia, Créditos e Referências');
  }
});
painel.add(btnSobre);
painel.add(sobrePanel);

sobrePanel.add(ui.Label(
  'Metodologia (LUCI = S − W):\n' +
  '• S (1 a 4): uso potencial pela Aptidão Agrícola das Terras (Embrapa 1:500.000).\n' +
  '• W (1 a 4): intensidade do uso atual (MapBiomas Coleção 10, 30 m, 1985–2024).\n' +
  '• Classes: ≤0 Sem conflito | 1 Baixo | 2 Moderado | 3 Alto/Severo.\n' +
  '• Áreas urbanas, corpos d’água e mineração são mascarados do cálculo.',
  {fontSize: '11px', whiteSpace: 'pre-line', margin: '2px 0 6px 0'}
));

sobrePanel.add(ui.Label(
  'Grupo de Pesquisa POLUS (CNPq)\n' +
  'Desenvolvimento: Juliana Dias Pedroso & Prof. Dr. Renato Farias do Valle Jr.\n' +
  'Orientação: Profª Dra. Teresa Cristina Tarlé Pissarra & Prof. Dr. Renato Farias do Valle Jr.',
  {fontSize: '11px', whiteSpace: 'pre-line', margin: '2px 0 2px 0'}
));
sobrePanel.add(ui.Label('Site do Grupo POLUS', {fontSize: '11px', margin: '0 0 2px 0'}, 'https://www.grupopolus.com/'));
sobrePanel.add(ui.Label('LinkedIn – Juliana Dias Pedroso', {fontSize: '11px', margin: '0 0 6px 0'}, 'https://www.linkedin.com/in/juliana-dias-pedroso/'));

sobrePanel.add(ui.Label(
  'Referências principais:\n' +
  '• Valle Junior (2008). Tese de Doutorado – UNESP/FCAV.\n' +
  '• Valle Junior et al. (2013). Global Sci. Technol., 6(1):40–52.\n' +
  '• Valle Junior et al. (2014). Land Use Policy, 41:172–185.\n' +
  '• Valle Junior et al. (2015). Land Use Policy, 43:48–62.\n' +
  '• Valera et al. (2016). Sci. Total Environ., 562:463–473.\n' +
  '• Costa et al. (2020). Eng. Sanit. Ambient., 25(3):467–476.\n' +
  '• Ramalho Filho & Beek (1995). EMBRAPA-CNPS.\n' +
  '• Embrapa Solos. Aptidão Agrícola do Brasil (1:500.000).\n' +
  '• MapBiomas (2025). Coleção 10 (1985–2024).\n' +
  '• IBGE (2025). Malha Municipal de Minas Gerais.',
  {fontSize: '10px', whiteSpace: 'pre-line', color: '#333', margin: '2px 0'}
));

// =============================================================================
// 4. FERRAMENTAS DE DESENHO E CLIQUE NO MAPA
// =============================================================================
var drawingTools = map.drawingTools();
drawingTools.setShown(false);
while (drawingTools.layers().length() > 0) {
  drawingTools.layers().remove(drawingTools.layers().get(0));
}
var geomLayer = ui.Map.GeometryLayer({geometries: null, name: 'aoi', color: '#00bcd4', shown: true});
drawingTools.layers().add(geomLayer);

function limparDesenho() {
  var geoms = drawingTools.layers().get(0).geometries();
  while (geoms.length() > 0) { geoms.remove(geoms.get(0)); }
}

drawingTools.onDraw(ui.util.debounce(function () {
  var geoms = drawingTools.layers().get(0).geometries();
  if (geoms.length() === 0) { return; }
  var geom = geoms.get(0);
  drawingTools.stop();
  state.geom = geom;
  state.rotulo = 'Área desenhada';
  state.cdMun = null;
  map.centerObject(geom, 10);
  atualizarCamadasMapa();
  calcularAreaSobDemanda(geom, state.rotulo);
}, 400));

map.onClick(function (coords) {
  if (state.modo !== 'Clicar no município no mapa') { return; }
  var pt = ee.Geometry.Point([coords.lon, coords.lat]);
  var mun = municipios.filterBounds(pt).first();
  mostrarStatus('Identificando município clicado...', '#1565c0');
  ee.Algorithms.If(mun, mun.get('NM_MUN'), null).evaluate(function (nome) {
    if (!nome) {
      mostrarStatus('Ponto fora de Minas Gerais.', '#c62828');
      return;
    }
    selecionarMunicipioPorNome(nome);
  });
});

// =============================================================================
// 5. ATUALIZAÇÃO DE CAMADAS DO MAPA
// =============================================================================
function obterImagemAtual() {
  if (state.camada === 'Aptidão Agrícola (S: 1–4)') {
    return {img: aptidaoS, vis: VIS_S, nome: 'Aptidão Agrícola (S)'};
  }
  if (state.camada === 'LUCI Moda Histórica (1985–2024)') {
    return {img: luciModa, vis: VIS_LUCI, nome: 'LUCI Moda (1985–2024)'};
  }
  return {img: luciStack.select('luci_' + state.ano), vis: VIS_LUCI, nome: 'LUCI ' + state.ano};
}

function atualizarCamadasMapa() {
  map.layers().reset();
  var camada = obterImagemAtual();
  var imgExibir = state.geom ? camada.img.clip(state.geom) : camada.img;
  map.addLayer(imgExibir, camada.vis, camada.nome);
  map.addLayer(contornoMG, {palette: ['#444444']}, 'Limites municipais (MG)', true, 0.5);
  if (state.geom) {
    var borda = ee.Image().byte().paint(ee.FeatureCollection([ee.Feature(state.geom)]), 1, 2.5);
    map.addLayer(borda, {palette: ['#00e5ff']}, 'Área selecionada: ' + (state.rotulo || ''));
  }
  atualizarLegenda();
}

// =============================================================================
// 6. CONSULTA RÁPIDA DE MUNICÍPIO (TABELA PRÉ-CALCULADA)
// =============================================================================
function selecionarMunicipioPorNome(nome) {
  mostrarStatus('Carregando ' + nome + '...', '#1565c0');
  var munFC = municipios.filter(ee.Filter.eq('NM_MUN', nome));
  var munFeat = munFC.first();

  munFeat.get('CD_MUN').evaluate(function (cd) {
    if (!cd) {
      mostrarStatus('Município não encontrado: ' + nome, '#c62828');
      return;
    }
    state.geom = munFC.geometry();
    state.rotulo = nome + ' (MG)';
    state.cdMun = cd;
    downloadPanel.clear();
    map.centerObject(state.geom, 9);
    atualizarCamadasMapa();

    // Lê a linha pré-calculada da tabela de 853 municípios (instantâneo!)
    statsMun.filter(ee.Filter.eq('CD_MUN', cd)).first().toDictionary().evaluate(function (dict) {
      if (!dict) {
        mostrarStatus('Sem estatísticas pré-calculadas; calculando sob demanda...', '#ef6c00');
        calcularAreaSobDemanda(state.geom, state.rotulo);
        return;
      }
      var linhas = [];
      for (var i = 0; i < ANOS.length; i++) {
        var a = ANOS[i];
        var c0 = Number(dict['ha_' + a + '_c0'] || 0);
        var c1 = Number(dict['ha_' + a + '_c1'] || 0);
        var c2 = Number(dict['ha_' + a + '_c2'] || 0);
        var c3 = Number(dict['ha_' + a + '_c3'] || 0);
        linhas.push({ano: a, c0: c0, c1: c1, c2: c2, c3: c3});
      }
      state.ultimaTabela = linhas;
      renderizarGraficos(linhas, state.rotulo);
      mostrarStatus('Município carregado: ' + state.rotulo, '#2e7d32');
    });
  });
}

// =============================================================================
// 7. CÁLCULO SOB DEMANDA PARA ÁREAS DESENHADAS (pixelArea em ha)
// =============================================================================
function calcularAreaSobDemanda(geom, rotulo) {
  mostrarStatus('Calculando série histórica (1985–2024) para ' + rotulo + '...', '#1565c0');
  downloadPanel.clear();

  var areaHa = ee.Image.pixelArea().divide(1e4).rename('area');
  var tabela = ee.FeatureCollection(
    ee.List(ANOS).map(function (a) {
      var anoNum = ee.Number(a);
      var banda = ee.String('luci_').cat(anoNum.format('%.0f'));
      var img = areaHa.addBands(luciStack.select(banda).rename('classe'));
      var grupos = ee.List(img.reduceRegion({
        reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'classe'}),
        geometry: geom,
        scale: 30,
        maxPixels: 1e10,
        bestEffort: true
      }).get('groups'));

      var dict = ee.Dictionary.fromLists(
        grupos.map(function (g) { return ee.Number(ee.Dictionary(g).get('classe')).format('%.0f'); }),
        grupos.map(function (g) { return ee.Number(ee.Dictionary(g).get('sum')); })
      );

      return ee.Feature(null, {
        ano: anoNum,
        c0: ee.Number(dict.get('0', 0)),
        c1: ee.Number(dict.get('1', 0)),
        c2: ee.Number(dict.get('2', 0)),
        c3: ee.Number(dict.get('3', 0))
      });
    })
  );

  tabela.evaluate(function (fc, err) {
    if (err || !fc || !fc.features) {
      mostrarStatus('Erro ao calcular área (tente um recorte menor): ' + err, '#c62828');
      return;
    }
    var linhas = fc.features.map(function (f) { return f.properties; });
    state.ultimaTabela = linhas;
    renderizarGraficos(linhas, rotulo);
    mostrarStatus('Cálculo concluído para ' + rotulo + '.', '#2e7d32');
  });
}

// =============================================================================
// 8. GRÁFICOS INTERATIVOS
// =============================================================================
function renderizarGraficos(linhas, rotulo) {
  chartPanel.style().set('shown', true);
  chartPanel.clear();

  var emPct = state.unidade === 'Percentual (%)';
  var tabelaDados = [['Ano', 'Sem conflito', 'Baixo', 'Moderado', 'Alto / Severo']];

  for (var i = 0; i < linhas.length; i++) {
    var r = linhas[i];
    var total = r.c0 + r.c1 + r.c2 + r.c3;
    if (emPct && total > 0) {
      tabelaDados.push([
        String(r.ano),
        +(100 * r.c0 / total).toFixed(2),
        +(100 * r.c1 / total).toFixed(2),
        +(100 * r.c2 / total).toFixed(2),
        +(100 * r.c3 / total).toFixed(2)
      ]);
    } else {
      tabelaDados.push([
        String(r.ano),
        +r.c0.toFixed(1),
        +r.c1.toFixed(1),
        +r.c2.toFixed(1),
        +r.c3.toFixed(1)
      ]);
    }
  }

  var chartSerie = ui.Chart(tabelaDados).setChartType('AreaChart').setOptions({
    title: 'Evolução do LUCI (1985–2024) – ' + rotulo,
    isStacked: emPct ? 'percent' : true,
    hAxis: {title: 'Ano', slantedText: true, showTextEvery: 5},
    vAxis: {title: emPct ? 'Participação (%)' : 'Área (ha)'},
    colors: PALETA_LUCI,
    legend: {position: 'top', maxLines: 2},
    chartArea: {width: '80%', height: '62%'},
    height: 220
  });

  // Resumo numérico do ano selecionado no slider
  var linhaAno = linhas.filter(function (l) { return l.ano === state.ano; })[0] || linhas[linhas.length - 1];
  var tot = linhaAno.c0 + linhaAno.c1 + linhaAno.c2 + linhaAno.c3;
  var pct = function (v) { return tot > 0 ? (100 * v / tot).toFixed(1) + '%' : '0%'; };
  var resumo = ui.Label(
    'Ano ' + linhaAno.ano + ' — Sem conflito: ' + linhaAno.c0.toFixed(0) + ' ha (' + pct(linhaAno.c0) + ')' +
    ' | Baixo: ' + linhaAno.c1.toFixed(0) + ' ha (' + pct(linhaAno.c1) + ')' +
    ' | Moderado: ' + linhaAno.c2.toFixed(0) + ' ha (' + pct(linhaAno.c2) + ')' +
    ' | Alto/Severo: ' + linhaAno.c3.toFixed(0) + ' ha (' + pct(linhaAno.c3) + ')',
    {fontSize: '11px', color: '#222', margin: '4px 4px 0 4px'}
  );

  chartPanel.add(chartSerie);
  chartPanel.add(resumo);
}

// =============================================================================
// 9. DOWNLOAD DIRETO (CSV E GEOTIFF VIA URL – COMPATÍVEL COM APP PÚBLICO)
// =============================================================================
function gerarLinksDownload() {
  downloadPanel.clear();
  if (!state.geom || !state.ultimaTabela) {
    mostrarStatus('Selecione um município ou desenhe uma área antes de baixar.', '#c62828');
    return;
  }

  mostrarStatus('Gerando links de download...', '#1565c0');

  // 1) CSV da série histórica (1985–2024)
  var fcCSV = ee.FeatureCollection(state.ultimaTabela.map(function (r) {
    return ee.Feature(null, {
      area: state.rotulo,
      ano: r.ano,
      sem_conflito_ha: r.c0,
      baixo_ha: r.c1,
      moderado_ha: r.c2,
      alto_severo_ha: r.c3
    });
  }));

  fcCSV.getDownloadURL({
    format: 'csv',
    filename: 'LUCI_MG_' + state.rotulo.replace(/[^a-zA-Z0-9]/g, '_')
  }, function (url, err) {
    if (url) {
      downloadPanel.add(ui.Label('⬇ Baixar tabela histórica (CSV)', {
        fontSize: '12px', color: '#1565c0', margin: '4px 0'
      }, url));
    } else {
      downloadPanel.add(ui.Label('Erro ao gerar CSV: ' + err, {fontSize: '11px', color: '#c62828'}));
    }
  });

  // 2) GeoTIFF do ano selecionado (para recortes de tamanho compatível com getDownloadURL)
  var imgAno = luciStack.select('luci_' + state.ano).clip(state.geom);
  imgAno.getDownloadURL({
    name: 'LUCI_' + state.ano + '_' + state.rotulo.replace(/[^a-zA-Z0-9]/g, '_'),
    region: state.geom,
    scale: 30,
    format: 'GEO_TIFF'
  }, function (url, err) {
    if (url) {
      downloadPanel.add(ui.Label('⬇ Baixar raster LUCI ' + state.ano + ' (GeoTIFF 30 m)', {
        fontSize: '12px', color: '#2e7d32', margin: '4px 0'
      }, url));
      mostrarStatus('Links de download prontos!', '#2e7d32');
    } else {
      downloadPanel.add(ui.Label(
        'Raster em 30 m excede o limite de download direto para municípios muito grandes. ' +
        'Para baixar em 100 m ou usar o recorte total, desenhe uma subárea menor.',
        {fontSize: '10.5px', color: '#e65100', margin: '4px 0'}
      ));
      // Fallback automático em 100 m para municípios grandes (ex.: Paracatu, Unaí, João Pinheiro)
      imgAno.getDownloadURL({
        name: 'LUCI_' + state.ano + '_100m_' + state.rotulo.replace(/[^a-zA-Z0-9]/g, '_'),
        region: state.geom,
        scale: 100,
        format: 'GEO_TIFF'
      }, function (url100) {
        if (url100) {
          downloadPanel.add(ui.Label('⬇ Baixar raster LUCI ' + state.ano + ' (GeoTIFF 100 m)', {
            fontSize: '12px', color: '#2e7d32', margin: '2px 0'
          }, url100));
        }
      });
      mostrarStatus('CSV pronto (raster ajustado para 100 m devido ao tamanho da área).', '#2e7d32');
    }
  });
}

// =============================================================================
// 10. INICIALIZAÇÃO
// =============================================================================
atualizarCamadasMapa();
