export type ChargerScenario = 'standby' | 'charging' | 'paused';

export interface SimEntity {
  entityId: string;
  domain: 'sensor' | 'binary_sensor' | 'switch' | 'button';
  scope: 'network' | 'evse' | 'socket';
  name: string;
  value: string;
  unit?: string;
  category?: 'diagnostic' | 'primary';
  isNew?: boolean;
  note?: string;
}

export const SCENARIO_LABELS: Record<ChargerScenario, string> = {
  standby: 'En veille',
  charging: 'En charge',
  paused: 'En pause',
};

export function getSimulatedEntities(scenario: ChargerScenario): SimEntity[] {
  const isCharging = scenario === 'charging';
  const isPaused = scenario === 'paused';

  return [
    // --- Prise (Socket TEST0000001) ---
    {
      entityId: 'switch.dazebox_test0000001_charging',
      domain: 'switch',
      scope: 'socket',
      name: 'Charge (pause / reprise)',
      value: isCharging ? 'Activée' : 'Désactivée',
      category: 'primary',
      note: isCharging
        ? 'availableChargeCommand = 2 (stop)'
        : isPaused
          ? 'availableChargeCommand = 3 (playcharge au lieu de startcharge)'
          : 'Prêt : arme la fenêtre d’autorisation (~60 s)',
    },
    {
      entityId: 'button.dazebox_test0000001_start_charge',
      domain: 'button',
      scope: 'socket',
      name: 'Démarrer la charge',
      value: scenario === 'standby' ? 'Disponible' : 'Ignoré en pause',
      category: 'primary',
    },
    {
      entityId: 'button.dazebox_test0000001_resume_charge',
      domain: 'button',
      scope: 'socket',
      name: 'Reprendre la charge',
      value: isPaused ? 'Disponible' : 'Inactif',
      category: 'primary',
    },
    {
      entityId: 'button.dazebox_test0000001_stop_charge',
      domain: 'button',
      scope: 'socket',
      name: 'Mettre la charge en pause',
      value: isCharging ? 'Disponible' : 'Inactif',
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_power',
      domain: 'sensor',
      scope: 'socket',
      name: 'Puissance',
      value: isCharging ? '6740' : '0',
      unit: 'W',
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_session_energy',
      domain: 'sensor',
      scope: 'socket',
      name: 'Énergie de session',
      value: isCharging ? '7.36' : isPaused ? '4.12' : '0.00',
      unit: 'kWh',
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_session_energy_remote',
      domain: 'sensor',
      scope: 'socket',
      name: 'Énergie de session (remoteInfo)',
      value: isCharging ? '7.36' : isPaused ? '4.12' : '0.00',
      unit: 'kWh',
      category: 'diagnostic',
      isNew: true,
    },
    {
      entityId: 'sensor.dazebox_test0000001_charging_current_l1',
      domain: 'sensor',
      scope: 'socket',
      name: 'Courant de charge L1',
      value: isCharging ? '29.4' : '0.0',
      unit: 'A',
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_voltage_l1',
      domain: 'sensor',
      scope: 'socket',
      name: 'Tension L1',
      value: '229',
      unit: 'V',
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_evse_state',
      domain: 'sensor',
      scope: 'socket',
      name: 'État EVSE',
      value: isCharging ? 'En charge' : isPaused ? 'Véhicule connecté, en attente de puissance' : 'En veille',
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_available_charge_command',
      domain: 'sensor',
      scope: 'socket',
      name: 'Commande de charge disponible',
      value: isCharging ? 'Mettre en pause' : isPaused ? 'Reprendre' : 'Inconnue',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_test0000001_session_duration',
      domain: 'sensor',
      scope: 'socket',
      name: 'Durée de session',
      value: isCharging ? '65.5' : isPaused ? '38.2' : '—',
      unit: isCharging || isPaused ? 'min' : undefined,
      category: 'primary',
    },
    {
      entityId: 'sensor.dazebox_test0000001_session_id',
      domain: 'sensor',
      scope: 'socket',
      name: 'ID de session',
      value: isCharging || isPaused ? '1784747643733' : '—',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_test0000001_session_user',
      domain: 'sensor',
      scope: 'socket',
      name: 'Utilisateur de session',
      value: isCharging || isPaused ? 'Test User' : '—',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_test0000001_board_temperature',
      domain: 'sensor',
      scope: 'socket',
      name: 'Température carte',
      value: isCharging ? '42' : '34',
      unit: '°C',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_test0000001_case_temperature',
      domain: 'sensor',
      scope: 'socket',
      name: 'Température boîtier',
      value: isCharging ? '38' : '32',
      unit: '°C',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_test0000001_max_charging_current',
      domain: 'sensor',
      scope: 'socket',
      name: 'Courant de charge max.',
      value: '11.42',
      unit: 'A',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_test0000001_system_error',
      domain: 'sensor',
      scope: 'socket',
      name: 'Erreur système',
      value: 'Aucune erreur',
      category: 'primary',
    },
    {
      entityId: 'binary_sensor.dazebox_test0000001_charging',
      domain: 'binary_sensor',
      scope: 'socket',
      name: 'En charge',
      value: isCharging ? 'Activé' : 'Désactivé',
      category: 'primary',
      isNew: true,
    },
    {
      entityId: 'binary_sensor.dazebox_test0000001_paused',
      domain: 'binary_sensor',
      scope: 'socket',
      name: 'Charge en pause',
      value: isPaused ? 'Activé' : 'Désactivé',
      category: 'primary',
      isNew: true,
    },
    {
      entityId: 'binary_sensor.dazebox_test0000001_scheduled_paused',
      domain: 'binary_sensor',
      scope: 'socket',
      name: 'Pause programmée',
      value: 'Désactivé',
      category: 'diagnostic',
      isNew: true,
    },
    {
      entityId: 'binary_sensor.dazebox_test0000001_smart_tariff_paused',
      domain: 'binary_sensor',
      scope: 'socket',
      name: 'Pause tarif intelligent',
      value: 'Désactivé',
      category: 'diagnostic',
      isNew: true,
    },
    {
      entityId: 'binary_sensor.dazebox_test0000001_problem',
      domain: 'binary_sensor',
      scope: 'socket',
      name: 'Problème détecté',
      value: 'OK',
      category: 'diagnostic',
      isNew: true,
    },
    // --- Borne (EVSE DS02) ---
    {
      entityId: 'binary_sensor.dazebox_online',
      domain: 'binary_sensor',
      scope: 'evse',
      name: 'Connectivité borne',
      value: 'En ligne',
      category: 'diagnostic',
      isNew: true,
    },
    {
      entityId: 'binary_sensor.dazebox_eco_mode',
      domain: 'binary_sensor',
      scope: 'evse',
      name: 'Mode éco / solaire',
      value: 'Désactivé',
      category: 'diagnostic',
      isNew: true,
    },
    {
      entityId: 'binary_sensor.dazebox_dynamic_load_management',
      domain: 'binary_sensor',
      scope: 'evse',
      name: 'Délestage dynamique (DPM)',
      value: 'Activé',
      category: 'diagnostic',
      isNew: true,
    },
    {
      entityId: 'sensor.dazebox_grid_current_l1',
      domain: 'sensor',
      scope: 'evse',
      name: 'Courant réseau L1',
      value: isCharging ? '31.0' : '1.6',
      unit: 'A',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_wifi_ssid',
      domain: 'sensor',
      scope: 'evse',
      name: 'SSID Wi-Fi',
      value: 'TestWiFi',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_software_version',
      domain: 'sensor',
      scope: 'evse',
      name: 'Version logicielle',
      value: '2.7.1',
      category: 'diagnostic',
    },
    {
      entityId: 'sensor.dazebox_firmware_version',
      domain: 'sensor',
      scope: 'evse',
      name: 'Version firmware',
      value: '2.0.1',
      category: 'diagnostic',
    },
    // --- Réseau (testnet) ---
    {
      entityId: 'sensor.testnet_tariff',
      domain: 'sensor',
      scope: 'network',
      name: 'Tarif énergie',
      value: '0.500',
      unit: 'EUR/kWh',
      category: 'diagnostic',
      note: 'Unité dynamique ajoutée (avant : nombre brut sans unité)',
    },
    {
      entityId: 'binary_sensor.testnet_photovoltaic',
      domain: 'binary_sensor',
      scope: 'network',
      name: 'Installation photovoltaïque',
      value: 'Désactivé',
      category: 'diagnostic',
      isNew: true,
    },
  ];
}
