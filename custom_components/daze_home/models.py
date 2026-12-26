"""Modèles de données pour le backend REST Daze."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class DazeCurrency:
    code: str | None
    symbol: str | None

    @classmethod
    def from_dict(cls, raw: dict | None) -> DazeCurrency:
        raw = raw or {}
        return cls(code=raw.get("code"), symbol=raw.get("symbol"))


@dataclass
class DazeNetwork:
    """Un « réseau » Daze correspond à un site / une installation physique."""

    uid: str
    name: str | None
    address: str | None
    city: str | None
    country: str | None
    time_zone: str | None
    currency: DazeCurrency
    energy_cost: float | None
    price_energy: float | None
    is_photovoltaic: bool
    grid_is_three_phase: bool
    supply_max_power: int | None
    num_evses_in_network: int | None
    eco_mode_enabled: bool = False
    smart_tariff_enabled: bool = False

    @classmethod
    def from_dict(cls, raw: dict) -> DazeNetwork:
        return cls(
            uid=raw["uid"],
            name=raw.get("name"),
            address=raw.get("address"),
            city=raw.get("city"),
            country=raw.get("country"),
            time_zone=raw.get("timeZone"),
            currency=DazeCurrency.from_dict(raw.get("currency")),
            energy_cost=raw.get("energyCost"),
            price_energy=raw.get("priceEnergy"),
            is_photovoltaic=bool(raw.get("isPhotovoltaic", False)),
            grid_is_three_phase=bool(raw.get("gridIsThreePhase", False)),
            supply_max_power=raw.get("supplyMaxPower"),
            num_evses_in_network=raw.get("numEvsesInNetwork"),
            eco_mode_enabled=bool(raw.get("ecoModeEnabled", False)),
            smart_tariff_enabled=bool(raw.get("smartTariffEnabled", False)),
        )


@dataclass
class DazeSocket:
    """Connecteur de charge rattaché à une borne (EVSE)."""

    id: str
    serial_number: str
    is_primary: bool
    last_status: int | None
    operation_mode: int | None
    last_power: int | None  # W
    last_energy: int | None  # Wh, session courante/dernière
    last_max_charging_current: int | None  # mA
    last_charging_current_l1: int | None  # mA
    last_charging_current_l2: int | None  # mA
    last_charging_current_l3: int | None  # mA
    last_ac_voltage_l1: int | None  # V
    last_ac_voltage_l2: int | None  # V
    last_ac_voltage_l3: int | None  # V
    last_board_temperature: int | None  # °C
    last_case_temperature: int | None  # °C
    last_fan_status: int | None
    last_session_id: int | None
    last_attributes_updated_on: str | None

    # Données issues de GET /v3/sockets/{serial}/remoteInfo
    evse_state: int | None = None
    evse_suspension_reason: int | None = None
    evse_system_error: int | None = None
    is_paused: bool | None = None
    is_scheduled_paused: bool | None = None
    is_smart_tariff_paused: bool | None = None
    active: bool | None = None

    # Données issues de remoteInfo.chargeSession
    session_id: int | None = None
    session_start_time: str | None = None
    session_charge_time: str | None = None
    session_energy_wh: int | None = None
    session_user_name: str | None = None
    currently_charging_three_phase: bool | None = None

    # Données issues de GET /v3/evses/{serial}/commandAuthorizations
    available_charge_command: int | None = None

    @classmethod
    def from_dict(cls, raw: dict) -> DazeSocket:
        return cls(
            id=raw["id"],
            serial_number=raw["serialNumber"],
            is_primary=bool(raw.get("isPrimary", False)),
            last_status=raw.get("lastStatus"),
            operation_mode=raw.get("operationMode"),
            last_power=raw.get("lastPower"),
            last_energy=raw.get("lastEnergy"),
            last_max_charging_current=raw.get("lastMaxChargingCurrent"),
            last_charging_current_l1=raw.get("lastChargingCurrentInstantL1"),
            last_charging_current_l2=raw.get("lastChargingCurrentInstantL2"),
            last_charging_current_l3=raw.get("lastChargingCurrentInstantL3"),
            last_ac_voltage_l1=raw.get("lastACVoltageL1"),
            last_ac_voltage_l2=raw.get("lastACVoltageL2"),
            last_ac_voltage_l3=raw.get("lastACVoltageL3"),
            last_board_temperature=raw.get("lastBoardL1Temperature"),
            last_case_temperature=raw.get("lastCaseTemperature"),
            last_fan_status=raw.get("lastFanStatus"),
            last_session_id=raw.get("lastSessionId"),
            last_attributes_updated_on=raw.get("lastAttributesUpdatedOn"),
        )

    def apply_remote_info(self, raw: dict) -> None:
        self.evse_state = raw.get("evseState")
        self.evse_suspension_reason = raw.get("evseSuspensionReason")
        self.evse_system_error = raw.get("evseSystemError")
        self.is_paused = raw.get("isPaused")
        self.is_scheduled_paused = raw.get("isScheduledPaused")
        self.is_smart_tariff_paused = raw.get("isSmartTariffPaused")
        self.active = raw.get("active")

        charge_session = raw.get("chargeSession") or {}
        self.session_id = charge_session.get("sessionId")
        self.session_start_time = charge_session.get("startTime")
        self.session_charge_time = charge_session.get("chargeTime")
        self.session_energy_wh = charge_session.get("deliveredEnergyAsWattHour")
        self.currently_charging_three_phase = charge_session.get(
            "currentlyChargingInThreePhase"
        )
        user = charge_session.get("user") or {}
        parts = [user.get("userName"), user.get("userSurname")]
        self.session_user_name = " ".join(p for p in parts if p) or None

    def copy_remote_info_from(self, other: DazeSocket) -> None:
        """Préserve les données remoteInfo précédentes lors d'un échec partiel."""
        self.evse_state = other.evse_state
        self.evse_suspension_reason = other.evse_suspension_reason
        self.evse_system_error = other.evse_system_error
        self.is_paused = other.is_paused
        self.is_scheduled_paused = other.is_scheduled_paused
        self.is_smart_tariff_paused = other.is_smart_tariff_paused
        self.active = other.active
        self.session_id = other.session_id
        self.session_start_time = other.session_start_time
        self.session_charge_time = other.session_charge_time
        self.session_energy_wh = other.session_energy_wh
        self.session_user_name = other.session_user_name
        self.currently_charging_three_phase = other.currently_charging_three_phase

    def apply_command_authorization(self, available_charge_command: int | None) -> None:
        self.available_charge_command = available_charge_command


@dataclass
class DazeEvse:
    """Borne de recharge Dazebox."""

    serial_number: str
    evse_name: str | None
    device_profile: str | None
    software_version: str | None
    firmware_version: str | None
    wifi_enabled: bool
    wifi_ssid: str | None
    evse_is_three_phase: bool
    active: bool
    last_supply_grid_instant_current_l1: int | None
    last_supply_grid_instant_current_l2: int | None
    last_supply_grid_instant_current_l3: int | None
    eco_mode_enabled: bool = False
    is_dynamic_load_management_on: bool = False
    autostart: bool = False
    dpm: bool = False
    sockets: list[DazeSocket] = field(default_factory=list)

    @classmethod
    def from_dict(cls, raw: dict) -> DazeEvse:
        return cls(
            serial_number=raw["serialNumber"],
            evse_name=raw.get("evseName"),
            device_profile=raw.get("deviceProfile"),
            software_version=raw.get("softwareVersion"),
            firmware_version=raw.get("firmwareVersion"),
            wifi_enabled=bool(raw.get("wifiEnabled", False)),
            wifi_ssid=raw.get("wifiSSID"),
            evse_is_three_phase=bool(raw.get("evseIsThreePhase", False)),
            active=bool(raw.get("active", False)),
            last_supply_grid_instant_current_l1=raw.get(
                "lastSupplyGridInstantCurrentL1"
            ),
            last_supply_grid_instant_current_l2=raw.get(
                "lastSupplyGridInstantCurrentL2"
            ),
            last_supply_grid_instant_current_l3=raw.get(
                "lastSupplyGridInstantCurrentL3"
            ),
            eco_mode_enabled=bool(raw.get("ecoModeEnabled", False)),
            is_dynamic_load_management_on=bool(
                raw.get("isDynamicLoadManagementOn", False)
            ),
            autostart=bool(raw.get("autostart", False)),
            dpm=bool(raw.get("dpm", False)),
            sockets=[DazeSocket.from_dict(s) for s in raw.get("sockets", [])],
        )


@dataclass
class DazeNetworkData:
    network: DazeNetwork
    evses: list[DazeEvse] = field(default_factory=list)


@dataclass
class DazeAccountData:
    identity_id: str
    networks: dict[str, DazeNetworkData] = field(default_factory=dict)
