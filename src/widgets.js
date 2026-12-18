// -----------------------------------------------------------------------------
// Dashboard widget: the air quality of one parcel locker. Live tiles follow
// the published states; the status row and the refresh button are computed.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { parseLockers } from './config.js';
import { MESSAGES } from './i18n.js';
import {
  ALERT_THRESHOLDS,
  DEVICE_TYPE,
  FEATURE,
  findLockerCode,
  latestReadings,
  refreshLocker,
} from './devices/locker.js';

const logger = createLogger({ name: 'widgets' });

export const AIR_QUALITY_WIDGET = 'air_quality';
const ACTIONS = { REFRESH: 'refresh' };

const TILES = [
  {
    key: FEATURE.PM25,
    icon: 'wind',
    label: { en: 'PM2.5', fr: 'PM2.5', de: 'PM2,5', es: 'PM2.5' },
  },
  { key: FEATURE.PM10, icon: 'wind', label: { en: 'PM10', fr: 'PM10', de: 'PM10', es: 'PM10' } },
  {
    key: FEATURE.TEMPERATURE,
    icon: 'thermometer',
    label: { en: 'Temperature', fr: 'Température', de: 'Temperatur', es: 'Temperatura' },
  },
];

const LEVEL_LABEL = {
  en: 'Air quality',
  fr: "Qualité de l'air",
  de: 'Luftqualität',
  es: 'Calidad del aire',
};

export const WIDGETS = {
  [AIR_QUALITY_WIDGET]: {
    async get(gladys, { settings, config }) {
      logger.debug(`onWidgetGet <- ${AIR_QUALITY_WIDGET}`);
      const code =
        findLockerCode(gladys, config, settings?.locker) ?? parseLockers(config.lockers)[0];
      if (!code) {
        return { ttl_seconds: 300, components: [{ type: 'text', text: MESSAGES.noLocker }] };
      }
      const ids = gladys.externalIds(DEVICE_TYPE, code);
      const reading = latestReadings.get(code);
      const alerts = Object.entries(ALERT_THRESHOLDS).filter(
        ([pollutant, configKey]) => reading?.[pollutant] > config[configKey],
      );
      return {
        ttl_seconds: 300,
        components: [
          ...TILES.map((tile) => ({
            type: 'value',
            label: tile.label,
            icon: tile.icon,
            device_feature: ids.feature(tile.key),
          })),
          {
            type: 'status',
            items: [
              {
                label: LEVEL_LABEL,
                icon: 'activity',
                value: reading?.level ?? '-',
                color: alerts.length > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.NEUTRAL,
              },
              {
                label: { en: 'Locker', fr: 'Paczkomat', de: 'Paczkomat', es: 'Paczkomat' },
                icon: 'map-pin',
                value: code,
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: { locker: code } },
          },
        ],
      };
    },

    async action(gladys, { actionKey, params, config }) {
      logger.info(`onWidgetAction <- ${AIR_QUALITY_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      if (!parseLockers(config.lockers).includes(params.locker)) {
        throw new Error('Locker not configured');
      }
      await refreshLocker(gladys, config, params.locker, { emitEvents: false });
      return MESSAGES.refreshed;
    },
  },
};

/** Ask the core to re-pull the widgets now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
