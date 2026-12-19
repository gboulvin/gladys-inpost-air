// Texts shown by the code (action messages, widget content): English, French,
// German and Spanish, like the manifest.

export const POLLUTANT_NAMES = {
  pm25: { en: 'PM2.5', fr: 'PM2.5', de: 'PM2,5', es: 'PM2.5' },
  pm10: { en: 'PM10', fr: 'PM10', de: 'PM10', es: 'PM10' },
};

export const MESSAGES = {
  noLocker: {
    en: 'No parcel locker configured: add its code in the configuration.',
    fr: 'Aucun Paczkomat configuré : ajoutez son code dans la configuration.',
    de: 'Kein Paczkomat konfiguriert: Code in der Konfiguration hinzufügen.',
    es: 'Ningún Paczkomat configurado: añade su código en la configuración.',
  },
  noSensor: (code) => ({
    en: `Locker ${code} has no air sensor.`,
    fr: `Le Paczkomat ${code} n'a pas de capteur d'air.`,
    de: `Der Paczkomat ${code} hat keinen Luftsensor.`,
    es: `El Paczkomat ${code} no tiene sensor de aire.`,
  }),
  invalidCode: {
    en: 'Invalid locker code (e.g. POZ243M).',
    fr: 'Code de Paczkomat invalide (ex. POZ243M).',
    de: 'Ungültiger Paczkomat-Code (z. B. POZ243M).',
    es: 'Código de Paczkomat no válido (p. ej. POZ243M).',
  },
  testOk: (code, r) => ({
    en: `Locker ${code}: PM2.5 ${r.pm25 ?? '?'}, PM10 ${r.pm10 ?? '?'} µg/m³, ${r.temperature ?? '?'} °C.`,
    fr: `Paczkomat ${code} : PM2.5 ${r.pm25 ?? '?'}, PM10 ${r.pm10 ?? '?'} µg/m³, ${r.temperature ?? '?'} °C.`,
    de: `Paczkomat ${code}: PM2,5 ${r.pm25 ?? '?'}, PM10 ${r.pm10 ?? '?'} µg/m³, ${r.temperature ?? '?'} °C.`,
    es: `Paczkomat ${code}: PM2.5 ${r.pm25 ?? '?'}, PM10 ${r.pm10 ?? '?'} µg/m³, ${r.temperature ?? '?'} °C.`,
  }),
  refreshed: {
    en: 'Air data refreshed.',
    fr: "Données d'air actualisées.",
    de: 'Luftdaten aktualisiert.',
    es: 'Datos del aire actualizados.',
  },
};
