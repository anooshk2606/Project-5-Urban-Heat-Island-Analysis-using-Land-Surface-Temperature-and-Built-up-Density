var aoi = ee.FeatureCollection(
  'projects/my-project-17036/assets/Bangalore_District'
);


Map.centerObject(aoi, 10);

Map.addLayer(aoi, {
  color: 'red'
}, 'AOI');


var collection = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterBounds(aoi)
  .filterDate('2023-01-01', '2023-12-31')
  .filter(ee.Filter.lt('CLOUD_COVER', 10));

print(collection);

var image = collection.median().clip(aoi);

Map.addLayer(image, {
  bands: ['SR_B4', 'SR_B3', 'SR_B2'],
  min: 7000,
  max: 18000
}, 'RGB');

var ndvi = image.normalizedDifference(
  ['SR_B5', 'SR_B4']
).rename('NDVI');

Map.addLayer(ndvi, {
  min: -1,
  max: 1,
  palette: [
    'brown',
    'yellow',
    'green'
  ]
}, 'NDVI');

var lst = image.select('ST_B10')
  .multiply(0.00341802)
  .add(149.0)
  .subtract(273.15)
  .rename('LST');

Map.addLayer(
  lst,
  {
    min: 20,
    max: 45,
    palette: [
      'blue',
      'cyan',
      'green',
      'yellow',
      'orange',
      'red'
    ]
  },
  'LST'
);

var uhi = lst.gt(35);

Map.addLayer(
  uhi.updateMask(uhi),
  {
    palette: ['red']
  },
  'UHI'
);

var ndbi = image.normalizedDifference(
  ['SR_B6', 'SR_B5']
).rename('NDBI');

Map.addLayer(
  ndbi,
  {
    min: -0.5,
    max: 0.5,
    palette: [
      'green',
      'white',
      'red'
    ]
  },
  'NDBI'
);

Map.addLayer(
  lst,
  {
    min: 20,
    max: 45,
    palette: ['blue', 'yellow', 'red']
  },
  'LST'
);

Map.addLayer(
  ndbi,
  {
    min: -0.5,
    max: 0.5,
    palette: ['green', 'white', 'black']
  },
  'NDBI'
);

var stats = lst.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: aoi,
  scale: 30,
  maxPixels: 1e13
});

print('Average Temperature', stats);

var areaImage = uhi.multiply(
  ee.Image.pixelArea()
);

var area = areaImage.reduceRegion({
  reducer: ee.Reducer.sum(),
  geometry: aoi,
  scale: 30,
  maxPixels: 1e13
});

print('Heat Zone Area (sq.m)', area);

var sqkm =
  ee.Number(area.get('LST'))
    .divide(1000000);

print('Heat Zone Area (sq.km)', sqkm);

Export.image.toDrive({

  image: lst,

  description: 'LST_Bangalore',

  folder: 'EarthEngine',

  region: aoi,

  scale: 30,

  maxPixels: 1e13

});

Export.image.toDrive({

  image: ndvi,

  description: 'NDVI_Bangalore',

  folder: 'EarthEngine',

  region: aoi,

  scale: 30,

  maxPixels: 1e13

});

Export.image.toDrive({

  image: ndbi,

  description: 'NDBI_Bangalore',

  folder: 'EarthEngine',

  region: aoi,

  scale: 30,

  maxPixels: 1e13

});

Export.image.toDrive({

  image: uhi,

  description: 'UHI_Bangalore',

  folder: 'EarthEngine',

  region: aoi,

  scale: 30,

  maxPixels: 1e13

});