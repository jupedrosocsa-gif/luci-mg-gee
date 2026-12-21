/*******************************************************************************
 * LUCI-MG | Script 1 de 2: PRÉ-PROCESSAMENTO (rodar uma única vez)
 ******************************************************************************/
var PASTA = 'projects/ee-jupedrosocsa/assets/LUCI_MG/';
var ANO_INI = 1985;
var ANO_FIM = 2024;

var municipios = ee.FeatureCollection(PASTA + 'MG_Municipios_2025');
var aptidao = ee.FeatureCollection(PASTA + 'aptidao_agr_embrapa_mg');
var mapbiomas = ee.Image(
  'projects/mapbiomas-public/assets/brazil/lulc/collection10/mapbiomas_brazil_collection10_integration_v2');

var proj = mapbiomas.select(0).projection().getInfo();

var limiteMG = municipios.geometry().bounds();
var mascaraMG = municipios
  .reduceToImage(['AREA_KM2'], ee.Reducer.first())
  .gt(0).selfMask();

var APTIDAO_PARA_S = {
  '1ABC': 1, '1ABc': 1, '1Abc': 1, '1aBC': 1, '1aBc': 1, '1abC': 1,
  '1(a)bC': 1, '1(ab)C': 1, '1(b)C': 1,
  '2abc': 1, '2ab(c)': 1, '2a(bc)': 1, '2a(b)': 1,
  '2(a)bc': 1, '2(a)b(c)': 1, '2(ab)c': 1, '2(b)c': 1,
  '3(a)': 2, '3(ab)': 2, '3(abc)': 2, '3(b)': 2, '3(bc)': 2, '3(c)': 2,
  '4P': 2, '4p': 2,
  '4(p)': 3, '5n': 3, '5(n)': 3, '5(s)_(n)': 3,
  '6': 4, 'Unidade': 4, 'Terra': 4
};

var aptidaoS = aptidao.filterBounds(limiteMG).map(function (f) {
  var legenda = ee.String(ee.Algorithms.If(f.get('legenda_ap'), f.get('legenda_ap'), 'NA'));
  var codigo = ee.String(legenda.trim().split(' ').get(0));
  var s = ee.Number(ee.Dictionary(APTIDAO_PARA_S).get(codigo, 0));
  return f.set({codigo_apt: codigo, S: s});
});

var S = aptidaoS
  .filter(ee.Filter.gt('S', 0))
  .reduceToImage(['S'], ee.Reducer.first())
  .rename('S')
  .toByte()
  .updateMask(mascaraMG);

var USO_DE = [
  18, 19, 20, 35, 36, 39, 40, 41, 46, 47, 48, 62,
  15, 21,
  9,
  3, 4, 5, 6, 11, 12, 13, 29, 32, 49, 50
];
var USO_PARA = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  2, 2,
  3,
  4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4
];

function usoW(ano) {
  return mapbiomas.select('classification_' + ano).remap(USO_DE, USO_PARA).rename('W');
}

function luciAno(ano) {
  return S.subtract(usoW(ano)).max(0).toByte().rename('luci_' + ano);
}

var luci = luciAno(ANO_INI);
for (var a = ANO_INI + 1; a <= ANO_FIM; a++) {
  luci = luci.addBands(luciAno(a));
}

var areaPorClasse = ee.Image([]);
for (var y = ANO_INI; y <= ANO_FIM; y++) {
  for (var c = 0; c <= 3; c++) {
    areaPorClasse = areaPorClasse.addBands(
      ee.Image.pixelArea().divide(1e4)
        .updateMask(luci.select('luci_' + y).eq(c))
        .rename('ha_' + y + '_c' + c));
  }
}

var estatisticas = areaPorClasse.reduceRegions({
  collection: municipios.select(['CD_MUN', 'NM_MUN', 'NM_RGI', 'NM_RGINT', 'AREA_KM2']),
  reducer: ee.Reducer.sum(),
  crs: proj.crs,
  crsTransform: proj.transform,
  tileScale: 8
}).map(function (f) {
  return ee.Feature(null, f.toDictionary());
});

print('Municípios de MG (esperado: 853):', municipios.size());
print('Polígonos de aptidão no recorte:', aptidaoS.size());
print('Polígonos por código de aptidão:', aptidaoS.aggregate_histogram('codigo_apt'));
print('Códigos SEM classe S (devem ser só "Área" e "Corpos"):',
  aptidaoS.filter(ee.Filter.eq('S', 0)).aggregate_histogram('codigo_apt'));
print('Polígonos por classe S:', aptidaoS.aggregate_histogram('S'));

Map.centerObject(municipios, 6);
Map.addLayer(S, {min: 1, max: 4, palette: ['a6611a', 'dfc27d', '80cdc1', '018571']}, 'S – aptidão (1–4)', false);
Map.addLayer(usoW(ANO_FIM).updateMask(mascaraMG), {min: 1, max: 4, palette: ['e974ed', 'ffd966', '7a5900', '1f8d49']}, 'W – uso ' + ANO_FIM, false);
Map.addLayer(luci.select('luci_' + ANO_FIM), {min: 0, max: 3, palette: ['1a9850', 'fee08b', 'fc8d59', 'd73027']}, 'LUCI ' + ANO_FIM);
Map.addLayer(ee.Image().byte().paint(municipios, 1, 0.5), {palette: ['555555']}, 'Municípios');

Export.image.toAsset({
  image: S,
  description: 'LUCI_MG_1_aptidao_S',
  assetId: PASTA + 'aptidao_S_mg_30m',
  region: limiteMG,
  crs: proj.crs,
  crsTransform: proj.transform,
  maxPixels: 1e13,
  pyramidingPolicy: {'.default': 'mode'}
});

Export.image.toAsset({
  image: luci,
  description: 'LUCI_MG_2_luci_1985_2024',
  assetId: PASTA + 'luci_mg_c10_1985_2024',
  region: limiteMG,
  crs: proj.crs,
  crsTransform: proj.transform,
  maxPixels: 1e13,
  pyramidingPolicy: {'.default': 'mode'}
});

Export.table.toAsset({
  collection: estatisticas,
  description: 'LUCI_MG_3_estatisticas_municipios',
  assetId: PASTA + 'luci_mg_municipios_c10'
});

Export.table.toDrive({
  collection: estatisticas,
  description: 'LUCI_MG_4_estatisticas_municipios_CSV',
  folder: 'GEE_LUCI_MG',
  fileNamePrefix: 'luci_mg_municipios_c10_1985_2024',
  fileFormat: 'CSV'
});
